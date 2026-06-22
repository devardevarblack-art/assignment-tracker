import React, { useMemo } from 'react';
import './Dashboard.css';

const STATUS_CONFIG = {
  Submitted: { color: '#22c55e', bg: 'rgba(34,197,94,0.12)', icon: '✓' },
  Pending:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', icon: '⏳' },
  Late:      { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',  icon: '!' },
};

export default function Dashboard({ stats, assignments, subjects }) {
  const subjectStats = useMemo(() => {
    return subjects.map(subject => {
      const sub = assignments.filter(a => a.subject === subject);
      return {
        name: subject,
        total: sub.length,
        submitted: sub.filter(a => a.status === 'Submitted').length,
        pending: sub.filter(a => a.status === 'Pending').length,
        late: sub.filter(a => a.status === 'Late').length,
      };
    }).filter(s => s.total > 0);
  }, [assignments, subjects]);

  const recentAssignments = useMemo(() =>
    [...assignments].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    [assignments]
  );

  const completionRate = stats.total > 0 ? Math.round((stats.submitted / stats.total) * 100) : 0;

  return (
    <div className="dashboard">
      <div className="dash-header">
        <h2 className="dash-title">Dashboard Overview</h2>
        <p className="dash-sub">Track your academic progress at a glance</p>
      </div>

      {/* STAT CARDS */}
      <div className="stat-grid">
        <div className="stat-card stat-total">
          <div className="stat-icon">📋</div>
          <div className="stat-info">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total Assignments</span>
          </div>
          <div className="stat-ring">
            <svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="rgba(108,99,255,0.2)" strokeWidth="3"/><circle cx="18" cy="18" r="15" fill="none" stroke="#6c63ff" strokeWidth="3" strokeDasharray={`${completionRate * 0.94} 94`} strokeLinecap="round" transform="rotate(-90 18 18)"/></svg>
            <span className="stat-ring-text">{completionRate}%</span>
          </div>
        </div>
        {[
          { key: 'submitted', label: 'Submitted', icon: '✅', color: '#22c55e', bg: 'rgba(34,197,94,0.08)' },
          { key: 'pending',   label: 'Pending',   icon: '⏳', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
          { key: 'late',      label: 'Late',      icon: '🚨', color: '#ef4444', bg: 'rgba(239,68,68,0.08)' },
        ].map(s => (
          <div key={s.key} className="stat-card" style={{ background: s.bg, borderColor: s.color + '30' }}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-info">
              <span className="stat-value" style={{ color: s.color }}>{stats[s.key]}</span>
              <span className="stat-label">{s.label}</span>
            </div>
            <div className="stat-bar-wrap">
              <div className="stat-bar" style={{ background: s.color + '30', height: '100%' }}>
                <div className="stat-bar-fill" style={{ background: s.color, height: `${stats.total > 0 ? (stats[s.key] / stats.total) * 100 : 0}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        {/* SUBJECT BREAKDOWN */}
        <div className="dash-card">
          <h3 className="card-title">Subject Breakdown</h3>
          <div className="subject-list">
            {subjectStats.map(s => (
              <div key={s.name} className="subject-row">
                <span className="subject-name">{s.name}</span>
                <div className="subject-progress">
                  <div className="progress-track">
                    <div className="progress-fill green" style={{ width: `${s.total > 0 ? (s.submitted / s.total) * 100 : 0}%` }} />
                    <div className="progress-fill yellow" style={{ width: `${s.total > 0 ? (s.pending / s.total) * 100 : 0}%` }} />
                    <div className="progress-fill red" style={{ width: `${s.total > 0 ? (s.late / s.total) * 100 : 0}%` }} />
                  </div>
                </div>
                <div className="subject-badges">
                  {s.submitted > 0 && <span className="badge green">{s.submitted}</span>}
                  {s.pending > 0 && <span className="badge yellow">{s.pending}</span>}
                  {s.late > 0 && <span className="badge red">{s.late}</span>}
                </div>
              </div>
            ))}
            {subjectStats.length === 0 && <p className="empty-msg">No assignments yet</p>}
          </div>
        </div>

        {/* RECENT ACTIVITY */}
        <div className="dash-card">
          <h3 className="card-title">Recent Assignments</h3>
          <div className="recent-list">
            {recentAssignments.map(a => {
              const cfg = STATUS_CONFIG[a.status];
              return (
                <div key={a.id} className="recent-item">
                  <div className="recent-dot" style={{ background: cfg.color }} />
                  <div className="recent-info">
                    <span className="recent-title">{a.title}</span>
                    <span className="recent-meta">{a.subject} · Due {a.dueDate}</span>
                  </div>
                  <span className="recent-badge" style={{ color: cfg.color, background: cfg.bg }}>
                    {a.status}
                  </span>
                </div>
              );
            })}
            {recentAssignments.length === 0 && <p className="empty-msg">No assignments yet</p>}
          </div>

          {/* LEGEND */}
          <div className="legend">
            <span className="legend-item"><span className="legend-dot green" />Submitted</span>
            <span className="legend-item"><span className="legend-dot yellow" />Pending</span>
            <span className="legend-item"><span className="legend-dot red" />Late</span>
          </div>
        </div>
      </div>
    </div>
  );
}
