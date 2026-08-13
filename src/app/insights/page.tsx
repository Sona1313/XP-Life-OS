"use client";

import { Activity } from "lucide-react";

export default function Insights() {
  const impacts = [
    { factor: "Morning Sunlight", value: 12, max: 15 },
    { factor: "Stretching", value: 8, max: 15 },
    { factor: "Read Non-Fiction", value: 5, max: 15 },
    { factor: "Late Caffeine", value: -10, max: 15 },
    { factor: "Added Sugar", value: -15, max: 15 },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", height: "100%", maxWidth: "600px", margin: "0 auto", width: "100%" }}>
      <h1 className="font-tech" style={{ fontSize: "1.2rem", display: "flex", alignItems: "center", gap: "8px" }}>
        <Activity size={20} /> RECOVERY INSIGHTS
      </h1>
      
      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
        Based on correlation math from your journal entries and output metrics over the last 30 days.
      </p>

      <div className="card" style={{ padding: "0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 20px 8px 20px" }}>
          <div className="font-tech" style={{ color: "var(--color-urgency)", fontSize: "0.75rem" }}>HURTS</div>
          <div className="font-tech" style={{ color: "var(--color-primary)", fontSize: "0.75rem" }}>HELPS</div>
        </div>

        <div style={{ padding: "0 20px 24px 20px", display: "flex", flexDirection: "column", gap: "16px" }}>
          {impacts.map((item, i) => {
            const isPositive = item.value > 0;
            const percentage = (Math.abs(item.value) / item.max) * 50; // max half width
            
            return (
              <div key={i} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
                  <span>{item.factor}</span>
                  <span className="font-tech" style={{ color: isPositive ? "var(--color-primary)" : "var(--color-urgency)" }}>
                    {isPositive ? "+" : ""}{item.value}%
                  </span>
                </div>
                
                {/* Impact Slider */}
                <div style={{ display: "flex", alignItems: "center", height: "8px", position: "relative", backgroundColor: "var(--bg-app)", borderRadius: "4px" }}>
                  {/* Center Node */}
                  <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", width: "2px", height: "12px", backgroundColor: "var(--border-color)", zIndex: 2 }}></div>
                  
                  {/* Left Side (Hurts) */}
                  <div style={{ flex: 1, display: "flex", justifyContent: "flex-end", height: "100%" }}>
                    {!isPositive && (
                      <div style={{ 
                        width: `${percentage * 2}%`, 
                        backgroundColor: "var(--color-urgency)", 
                        borderRadius: "4px 0 0 4px",
                        boxShadow: "0 0 8px rgba(255, 59, 48, 0.4)"
                      }}></div>
                    )}
                  </div>
                  
                  {/* Right Side (Helps) */}
                  <div style={{ flex: 1, height: "100%" }}>
                    {isPositive && (
                      <div style={{ 
                        width: `${percentage * 2}%`, 
                        backgroundColor: "var(--color-primary)", 
                        borderRadius: "0 4px 4px 0",
                        boxShadow: "0 0 8px rgba(32, 213, 165, 0.4)"
                      }}></div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
