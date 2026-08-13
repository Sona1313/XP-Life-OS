"use client";

import { Briefcase, Calendar as CalendarIcon, Clock, Plus } from "lucide-react";
import AssignedCaptures from '@/components/AssignedCaptures';

export default function Work() {
  const workCaptures = [
    { time: "09:00", text: "Drafted the Q3 project proposal", tags: ["proposal", "planning"] },
    { time: "11:30", text: "Sync with the engineering team regarding API changes", tags: ["meeting", "api"] },
    { time: "14:15", text: "Resolved the database indexing issue in prod", tags: ["bugfix", "db"] },
    { time: "16:45", text: "Reviewed PR #402 for the new authentication flow", tags: ["code-review"] },
  ];

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 animate-in fade-in duration-500 h-full overflow-y-auto flex flex-col gap-8">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "24px", minHeight: "100%" }}>
      {/* Left Column: Work Calendar */}
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <h1 className="font-tech" style={{ fontSize: "1.2rem", display: "flex", alignItems: "center", gap: "8px" }}>
          <Briefcase size={20} /> WORK OPS
        </h1>
        
        <div className="card" style={{ flex: 1 }}>
          <div className="card-header font-tech" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <CalendarIcon size={16} /> WORK CALENDAR [JUL '26]
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px", marginTop: "16px" }}>
            {['S','M','T','W','T','F','S'].map((d, index) => <div key={`day-${index}`} className="font-tech" style={{ textAlign: "center", fontSize: "0.7rem", color: "var(--text-secondary)" }}>{d}</div>)}
            {Array.from({length: 31}).map((_, i) => {
              // Mock active work days (weekdays)
              const isWorkDay = (i + 1) % 7 !== 4 && (i + 1) % 7 !== 5; // offset for weekends
              const isToday = i === 13; // 14th Jul

              return (
                <div key={i} className="font-tech" style={{ 
                  aspectRatio: "1", 
                  backgroundColor: isToday ? "rgba(138, 43, 226, 0.2)" : isWorkDay ? "rgba(255,255,255,0.02)" : "transparent", 
                  border: isToday ? "1px solid var(--color-secondary)" : "1px solid var(--border-color)",
                  boxShadow: isToday ? "inset 0 0 8px rgba(138, 43, 226, 0.3)" : "none",
                  borderRadius: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.8rem",
                  color: isToday ? "var(--color-secondary)" : isWorkDay ? "var(--text-primary)" : "var(--text-disabled)"
                }}>
                  {i + 1}
                  {/* Indicator dot for days with captures */}
                  {isWorkDay && i < 14 && <div style={{ position: "absolute", bottom: "4px", width: "4px", height: "4px", backgroundColor: "var(--color-primary)", borderRadius: "50%" }}></div>}
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: "24px" }}>
            <button className="btn-primary" style={{ width: "100%", justifyContent: "center", backgroundColor: "var(--bg-app)", border: "1px solid var(--border-color)", color: "var(--text-primary)" }}>
              <Plus size={16} /> LOG WORK CAPTURE
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Timeline Feature */}
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <h1 className="font-tech" style={{ fontSize: "1.2rem", visibility: "hidden" }}>SPACER</h1>
        <div className="card" style={{ flex: 1 }}>
          <div className="card-header font-tech" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Clock size={16} /> TODAY'S TIMELINE
          </div>
          
          <div style={{ marginTop: "24px", position: "relative" }}>
            {/* Timeline Line */}
            <div style={{ position: "absolute", left: "11px", top: "0", bottom: "0", width: "2px", backgroundColor: "var(--border-color)" }}></div>
            
            {workCaptures.map((capture, index) => (
              <div key={index} style={{ display: "flex", gap: "16px", marginBottom: "32px", position: "relative" }}>
                <div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "var(--bg-card)", border: "2px solid var(--color-primary)", zIndex: 1 }}></div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "100%" }}>
                  <div className="font-tech" style={{ color: "var(--text-secondary)", fontSize: "0.8rem" }}>{capture.time}</div>
                  <div style={{ padding: "12px", backgroundColor: "rgba(255,255,255,0.02)", border: "1px solid var(--border-color)", borderRadius: "8px" }}>
                    <div style={{ marginBottom: "12px" }}>{capture.text}</div>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {capture.tags.map(tag => (
                        <span key={tag} className="pill" style={{ border: "1px solid var(--border-color)", color: "var(--text-secondary)", fontSize: "0.6rem" }}>
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div style={{ display: "flex", gap: "16px", position: "relative" }}>
              <div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: "var(--bg-app)", border: "2px dashed var(--border-color)", zIndex: 1 }}></div>
              <div className="font-tech" style={{ color: "var(--text-disabled)", fontSize: "0.8rem", alignSelf: "center" }}>
                END OF LOG
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
      <AssignedCaptures currentTabId="work-overview" />
    </div>
  );
}
