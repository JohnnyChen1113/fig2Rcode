import { Activity, FileText, Image, Play, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { RuntimeStatus } from '../../shared/runtime';

const emptyStatus: RuntimeStatus = {
  ok: false,
  rAvailable: false,
  appVersion: '0.0.0',
  message: 'Waiting for desktop runtime...'
};

export function App(): JSX.Element {
  const [status, setStatus] = useState<RuntimeStatus>(emptyStatus);

  useEffect(() => {
    void window.paperplot.getRuntimeStatus().then(setStatus);
  }, []);

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">PaperPlot Agent</p>
          <h1>Local R figure workflow</h1>
        </div>
        <div className={status.ok ? 'status-pill is-ready' : 'status-pill'}>
          <Activity size={16} aria-hidden="true" />
          <span>{status.ok ? 'Shell ready' : 'Starting'}</span>
        </div>
      </header>

      <section className="workspace">
        <div className="panel input-panel">
          <div className="panel-title">
            <FileText size={18} aria-hidden="true" />
            <h2>Inputs</h2>
          </div>
          <button className="tool-button" type="button">
            <Upload size={18} aria-hidden="true" />
            <span>Select data file</span>
          </button>
          <button className="tool-button" type="button">
            <Image size={18} aria-hidden="true" />
            <span>Select target figure</span>
          </button>
          <label className="prompt-box">
            <span>Plot request</span>
            <textarea defaultValue="Use ggplot2, keep the code readable, and export PNG plus PDF." />
          </label>
        </div>

        <div className="panel preview-panel">
          <div className="panel-title">
            <Image size={18} aria-hidden="true" />
            <h2>Target figure</h2>
          </div>
          <div className="preview-surface">
            <span>No image selected</span>
          </div>
        </div>

        <div className="panel run-panel">
          <div className="panel-title">
            <Activity size={18} aria-hidden="true" />
            <h2>Runtime</h2>
          </div>
          <dl className="runtime-grid">
            <div>
              <dt>App</dt>
              <dd>{status.appVersion}</dd>
            </div>
            <div>
              <dt>Rscript</dt>
              <dd>{status.rAvailable ? 'Available' : 'Not checked'}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{status.message}</dd>
            </div>
          </dl>
          <button className="primary-button" type="button">
            <Play size={18} aria-hidden="true" />
            <span>Run draft workflow</span>
          </button>
        </div>
      </section>
    </main>
  );
}

