"use client";

import { useEffect, useState } from "react";
import { Calendar } from "lucide-react";

interface CalendarEvent {
  id: string;
  date: string;
  title: string;
  color: string;
  type?: string;
  span?: number;
}

export default function MacroCalendar() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    fetch('/api/calendar')
      .then(res => res.json())
      .then(data => setEvents(data.events || []))
      .catch(err => console.error("Error fetching calendar:", err));
  }, []);

  // For the sake of the miniaturized view, we'll hardcode a 5-week month (35 days)
  // mimicking July 2026 from the screenshot (starts on Wed, July 1)
  const days = Array.from({ length: 35 }, (_, i) => {
    const dayOfMonth = i - 1; // July 1 is index 2 (Wed)
    const dateStr = `2026-07-${String(dayOfMonth).padStart(2, '0')}`;
    const dayEvents = events.filter(e => {
      if (e.date === dateStr) return true;
      if (e.type === 'multiday' && e.span) {
        // Simple logic for multiday events: check if within span
        const startDay = parseInt(e.date.split('-')[2]);
        if (dayOfMonth >= startDay && dayOfMonth < startDay + e.span) {
          return true;
        }
      }
      return false;
    });

    return {
      index: i,
      dayOfMonth: dayOfMonth > 0 && dayOfMonth <= 31 ? dayOfMonth : null,
      dateStr,
      events: dayEvents
    };
  });

  return (
    <div className="card">
      <div className="card-header font-tech" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <Calendar size={16} /> MACRO-CYCLE (JUL 2026)
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(7, 1fr)",
        gap: "4px",
        marginTop: "16px"
      }}>
        {/* Day headers */}
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <div key={`header-${i}`} className="font-tech" style={{ textAlign: "center", fontSize: "0.7rem", color: "var(--text-disabled)" }}>
            {d}
          </div>
        ))}

        {/* Days grid */}
        {days.map((day) => (
          <div 
            key={day.index}
            className="calendar-day group"
            style={{
              aspectRatio: "1",
              backgroundColor: "var(--bg-app)",
              border: "1px solid var(--border-color)",
              borderRadius: "4px",
              padding: "2px",
              position: "relative",
              display: "flex",
              flexDirection: "column",
              gap: "2px",
              opacity: day.dayOfMonth ? 1 : 0.3
            }}
          >
            {day.dayOfMonth && (
              <span className="font-tech" style={{ fontSize: "0.6rem", color: "var(--text-secondary)", marginBottom: "auto" }}>
                {day.dayOfMonth}
              </span>
            )}
            
            {/* Event indicators */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1px", width: "100%" }}>
              {day.events.slice(0, 3).map((e, idx) => (
                <div 
                  key={`${e.id}-${idx}`}
                  style={{
                    height: "3px",
                    width: e.type === 'multiday' ? "100%" : "3px",
                    backgroundColor: e.color,
                    borderRadius: "1px",
                    alignSelf: e.type === 'multiday' ? 'stretch' : 'flex-start'
                  }}
                />
              ))}
            </div>

            {/* Tooltip */}
            {day.events.length > 0 && (
              <div 
                className="calendar-tooltip font-tech"
                style={{
                  position: "absolute",
                  bottom: "100%",
                  left: "50%",
                  transform: "translateX(-50%)",
                  marginBottom: "8px",
                  backgroundColor: "var(--bg-card)",
                  border: "1px solid var(--border-color)",
                  color: "var(--text-primary)",
                  padding: "8px",
                  borderRadius: "4px",
                  fontSize: "0.75rem",
                  width: "max-content",
                  maxWidth: "200px",
                  zIndex: 20,
                  display: "none", // Will be toggled by CSS
                  flexDirection: "column",
                  gap: "4px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.5)"
                }}
              >
                <div style={{ color: "var(--color-primary)", marginBottom: "4px" }}>Jul {day.dayOfMonth}</div>
                {day.events.map((e, idx) => (
                  <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: "6px" }}>
                    <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: e.color, marginTop: "4px", flexShrink: 0 }} />
                    <span style={{ whiteSpace: "normal", lineHeight: "1.2" }}>{e.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
