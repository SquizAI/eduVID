import React, { useState, useEffect } from 'react';
import { Calendar } from './Calendar';
import { AssignmentManager } from './AssignmentManager';
import type { Assignment } from '../types';

// Import all subject JSON data
import civics7 from '../FL_standard_json/7th_civics.json';
import ela7 from '../FL_standard_json/7th_ela.json';
import math7 from '../FL_standard_json/7th_math.json';
import science7 from '../FL_standard_json/7th_science.json';
import ela9 from '../FL_standard_json/9th_ela.json';
import history9 from '../FL_standard_json/9th_history.json';
import math9 from '../FL_standard_json/9th_math.json';
import civics11 from '../FL_standard_json/11th_civics.json';
import ela11 from '../FL_standard_json/11th_ela.json';
import math11 from '../FL_standard_json/11th_math.json';

const ALL_LESSONS = {
  '7th_civics': civics7['7th_civics'],
  '7th_ela': ela7['7th_ela'],
  '7th_math': math7['7th_math'],
  '7th_science': science7['7th_science'],
  '9th_ela': ela9['9th_ela'],
  '9th_history': history9['9th_history'],
  '9th_math': math9['9th_math'],
  '11th_civics': civics11['11th_civics'],
  '11th_ela': ela11['11th_ela'],
  '11th_math': math11['11th_math'],
};

export const CalendarView: React.FC = () => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [viewMode, setViewMode] = useState<'student' | 'teacher'>('student');

  // Load assignments from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('eduVid-assignments');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Convert date strings back to Date objects
        const assignmentsWithDates = parsed.map((a: any) => ({
          ...a,
          dueDate: new Date(a.dueDate),
          assignedDate: a.assignedDate ? new Date(a.assignedDate) : undefined
        }));
        setAssignments(assignmentsWithDates);
      }
    } catch (error) {
      console.error('Error loading assignments:', error);
    }
  }, []);

  // Save assignments to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('eduVid-assignments', JSON.stringify(assignments));
    } catch (error) {
      console.error('Error saving assignments:', error);
    }
  }, [assignments]);

  const handleSaveAssignment = (assignment: Assignment) => {
    if (editingAssignment) {
      // Update existing assignment
      setAssignments(prev =>
        prev.map(a => a.id === assignment.id ? assignment : a)
      );
    } else {
      // Add new assignment
      setAssignments(prev => [...prev, assignment]);
    }
    setIsManagerOpen(false);
    setEditingAssignment(null);
  };

  const handleEditAssignment = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setIsManagerOpen(true);
  };

  const handleDeleteAssignment = (assignmentId: string) => {
    if (confirm('Are you sure you want to delete this assignment?')) {
      setAssignments(prev => prev.filter(a => a.id !== assignmentId));
      setSelectedAssignment(null);
    }
  };

  const handleToggleComplete = (assignmentId: string) => {
    setAssignments(prev =>
      prev.map(a =>
        a.id === assignmentId
          ? { ...a, completed: !a.completed }
          : a
      )
    );
  };

  const handleAssignmentClick = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
  };

  const upcomingAssignments = assignments
    .filter(a => !a.completed && new Date(a.dueDate) >= new Date())
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5);

  const overdueAssignments = assignments
    .filter(a => !a.completed && new Date(a.dueDate) < new Date())
    .sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime());

  const completedCount = assignments.filter(a => a.completed).length;
  const totalCount = assignments.length;

  return (
    <div style={{
      padding: '2rem',
      maxWidth: '1600px',
      margin: '0 auto'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <div>
          <h1 style={{
            fontSize: '2rem',
            fontWeight: 'bold',
            color: '#111827',
            margin: 0,
            marginBottom: '0.5rem'
          }}>
            Student Assignment Calendar
          </h1>
          <p style={{
            color: '#6b7280',
            margin: 0
          }}>
            Track your assignments and due dates
          </p>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {/* View Mode Toggle */}
          <div style={{
            display: 'flex',
            backgroundColor: '#f3f4f6',
            borderRadius: '8px',
            padding: '4px'
          }}>
            <button
              onClick={() => setViewMode('student')}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: viewMode === 'student' ? 'white' : 'transparent',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: viewMode === 'student' ? '600' : '400',
                color: viewMode === 'student' ? '#111827' : '#6b7280',
                transition: 'all 0.2s'
              }}
            >
              Student View
            </button>
            <button
              onClick={() => setViewMode('teacher')}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: viewMode === 'teacher' ? 'white' : 'transparent',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: viewMode === 'teacher' ? '600' : '400',
                color: viewMode === 'teacher' ? '#111827' : '#6b7280',
                transition: 'all 0.2s'
              }}
            >
              Teacher View
            </button>
          </div>

          {/* Add Assignment Button (Teacher View Only) */}
          {viewMode === 'teacher' && (
            <button
              onClick={() => {
                setEditingAssignment(null);
                setIsManagerOpen(true);
              }}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <span style={{ fontSize: '1.25rem' }}>+</span>
              New Assignment
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div style={{
          padding: '1.5rem',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
            Total Assignments
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827' }}>
            {totalCount}
          </div>
        </div>

        <div style={{
          padding: '1.5rem',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
            Completed
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>
            {completedCount}
          </div>
        </div>

        <div style={{
          padding: '1.5rem',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
            Overdue
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ef4444' }}>
            {overdueAssignments.length}
          </div>
        </div>

        <div style={{
          padding: '1.5rem',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
            Completion Rate
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>
            {totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%
          </div>
        </div>
      </div>

      {/* Overdue Assignments Alert */}
      {overdueAssignments.length > 0 && (
        <div style={{
          padding: '1rem',
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '8px',
          marginBottom: '2rem'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#991b1b',
            fontWeight: '600',
            marginBottom: '0.5rem'
          }}>
            <span style={{ fontSize: '1.25rem' }}>⚠️</span>
            You have {overdueAssignments.length} overdue assignment{overdueAssignments.length !== 1 ? 's' : ''}
          </div>
          <ul style={{ margin: '0.5rem 0 0 1.5rem', padding: 0, color: '#7f1d1d' }}>
            {overdueAssignments.slice(0, 3).map(a => (
              <li key={a.id}>
                {a.title} - Due {new Date(a.dueDate).toLocaleDateString()}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Main Calendar */}
      <Calendar
        assignments={assignments}
        onAssignmentClick={handleAssignmentClick}
        onToggleComplete={handleToggleComplete}
      />

      {/* Upcoming Assignments Sidebar */}
      {upcomingAssignments.length > 0 && (
        <div style={{
          marginTop: '2rem',
          padding: '1.5rem',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{
            fontSize: '1.25rem',
            fontWeight: 'bold',
            marginBottom: '1rem',
            color: '#111827'
          }}>
            Upcoming Assignments
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {upcomingAssignments.map(assignment => (
              <div
                key={assignment.id}
                style={{
                  padding: '1rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer'
                }}
                onClick={() => handleAssignmentClick(assignment)}
              >
                <div>
                  <div style={{ fontWeight: '600', color: '#111827', marginBottom: '0.25rem' }}>
                    {assignment.title}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    Due {new Date(assignment.dueDate).toLocaleDateString()}
                  </div>
                </div>
                {viewMode === 'teacher' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditAssignment(assignment);
                    }}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#f3f4f6',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      fontWeight: '500'
                    }}
                  >
                    Edit
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Assignment Manager Modal */}
      {isManagerOpen && (
        <AssignmentManager
          onSave={handleSaveAssignment}
          onCancel={() => {
            setIsManagerOpen(false);
            setEditingAssignment(null);
          }}
          editingAssignment={editingAssignment}
          availableLessons={ALL_LESSONS}
        />
      )}

      {/* Assignment Detail Modal */}
      {selectedAssignment && viewMode === 'teacher' && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999
          }}
          onClick={() => setSelectedAssignment(null)}
        >
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '2rem',
              maxWidth: '500px',
              width: '90%'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginBottom: '1rem' }}>Assignment Actions</h3>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                onClick={() => {
                  handleEditAssignment(selectedAssignment);
                  setSelectedAssignment(null);
                }}
                style={{
                  flex: 1,
                  padding: '0.75rem',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Edit
              </button>
              <button
                onClick={() => handleDeleteAssignment(selectedAssignment.id)}
                style={{
                  flex: 1,
                  padding: '0.75rem',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Delete
              </button>
              <button
                onClick={() => setSelectedAssignment(null)}
                style={{
                  flex: 1,
                  padding: '0.75rem',
                  backgroundColor: '#f3f4f6',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
