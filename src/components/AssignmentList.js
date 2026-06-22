import React, { useState } from 'react';
import './AssignmentList.css';

const STATUS_STYLES = {
  Submitted: { color: '#22c55e', bg: 'rgba(34,197,94,0.12)' },
  Pending:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  Late:      { color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
};

const SUBJECT_COLORS = [
  '#6c63ff','#22c55e','#f59e0b','#3b82f6','#ec4899','#14b8a6','#f97316','#8b5cf6'
];

function getSubjectColor(subject) {
  let hash = 0;
  for (let c of subject) hash = c.charCodeAt(0) + ((hash << 5) - hash);
  return SUBJECT_COLORS[Math.abs(hash) % SUBJECT_COLORS.length];
}

export default function AssignmentList({ assignments, onStatusChange, onDelete, onEdit }) {
  const [sortBy, setSortBy] = useState('createdAt');
  const [filterStatus, setFilterStatus] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = assignments
    .filter(a => filterStatus === 'All' || a.status === filterStatus)
    .filter(a => a.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'dueDate') return new Date(a.dueDate) - new Date(b.dueDate);
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  return (
    <div className="list-wrap">
      <div className="list-toolbar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search assignments..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="toolbar-right">
          <div className="filter-tabs">
            {['All', 'Submitted', 'Pending', 'Late'].map(s => (
              <button
                key={s}
                className={`filter-tab ${filterStatus === s ? 'active' : ''} ${s !== 'All' ? 'tab-' + s.toLowerCase() : ''}`}
                onClick={() => setFilterStatus(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <select
            className="sort-select"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
          >
            <option value="createdAt">Newest First</option>
            <option value="dueDate">Due Date</option>
            <option value="title">Title A–Z</option>
          </select>
        </div>
      </div>

      <div className="list-count">{filtered.length} assignment{filtered.length !== 1 ? 's' : ''}</div>

      {filtered.length === 0 ? (
        <div className="list-empty">
          <span className="empty-icon">📭</span>
          <p>No assignments found</p>
          <span>Try adjusting your filters or add a new assignment</span>
        </div>
      ) : (
        <div className="assignment-grid">
          {filtered.map(a => {
            const s = STATUS_STYLES[a.status];
            const subColor = getSubjectColor(a.subject);
            const isOverdue = a.status !== 'Submitted' && new Date(a.dueDate) < new Date();
            return (
              <div key={a.id} className="assignment-card">
                <div className="card-accent" style={{ background: subColor }} />
                <div className="card-content">
                  <div className="card-top">
                    <span className="card-subject" style={{ color: subColor, background: subColor + '18' }}>
                      {a.subject}
                    </span>
                    <span className="card-status" style={{ color: s.color, background: s.bg }}>
                      {a.status}
                    </span>
                  </div>
                  <h3 className="card-title">{a.title}</h3>
                  <div className="card-due">
                    <span className="due-icon">📅</span>
                    <span className={`due-date ${isOverdue ? 'overdue' : ''}`}>
                      Due: {a.dueDate}
                      {isOverdue && <span className="overdue-tag">Overdue</span>}
                    </span>
                  </div>
                  <div className="card-actions">
                    <select
                      className="status-select"
                      value={a.status}
                      onChange={e => onStatusChange(a.id, e.target.value)}
                      style={{ borderColor: s.color + '60', color: s.color }}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Submitted">Submitted</option>
                      <option value="Late">Late</option>
                    </select>
                    <div className="card-btns">
                      <button className="card-btn edit" onClick={() => onEdit(a)} title="Edit">✏️</button>
                      <button className="card-btn delete" onClick={() => onDelete(a.id)} title="Delete">🗑️</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
