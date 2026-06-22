import React from 'react';
import './SubjectFilter.css';

const SUBJECT_COLORS = [
  '#6c63ff','#22c55e','#f59e0b','#3b82f6','#ec4899','#14b8a6','#f97316','#8b5cf6'
];

export default function SubjectFilter({ subjects, selected, onChange, counts }) {
  const getCount = (subject) =>
    subject === 'All' ? counts.length : counts.filter(a => a.subject === subject).length;

  return (
    <div className="filter-bar">
      <span className="filter-label">Filter by Subject</span>
      <div className="filter-scroll">
        {['All', ...subjects].map((s, i) => {
          const color = i === 0 ? '#6c63ff' : SUBJECT_COLORS[(i - 1) % SUBJECT_COLORS.length];
          const count = getCount(s);
          const isActive = selected === s;
          return (
            <button
              key={s}
              className={`subject-chip ${isActive ? 'active' : ''}`}
              style={isActive ? { borderColor: color, color, background: color + '15' } : {}}
              onClick={() => onChange(s)}
            >
              {isActive && <span className="chip-dot" style={{ background: color }} />}
              {s}
              {count > 0 && <span className="chip-count" style={isActive ? { background: color, color: '#fff' } : {}}>{count}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
