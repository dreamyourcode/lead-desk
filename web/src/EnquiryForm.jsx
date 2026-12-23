
import { useState } from 'react';
import { api } from './api.js';

const empty = {
  name: '',
  email: '',
  phone: '',
  message: '',
  team: 'sales',
};

export default function EnquiryForm() {
  const [form, setForm] = useState(empty);
  const [submissionId, setSubmissionId] = useState(
    () => crypto.randomUUID()
  );
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const update = (field) => (e) => {
    setForm((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  async function submit(e) {
    e.preventDefault();

    setLoading(true);
    setStatus('');
    setSuccess(false);

    try {
      await api('/leads', {
        method: 'POST',
        body: {
          ...form,
          submission_id: submissionId,
        },
      });

      setSuccess(true);
      setStatus('Your enquiry has been submitted successfully.');

      setForm(empty);
      setSubmissionId(crypto.randomUUID());
    } catch (err) {
      setSuccess(false);
      setStatus(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="enquiry-page">

      {/* Page Header */}
      <div className="enquiry-header">
        <div>
          <p className="enquiry-eyebrow">CUSTOMER MANAGEMENT</p>
          <h1>New Enquiry</h1>
          <p className="enquiry-subtitle">
            Capture customer information and manage new enquiries.
          </p>
        </div>

        <div className="enquiry-header-tag">
          <span></span>
          New Entry
        </div>
      </div>

      {/* Form Layout */}
      <div className="enquiry-layout">

        {/* Left Information Panel */}
        <div className="enquiry-info-panel">
          <div className="enquiry-info-content">
            <span className="enquiry-info-label">LEAD DESK</span>

            <h2>
              Let's start a
              <br />
              conversation.
            </h2>

            <p>
              Collect customer details and understand their
              requirements. Our team will take it forward.
            </p>

            <div className="enquiry-info-divider"></div>

            <div className="enquiry-feature">
              <span className="enquiry-feature-icon">01</span>
              <div>
                <strong>Customer Details</strong>
                <p>Enter accurate contact information.</p>
              </div>
            </div>

            <div className="enquiry-feature">
              <span className="enquiry-feature-icon">02</span>
              <div>
                <strong>Assign Department</strong>
                <p>Route the enquiry to the right team.</p>
              </div>
            </div>

            <div className="enquiry-feature">
              <span className="enquiry-feature-icon">03</span>
              <div>
                <strong>Submit Enquiry</strong>
                <p>Send the details for further follow-up.</p>
              </div>
            </div>
          </div>

          <div className="enquiry-info-footer">
            Professional Lead Management
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="enquiry-form-panel">

          <div className="enquiry-form-heading">
            <div>
              <h2>Contact Information</h2>
              <p>Please fill in the details below.</p>
            </div>
            <span className="enquiry-required-note">
              * Required fields
            </span>
          </div>

          <form className="enquiry-form" onSubmit={submit}>

            <div className="enquiry-field">
              <label htmlFor="enquiry-name">
                Full Name <span>*</span>
              </label>
              <input
                id="enquiry-name"
                type="text"
                placeholder="Enter your full name"
                value={form.name}
                onChange={update('name')}
                required
              />
            </div>

            <div className="enquiry-field">
              <label htmlFor="enquiry-email">
                Email Address <span>*</span>
              </label>
              <input
                id="enquiry-email"
                type="email"
                placeholder="name@example.com"
                value={form.email}
                onChange={update('email')}
                required
              />
            </div>

            <div className="enquiry-field">
              <label htmlFor="enquiry-phone">
                Phone Number
              </label>
              <input
                id="enquiry-phone"
                type="tel"
                placeholder="Enter phone number"
                value={form.phone}
                onChange={update('phone')}
              />
            </div>

            <div className="enquiry-field">
              <label htmlFor="enquiry-team">
                Enquiry Department <span>*</span>
              </label>
              <select
                id="enquiry-team"
                value={form.team}
                onChange={update('team')}
                required
              >
                <option value="sales">New Project</option>
                <option value="accounts">Billing Question</option>
              </select>
            </div>

            <div className="enquiry-field full-width">
              <label htmlFor="enquiry-message">
                Message <span>*</span>
              </label>
              <textarea
                id="enquiry-message"
                placeholder="Tell us more about your requirements..."
                value={form.message}
                onChange={update('message')}
                required
                rows="5"
              />
              <span className="enquiry-hint">
                Please provide details to help us understand your enquiry.
              </span>
            </div>

            {status && (
              <div className={`enquiry-alert ${success ? 'success' : 'error'}`}>
                <span>{success ? '✓' : '!'}</span>
                {status}
              </div>
            )}

            <div className="enquiry-form-footer">
              <p>
                Your information will be handled securely.
              </p>

              <button
                type="submit"
                className="enquiry-submit"
                disabled={loading}
              >
                {loading ? 'Submitting...' : 'Submit Enquiry'}
                <span>→</span>
              </button>
            </div>

          </form>
        </div>

      </div>
    </section>
  );
}
