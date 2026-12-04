import { writeFile } from 'node:fs/promises';

const configuredOrigin = process.env.CHURN_API_ORIGIN?.trim();
if (!configuredOrigin) {
  console.warn('CHURN_API_ORIGIN is unset. The dashboard will load, but the API requires a deployed FastAPI service.');
} else {
  const origin = URL.parse(configuredOrigin);
  if (!origin || origin.protocol !== 'https:' || origin.username || origin.password ||
      origin.pathname !== '/' || origin.search || origin.hash) {
    throw new Error('Set CHURN_API_ORIGIN to the HTTPS origin of your FastAPI service, without a path or credentials.');
  }

  const redirects = new URL('../frontend/dist/_redirects', import.meta.url);
  await writeFile(redirects, `/api/* ${origin.origin}/api/:splat 200\n`);
}
