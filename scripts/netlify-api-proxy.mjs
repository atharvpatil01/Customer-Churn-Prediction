import { writeFile } from 'node:fs/promises';

const configuredOrigin = process.env.CHURN_API_ORIGIN?.trim();
let target = '/.netlify/functions/churn-demo';
if (configuredOrigin) {
  const origin = URL.parse(configuredOrigin);
  if (!origin || origin.protocol !== 'https:' || origin.username || origin.password ||
      origin.pathname !== '/' || origin.search || origin.hash) {
    throw new Error('Set CHURN_API_ORIGIN to the HTTPS origin of your FastAPI service, without a path or credentials.');
  }

  target = `${origin.origin}/api`;
}

const redirects = new URL('../frontend/dist/_redirects', import.meta.url);
await writeFile(redirects, `/api/* ${target}/:splat 200\n`);
