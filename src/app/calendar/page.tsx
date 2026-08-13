"use client";

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Calendar, Clock } from 'lucide-react';
import EditEventModal from '@/components/EditEventModal';
import { EventManager } from '@/components/ui/event-manager';
import { Suspense } from 'react';

function CalendarContent() {
  const searchParams = useSearchParams();
  const selectedDate = searchParams.get('date'); 
  const view = searchParams.get('view') || 'calendar';
  
  const [events, setEvents] = useState<any[]>([]);
  const [managerEvents, setManagerEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingEvent, setEditingEvent] = useState<any | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch('/api/calendar')
      .then(res => res.json())
      .then(data => {
        if (data.events) {
          // Map to EventManager format
          const mappedForManager = data.events.map((ev: any) => {
            let colorName = 'blue';
            if (ev.color === '#D35400') colorName = 'orange';
            if (ev.color === '#20D5A5') colorName = 'green';
            if (ev.color === '#27AE60') colorName = 'green';

            // Ensure valid dates and handle timezone shifts for all-day events
            const start = ev.startTime.includes('T') ? new Date(ev.startTime) : new Date(ev.startTime + 'T00:00:00');
            let end = new Date(ev.endTime || ev.startTime);
            if (!ev.endTime?.includes('T') && !ev.startTime?.includes('T')) {
              end = new Date((ev.endTime || ev.startTime) + 'T00:00:00');
            }
            
            return {
              id: ev.id,
              title: ev.title,
              description: ev.description || '',
              startTime: start,
              endTime: end,
              color: colorName,
              category: 'Personal',
              tags: []
            };
          });

          let filtered = data.events;
          if (selectedDate) {
            filtered = data.events.filter((ev: any) => isDateInRange(selectedDate, ev));
          }
          setEvents(filtered);
          setManagerEvents(mappedForManager);
        }
      })
      .finally(() => setLoading(false));
  }, [selectedDate]);

  const isDateInRange = (dateStr: string, ev: any) => {
    if (!ev.date) return false;
    const start = new Date(ev.date).getTime();
    const current = new Date(dateStr).getTime();
    const spanMs = (ev.span || 1) * 86400000;
    // Add timezone offset safety buffer (approx 12 hours) to avoid edge cases
    return current >= start - 43200000 && current < start + spanMs + 43200000;
  }

  const formatTime = (isoString?: string) => {
    if (!isoString) return 'All Day';
    if (!isoString.includes('T')) return 'All Day';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSave = (updatedEvent: any) => {
    setEvents(events.map(ev => ev.id === updatedEvent.id ? { ...ev, ...updatedEvent } : ev));
    setEditingEvent(null);
  };

  return (
    <div className="bg-[#121214] text-zinc-100 flex flex-col font-sans transition-all duration-300 relative z-10 w-full max-w-full">
      <main className="flex-1 p-4 md:p-6 max-w-5xl mx-auto w-full animate-in fade-in duration-500">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Calendar className="w-8 h-8 text-teal-400" />
            <h1 className="text-3xl font-bold tracking-tight uppercase">
              {view === 'calendar' ? 'FULL CALENDAR' : (selectedDate ? `SCHEDULE FOR ${selectedDate}` : 'UPCOMING SCHEDULE')}
            </h1>
          </div>
        </div>

        {view === 'calendar' && (
          <div className="w-full">
            {loading ? (
              <div className="text-zinc-500 font-mono text-sm animate-pulse flex h-64 items-center justify-center card p-6 bg-[#1c1c1e]/50 border-[#2c2c2e]">
                SYNCING WITH GOOGLE CALENDAR...
              </div>
            ) : (
              <EventManager 
                events={managerEvents} 
                defaultView="month"
                onEventUpdate={async (id, updatedEvent) => {
                  try {
                    await fetch('/api/calendar', {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        id,
                        title: updatedEvent.title,
                        startTime: updatedEvent.startTime?.toISOString(),
                        endTime: updatedEvent.endTime?.toISOString(),
                      })
                    });
                    // Refresh data
                    setManagerEvents(prev => prev.map(e => e.id === id ? { ...e, ...updatedEvent } : e));
                  } catch (e) {
                    console.error("Failed to update event", e);
                  }
                }}
                onEventCreate={async (newEvent) => {
                  try {
                    const res = await fetch('/api/calendar', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: newEvent.title,
                        description: newEvent.description,
                        startTime: newEvent.startTime?.toISOString(),
                        endTime: newEvent.endTime?.toISOString(),
                        color: newEvent.color
                      })
                    });
                    const data = await res.json();
                    if (data.success) {
                      // Update local state with the real ID from Google Calendar
                      const createdEvent = {
                        ...newEvent,
                        id: data.event.id
                      };
                      setManagerEvents(prev => [...prev, createdEvent]);
                    } else {
                      console.error("Failed to create event:", data.error);
                    }
                  } catch (e) {
                    console.error("Failed to create event", e);
                  }
                }}
              />
            )}
          </div>
        )}

        {view === 'timeline' && (
          <>
            {loading ? (
          <div className="text-zinc-500 font-mono text-sm animate-pulse">SYNCING WITH COMM-SAT...</div>
        ) : events.length === 0 ? (
          <div className="text-zinc-500 font-mono text-sm">NO EVENTS FOUND FOR THIS CYCLE.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {events.map(ev => (
              <div 
                key={ev.id} 
                onClick={() => setEditingEvent(ev)}
                className="bg-[#1c1c1e] border border-[#2c2c2e] hover:border-[#3f3f46] rounded-xl p-5 cursor-pointer transition-all hover:scale-[1.02] shadow-lg group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-current opacity-[0.02] rounded-full blur-2xl group-hover:opacity-[0.05] transition-opacity" style={{ color: ev.color }} />
                
                <div className="flex justify-between items-start mb-3">
                  <div className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded border" 
                       style={{ borderColor: `${ev.color}40`, backgroundColor: `${ev.color}10`, color: ev.color }}>
                    {ev.type === 'multiday' ? 'MULTI-DAY EVENT' : 'STANDARD EVENT'}
                  </div>
                </div>
                
                <h3 className="text-lg font-medium text-zinc-100 mb-4">{ev.title}</h3>
                
                <div className="flex items-center gap-4 text-sm font-mono text-zinc-400 mt-auto">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {formatTime(ev.startTime)}
                  </div>
                  {ev.endTime && ev.endTime !== ev.startTime && (
                    <div className="flex items-center gap-1.5 text-zinc-500">
                      - {formatTime(ev.endTime)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
            )}
          </>
        )}
      </main>

      {editingEvent && (
        <EditEventModal 
          event={editingEvent} 
          onClose={() => setEditingEvent(null)} 
          onSave={handleSave} 
        />
      )}
    </div>
  );
}

export default function CalendarPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#121214] flex items-center justify-center text-teal-400 font-mono animate-pulse">LOADING COMM-SAT MODULE...</div>}>
      <CalendarContent />
    </Suspense>
  );
}
