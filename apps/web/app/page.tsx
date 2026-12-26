'use client';

import { useState, type FormEvent } from 'react';
import type { Analysis } from '@openseo/core';

export default function Home() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [headings, setHeadings] = useState('');
  const [canonical, setCanonical] = useState('');
  const [result, setResult] = useState<Analysis | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const response = await fetch('/api/analyses', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, h1: headings.split('\n').filter(Boolean), ...(canonical.trim() ? { canonical } : {}) })
      });
      if (!response.ok) throw new Error('Analysis could not be completed. Check your inputs and API connection.');
      const record = await response.json() as { analysis: Analysis };
      setResult(record.analysis);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Analysis could not be completed.');
    } finally { setBusy(false); }
  }

  return <main>
    <header><span className="eyebrow">OPEN SOURCE · SEO</span><h1>OpenSEO Toolkit</h1>
      <p>Evaluate page metadata with transparent, actionable checks.</p></header>
    <section className="panel" aria-labelledby="form-heading">
      <h2 id="form-heading">Analyze a page</h2>
      <p>Paste the metadata from your page. The toolkit does not fetch the URL.</p>
      <form onSubmit={submit}>
        <label>Page title<input value={title} maxLength={1000} onChange={e => setTitle(e.target.value)} /></label>
        <label>Meta description<textarea value={description} maxLength={5000} onChange={e => setDescription(e.target.value)} /></label>
        <label>H1 headings, one per line<textarea value={headings} onChange={e => setHeadings(e.target.value)} /></label>
        <label>Canonical URL (optional)<input type="url" value={canonical} maxLength={2048} onChange={e => setCanonical(e.target.value)} placeholder="https://example.com/page" /></label>
        <button disabled={busy} type="submit">{busy ? 'Analyzing…' : 'Run analysis'}</button>
      </form>
      {error && <p role="alert">{error}</p>}
    </section>
    {result && <section className="panel" aria-live="polite"><h2>Results</h2>
      <p className="score">{result.score}/100</p>
      <ul>{result.findings.map(finding => <li key={finding.id}><strong>{finding.level === 'pass' ? 'Pass' : 'Review'}</strong> — {finding.message}</li>)}</ul>
      <p>Scores summarize these four rules and do not predict search rankings.</p>
    </section>}
  </main>;
}
