import snapshot from '../data/demo-snapshot.mjs';

const bounds = { tenure: 1200, MonthlyCharges: 10000, TotalCharges: 10000000 };
const categories = {
  Contract: ['Month-to-month', 'One year', 'Two year'],
  InternetService: ['Fiber optic', 'DSL', 'No'],
  PaymentMethod: ['Electronic check', 'Mailed check', 'Bank transfer (automatic)', 'Credit card (automatic)'],
  TechSupport: ['Yes', 'No', 'No internet service'],
  PaperlessBilling: ['Yes', 'No'],
};
const invalid = () => Response.json({ detail: 'Invalid demo customer profile' }, { status: 422 });

function validProfile(profile) {
  return profile && Object.entries(bounds).every(([key, max]) => {
    const value = profile[key];
    return (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) &&
      Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= max;
  }) && Number.isInteger(Number(profile.tenure)) &&
    Object.entries(categories).every(([key, values]) => values.includes(profile[key])) &&
    (profile.InternetService === 'No') === (profile.TechSupport === 'No internet service');
}

function score(profile) {
  const baseline = .37;
  const drivers = [
    { label: 'Contract type', value: profile.Contract, effect: { 'Month-to-month': .22, 'One year': -.08, 'Two year': -.20 }[profile.Contract] },
    { label: 'Tenure', value: Number(profile.tenure), effect: profile.tenure < 12 ? .13 : profile.tenure >= 36 ? -.10 : 0 },
    { label: 'Monthly charges', value: Number(profile.MonthlyCharges), effect: profile.MonthlyCharges >= 75 ? .07 : 0 },
    { label: 'Tech support', value: profile.TechSupport, effect: profile.TechSupport === 'No' ? .06 : -.01 },
    { label: 'Payment method', value: profile.PaymentMethod, effect: profile.PaymentMethod === 'Electronic check' ? .05 : 0 },
  ];
  const probability = baseline + drivers.reduce((sum, driver) => sum + driver.effect, 0);
  return { demo: true, probability, baseline, model: 'Simulated score', drivers };
}

export default async function handler(request) {
  const path = new URL(request.url).pathname.replace(/^\/(?:api|\.netlify\/functions\/churn-demo)\//, '');
  if (request.method === 'GET' && path === 'overview') {
    return Response.json({ ...snapshot.overview, demo: true });
  }
  if (request.method === 'GET' && path.startsWith('customers/')) {
    const id = path.slice('customers/'.length);
    if (Object.hasOwn(snapshot.profiles, id)) return Response.json(snapshot.profiles[id]);
  }
  if (request.method === 'POST' && path === 'predict') {
    const profile = await request.json().catch(() => null);
    return validProfile(profile) ? Response.json(score(profile)) : invalid();
  }
  return Response.json({ detail: 'Demo route not found' }, { status: 404 });
}
