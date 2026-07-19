import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import './FreelancerPages.css';

export function Availability() {
  const [currentWeek, setCurrentWeek] = useState('Oct 23 - Oct 29, 2023');

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  // Mock data for grid
  const renderTimeSlots = () => {
    const slots = [];
    for (let i = 9; i <= 17; i++) {
      slots.push(
        <div key={i} style={{ display: 'flex', borderBottom: '1px solid var(--color-border)', height: '60px' }}>
          <div style={{ width: '60px', borderRight: '1px solid var(--color-border)', padding: '0.5rem', fontSize: '0.75rem', color: 'var(--color-text-muted)', textAlign: 'right' }}>
            {i > 12 ? `₹${i-12} PM` : i === 12 ? '12 PM' : `₹${i} AM`}
          </div>
          {days.map((day, idx) => {
            // Mock some booked/unavailable slots
            let bgColor = 'transparent';
            let cursor = 'pointer';
            let label = '';
            
            if (day === 'Tue' && i >= 10 && i <= 12) {
              bgColor = 'rgba(99, 102, 241, 0.15)';
              if (i === 10) label = 'TechCorp Mtg';
            } else if (day === 'Thu' && i >= 14 && i <= 16) {
              bgColor = 'var(--color-bg-subtle)';
              if (i === 14) label = 'Busy';
              cursor = 'not-allowed';
            } else if ((day === 'Sat' || day === 'Sun')) {
              bgColor = 'var(--color-bg-subtle)';
              cursor = 'not-allowed';
            }

            return (
              <div key={`₹${day}-${i}`} style={{ flex: 1, borderRight: '1px solid var(--color-border)', backgroundColor: bgColor, cursor: cursor, padding: '0.25rem', position: 'relative' }} className="calendar-slot">
                {label && (
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: day === 'Tue' ? 'var(--color-accent)' : 'var(--color-text-muted)', backgroundColor: bgColor === 'transparent' ? 'transparent' : 'rgba(255,255,255,0.5)', padding: '0.1rem 0.25rem', borderRadius: '4px' }}>
                    {label}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
    }
    return slots;
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Availability Scheduler</h1>
          <p className="page-subtitle">Manage your working hours and client meetings.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Button variant="outline" icon={<Settings size={18} />}>Booking Settings</Button>
          <Button variant="primary">Share Link</Button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '2rem', flex: 1 }}>
        {/* Left Sidebar - Upcoming & Requests */}
        <div style={{ width: '300px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Card>
            <CardHeader>
              <h3 style={{ fontSize: '1.125rem', margin: 0 }}>Booking Requests</h3>
            </CardHeader>
            <CardContent>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ padding: '1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 600 }}>Project Kickoff</span>
                    <Badge variant="warning">Pending</Badge>
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}><CalendarIcon size={14} /> Tomorrow, Oct 25</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={14} /> 10:00 AM - 11:00 AM</div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Button variant="outline" size="sm" fullWidth>Decline</Button>
                    <Button variant="primary" size="sm" fullWidth>Accept</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h3 style={{ fontSize: '1.125rem', margin: 0 }}>Upcoming Events</h3>
            </CardHeader>
            <CardContent>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ width: '4px', height: '40px', backgroundColor: 'var(--color-accent)', borderRadius: '4px' }}></div>
                  <div>
                    <div style={{ fontWeight: 600 }}>TechCorp Weekly Sync</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Today, 2:00 PM (1h)</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ width: '4px', height: '40px', backgroundColor: 'var(--color-success)', borderRadius: '4px' }}></div>
                  <div>
                    <div style={{ fontWeight: 600 }}>Code Review Session</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Tomorrow, 11:00 AM (45m)</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Calendar View */}
        <Card style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                <Button variant="ghost" size="sm" style={{ padding: '0.5rem' }}><ChevronLeft size={18} /></Button>
                <Button variant="ghost" size="sm" style={{ padding: '0.5rem' }}><ChevronRight size={18} /></Button>
              </div>
              <h2 style={{ fontSize: '1.25rem', margin: 0, fontWeight: 600 }}>{currentWeek}</h2>
            </div>
            <div style={{ display: 'flex', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', padding: '0.25rem' }}>
              <button style={{ padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg-surface)', boxShadow: 'var(--shadow-sm)', border: 'none', fontWeight: 500 }}>Week</button>
              <button style={{ padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'transparent', color: 'var(--color-text-muted)', border: 'none' }}>Month</button>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {/* Header Row */}
            <div style={{ display: 'flex', borderBottom: '1px solid var(--color-border)', position: 'sticky', top: 0, backgroundColor: 'var(--color-bg-surface)', zIndex: 10 }}>
              <div style={{ width: '60px', borderRight: '1px solid var(--color-border)' }}></div>
              {days.map((day, i) => (
                <div key={day} style={{ flex: 1, borderRight: '1px solid var(--color-border)', padding: '0.5rem', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-base)' }}>{day}</div>
                  <div style={{ fontSize: '1.25rem', color: i === 0 ? 'var(--color-primary)' : 'var(--color-text-muted)', fontWeight: i === 0 ? 700 : 400 }}>{23 + i}</div>
                </div>
              ))}
            </div>

            {/* Time Grid */}
            <div style={{ position: 'relative' }}>
              {renderTimeSlots()}
              {/* Current time indicator line mock */}
              <div style={{ position: 'absolute', left: '60px', right: 0, top: '150px', height: '2px', backgroundColor: 'var(--color-danger)', zIndex: 5 }}>
                <div style={{ position: 'absolute', left: '-6px', top: '-4px', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-danger)' }}></div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
