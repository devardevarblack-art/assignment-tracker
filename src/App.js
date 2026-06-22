import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Dashboard from './components/Dashboard';
import AssignmentForm from './components/AssignmentForm';
import AssignmentList from './components/AssignmentList';
import SubjectFilter from './components/SubjectFilter';
import { api } from './api';
import './App.css';

export default function App() {
  const [subjects, setSubjects] = useState([]);     // [{id, name}]
  const [assignments, setAssignments] = useState([]);
  const [stats, setStats] = useState({ total: 0, submitted: 0, pending: 0, late: 0 });
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const subjectNames = useMemo(() => subjects.map(s => s.name), [subjects]);

  const loadAll = useCallback(async () => {
    try {
      setError(null);
      const [subs, asg, st] = await Promise.all([
        api.getSubjects(),
        api.getAssignments(),
        api.getStats(),
      ]);
      setSubjects(subs);
      setAssignments(asg);
      setStats(st);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  // Refetch list when filter changes (server-side filtering)
  useEffect(() => {
    api.getAssignments(selectedSubject).then(setAssignments).catch(err => setError(err.message));
  }, [selectedSubject]);

  const refreshStats = async () => {
    try { setStats(await api.getStats()); } catch (err) { setError(err.message); }
  };

  const handleAddAssignment = async (formData) => {
    try {
      const subjectObj = subjects.find(s => s.name === formData.subject);
      const payload = {
        title: formData.title,
        subject_id: subjectObj?.id,
        due_date: formData.dueDate,
        status: formData.status,
      };
      if (editingAssignment) {
        await api.updateAssignment(editingAssignment.id, payload);
        setEditingAssignment(null);
      } else {
        await api.addAssignment(payload);
      }
      setShowForm(false);
      const fresh = await api.getAssignments(selectedSubject);
      setAssignments(fresh);
      await refreshStats();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.updateStatus(id, status);
      setAssignments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
      await refreshStats();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteAssignment(id);
      setAssignments(prev => prev.filter(a => a.id !== id));
      await refreshStats();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (assignment) => {
    setEditingAssignment(assignment);
    setShowForm(true);
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading-screen">
          <div className="spinner" />
          <p>Connecting to database…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">📚</span>
            <div>
              <h1 className="logo-title">AssignTrack</h1>
              <p className="logo-sub">College Assignment Tracker</p>
            </div>
          </div>
          <nav className="nav">
            {['dashboard', 'assignments'].map(tab => (
              <button
                key={tab}
                className={`nav-btn ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
          <button className="btn-add" onClick={() => { setEditingAssignment(null); setShowForm(true); }}>
            + New Assignment
          </button>
        </div>
      </header>

      {error && (
        <div className="api-error">
          ⚠️ {error} — backend (http://localhost:5000) இயங்குதா checked பண்ணுங்க.
          <button onClick={loadAll}>Retry</button>
        </div>
      )}

      <main className="main">
        {activeTab === 'dashboard' && (
          <Dashboard stats={stats} assignments={assignments} subjects={subjectNames} />
        )}
        {activeTab === 'assignments' && (
          <div className="assignments-page">
            <SubjectFilter
              subjects={subjectNames}
              selected={selectedSubject}
              onChange={setSelectedSubject}
              counts={assignments}
            />
            <AssignmentList
              assignments={assignments}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
              onEdit={handleEdit}
            />
          </div>
        )}
      </main>

      {showForm && (
        <AssignmentForm
          subjects={subjectNames}
          initialData={editingAssignment}
          onSubmit={handleAddAssignment}
          onClose={() => { setShowForm(false); setEditingAssignment(null); }}
        />
      )}
    </div>
  );
}
