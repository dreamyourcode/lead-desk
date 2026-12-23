
import { useEffect, useState } from 'react';
import { api, formatIST } from './api.js';

export default function LeadDetail({ id, onBack }) {
  const [lead, setLead] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');

  async function load() {
    setLoading(true);
    setError('');

    try {
      const data = await api(`/leads/${id}`);
      setLead(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setLead(null);
    load();
  }, [id]);

  async function addNote(e) {
    e.preventDefault();

    if (!text.trim()) return;

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await api(`/leads/${id}/notes`, {
        method: 'POST',
        body: { text: text.trim() },
      });

      setText('');
      setSuccess('Note added successfully!');

      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !lead) {
    return (
      <section className="detail-loading">
        <div className="detail-spinner"></div>
        <p>Loading customer details...</p>
      </section>
    );
  }

  if (error && !lead) {
    return (
      <section className="detail-error">
        <h3>Unable to load lead</h3>
        <p>{error}</p>
        <button onClick={onBack}>Back to leads</button>
      </section>
    );
  }

  if (!lead) return null;

  const initials = lead.name
    ?.split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <section className="lead-detail-page">

      {/* Top Navigation */}
      <div className="detail-topbar">
        <button className="detail-back-button" onClick={onBack}>
          <span>←</span>
          Back to leads
        </button>

        <span className="detail-breadcrumb">
          Lead Management / Customer Details
        </span>
      </div>

      {/* Customer Profile Header */}
      <div className="detail-profile-card">

        <div className="detail-profile-main">

          <div className="detail-profile-avatar">
            {initials || 'L'}
          </div>

          <div className="detail-profile-info">
            <span className="detail-eyebrow">CUSTOMER PROFILE</span>

            <h1>{lead.name}</h1>

            <div className="detail-contact-line">
              <span>{lead.email || 'No email provided'}</span>

              {lead.phone && (
                <>
                  <span className="detail-separator">·</span>
                  <span>{lead.phone}</span>
                </>
              )}
            </div>
          </div>

        </div>

        <div className="detail-profile-badges">
          <span className={`detail-team-badge ${
            lead.team === 'sales' ? 'sales' : 'accounts'
          }`}>
            {lead.team}
          </span>

          <span className="detail-id-badge">
            Lead #{lead.id}
          </span>
        </div>

      </div>

      {/* Customer Information */}
      <div className="detail-info-grid">

        <div className="detail-info-card">
          <span className="detail-info-label">ASSIGNED OWNER</span>
          <strong>{lead.owner_name || 'Unassigned'}</strong>
          <p>Lead responsibility</p>
        </div>

        <div className="detail-info-card">
          <span className="detail-info-label">TOTAL NOTES</span>
          <strong>{lead.notes?.length || 0}</strong>
          <p>Internal communications</p>
        </div>

        <div className="detail-info-card">
          <span className="detail-info-label">RECEIVED DATE</span>
          <strong className="detail-date-value">
            {formatIST(lead.created_at)}
          </strong>
          <p>Enquiry submission time</p>
        </div>

      </div>

      {/* Main Content */}
      <div className="detail-content-grid">

        {/* Left: Enquiry Details */}
        <div className="detail-main-content">

          <div className="detail-section-card">

            <div className="detail-section-heading">
              <div>
                <span className="detail-section-label">
                  CUSTOMER REQUEST
                </span>
                <h2>Enquiry Details</h2>
              </div>

              <div className="detail-section-icon">▤</div>
            </div>

            <div className="detail-message-box">
              <p>{lead.message || 'No enquiry message provided.'}</p>
            </div>

            <div className="detail-meta">
              <span>Lead ID: #{lead.id}</span>
              <span>Department: {lead.team}</span>
            </div>

          </div>

          {/* Notes Section */}
          <div className="detail-section-card">

            <div className="detail-section-heading">
              <div>
                <span className="detail-section-label">
                  COMMUNICATION HISTORY
                </span>
                <h2>Internal Notes</h2>
                <p>Keep track of customer interactions and updates.</p>
              </div>

              <div className="detail-notes-count">
                {lead.notes?.length || 0}
              </div>
            </div>

            {lead.notes?.length === 0 ? (
              <div className="detail-empty-notes">
                <div>✎</div>
                <h3>No notes yet</h3>
                <p>
                  Add your first internal note to start tracking
                  customer communication.
                </p>
              </div>
            ) : (
              <div className="detail-notes-list">
                {lead.notes.map((note) => (
                  <div className="detail-note-item" key={note.id}>

                    <div className="detail-note-avatar">
                      {note.author?.charAt(0)?.toUpperCase() || 'U'}
                    </div>

                    <div className="detail-note-content">
                      <div className="detail-note-header">
                        <strong>{note.author}</strong>
                        <span>{formatIST(note.created_at)}</span>
                      </div>

                      <p>{note.text}</p>
                    </div>

                  </div>
                ))}
              </div>
            )}

          </div>

        </div>

        {/* Right: Add Note */}
        <aside className="detail-sidebar">

          <div className="detail-add-note-card">

            <div className="detail-add-note-heading">
              <span className="detail-section-label">
                QUICK ACTION
              </span>
              <h2>Add a Note</h2>
              <p>
                Record an update or important information
                about this customer.
              </p>
            </div>

            <form onSubmit={addNote} className="detail-note-form">

              <label htmlFor="lead-note">
                Note Description
              </label>

              <textarea
                id="lead-note"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write your note here..."
                rows="6"
                required
              />

              <span className="detail-note-hint">
                Notes are saved in the lead's communication history.
              </span>

              <button
                type="submit"
                className="detail-add-button"
                disabled={submitting || !text.trim()}
              >
                {submitting ? 'Saving...' : 'Add Note'}
                <span>→</span>
              </button>

            </form>

            {success && (
              <div className="detail-success">
                ✓ {success}
              </div>
            )}

            {error && (
              <div className="detail-error-message">
                ! {error}
              </div>
            )}

          </div>

          <div className="detail-help-card">
            <div className="detail-help-icon">i</div>
            <div>
              <strong>Keep records updated</strong>
              <p>
                Add clear notes after every important
                customer interaction.
              </p>
            </div>
          </div>

        </aside>

      </div>

    </section>
  );
}
