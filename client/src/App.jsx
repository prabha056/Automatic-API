import React, { useState } from 'react';

export default function App() {
  const [jsonText, setJsonText] = useState('');
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function sendJson(jsonObj) {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(jsonObj),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setResult(data);
    } catch (err) {
      setError(err.message || 'Error');
    } finally {
      setLoading(false);
    }
  }

  function handlePasteSubmit(e) {
    e.preventDefault();
    try {
      const parsed = JSON.parse(jsonText);
      sendJson(parsed);
    } catch (err) {
      setError('Invalid JSON. Please fix and try again.');
    }
  }

  function handleFileChange(e) {
    setError('');
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        sendJson(parsed);
      } catch (err) {
        setError('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  }

  return (
    <div style={{ padding: 24, fontFamily: 'Inter, Arial' }}>
      <h1>JSON → Public API</h1>
      <p>Paste JSON or upload a .json file; you'll get a public URL immediately.</p>

      <form onSubmit={handlePasteSubmit}>
        <textarea
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          placeholder='{"name":"Alice"}'
          rows={10}
          style={{ width: '100%', fontFamily: 'monospace' }}
        />
        <div style={{ marginTop: 8 }}>
          <button type="submit" disabled={loading}>Upload JSON</button>
        </div>
      </form>

      <hr style={{ margin: '16px 0' }} />

      <div>
        <label>
          Or upload file:
          <input type="file" accept=".json,application/json" onChange={handleFileChange} />
        </label>
        {fileName && <div>Selected: {fileName}</div>}
      </div>

      <div style={{ marginTop: 16 }}>
        {loading && <div>Uploading...</div>}
        {error && <div style={{ color: 'red' }}>{error}</div>}
        {result && (
          <div>
            <div><strong>Public URL</strong></div>
            <a href={result.url} target="_blank" rel="noreferrer">{result.url}</a>
            <div style={{ marginTop: 8 }}>
              <strong>API ID:</strong> {result.id}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
