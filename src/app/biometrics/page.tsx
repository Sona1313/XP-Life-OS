"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { Scale, Dumbbell, Utensils, TrendingUp, Activity, Clock } from "lucide-react";
import { useSearchParams } from 'next/navigation';
import { getWeightCaptures } from '@/app/actions/capture';
import {
  LineChart, Line, Tooltip, ResponsiveContainer, XAxis, YAxis
} from 'recharts';
import AssignedCaptures from '@/components/AssignedCaptures';

function BiometricsContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get('view') || 'overview';
  
  const [weightData, setWeightData] = useState<any[]>([]);

  useEffect(() => {
    getWeightCaptures().then((data) => {
      if (data && data.length > 0) {
        setWeightData(data);
      }
    }).catch(console.error);
  }, []);

  const currentWeight = weightData.length > 0 ? weightData[weightData.length - 1].weight : 74.3;

  const measurements = [
    { label: "HEIGHT", value: "180 cm" },
    { label: "WEIGHT", value: `${currentWeight} kg` },
    { label: "AGE", value: "24" },
    { label: "BMI", value: (currentWeight / ((180/100) * (180/100))).toFixed(1) },
    { label: "WAIST", value: "32 in" },
    { label: "BICEP", value: "14.5 in" },
    { label: "NECK", value: "15 in" },
  ];

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 animate-in fade-in duration-500 flex flex-col gap-6">
      
      {view === 'overview' && (
        <div className="flex flex-col gap-6">
          {/* Part 1: Measurements */}
          <div className="card">
            <div className="card-header font-tech" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Scale size={16} /> MEASUREMENTS
            </div>
            <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", marginBottom: "24px" }}>
              {measurements.map(m => (
                <div key={m.label}>
                  <div className="font-tech" style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{m.label}</div>
                  <div style={{ fontSize: "1.2rem", fontWeight: "bold" }}>{m.value}</div>
                </div>
              ))}
            </div>
            <div style={{ height: "100px", borderTop: "1px solid var(--border-color)", position: "relative", paddingTop: "16px" }}>
              <div className="font-tech" style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "8px" }}><TrendingUp size={12} style={{ display: "inline" }}/> TREND (WEIGHT)</div>
              <ResponsiveContainer width="100%" height={60}>
                <LineChart data={weightData}>
                  <XAxis dataKey="day" hide />
                  <YAxis domain={['dataMin - 0.5', 'dataMax + 0.5']} hide />
                  <Tooltip contentStyle={{backgroundColor: '#18181b', border: '1px solid #3f3f46', fontSize: '12px', fontFamily: 'monospace', color: '#fff'}} />
                  <Line type="monotone" dataKey="weight" stroke="var(--color-primary)" strokeWidth={2} dot={{ fill: '#1c1c1e', stroke: 'var(--color-primary)', strokeWidth: 2, r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            
            {/* Weight Captures Log */}
            <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "16px", marginTop: "16px" }}>
              <div className="font-tech" style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "8px" }}>WEIGHT CAPTURES LOG</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "150px", overflowY: "auto" }} className="custom-scrollbar">
                {[...weightData].reverse().slice(0, 5).map((log, i) => (
                  <div key={i} style={{ padding: "8px", backgroundColor: "var(--bg-app)", borderRadius: "4px", fontSize: "0.9rem", display: "flex", justifyContent: "space-between" }}>
                    <span>{log.rawContent}</span>
                    <span style={{ color: "var(--text-disabled)", fontSize: "0.7rem", alignSelf: "center" }}>{log.day}</span>
                  </div>
                ))}
                {weightData.length === 0 && <div className="text-zinc-600 text-sm italic">No weight captures found.</div>}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <div className="card-header font-tech flex items-center gap-2 text-teal-400 m-0">
                <Dumbbell size={16} /> EXERCISE TIME
              </div>
              <div className="mt-4 flex items-center gap-4">
                <div className="p-4 bg-teal-500/10 rounded-full">
                  <Activity className="w-8 h-8 text-teal-400" />
                </div>
                <div>
                  <div className="text-3xl font-bold">45m</div>
                  <div className="text-zinc-500 font-mono text-xs">DAILY MOVEMENT</div>
                </div>
              </div>
            </div>
            
            <div className="card">
              <div className="card-header font-tech flex items-center gap-2 text-rose-400 m-0">
                <Utensils size={16} /> CALORIES
              </div>
              <div className="mt-4">
                <div className="text-3xl font-bold">2,150 <span className="text-lg text-zinc-500 font-normal">/ 2,800</span></div>
                <div className="h-2 bg-zinc-800 mt-4 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 w-[76%] rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
          <AssignedCaptures currentTabId="biometrics-overview" />
        </div>
      )}

      {view === 'exercise' && (
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="card-header font-tech" style={{ display: "flex", alignItems: "center", gap: "8px", margin: 0, color: "var(--color-primary)" }}>
            <Dumbbell size={16} /> EXERCISE
          </div>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div>
              <div className="font-tech" style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>STEPS</div>
              <div className="value-large" style={{ fontSize: "1.5rem" }}>8,432</div>
            </div>
            <div>
              <div className="font-tech" style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>DAILY MOVEMENT</div>
              <div className="value-large" style={{ fontSize: "1.5rem" }}>45m</div>
            </div>
          </div>

          <div>
            <div className="font-tech" style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "8px" }}>LIFTS & GYM PRs</div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <span className="pill">Bench 100kg</span>
              <span className="pill">Squat 120kg</span>
              <span className="pill">Deadlift 150kg</span>
            </div>
          </div>

          <div style={{ flex: 1 }}>
            <div className="font-tech" style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "8px" }}>EXERCISE CAPTURES</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ padding: "8px", backgroundColor: "var(--bg-app)", borderRadius: "4px", fontSize: "0.9rem" }}>Felt strong on squats today</div>
              <div style={{ padding: "8px", backgroundColor: "var(--bg-app)", borderRadius: "4px", fontSize: "0.9rem" }}>Need new lifting straps</div>
            </div>
          </div>
          <AssignedCaptures currentTabId="biometrics-exercise" />
        </div>
      )}

      {view === 'diet' && (
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="card-header font-tech" style={{ display: "flex", alignItems: "center", gap: "8px", margin: 0, color: "var(--color-urgency)" }}>
            <Utensils size={16} /> DIET
          </div>
          
          <div>
            <div className="font-tech" style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>CALORIES CONSUMED</div>
            <div className="value-large" style={{ fontSize: "1.5rem" }}>2,150 / 2,800</div>
            <div style={{ height: "4px", backgroundColor: "var(--border-color)", marginTop: "8px", borderRadius: "2px", overflow: "hidden" }}>
              <div style={{ width: "76%", height: "100%", backgroundColor: "var(--color-urgency)" }}></div>
            </div>
          </div>

          <div>
            <div className="font-tech" style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "8px" }}>RECIPES</div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <span className="pill" style={{ border: "1px solid var(--border-color)" }}>Chicken & Rice (600kcal)</span>
              <span className="pill" style={{ border: "1px solid var(--border-color)" }}>Protein Shake (350kcal)</span>
            </div>
          </div>

          <div style={{ flex: 1 }}>
            <div className="font-tech" style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "8px" }}>DIET CAPTURES</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ padding: "8px", backgroundColor: "var(--bg-app)", borderRadius: "4px", fontSize: "0.9rem" }}>Buy more whey protein</div>
              <div style={{ padding: "8px", backgroundColor: "var(--bg-app)", borderRadius: "4px", fontSize: "0.9rem" }}>Try new macro-friendly pizza crust</div>
            </div>
          </div>
          <AssignedCaptures currentTabId="biometrics-diet" />
        </div>
      )}
    </div>
  );
}

export default function Biometrics() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Loading biometrics...</div>}>
      <BiometricsContent />
    </Suspense>
  );
}
