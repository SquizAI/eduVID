import React, { useState, useMemo } from 'react';
import type { Assignment, CalendarDay } from '../types';

interface CalendarProps {
  assignments: Assignment[];
  onAssignmentClick?: (assignment: Assignment) => void;
  onToggleComplete?: (assignmentId: string) => void;
  onDateClick?: (date: Date) => void;
}

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Subject color mapping
const SUBJECT_COLORS: Record<string, string> = {
  '7th_science': '#10b981', // green
  '7th_civics': '#3b82f6', // blue
  '7th_ela': '#8b5cf6', // purple
  '7th_math': '#f59e0b', // amber
  '9th_ela': '#ec4899', // pink
  '9th_history': '#6366f1', // indigo
  '9th_math': '#f97316', // orange
  '11th_civics': '#06b6d4', // cyan
  '11th_ela': '#a855f7', // violet
  '11th_math': '#eab308', // yellow
};

export const Calendar: React.FC<CalendarProps> = ({
  assignments,
  onAssignmentClick,
  onToggleComplete,
  onDateClick
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Generate calendar days for the current month
  const calendarDays = useMemo((): CalendarDay[] => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // First day of the month
    const firstDay = new Date(year, month, 1);
    const firstDayOfWeek = firstDay.getDay();

    // Last day of the month
    const lastDay = new Date(year, month + 1, 0);
    const lastDayOfMonth = lastDay.getDate();

    // Days from previous month
    const prevMonthDays = firstDayOfWeek;
    const prevMonthLastDay = new Date(year, month, 0).getDate();

    // Days from next month to fill the grid
    const totalDays = Math.ceil((prevMonthDays + lastDayOfMonth) / 7) * 7;
    const nextMonthDays = totalDays - prevMonthDays - lastDayOfMonth;

    const days: CalendarDay[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Previous month days
    for (let i = prevMonthDays - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthLastDay - i);
      date.setHours(0, 0, 0, 0);
      days.push({
        date,
        assignments: getAssignmentsForDate(date),
        isCurrentMonth: false,
        isToday: date.getTime() === today.getTime()
      });
    }

    // Current month days
    for (let i = 1; i <= lastDayOfMonth; i++) {
      const date = new Date(year, month, i);
      date.setHours(0, 0, 0, 0);
      days.push({
        date,
        assignments: getAssignmentsForDate(date),
        isCurrentMonth: true,
        isToday: date.getTime() === today.getTime()
      });
    }

    // Next month days
    for (let i = 1; i <= nextMonthDays; i++) {
      const date = new Date(year, month + 1, i);
      date.setHours(0, 0, 0, 0);
      days.push({
        date,
        assignments: getAssignmentsForDate(date),
        isCurrentMonth: false,
        isToday: date.getTime() === today.getTime()
      });
    }

    return days;
  }, [currentDate, assignments]);

  const getAssignmentsForDate = (date: Date): Assignment[] => {
    return assignments.filter(assignment => {
      const assignmentDate = new Date(assignment.dueDate);
      assignmentDate.setHours(0, 0, 0, 0);
      return assignmentDate.getTime() === date.getTime();
    });
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleDayClick = (day: CalendarDay) => {
    setSelectedDate(day.date);
    if (onDateClick) {
      onDateClick(day.date);
    }
  };

  const selectedDayAssignments = selectedDate
    ? getAssignmentsForDate(selectedDate)
    : [];

  return (
    <div className="calendar-container" style={{
      display: 'flex',
      gap: '2rem',
      padding: '1.5rem',
      backgroundColor: '#f9fafb',
      borderRadius: '12px',
      minHeight: '600px'
    }}>
      {/* Calendar Grid */}
      <div style={{ flex: 1 }}>
        {/* Calendar Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem'
        }}>
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: '#111827',
            margin: 0
          }}>
            {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={handlePrevMonth}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: 'white',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              ← Prev
            </button>
            <button
              onClick={handleToday}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              Today
            </button>
            <button
              onClick={handleNextMonth}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: 'white',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              Next →
            </button>
          </div>
        </div>

        {/* Days of Week */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '4px',
          marginBottom: '4px'
        }}>
          {DAYS_OF_WEEK.map(day => (
            <div
              key={day}
              style={{
                padding: '0.75rem',
                textAlign: 'center',
                fontWeight: '600',
                color: '#6b7280',
                fontSize: '0.875rem'
              }}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '4px'
        }}>
          {calendarDays.map((day, index) => (
            <div
              key={index}
              onClick={() => handleDayClick(day)}
              style={{
                minHeight: '100px',
                padding: '0.5rem',
                backgroundColor: day.isToday
                  ? '#dbeafe'
                  : day.isCurrentMonth
                    ? 'white'
                    : '#f3f4f6',
                border: day.isToday
                  ? '2px solid #3b82f6'
                  : selectedDate?.getTime() === day.date.getTime()
                    ? '2px solid #6366f1'
                    : '1px solid #e5e7eb',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                opacity: day.isCurrentMonth ? 1 : 0.5
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = day.isToday ? '#bfdbfe' : '#f9fafb';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = day.isToday
                  ? '#dbeafe'
                  : day.isCurrentMonth
                    ? 'white'
                    : '#f3f4f6';
              }}
            >
              <div style={{
                fontWeight: day.isToday ? 'bold' : '500',
                color: day.isCurrentMonth ? '#111827' : '#9ca3af',
                marginBottom: '0.25rem',
                fontSize: '0.875rem'
              }}>
                {day.date.getDate()}
              </div>

              {/* Assignment indicators */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {day.assignments.slice(0, 3).map(assignment => (
                  <div
                    key={assignment.id}
                    style={{
                      fontSize: '0.75rem',
                      padding: '2px 4px',
                      backgroundColor: SUBJECT_COLORS[assignment.subject] || '#6b7280',
                      color: 'white',
                      borderRadius: '3px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      opacity: assignment.completed ? 0.5 : 1,
                      textDecoration: assignment.completed ? 'line-through' : 'none'
                    }}
                    title={assignment.title}
                  >
                    {assignment.title}
                  </div>
                ))}
                {day.assignments.length > 3 && (
                  <div style={{
                    fontSize: '0.7rem',
                    color: '#6b7280',
                    textAlign: 'center',
                    marginTop: '2px'
                  }}>
                    +{day.assignments.length - 3} more
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Assignment Details Sidebar */}
      <div style={{
        width: '350px',
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '1.5rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        maxHeight: '80vh',
        overflowY: 'auto'
      }}>
        {selectedDate ? (
          <>
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: 'bold',
              marginBottom: '1rem',
              color: '#111827'
            }}>
              {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              })}
            </h3>

            {selectedDayAssignments.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {selectedDayAssignments.map(assignment => (
                  <div
                    key={assignment.id}
                    style={{
                      padding: '1rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      borderLeft: `4px solid ${SUBJECT_COLORS[assignment.subject] || '#6b7280'}`,
                      cursor: onAssignmentClick ? 'pointer' : 'default',
                      transition: 'all 0.2s'
                    }}
                    onClick={() => onAssignmentClick?.(assignment)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#f9fafb';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '0.5rem'
                    }}>
                      <h4 style={{
                        fontSize: '1rem',
                        fontWeight: '600',
                        margin: 0,
                        color: '#111827',
                        textDecoration: assignment.completed ? 'line-through' : 'none'
                      }}>
                        {assignment.title}
                      </h4>
                      {onToggleComplete && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleComplete(assignment.id);
                          }}
                          style={{
                            padding: '0.25rem 0.5rem',
                            fontSize: '0.75rem',
                            backgroundColor: assignment.completed ? '#10b981' : '#e5e7eb',
                            color: assignment.completed ? 'white' : '#6b7280',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontWeight: '500'
                          }}
                        >
                          {assignment.completed ? '✓ Done' : 'Mark Done'}
                        </button>
                      )}
                    </div>

                    <div style={{
                      fontSize: '0.875rem',
                      color: '#6b7280',
                      marginBottom: '0.5rem'
                    }}>
                      {assignment.subject.replace('_', ' ').toUpperCase()} • Lesson {assignment.lessonCode}
                    </div>

                    {assignment.description && (
                      <p style={{
                        fontSize: '0.875rem',
                        color: '#4b5563',
                        margin: '0.5rem 0'
                      }}>
                        {assignment.description}
                      </p>
                    )}

                    {assignment.objectives.length > 0 && (
                      <div style={{ marginTop: '0.75rem' }}>
                        <div style={{
                          fontSize: '0.75rem',
                          fontWeight: '600',
                          color: '#6b7280',
                          marginBottom: '0.25rem'
                        }}>
                          Objectives:
                        </div>
                        <ul style={{
                          margin: 0,
                          paddingLeft: '1.25rem',
                          fontSize: '0.8125rem',
                          color: '#4b5563'
                        }}>
                          {assignment.objectives.slice(0, 2).map((obj, idx) => (
                            <li key={idx}>{obj}</li>
                          ))}
                          {assignment.objectives.length > 2 && (
                            <li style={{ color: '#9ca3af', fontStyle: 'italic' }}>
                              +{assignment.objectives.length - 2} more objectives
                            </li>
                          )}
                        </ul>
                      </div>
                    )}

                    <div style={{
                      marginTop: '0.75rem',
                      fontSize: '0.75rem',
                      color: '#9ca3af'
                    }}>
                      Standards: {assignment.standardCodes.join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '2rem',
                color: '#9ca3af'
              }}>
                <p>No assignments due on this date</p>
              </div>
            )}
          </>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '2rem',
            color: '#9ca3af'
          }}>
            <p>Select a date to view assignments</p>
          </div>
        )}
      </div>
    </div>
  );
};
