
import { useEffect, useState } from 'react';
import { api } from './api.js';


export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [digest, setDigest] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    const load = () => {
      api('/stats')
        .then((data) => {
          setStats(data);
          setError('');
          setLastUpdated(new Date());
        })
        .catch((e) => setError(e.message));
    };

    load();

    const timer = setInterval(load, 10000);

    return () => clearInterval(timer);
  }, []);

  async function sendDigest() {
    setError('');
    setDigest(null);
    setLoading(true);

    try {
      const result = await api('/internal/digest', {
        method: 'POST',
      });

      setDigest(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="dashboard">

      {/* Welcome section */}
      <div className="dashboard-welcome">
        <div>
          <span className="dashboard-overline">OVERVIEW</span>
          <h2>Welcome to your workspace</h2>
          <p>
            Here's a quick look at your lead activity and reports.
          </p>
        </div>

        <div className="dashboard-connection">
          <span className={`connection-dot ${stats ? 'connected' : ''}`} />
          <span>{stats ? 'Connected' : 'Connecting'}</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="dashboard-main-grid">

        <div className="dashboard-leads-card">
          <div className="dashboard-card-top">
            <div>
              <span className="dashboard-card-label">
                LEADS RECEIVED TODAY
              </span>
              <h3>Today's enquiries</h3>
            </div>

            <div className="dashboard-leads-icon">
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M19 8v6M22 11h-6" />
              </svg>
            </div>
          </div>

          <div className="dashboard-leads-value">
            {stats ? stats.leadsToday : '--'}
          </div>

          <div className="dashboard-leads-bottom">
            <span className="dashboard-small-dot" />
            Total new enquiries received today
          </div>
        </div>

        <div className="dashboard-activity-card">
          <div className="dashboard-activity-heading">
            <div className="activity-icon">
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </div>

            <div>
              <h3>System activity</h3>
              <p>Automatic data synchronization</p>
            </div>
          </div>

          <div className="activity-divider" />

          <div className="activity-detail">
            <span>Connection status</span>
            <strong className={stats ? 'activity-online' : 'activity-waiting'}>
              {stats ? 'Operational' : 'Waiting for data'}
            </strong>
          </div>

          <div className="activity-detail">
            <span>Refresh frequency</span>
            <strong>Every 10 seconds</strong>
          </div>

          <div className="activity-detail">
            <span>Last synchronized</span>
            <strong>
              {lastUpdated
                ? lastUpdated.toLocaleTimeString()
                : 'Not yet updated'}
            </strong>
          </div>
        </div>

      </div>

      {/* Report section */}
      <div className="dashboard-report-section">

        <div className="dashboard-section-title">
          <div>
            <span className="dashboard-overline">REPORTS</span>
            <h2>Daily activity report</h2>
            <p>Get a summary of yesterday's lead activity.</p>
          </div>
        </div>

        <div className="dashboard-report-card">

          <div className="report-left">
            <div className="report-file-icon">
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.7"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M8 13h8M8 17h8" />
              </svg>
            </div>

            <div className="report-description">
              <h3>Yesterday's lead summary</h3>
              <p>
                Generate a report with yesterday's enquiry
                count and lead activity.
              </p>
            </div>
          </div>

          <button
            className="dashboard-report-button"
            onClick={sendDigest}
            disabled={loading}
          >
            {loading ? 'Generating...' : 'Generate report'}
            {!loading && <span>→</span>}
          </button>

        </div>

        {/* Success message */}
        {digest && (
          <div className="dashboard-message dashboard-message-success">
            <div className="message-icon">✓</div>

            <div>
              <strong>Report generated successfully</strong>
              <p>
                Date: {digest.date} · {digest.count} leads
              </p>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="dashboard-message dashboard-message-error">
            <div className="message-icon">!</div>

            <div>
              <strong>Something went wrong</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

      </div>

      {/* Bottom information */}
      <div className="dashboard-bottom">
        <span>LeadDesk Workspace</span>
        <span>All your enquiries, in one place.</span>
      </div>

    </section>
  );
}
