-- ============================================================
--  College Assignment Tracker  –  MySQL Schema
--  Run this in your MySQL client or phpMyAdmin
-- ============================================================

CREATE DATABASE IF NOT EXISTS assignment_tracker
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE assignment_tracker;

-- -----------------------------------------------
--  Subjects Table
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS subjects (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO subjects (name) VALUES
  ('Mathematics'), ('Physics'), ('Chemistry'),
  ('Computer Science'), ('English'), ('History'),
  ('Economics'), ('Biology');

-- -----------------------------------------------
--  Assignments Table
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS assignments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  title      VARCHAR(255)  NOT NULL,
  subject_id INT           NOT NULL,
  due_date   DATE          NOT NULL,
  status     ENUM('Pending','Submitted','Late') DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
);

-- -----------------------------------------------
--  Sample Data
-- -----------------------------------------------
INSERT INTO assignments (title, subject_id, due_date, status) VALUES
  ('Calculus Problem Set 3',        1, '2026-06-10', 'Submitted'),
  ('Quantum Mechanics Lab Report',  2, '2026-06-15', 'Late'),
  ('Organic Chemistry Reactions',   3, '2026-06-20', 'Pending'),
  ('Data Structures Assignment',    4, '2026-06-18', 'Pending'),
  ('Essay: Modern Literature',      5, '2026-06-12', 'Submitted'),
  ('Industrial Revolution Report',  6, '2026-06-08', 'Late'),
  ('Microeconomics Case Study',     7, '2026-06-25', 'Pending'),
  ('Cell Biology Research Paper',   8, '2026-06-22', 'Submitted');

-- -----------------------------------------------
--  Useful Queries
-- -----------------------------------------------

-- Dashboard stats
SELECT
  COUNT(*)                                          AS total,
  SUM(status = 'Submitted')                         AS submitted,
  SUM(status = 'Pending')                           AS pending,
  SUM(status = 'Late')                              AS late,
  ROUND(SUM(status='Submitted') / COUNT(*) * 100,1) AS completion_pct
FROM assignments;

-- All assignments with subject name
SELECT a.id, a.title, s.name AS subject, a.due_date, a.status, a.created_at
FROM assignments a
JOIN subjects s ON a.subject_id = s.id
ORDER BY a.created_at DESC;

-- Filter by subject
SELECT a.id, a.title, a.due_date, a.status
FROM assignments a
JOIN subjects s ON a.subject_id = s.id
WHERE s.name = 'Computer Science';

-- Late / overdue pending assignments
SELECT a.title, s.name AS subject, a.due_date
FROM assignments a
JOIN subjects s ON a.subject_id = s.id
WHERE a.status = 'Pending' AND a.due_date < CURDATE()
ORDER BY a.due_date;
