import React, { useState, useEffect } from 'react';
import './AssignmentForm.css';

export default function AssignmentForm({ subjects, initialData, onSubmit, onClose }) {
  const [form, setForm] = useState({
    title: '', subject: subjects[0], dueDate: '', status: 'Pending'
  });

  useEffect(() => {
    if (initialData) {
      setForm({ title: initialData.title, subject: initialData.subject, dueDate: initialData.dueDate, status: initialData.status });
    }
  }, [initialData]);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = () => {
    if (!form.title.trim() || !form.dueDate) return;
    onSubmit(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{initialData ? 'Edit Assignment' : 'New Assignment'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="form-body">
          <div className="form-group">
            <label className="form-label">Assignment Title *</label>
            <input
              className="form-input"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Calculus Problem Set 4"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Subject *</label>
              <select className="form-input" name="subject" value={form.subject} onChange={handleChange}>
                {subjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Due Date *</label>
              <input className="form-input" type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <div className="status-options">
              {['Pending', 'Submitted', 'Late'].map(s => (
                <label key={s} className={`status-opt ${form.status === s ? 'selected' : ''} status-${s.toLowerCase()}`}>
                  <input type="radio" name="status" value={s} checked={form.status === s} onChange={handleChange} hidden />
                  <span className="opt-dot" />
                  {s}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button
            className="btn-submit"
            onClick={handleSubmit}
            disabled={!form.title.trim() || !form.dueDate}
          >
            {initialData ? 'Save Changes' : 'Add Assignment'}
          </button>
        </div>
      </div>
    </div>
  );
}
