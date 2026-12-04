import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Chart from 'chart.js/auto';
import './style.css';

const initial = {
  tenure: 8, MonthlyCharges: 85, TotalCharges: 680, Contract: 'Month-to-month',
  InternetService: 'Fiber optic', PaymentMethod: 'Electronic check', TechSupport: 'No', PaperlessBilling: 'Yes',
};
const choices = {
  Contract: ['Month-to-month', 'One year', 'Two year'],
  InternetService: ['Fiber optic', 'DSL', 'No'],
  PaymentMethod: ['Electronic check', 'Mailed check', 'Bank transfer (automatic)', 'Credit card (automatic)'],
  TechSupport: ['Yes', 'No'],
  PaperlessBilling: ['Yes', 'No'],
};
const fields = {
  tenure: 'Tenure (months)', MonthlyCharges: 'Monthly charges ($)', TotalCharges: 'Total charges ($)',
  Contract: 'Contract type', InternetService: 'Internet service', PaymentMethod: 'Payment method',
  TechSupport: 'Tech support', PaperlessBilling: 'Paperless billing',
};
const percent = (n) => `${(100 * n).toFixed(1)}%`;
const integer = n => n.toLocaleString('en-US');
const dollars = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const risk = n => n >= .7 ? 'High' : n >= .4 ? 'Moderate' : 'Low';

async function api(path, options) {
  const response = await fetch('/api/' + path, options);
  if (path === 'overview' && (response.status === 404 || (response.ok &&
      !response.headers.get('content-type')?.includes('application/json')))) {
    throw Error('The dashboard loaded, but the prediction API is unavailable. Check the backend deployment and API routing.');
  }
  if (!response.ok) throw Error(response.status === 422 ? 'Check the customer details and try again.' : 'The request failed. Try again.');
  return response.json();
}

function SegmentChart({ rows }) {
  const canvas = useRef(null);
  useEffect(() => {
    const chart = new Chart(canvas.current, {
      type: 'bar',
      data: { labels: rows.map(row => row.label), datasets: [{
        data: rows.map(row => 100 * row.rate),
        backgroundColor: rows.map(row => row.rate >= .35 ? '#218267' : '#94cbb7'),
        borderRadius: 6, borderSkipped: false, maxBarThickness: 28,
      }] },
      options: {
        indexAxis: 'y', maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: {
          label: info => `${percent(rows[info.dataIndex].rate)} churn · ${integer(rows[info.dataIndex].count)} customers`,
        } } },
        scales: { x: { min: 0, max: 100, ticks: { stepSize: 25, callback: value => value + '%' },
          grid: { color: '#e8eee9' }, border: { display: false } },
          y: { grid: { display: false }, border: { display: false }, ticks: { color: '#334b42', autoSkip: false } } },
      },
    });
    return () => chart.destroy();
  }, [rows]);
  return <div className="chart"><canvas ref={canvas} role="img" aria-label={rows.map(r => `${r.label}: ${percent(r.rate)}`).join(', ')} /></div>;
}

function Overview({ data, inspect, navigate, pending }) {
  const [segment, setSegment] = useState('Contract');
  const tiles = [
    ['Total customers', integer(data.total), 'Historical IBM Telco records', '◎'],
    ['Observed churn', percent(data.churnRate), `${integer(data.churned)} customers churned`, '↑'],
    ['High-risk customers', integer(data.highRisk), 'Score ≥70% among recorded non-churners', '!'],
    ['Avg. monthly charges', dollars(data.monthly), 'Across all customer records', '$'],
  ];
  return <>
    <div className="page-head"><div><h1>Churn overview</h1><p>Explore churn patterns and identify customers for follow-up.</p></div>
      <button className="primary" onClick={() => navigate('Prediction')}>＋ New prediction</button></div>
    <div className="tiles">{tiles.map(([label, value, detail, icon]) =>
      <article className="card tile" key={label}><div className="tile-top">{label}<span>{icon}</span></div><strong>{value}</strong><small>{detail}</small></article>)}</div>
    <div className="split">
      <section className="card panel">
        <div className="panel-head"><div><h2>Churn by segment</h2><p>Observed churn rate within each group</p></div>
          <select aria-label="Segment" value={segment} onChange={e => setSegment(e.target.value)}>{Object.keys(data.segments).map(key => <option key={key}>{key}</option>)}</select></div>
        <SegmentChart rows={data.segments[segment]} />
      </section>
      <section className="card panel"><h2>Customer outcomes</h2><p>Distribution in the IBM Telco dataset</p>
        <div className="donut" style={{ '--churn': percent(data.churnRate) }}><div><strong>{percent(data.churnRate)}</strong><small>churned</small></div></div>
        <div className="legend"><span><i /> Churned <b>{integer(data.churned)}</b></span><span><i /> Retained <b>{integer(data.active)}</b></span></div>
      </section>
    </div>
    <section className="card panel">
      <div className="panel-head"><div><h2>Customers to review</h2><p>Highest scores among customers recorded as retained in the historical dataset</p></div></div>
      <div className="table-wrap"><table><thead><tr>{['Customer ID', 'Contract', 'Tenure', 'Monthly charges', 'Churn score', ''].map((field, index) => <th key={index}>{field}</th>)}</tr></thead>
        <tbody>{data.customers.map(row => <tr key={row.customerID}><td><b>{row.customerID}</b></td><td>{row.Contract}</td><td>{row.tenure} mo</td><td>{dollars(row.MonthlyCharges)}</td><td><span className={'pill ' + risk(row.risk).toLowerCase()}>{percent(row.risk)}</span></td><td><button className="link" disabled={pending} onClick={() => inspect(row.customerID)}>Assess →</button></td></tr>)}</tbody>
      </table></div>
    </section>
  </>;
}

function Prediction({ form, setForm, profile, clearProfile, result, submit, pending }) {
  function change(key, value) {
    setForm(prev => ({ ...prev, [key]: value, ...(key === 'InternetService' ? {
      TechSupport: value === 'No' ? 'No internet service' : prev.TechSupport === 'No internet service' ? 'No' : prev.TechSupport,
    } : {}) }));
  }
  function reset() {
    setForm(initial);
    clearProfile();
  }
  return <>
    <div className="page-head"><div><h1>Churn prediction</h1><p>Score a customer profile and review the factors behind its prediction.</p></div></div>
    <div className="split prediction-layout">
      <section className="card panel"><div className="panel-head"><div><h2>Customer profile</h2><p>{profile ? `Loaded from historical record ${profile}` : 'Enter customer details to calculate a score.'}</p></div>
        <button className="link" disabled={pending} onClick={reset}>Use sample</button></div>
        <form onSubmit={submit}>
          <fieldset disabled={pending} className="form-grid">{Object.entries(fields).map(([key, label]) =>
            <label key={key}>{label}{choices[key] ?
              <select value={form[key]} onChange={e => change(key, e.target.value)} disabled={key === 'TechSupport' && form.InternetService === 'No'}>
                {(key === 'TechSupport' && form.InternetService === 'No' ? ['No internet service'] : choices[key]).map(value => <option key={value}>{value}</option>)}
              </select> :
              <input required type="number" min="0" max={{tenure:1200, MonthlyCharges:10000, TotalCharges:10000000}[key]} step={key === 'tenure' ? '1' : '.01'} value={form[key]} onChange={e => change(key, e.target.value)} />}
            </label>)}
          </fieldset>
          <button className="primary" disabled={pending}>{pending ? 'Calculating…' : 'Calculate churn risk →'}</button>
        </form>
      </section>
      <section className="card panel result" aria-live="polite"><h2>Risk assessment</h2>
        {!result ? <p>Calculate a score to see the estimated churn risk and its strongest drivers.</p> :
          <><div className="score"><strong>{percent(result.probability)}</strong><span className={'pill ' + risk(result.probability).toLowerCase()}>{risk(result.probability)} risk</span></div>
            <p>{result.model} · {result.demo ? 'Demo' : 'SHAP'} baseline {percent(result.baseline)}</p>
            <h3>Prediction drivers</h3><p>{result.demo ? 'Demo rule adjustments' : 'SHAP contribution to the score'} in percentage points</p>
            <ul className="drivers">{result.drivers.map(driver => <li key={driver.label}>
              <span><b>{driver.label}</b><small>{driver.value}</small></span>
              <strong className={driver.effect > 0 ? 'positive' : 'negative'}>{driver.effect >= 0 ? '+' : ''}{(100 * driver.effect).toFixed(1)} pp</strong>
            </li>)}</ul>
            <h3>Suggested follow-up</h3>
            <p>{result.probability >= .7 ? 'Prioritize outreach. Review service concerns and discuss a plan that fits the customer’s needs.' :
              result.probability >= .4 ? 'Check customer satisfaction and review billing or contract options during the next contact.' :
              'Continue routine engagement and monitor for changes in usage or billing.'}</p>
          </>}
      </section>
    </div>
    <p className="note">{result?.demo ? 'Demo scores are illustrative.' : 'Scores are model estimates.'} Low &lt;40% · Moderate 40–&lt;70% · High ≥70%.</p>
  </>;
}

function Performance({ data }) {
  const metrics = { accuracy: 'Accuracy', precision: 'Precision', recall: 'Recall', f1: 'F1 score', auc: 'ROC-AUC' };
  return <>
    <div className="page-head"><div><h1>Model performance</h1><p>Compare classifiers on {integer(data.testCount)} held-out customer records.</p></div></div>
    <section className="card panel"><h2>Model comparison</h2><p>{data.demo ? 'Saved results from the original model evaluation.' : 'Serving model selected by mean F1 across three training folds.'}</p>
      <div className="table-wrap"><table><thead><tr><th>Model</th>{Object.values(metrics).map(label => <th key={label}>{label}</th>)}</tr></thead>
        <tbody>{data.metrics.map(row => <tr key={row.name}><td><b>{row.name}</b>{row.name === data.model && <span className="pill low serving">{data.demo ? 'Selected in evaluation' : 'Serving'}</span>}</td>
          {Object.keys(metrics).map(key => <td key={key}>{percent(row[key])}</td>)}</tr>)}</tbody>
      </table></div>
    </section>
    <section className="card panel"><h2>Evaluation setup</h2>
      <p>Stratified 80/20 split. SMOTENC balances only the fitting data in each training fold. The held-out test set retains the original class mix. Classification metrics use a score threshold of 0.50.</p>
      <p>Scores are uncalibrated. Use the held-out table to compare performance. The historical review list includes training records.</p>
    </section>
  </>;
}

function App() {
  const [page, setPage] = useState('Overview');
  const [data, setData] = useState(null);
  const [form, setForm] = useState(initial);
  const [result, setResult] = useState(null);
  const [profile, setProfile] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [demoScores, setDemoScores] = useState([]);
  const demoCsv = [
    'created_at,simulated_score,tenure,monthly_charges',
    ...demoScores.map(row => row.join(',')),
  ].join('\n');
  useEffect(() => { api('overview').then(setData).catch(e => setError(e.message)); }, []);

  function navigate(next) {
    setPage(next);
    setError('');
    window.scrollTo(0, 0);
  }
  async function inspect(id) {
    setPending(true);
    setError('');
    try {
      setForm(await api('customers/' + encodeURIComponent(id)));
      setProfile(id);
      setResult(null);
      navigate('Prediction');
    } catch (e) { setError(e.message); }
    finally { setPending(false); }
  }
  async function submit(event) {
    event.preventDefault();
    setPending(true);
    setResult(null);
    setError('');
    try {
      const prediction = await api('predict', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      setResult(prediction);
      if (prediction.demo) {
        const row = [new Date().toISOString(), prediction.probability.toFixed(4), Number(form.tenure), Number(form.MonthlyCharges)];
        setDemoScores(rows => [...rows, row]);
      }
    } catch (e) { setError(e.message); }
    finally { setPending(false); }
  }
  return <div className="shell">
    <aside><div className="brand"><span className="mark">◉</span><div>Churn Lens<small>TELECOM ANALYTICS</small></div></div>
      <nav aria-label="Workspace">
        {[['▦', 'Overview'], ['◇', 'Prediction'], ['▥', 'Model performance']].map(([icon, name]) =>
          <button key={name} disabled={pending} aria-current={name === page ? 'page' : undefined} onClick={() => navigate(name)}><span aria-hidden="true">{icon}</span>{name}</button>)}
      </nav>
      <div className="sidebar-footer"><span /> IBM Telco dataset</div>
    </aside>
    <div className="workspace">
      <header><span>Workspace <i>/</i> <b>{page}</b></span>{data?.demo ? <a download="demo-predictions.csv" href={'data:text/csv;charset=utf-8,' + encodeURIComponent(demoCsv)}>↓ Export demo scores</a> : <a href="/api/history.csv">↓ Export predictions</a>}</header>
      <main>
        {data?.demo && <div className="error">Demo mode. Charts and evaluation use a saved snapshot. New scores are simulated and available for export until you refresh.</div>}
        {error && <div role="alert" className="error">{error}</div>}
        {!data && !error && <p role="status">Loading analytics…</p>}
        {data && page === 'Overview' && <Overview data={data} navigate={navigate} inspect={inspect} pending={pending} />}
        {data && page === 'Prediction' && <Prediction form={form} setForm={update => { setForm(update); setResult(null); setProfile(''); }} profile={profile}
          clearProfile={() => setProfile('')} result={result} submit={submit} pending={pending} />}
        {data && page === 'Model performance' && <Performance data={data} />}
        <footer>IBM Telco Customer Churn <span>·</span> Historical sample data</footer>
      </main>
    </div>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
