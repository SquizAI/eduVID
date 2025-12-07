import React, { useState, useEffect } from 'react';
import type { Assignment } from '../types';

interface AssignmentManagerProps {
  onSave: (assignment: Assignment) => void;
  onCancel: () => void;
  editingAssignment?: Assignment | null;
  availableLessons: Record<string, any>; // JSON data from all subjects
}

interface LessonOption {
  subject: string;
  lessonCode: string;
  title: string;
  objectives: string[];
  standards: string;
}

export const AssignmentManager: React.FC<AssignmentManagerProps> = ({
  onSave,
  onCancel,
  editingAssignment,
  availableLessons
}) => {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedLesson, setSelectedLesson] = useState('');
  const [description, setDescription] = useState('');

  const [lessonOptions, setLessonOptions] = useState<LessonOption[]>([]);

  useEffect(() => {
    // Parse available lessons from JSON data
    const options: LessonOption[] = [];

    Object.keys(availableLessons).forEach(subjectKey => {
      const subjectData = availableLessons[subjectKey];
      if (typeof subjectData === 'object' && subjectData !== null) {
        Object.keys(subjectData).forEach(lessonKey => {
          const lesson = subjectData[lessonKey];
          if (lesson && typeof lesson === 'object') {
            options.push({
              subject: subjectKey,
              lessonCode: lessonKey,
              title: lesson.title || `Lesson ${lessonKey}`,
              objectives: lesson.objectives || [],
              standards: lesson.standards || ''
            });
          }
        });
      }
    });

    setLessonOptions(options);
  }, [availableLessons]);

  useEffect(() => {
    if (editingAssignment) {
      setTitle(editingAssignment.title);
      setDueDate(new Date(editingAssignment.dueDate).toISOString().split('T')[0]);
      setSelectedSubject(editingAssignment.subject);
      setSelectedLesson(editingAssignment.lessonCode);
      setDescription(editingAssignment.description || '');
    }
  }, [editingAssignment]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedLessonData = lessonOptions.find(
      l => l.subject === selectedSubject && l.lessonCode === selectedLesson
    );

    if (!selectedLessonData) {
      alert('Please select a valid subject and lesson');
      return;
    }

    const assignment: Assignment = {
      id: editingAssignment?.id || crypto.randomUUID(),
      title: title || `${selectedSubject.replace('_', ' ').toUpperCase()} - Lesson ${selectedLesson}`,
      dueDate: new Date(dueDate),
      subject: selectedSubject,
      lessonCode: selectedLesson,
      objectives: selectedLessonData.objectives,
      standardCodes: [selectedLessonData.standards],
      description,
      completed: editingAssignment?.completed || false,
      assignedDate: editingAssignment?.assignedDate || new Date()
    };

    onSave(assignment);
  };

  const filteredLessons = lessonOptions.filter(l => l.subject === selectedSubject);

  const selectedLessonData = lessonOptions.find(
    l => l.subject === selectedSubject && l.lessonCode === selectedLesson
  );

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '2rem',
        maxWidth: '600px',
        width: '90%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          marginBottom: '1.5rem',
          color: '#111827'
        }}>
          {editingAssignment ? 'Edit Assignment' : 'Create New Assignment'}
        </h2>

        <form onSubmit={handleSubmit}>
          {/* Subject Selection */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Subject *
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                setSelectedLesson(''); // Reset lesson when subject changes
              }}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '1rem'
              }}
            >
              <option value="">Select a subject...</option>
              {[...new Set(lessonOptions.map(l => l.subject))].map(subject => (
                <option key={subject} value={subject}>
                  {subject.replace('_', ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          {/* Lesson Selection */}
          {selectedSubject && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Lesson *
              </label>
              <select
                value={selectedLesson}
                onChange={(e) => setSelectedLesson(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '1rem'
                }}
              >
                <option value="">Select a lesson...</option>
                {filteredLessons.map(lesson => (
                  <option key={`${lesson.subject}-${lesson.lessonCode}`} value={lesson.lessonCode}>
                    {lesson.lessonCode} - {lesson.title || `Lesson ${lesson.lessonCode}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Assignment Title */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Assignment Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                selectedSubject && selectedLesson
                  ? `${selectedSubject.replace('_', ' ').toUpperCase()} - Lesson ${selectedLesson}`
                  : 'Enter custom title (optional)'
              }
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '1rem'
              }}
            />
            <small style={{ color: '#6b7280', fontSize: '0.75rem' }}>
              Leave blank to use default title
            </small>
          </div>

          {/* Due Date */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Due Date *
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '1rem'
              }}
            />
          </div>

          {/* Description */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add additional instructions or notes for students..."
              rows={3}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '1rem',
                resize: 'vertical'
              }}
            />
          </div>

          {/* Lesson Preview */}
          {selectedLessonData && (
            <div style={{
              padding: '1rem',
              backgroundColor: '#f9fafb',
              borderRadius: '8px',
              marginBottom: '1.5rem'
            }}>
              <h4 style={{
                fontSize: '0.875rem',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Lesson Preview
              </h4>
              <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                <strong>Standard:</strong> {selectedLessonData.standards}
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>
                <strong>Objectives:</strong>
                <ul style={{ margin: '0.25rem 0 0 1rem', padding: 0 }}>
                  {selectedLessonData.objectives.slice(0, 3).map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                  {selectedLessonData.objectives.length > 3 && (
                    <li style={{ fontStyle: 'italic' }}>
                      +{selectedLessonData.objectives.length - 3} more objectives
                    </li>
                  )}
                </ul>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            gap: '1rem',
            justifyContent: 'flex-end'
          }}>
            <button
              type="button"
              onClick={onCancel}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: 'white',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '1rem'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '1rem'
              }}
            >
              {editingAssignment ? 'Update Assignment' : 'Create Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
