
import { useEffect, useState } from 'react';
import { api, formatIST } from './api.js';

export default function LeadList({ onOpen }) {
  const [leads, setLeads] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/leads')
      .then(setLeads)
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <section className="lead-page">
        <div className="lead-error">
          <strong>Unable to load leads</strong>
          <p>{error}</p>
        </div>
      </section>
    );
  }

  if (!leads) {
    return (
      <section className="lead-page">
        <div className="lead-loading">
          <div className="lead-spinner"></div>
          <p>Loading leads...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="lead-page">

      {/* Page Header */}
      <div className="lead-page-header">
        <div>
          <p className="lead-eyebrow">CUSTOMER MANAGEMENT</p>
          <h1>Lead Management</h1>
          <p className="lead-subtitle">
            View and manage all your customer enquiries in one place.
          </p>
        </div>

        <div className="lead-header-status">
          <span></span>
          Lead Database
        </div>
      </div>

      {/* Summary Card */}
      <div className="lead-summary-grid">

        <div className="lead-summary-card">
          <div className="lead-summary-top">
            <span>Total Leads</span>
            <div className="lead-summary-icon blue">
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.8">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M20 8v6M23 11h-6"/>
              </svg>
            </div>
          </div>

          <strong>{leads.length}</strong>

          <p>All recorded customer enquiries</p>
        </div>

        <div className="lead-summary-card">
          <div className="lead-summary-top">
            <span>Assigned Leads</span>
            <div className="lead-summary-icon green">
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.8">
                <path d="m5 12 4 4L19 6"/>
              </svg>
            </div>
          </div>

          <strong>
            {leads.filter(lead => lead.owner_name).length}
          </strong>

          <p>Leads assigned to team members</p>
        </div>

        <div className="lead-summary-card">
          <div className="lead-summary-top">
            <span>Unassigned Leads</span>
            <div className="lead-summary-icon orange">
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="9"/>
                <path d="M12 8v4M12 16h.01"/>
              </svg>
            </div>
          </div>

          <strong>
            {leads.filter(lead => !lead.owner_name).length}
          </strong>

          <p>Leads awaiting assignment</p>
        </div>

      </div>

      {/* Lead Table */}
      <div className="lead-table-section">

        <div className="lead-table-header">
          <div>
            <h2>All Leads</h2>
            <p>Complete list of customer enquiries.</p>
          </div>

          <div className="lead-total-badge">
            {leads.length} Records
          </div>
        </div>

        {leads.length === 0 ? (
          <div className="lead-empty">
            <div className="lead-empty-icon">—</div>
            <h3>No leads found</h3>
            <p>New customer enquiries will appear here.</p>
          </div>
        ) : (
          <div className="lead-table-wrapper">
            <table className="lead-table">
              <thead>
                <tr>
                  <th>LEAD DETAILS</th>
                  <th>TEAM</th>
                  <th>OWNER</th>
                  <th>NOTES</th>
                  <th>RECEIVED</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {leads.map((lead) => (
                  <tr
                    key={lead.id}
                    onClick={() => onOpen(lead.id)}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpen(lead.id);
                      }
                    }}
                  >
                    <td>
                      <div className="lead-person">
                        <div className="lead-avatar">
                          {lead.name?.charAt(0)?.toUpperCase() || 'L'}
                        </div>

                        <div className="lead-person-info">
                          <strong>{lead.name}</strong>
                          <span>Lead #{lead.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={`lead-team-badge ${
                        lead.team === 'sales' ? 'sales' : 'accounts'
                      }`}>
                        {lead.team}
                      </span>
                    </td>

                    <td>
                      {lead.owner_name ? (
                        <div className="lead-owner">
                          <div className="lead-owner-avatar">
                            {lead.owner_name.charAt(0).toUpperCase()}
                          </div>
                          <span>{lead.owner_name}</span>
                        </div>
                      ) : (
                        <span className="lead-unassigned">
                          <span></span>
                          Unassigned
                        </span>
                      )}
                    </td>

                    <td>
                      <span className="lead-notes-count">
                        {lead.notes_count}
                      </span>
                    </td>

                    <td>
                      <span className="lead-date">
                        {formatIST(lead.created_at)}
                      </span>
                    </td>

                    <td>
                      <span className="lead-open-arrow">→</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="lead-table-footer">
          <span>Showing {leads.length} leads</span>
          <span>Lead Management System</span>
        </div>

      </div>

    </section>
  );
}
