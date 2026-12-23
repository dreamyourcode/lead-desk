
import { useEffect, useState } from 'react';
import { api, getUser, setUser } from './api.js';

import Dashboard from './Dashboard.jsx';
import LeadList from './LeadList.jsx';
import LeadDetail from './LeadDetail.jsx';
import EnquiryForm from './EnquiryForm.jsx';

import './App.css';

export default function App() {
  const [users, setUsers] = useState([]);
  const [userId, setUserId] = useState(getUser());
  const [page, setPage] = useState({ name: 'dashboard' });

  useEffect(() => {
    api('/users')
      .then(setUsers)
      .catch(() => setUsers([]));
  }, []);

  function switchUser(id) {
    setUser(id);
    setUserId(id);
    setPage({ name: 'leads' });
  }

  const navItems = [
    { name: 'dashboard', label: 'Dashboard', icon: '▦' },
    { name: 'leads', label: 'Leads', icon: '◉' },
    { name: 'form', label: 'Enquiry Form', icon: '＋' },
  ];

  const currentUser = users.find((u) => u.id === userId);

  const pageTitles = {
    dashboard: 'Dashboard',
    leads: 'Lead Management',
    lead: 'Lead Details',
    form: 'New Enquiry',
  };

  const pageName = page.name === 'lead' ? 'leads' : page.name;

  return (
    <div className="app-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">L</div>
          <div className="brand-name">
            Lead<span>Desk</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                pageName === item.name ? 'active' : ''
              }`}
              onClick={() => setPage({ name: item.name })}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>

              {pageName === item.name && (
                <span className="nav-indicator" />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-spacer" />

        <div className="sidebar-help">
          <div className="help-icon">✦</div>
          <strong>Need help?</strong>
          <p>Manage your enquiries and stay on top of every lead.</p>
          <div className="help-decoration">✧</div>
        </div>

        <div className="sidebar-footer">
          <div className="footer-logo">L</div>
          <div>
            <strong>LeadDesk</strong>
            <span>Workspace Edition</span>
          </div>
        </div>

      </aside>

      {/* MAIN AREA */}
      <div className="main-area">

        {/* TOPBAR */}
        <header className="topbar">

          <div className="topbar-heading">
            <div className="breadcrumb">
              Workspace <span>/</span> {page.name === 'lead'
                ? 'Lead Details'
                : pageTitles[page.name]}
            </div>

            <h1>{pageTitles[page.name]}</h1>

            <p>
              {page.name === 'dashboard'
                ? 'Here is what is happening with your workspace today.'
                : page.name === 'leads'
                ? 'View and manage all your customer enquiries.'
                : page.name === 'lead'
                ? 'View customer information and manage this lead.'
                : 'Create a new customer enquiry.'}
            </p>
          </div>

          <div className="topbar-right">

            <div className="user-profile">

              <div className="user-avatar">
                {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>

              <div className="user-info">
                <strong>{currentUser?.name || 'User'}</strong>
                <span>Team Member</span>
              </div>

            </div>

            <div className="user-select-wrapper">
              <select
                className="user-select"
                value={userId ?? ''}
                onChange={(e) => switchUser(Number(e.target.value))}
                aria-label="Switch user"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role}, {u.team})
                  </option>
                ))}
              </select>
            </div>

          </div>

        </header>

        {/* PAGE CONTENT */}
        <main className="page-content">

          {page.name === 'dashboard' && <Dashboard />}

          {page.name === 'leads' && (
            <LeadList
              key={userId}
              onOpen={(id) => setPage({ name: 'lead', id })}
            />
          )}

          {page.name === 'lead' && (
            <LeadDetail
              id={page.id}
              onBack={() => setPage({ name: 'leads' })}
            />
          )}

          {page.name === 'form' && <EnquiryForm />}

        </main>

        <footer className="main-footer">
          <span>© {new Date().getFullYear()} LeadDesk</span>
          <span>Built for better customer relationships.</span>
        </footer>

      </div>
    </div>
  );
}
