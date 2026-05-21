import { Activity, FileText, Image, Play, RefreshCcw, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { RuntimeStatus } from '../../shared/runtime';

const emptyStatus: RuntimeStatus = {
  ok: false,
  rAvailable: false,
  appVersion: '0.0.0',
  message: 'Waiting for desktop runtime...',
  rscript: {
    available: false,
    checkedAt: '',
    error: 'Waiting for runtime check...'
  }
};

export function App(): JSX.Element {
  const [status, setStatus] = useState<RuntimeStatus>(emptyStatus);

  const refreshRuntime = (): void => {
    void window.paperplot.getRuntimeStatus().then(setStatus);
  };

  useEffect(() => {
    refreshRuntime();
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
            <button className="icon-button" type="button" onClick={refreshRuntime} aria-label="Refresh runtime">
              <RefreshCcw size={16} aria-hidden="true" />
            </button>
          </div>
          <dl className="runtime-grid">
            <div>
              <dt>App</dt>
              <dd>{status.appVersion}</dd>
            </div>
            <div>
              <dt>Rscript</dt>
              <dd className={status.rscript.available ? 'ok-text' : 'warn-text'}>
                {status.rscript.available ? 'Available' : 'Unavailable'}
              </dd>
            </div>
            <div>
              <dt>Version</dt>
              <dd>{status.rscript.version ?? 'Not detected'}</dd>
            </div>
            <div>
              <dt>Path</dt>
              <dd>{status.rscript.path ?? 'Set FIG2RCODE_RSCRIPT_PATH or add Rscript to PATH'}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{status.rscript.error ?? status.message}</dd>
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
