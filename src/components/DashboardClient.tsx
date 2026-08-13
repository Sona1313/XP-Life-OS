"use client";

import React, { useState } from 'react';
import { 
  Plus, Check, X, Tag, Database, Folder, 
  BookOpen, Brain, Zap, Activity, Flame, 
  Crosshair, Briefcase, Heart,
  Thermometer, Battery, AlertTriangle, Cpu, Settings, Calendar, Clock, Sparkles, Edit2
} from 'lucide-react';
import {
  LineChart, Line, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, Cell, XAxis, YAxis
} from 'recharts';
import { useRouter } from 'next/navigation';
import { getWeightCaptures, getAllCaptures } from '@/app/actions/capture';
import { getTimelineEvents, addTimelineEvent, TimelineEvent } from '@/app/actions/timeline';

const INITIAL_QUOTES = [
  "You have power over your mind - not outside events. Realize this, and you will find strength."
];

const WEIGHT_DATA = [
  { day: 'Mon', weight: 75.2 }, { day: 'Tue', weight: 75.0 }, { day: 'Wed', weight: 74.8 },
  { day: 'Thu', weight: 75.1 }, { day: 'Fri', weight: 74.6 }, { day: 'Sat', weight: 74.5 }, { day: 'Sun', weight: 74.3 }
];

const XP_DATA = [
  { day: 'M', xp: 120 }, { day: 'T', xp: 210 }, { day: 'W', xp: 150 },
  { day: 'T', xp: 300 }, { day: 'F', xp: 180 }, { day: 'S', xp: 90 }, { day: 'S', xp: 450 }
];

const Tooltip = (props: any) => <RechartsTooltip {...props} />;

export default function DashboardClient() {
  const [xp, setXp] = useState(10771);
  const [level, setLevel] = useState(42);
  const [streak, setStreak] = useState(14);
  const [calendarActivity, setCalendarActivity] = useState<Record<number, number>>({});
  const router = useRouter();

  const [editingPlanItem, setEditingPlanItem] = useState<{time: string, task: string, sector: string} | null>(null);
  const [editingTarget, setEditingTarget] = useState(false);
  const [loggingBiometric, setLoggingBiometric] = useState(false);
  const [weightData, setWeightData] = useState<any[]>(WEIGHT_DATA);
  const [username, setUsername] = useState("System Admin");
  const [untriagedCount, setUntriagedCount] = useState(0);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [dailyQuote, setDailyQuote] = useState({ text: INITIAL_QUOTES[0], author: "Marcus Aurelius" });
  const [currentTimeIST, setCurrentTimeIST] = useState<string>("00:00");
  const [addingTimelineEvent, setAddingTimelineEvent] = useState(false);

  React.useEffect(() => {
    // Read username on mount
    setUsername(localStorage.getItem('operatorUsername') || 'System Admin');
    
    // Listen for username updates
    const handleUpdate = () => {
      setUsername(localStorage.getItem('operatorUsername') || 'System Admin');
    };
    window.addEventListener('username-updated', handleUpdate);
    
    fetch('/api/calendar')
      .then(res => res.json())
      .then(data => {
        if (!data.events) return;
        const counts: Record<number, number> = {};
        data.events.forEach((ev: any) => {
          if (!ev.date) return;
          const day = parseInt(ev.date.split('-')[2], 10);
          if (ev.type === 'multiday' && ev.span) {
             for (let i = 0; i < ev.span; i++) {
               counts[day + i] = (counts[day + i] || 0) + 1;
             }
          } else {
             counts[day] = (counts[day] || 0) + 1;
          }
        });
        setCalendarActivity(counts);
      })
      .catch(console.error);

    getWeightCaptures().then((data) => {
      if (data && data.length > 0) {
        setWeightData(data);
      }
    }).catch(console.error);

    getAllCaptures().then((data) => {
      if (data) {
        const untriaged = data.filter(item => !item.tags || item.tags.length === 0);
        setUntriagedCount(untriaged.length);
        
        const quoteCaptures = data.filter(item => item.tags && item.tags.includes('Quotes'));
        if (quoteCaptures.length > 0) {
          const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
          const rawQuote = quoteCaptures[dayOfYear % quoteCaptures.length].content;
          
          let text = rawQuote;
          let author = "Unknown";
          const parts = rawQuote.split('—');
          if (parts.length > 1) {
            text = parts[0].trim().replace(/^"|"$/g, '');
            author = parts[1].replace(/#quotes/ig, '').trim();
          } else {
            text = text.replace(/#quotes/ig, '').trim();
          }
          setDailyQuote({ text, author });
        }
      }
    }).catch(console.error);

    getTimelineEvents().then(setTimelineEvents).catch(console.error);

    // IST Clock tick
    const updateISTTime = () => {
      const now = new Date();
      // Calculate IST time (UTC + 5:30)
      const options: Intl.DateTimeFormatOptions = { 
        timeZone: 'Asia/Kolkata', 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false
      };
      const timeStr = now.toLocaleTimeString('en-GB', options);
      setCurrentTimeIST(timeStr);
    };
    
    updateISTTime();
    const intervalId = setInterval(updateISTTime, 60000);

    return () => {
      window.removeEventListener('username-updated', handleUpdate);
      clearInterval(intervalId);
    };
  }, []);
  
  // Routines State
  const [routines, setRoutines] = useState([
    { id: 1, label: 'GYM', max: 5, val: 3, color: 'text-emerald-400', stroke: '#34d399' },
    { id: 2, label: 'CALORIES', max: 5, val: 4, color: 'text-rose-400', stroke: '#fb7185' },
    { id: 3, label: 'CODE', max: 5, val: 5, color: 'text-teal-400', stroke: '#2dd4bf' },
    { id: 4, label: 'SLEEP', max: 8, val: 6, color: 'text-purple-400', stroke: '#a855f7' }
  ]);

  const triggerXpGain = (amount: number) => {
    setXp(prev => prev + amount);
  };

  const handleLogQuote = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.dispatchEvent(new CustomEvent('open-capture', { detail: { tags: ['Quotes'] } }));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 md:p-6 animate-in fade-in duration-700 relative z-10 max-w-7xl mx-auto">
      
      {/* BACKGROUND DOT GRID */}
      <div className="absolute inset-0 pointer-events-none opacity-20" 
           style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #52525b 1px, transparent 0)', backgroundSize: '32px 32px' }}>
      </div>

      {/* --- COLUMN 1: OPERATOR & TELEMETRY --- */}
      <div className="col-span-1 md:col-span-3 space-y-4">
        
        {/* Operator Card */}
        <div 
          onClick={() => router.push('/xp')}
          className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-5 relative overflow-hidden group cursor-pointer hover:border-[#3f3f46] transition-colors"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 font-mono text-6xl font-bold transition-all group-hover:scale-110 group-hover:opacity-20">XP</div>
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1">OPERATOR STATUS</span>
              <h2 className="text-2xl font-bold text-zinc-100 tracking-tight">{username}</h2>
            </div>
            <div className="bg-teal-500/20 text-teal-400 px-3 py-1 rounded-full text-xs font-mono font-bold border border-teal-500/30">
              LVL {level}
            </div>
          </div>
          
          <div className="flex justify-between items-end relative z-10">
             <div>
              <span className="text-[10px] font-mono text-zinc-500 block mb-1">GLOBAL XP</span>
              <span className="text-4xl font-mono font-bold text-zinc-100">{xp.toLocaleString()}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-mono text-zinc-500 block mb-1">STREAK</span>
              <span className="text-xl font-mono text-rose-400 flex items-center justify-end gap-1">
                <Flame className="w-4 h-4" /> {streak}
              </span>
            </div>
          </div>
        </div>

        {/* Telemetry Arc -> Health */}
        <div 
          onClick={() => router.push('/biometrics')}
          className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-5 flex flex-col items-center justify-center relative min-h-[250px] cursor-pointer hover:border-[#3f3f46] transition-colors"
        >
          <div className="absolute top-4 left-4 text-[10px] font-mono text-zinc-500 flex items-center gap-1 uppercase tracking-widest">
            <Heart className="w-3 h-3 text-teal-400" /> HEALTH
          </div>
          
          <div className="relative w-48 h-48 mt-4">
            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
              <circle cx="50" cy="50" r="40" fill="none" stroke="#2c2c2e" strokeWidth="8" strokeDasharray="251.2" strokeDashoffset="60" className="opacity-50" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="#2dd4bf" strokeWidth="8" strokeDasharray="251.2" strokeDashoffset="120" strokeLinecap="round" className="shadow-[0_0_15px_rgba(45,212,191,0.5)]" />
              <circle cx="50" cy="50" r="30" fill="none" stroke="#fb7185" strokeWidth="4" strokeDasharray="188.4" strokeDashoffset="90" strokeLinecap="round" className="opacity-80" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
              <span className="text-3xl font-mono font-bold text-zinc-100">84<span className="text-sm text-zinc-500">%</span></span>
              <span className="text-[10px] font-mono text-teal-400 mt-1">CAPACITY</span>
              <span className="text-[10px] font-mono text-zinc-500 mt-2">GEAR: DEEP WORK</span>
            </div>
          </div>
        </div>

        {/* Plan/Strategy */}
        <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-4 h-[220px] flex flex-col">
          <div className="flex items-center gap-2 mb-4 text-[10px] font-mono text-zinc-500 uppercase tracking-widest border-b border-[#2c2c2e] pb-2">
            <AlertTriangle className="w-3 h-3" /> PLAN / STRATEGY
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            {[
              { time: "09:00", task: "Robotics Lab Session", sector: "Sector 1", color: "text-purple-400" },
              { time: "13:30", task: "Submit Application", sector: "Sector 2", color: "text-teal-400" },
              { time: "17:00", task: "Scheduled Pitstop (Gym)", sector: "Gym", color: "text-rose-400" },
            ].map((item, idx) => (
              <div 
                key={idx} 
                className="flex gap-3 text-sm cursor-pointer group"
                onClick={() => setEditingPlanItem(item)}
              >
                <div className={`${item.color} font-mono text-xs whitespace-nowrap group-hover:underline`}>{item.time}</div>
                <div className="text-zinc-300 group-hover:text-white transition-colors flex-1 flex justify-between items-center">
                  <span>{item.task}</span>
                  <Edit2 className="w-3 h-3 text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            ))}
             <div className="flex gap-3 text-sm">
              <div className="text-yellow-400 font-mono text-xs whitespace-nowrap">WARN</div>
              <div className="text-zinc-500 italic">{untriagedCount} untriaged items detected.</div>
            </div>
          </div>
        </div>
      </div>

      {/* --- COLUMN 2: CENTER CONSOLE --- */}
      <div className="col-span-1 md:col-span-5 space-y-4">
        
        {/* Current Sector Target */}
        <div 
          onClick={() => setEditingTarget(true)}
          className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-5 flex justify-between items-center cursor-pointer hover:border-[#3f3f46] transition-colors group"
        >
           <div>
             <span className="text-[10px] font-mono text-zinc-500 uppercase block mb-1 group-hover:text-teal-400 transition-colors">CURRENT SECTOR TARGET</span>
             <h3 className="text-lg text-zinc-100 font-medium flex items-center gap-2">
               Kinematics Model Finalization
               <Edit2 className="w-3 h-3 text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity" />
             </h3>
           </div>
           <div className="text-right">
             <span className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">DUE IN</span>
             <span className="text-xl font-mono text-rose-400">02:45:00</span>
           </div>
        </div>

        {/* MACRO-CYCLE: Monthly Calendar Heatmap */}
        <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
            <Calendar className="w-32 h-32 text-zinc-100" />
          </div>
          
          <div className="flex justify-between items-center mb-5 relative z-10">
            <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <Calendar className="w-3 h-3 text-purple-400" /> MACRO-CYCLE [JUL '26]
            </div>
            <span className="text-[9px] font-mono text-teal-400 border border-teal-500/30 bg-teal-500/10 px-2 py-0.5 rounded">Q3 ACTIVE</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 md:gap-2 relative z-10">
            {['S','M','T','W','T','F','S'].map((d, index) => (
              <div key={`day-header-${index}`} className="text-center text-[10px] font-mono text-zinc-500 pb-1">{d}</div>
            ))}
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}
            {Array.from({ length: 31 }).map((_, i) => {
              const d = i + 1;
              const isToday = d === 14; 
              const isPast = d < 14;
              const eventCount = (calendarActivity as any)[d] || 0;

              let bgClass = "bg-[#1c1c1e] border-[#2c2c2e]";
              let textClass = "text-zinc-500";
              let shadowClass = "";

              if (eventCount === 0) {
                 if (isPast) {
                    bgClass = "bg-[#18181b] border-[#2c2c2e] opacity-40";
                    textClass = "text-zinc-600";
                 } else {
                    bgClass = "bg-[#1c1c1e] border-[#2c2c2e] hover:border-[#3f3f46]";
                 }
              } else if (eventCount === 1) { 
                 bgClass = "bg-violet-500/10 border-violet-500/30";
                 textClass = "text-violet-400";
                 shadowClass = "shadow-[0_0_8px_rgba(139,92,246,0.15)]";
              } else if (eventCount === 2) { 
                 bgClass = "bg-indigo-500/10 border-indigo-500/30";
                 textClass = "text-indigo-400";
                 shadowClass = "shadow-[0_0_8px_rgba(99,102,241,0.15)]";
              } else if (eventCount === 3) { 
                 bgClass = "bg-blue-500/10 border-blue-500/30";
                 textClass = "text-blue-400";
                 shadowClass = "shadow-[0_0_8px_rgba(59,130,246,0.15)]";
              } else if (eventCount === 4) { 
                 bgClass = "bg-emerald-500/10 border-emerald-500/30";
                 textClass = "text-emerald-400";
                 shadowClass = "shadow-[0_0_8px_rgba(16,185,129,0.15)]";
              } else if (eventCount === 5) { 
                 bgClass = "bg-yellow-500/10 border-yellow-500/40";
                 textClass = "text-yellow-400";
                 shadowClass = "shadow-[0_0_8px_rgba(234,179,8,0.15)]";
              } else if (eventCount === 6) { 
                 bgClass = "bg-orange-500/10 border-orange-500/50";
                 textClass = "text-orange-400";
                 shadowClass = "shadow-[0_0_12px_rgba(249,115,22,0.2)]";
              } else { 
                 bgClass = "bg-red-500/20 border-red-500";
                 textClass = "text-red-400 font-bold";
                 shadowClass = "shadow-[0_0_15px_rgba(239,68,68,0.3)]";
              }

              let ringClass = isToday ? "ring-1 ring-zinc-300 ring-offset-1 ring-offset-[#121214]" : "";

              return (
                <div 
                  key={`day-${d}`} 
                  onClick={() => router.push(`/calendar?date=2026-07-${d.toString().padStart(2, '0')}`)}
                  className={`aspect-square rounded-md flex items-center justify-center text-[11px] font-mono border transition-all cursor-pointer hover:scale-110 hover:z-20 ${bgClass} ${textClass} ${shadowClass} ${ringClass}`}
                >
                  {d}
                </div>
              );
            })}
          </div>
        </div>

        {/* MICRO-CYCLE: Daily Timeline */}
        <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-5 relative group hover:border-[#3f3f46] transition-colors">
          <div className="flex justify-between items-center mb-6">
            <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <Clock className="w-3 h-3 text-teal-400" /> MICRO-CYCLE TIMELINE
              <button 
                onClick={(e) => { e.stopPropagation(); setAddingTimelineEvent(true); }}
                className="bg-zinc-800 hover:bg-zinc-700 text-teal-400 p-1 rounded transition-colors ml-2"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
            <div className="text-[9px] font-mono text-zinc-600 bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700">T-MINUS 02:45:00</div>
          </div>

          <div className="relative pl-6 space-y-6">
            <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-[#2c2c2e] rounded-full" />

            {timelineEvents.map((ev) => {
              let status = "UPCOMING";
              if (currentTimeIST > ev.endTime) {
                status = "PASSED";
              } else if (currentTimeIST >= ev.startTime && currentTimeIST <= ev.endTime) {
                status = "ACTIVE";
              }

              if (status === "PASSED") {
                return (
                  <div key={ev.id} className="relative" onClick={(e) => e.stopPropagation()}>
                    <div className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-[#1c1c1e] border-2 border-zinc-600 z-10" />
                    <div className="opacity-50">
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="text-[10px] font-mono text-zinc-500">{ev.startTime} - {ev.endTime}</span>
                        <span className="text-[9px] font-mono text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">{ev.sector}</span>
                      </div>
                      <h4 className="text-sm text-zinc-400 line-through">{ev.title}</h4>
                      {ev.tags && ev.tags.length > 0 && (
                        <div className="flex gap-2 mt-1">
                          {ev.tags.map(tag => (
                            <span key={tag} className="text-[9px] font-mono px-1.5 py-0.5 rounded border text-zinc-500 bg-zinc-800 border-zinc-700">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              if (status === "ACTIVE") {
                return (
                  <div key={ev.id} className="relative" onClick={(e) => e.stopPropagation()}>
                    <div className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-teal-500 shadow-[0_0_10px_rgba(45,212,191,0.6)] z-10" />
                    <div className="absolute -left-[23px] top-4 bottom-[-24px] w-0.5 bg-teal-500/30 z-0" />
                    
                    <div className="bg-[#232326] border border-teal-500/30 rounded-lg p-3 shadow-[0_0_15px_rgba(45,212,191,0.05)] relative group">
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="text-[10px] font-mono text-teal-400 font-bold">{ev.startTime} - {ev.endTime}</span>
                        <span className="text-[9px] font-mono text-teal-400 bg-teal-500/10 px-1.5 py-0.5 rounded border border-teal-500/20 animate-pulse">ACTIVE</span>
                      </div>
                      <h4 className="text-sm text-zinc-100 font-medium mb-2 pr-8">{ev.title}</h4>
                      {ev.tags && ev.tags.length > 0 && (
                        <div className="flex gap-2">
                          {ev.tags.map(tag => (
                            <span key={tag} className="text-[9px] font-mono px-1.5 py-0.5 rounded border text-purple-400 bg-purple-500/10 border-purple-500/20">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              // UPCOMING
              return (
                <div key={ev.id} className="relative" onClick={(e) => e.stopPropagation()}>
                  <div className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-[#1c1c1e] border-2 border-zinc-600 z-10" />
                  <div className="relative group pr-8">
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="text-[10px] font-mono text-zinc-400">{ev.startTime} - {ev.endTime}</span>
                      <span className="text-[9px] font-mono text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">{ev.sector}</span>
                    </div>
                    <h4 className="text-sm text-zinc-200">{ev.title}</h4>
                    {ev.tags && ev.tags.length > 0 && (
                      <div className="mt-1 flex gap-2">
                        {ev.tags.map(tag => (
                          <span key={tag} className="text-[9px] font-mono px-1.5 py-0.5 rounded border text-teal-400 bg-teal-500/10 border-teal-500/20">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

          </div>
        </div>

        {/* Engine / Fuel Gauges */}
        <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-5">
           <div className="grid grid-cols-2 gap-8">
             <div>
               <div className="flex justify-between items-center mb-2">
                 <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-1">
                   <Thermometer className="w-3 h-3" /> FATIGUE LEVEL
                 </span>
                 <span className="text-[10px] font-mono text-teal-400">NOMINAL</span>
               </div>
               <div className="flex gap-1 h-2">
                 {[...Array(10)].map((_, i) => (
                   <div key={i} className={`flex-1 rounded-sm ${i < 6 ? (i > 4 ? 'bg-yellow-400' : 'bg-teal-500') : 'bg-zinc-800'}`} />
                 ))}
               </div>
             </div>
             
             <div>
               <div className="flex justify-between items-center mb-2">
                 <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-1">
                   <Battery className="w-3 h-3" /> ENERGY (FUEL)
                 </span>
                 <span className="text-[10px] font-mono text-zinc-300">42%</span>
               </div>
               <div className="h-2 bg-zinc-800 rounded-sm overflow-hidden flex">
                 <div className="h-full bg-rose-500 w-[42%] shadow-[0_0_10px_rgba(244,63,94,0.5)]" />
               </div>
             </div>
           </div>
        </div>
      </div>

      {/* --- COLUMN 3: ROUTINES & DATALOGS --- */}
      <div className="col-span-1 md:col-span-4 space-y-4">
        
        {/* Words of Wisdom */}
        <div className="bg-[#27272a] rounded-2xl p-6 border border-[#3f3f46] relative overflow-hidden shadow-lg group hover:border-[#52525b] transition-colors">
          <div className="absolute top-0 right-0 w-32 h-32 bg-zinc-700/10 rounded-full blur-3xl group-hover:bg-zinc-600/20 transition-all pointer-events-none" />
          <div className="flex items-center gap-2 mb-4 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
            <BookOpen className="w-3 h-3" /> WORDS OF WISDOM
          </div>
          <div className="cursor-pointer" onClick={() => router.push('/directory?view=all&search=Quotes')}>
            <p className="font-serif italic text-xl text-zinc-200 leading-snug">
              "{dailyQuote.text}"
            </p>
            <div className="mt-4 flex justify-between items-end">
              <span className="text-xs text-zinc-500 font-mono">— {dailyQuote.author}</span>
            </div>
          </div>
          <button 
            onClick={handleLogQuote}
            className="absolute bottom-4 right-4 text-[10px] font-mono bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-2 py-1 rounded border border-zinc-700 transition-colors z-20"
          >
            + LOG QUOTE
          </button>
        </div>

        {/* Core Routines Matrix */}
        <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-5">
          <div 
            onClick={() => router.push('/systems')}
            className="text-[10px] font-mono text-zinc-500 hover:text-teal-400 transition-colors cursor-pointer uppercase tracking-widest mb-4 flex justify-between items-center group"
          >
            <span>CORE PRESSURES</span>
            <span className="text-teal-400 group-hover:underline">ALL STABLE</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {routines.map((r) => (
              <div key={r.id} 
                   className="flex items-center justify-between p-3 rounded-xl bg-[#232326] border border-[#2c2c2e] hover:border-[#3f3f46] cursor-pointer group transition-all"
                   onClick={() => {
                     setRoutines(prev => prev.map(rt => {
                       if (rt.id === r.id) {
                         const isComplete = rt.val >= rt.max;
                         if (!isComplete && rt.val + 1 === rt.max) {
                           triggerXpGain(50);
                         }
                         return { ...rt, val: isComplete ? 0 : rt.val + 1 };
                       }
                       return rt;
                     }));
                   }}>
                <div className="relative w-12 h-12 flex items-center justify-center">
                  <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                    <path className="text-zinc-800" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                    <path stroke={r.stroke} strokeDasharray={`${(r.val/r.max)*100}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" strokeWidth="3" className={`drop-shadow-[0_0_4px_${r.stroke}] transition-all duration-500`} />
                  </svg>
                  <span className="absolute text-xs font-mono font-bold text-zinc-100">{r.val}</span>
                </div>
                <div className="text-right">
                  <span className={`text-[10px] font-mono block ${r.color}`}>{r.label}</span>
                  <span className="text-[9px] font-mono text-zinc-500">{r.max} CYCLES</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Telemetry Graphs */}
        <div className="grid grid-rows-2 gap-4 h-[300px]">
          {/* XP Output Graph */}
          <div 
            onClick={() => router.push('/xp')}
            className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-4 flex flex-col cursor-pointer hover:border-[#3f3f46] transition-colors"
          >
             <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2 flex justify-between">
                <span>XP OUTPUT (LAST 7 LAPS)</span>
                <span className="text-zinc-300">AVG: 200</span>
             </div>
             <div className="flex-1 pointer-events-none">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={XP_DATA}>
                    <Tooltip cursor={{fill: '#27272a'}} contentStyle={{backgroundColor: '#18181b', border: '1px solid #3f3f46', fontSize: '12px', fontFamily: 'monospace', color: '#fff'}} />
                    <Bar dataKey="xp" radius={[2, 2, 0, 0]}>
                      {XP_DATA.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === XP_DATA.length - 1 ? '#a855f7' : '#3f3f46'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
             </div>
          </div>
          
          {/* Biometric Graph */}
          <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-4 flex flex-col group">
             <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2 flex justify-between items-center">
                <span>BIOMETRIC MASS (KG)</span>
                <div className="flex items-center gap-2">
                  <span className="text-zinc-300">{weightData[weightData.length - 1]?.weight || '74.3'}</span>
                  <button onClick={() => setLoggingBiometric(true)} className="bg-zinc-800 hover:bg-zinc-700 text-teal-400 p-1 rounded transition-colors opacity-0 group-hover:opacity-100">
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
             </div>
             <div className="flex-1 pointer-events-none">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weightData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                    <XAxis dataKey="day" stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis domain={['dataMin - 0.5', 'dataMax + 0.5']} hide />
                    <Tooltip contentStyle={{backgroundColor: '#18181b', border: '1px solid #3f3f46', fontSize: '12px', fontFamily: 'monospace', color: '#fff'}} />
                    <Line type="monotone" dataKey="weight" stroke="#2dd4bf" strokeWidth={2} dot={{ fill: '#1c1c1e', stroke: '#2dd4bf', strokeWidth: 2, r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
             </div>
          </div>
        </div>

      </div>

      {/* --- INLINE EDIT MODALS --- */}
      {editingPlanItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setEditingPlanItem(null)}>
          <div className="bg-[#1c1c1e] border border-[#3f3f46] rounded-xl p-5 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-sm font-mono text-zinc-100 mb-4">EDIT PLAN / STRATEGY</h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-zinc-500 mb-1 block">TIME</label>
                <input type="time" defaultValue={editingPlanItem.time} className="w-full bg-[#121214] border border-[#2c2c2e] rounded-md p-2 text-sm text-white font-mono outline-none focus:border-teal-500" />
              </div>
              <div>
                <label className="text-[10px] font-mono text-zinc-500 mb-1 block">TASK</label>
                <input type="text" defaultValue={editingPlanItem.task} className="w-full bg-[#121214] border border-[#2c2c2e] rounded-md p-2 text-sm text-white font-mono outline-none focus:border-teal-500" />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setEditingPlanItem(null)} className="text-xs font-mono text-zinc-400 hover:text-white px-3 py-1.5 rounded">CANCEL</button>
              <button onClick={() => setEditingPlanItem(null)} className="text-xs font-mono bg-teal-500/20 text-teal-400 hover:bg-teal-500/30 px-3 py-1.5 rounded border border-teal-500/30 transition-colors">SAVE CHANGES</button>
            </div>
          </div>
        </div>
      )}

      {editingTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setEditingTarget(false)}>
          <div className="bg-[#1c1c1e] border border-[#3f3f46] rounded-xl p-5 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-sm font-mono text-zinc-100 mb-4">SECTOR TARGET PROTOCOLS</h3>
            <div className="space-y-3">
              <button className="w-full text-left bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 p-3 rounded-lg text-xs font-mono font-bold flex justify-between items-center transition-colors">
                MARK TARGET COMPLETE <Check className="w-4 h-4" />
              </button>
              <button className="w-full text-left bg-[#121214] hover:bg-[#232326] text-zinc-300 border border-[#2c2c2e] hover:border-teal-500/30 p-3 rounded-lg text-xs font-mono flex justify-between items-center transition-colors">
                EDIT TARGET DETAILS <Edit2 className="w-4 h-4" />
              </button>
              <button onClick={() => router.push('/directory')} className="w-full text-left bg-[#121214] hover:bg-[#232326] text-zinc-300 border border-[#2c2c2e] p-3 rounded-lg text-xs font-mono flex justify-between items-center transition-colors">
                VIEW IN DIRECTIVES <Folder className="w-4 h-4" />
              </button>
            </div>
            <button onClick={() => setEditingTarget(false)} className="w-full mt-4 text-xs font-mono text-zinc-500 hover:text-white py-2 transition-colors">CANCEL</button>
          </div>
        </div>
      )}

      {loggingBiometric && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setLoggingBiometric(false)}>
          <div className="bg-[#1c1c1e] border border-[#3f3f46] rounded-xl p-5 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-sm font-mono text-zinc-100 mb-4">LOG BIOMETRIC MASS</h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-zinc-500 mb-1 block">DATE</label>
                <input type="date" defaultValue={new Date().toISOString().split('T')[0]} className="w-full bg-[#121214] border border-[#2c2c2e] rounded-md p-2 text-sm text-white font-mono outline-none focus:border-teal-500" />
              </div>
              <div>
                <label className="text-[10px] font-mono text-zinc-500 mb-1 block">MASS (KG)</label>
                <input type="number" step="0.1" placeholder="74.3" className="w-full bg-[#121214] border border-[#2c2c2e] rounded-md p-2 text-sm text-white font-mono outline-none focus:border-teal-500" />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setLoggingBiometric(false)} className="text-xs font-mono text-zinc-400 hover:text-white px-3 py-1.5 rounded">CANCEL</button>
              <button onClick={() => setLoggingBiometric(false)} className="text-xs font-mono bg-teal-500/20 text-teal-400 hover:bg-teal-500/30 px-3 py-1.5 rounded border border-teal-500/30 transition-colors">SAVE RECORD</button>
            </div>
          </div>
        </div>
      )}

      {addingTimelineEvent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setAddingTimelineEvent(false)}>
          <form 
            className="bg-[#1c1c1e] border border-[#3f3f46] rounded-xl p-5 max-w-sm w-full" 
            onClick={e => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const eventData = {
                title: formData.get('title') as string,
                startTime: formData.get('startTime') as string,
                endTime: formData.get('endTime') as string,
                sector: formData.get('sector') as string,
                tags: (formData.get('tags') as string).split(',').map(t => t.trim()).filter(Boolean)
              };
              const newEvents = await addTimelineEvent(eventData);
              setTimelineEvents(newEvents);
              setAddingTimelineEvent(false);
            }}
          >
            <h3 className="text-sm font-mono text-zinc-100 mb-4">ADD MICRO-CYCLE EVENT</h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-zinc-500 mb-1 block">TITLE</label>
                <input required name="title" type="text" placeholder="e.g. Deep Work Session" className="w-full bg-[#121214] border border-[#2c2c2e] rounded-md p-2 text-sm text-white font-mono outline-none focus:border-teal-500" />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-[10px] font-mono text-zinc-500 mb-1 block">START (HH:MM)</label>
                  <input required name="startTime" type="time" className="w-full bg-[#121214] border border-[#2c2c2e] rounded-md p-2 text-sm text-white font-mono outline-none focus:border-teal-500" />
                </div>
                <div className="flex-1">
                  <label className="text-[10px] font-mono text-zinc-500 mb-1 block">END (HH:MM)</label>
                  <input required name="endTime" type="time" className="w-full bg-[#121214] border border-[#2c2c2e] rounded-md p-2 text-sm text-white font-mono outline-none focus:border-teal-500" />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-mono text-zinc-500 mb-1 block">SECTOR</label>
                <input name="sector" type="text" placeholder="e.g. SECTOR 3" className="w-full bg-[#121214] border border-[#2c2c2e] rounded-md p-2 text-sm text-white font-mono outline-none focus:border-teal-500" />
              </div>
              <div>
                <label className="text-[10px] font-mono text-zinc-500 mb-1 block">TAGS (comma separated)</label>
                <input name="tags" type="text" placeholder="e.g. Code, Focus" className="w-full bg-[#121214] border border-[#2c2c2e] rounded-md p-2 text-sm text-white font-mono outline-none focus:border-teal-500" />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setAddingTimelineEvent(false)} className="text-xs font-mono text-zinc-400 hover:text-white px-3 py-1.5 rounded">CANCEL</button>
              <button type="submit" className="text-xs font-mono bg-teal-500/20 text-teal-400 hover:bg-teal-500/30 px-3 py-1.5 rounded border border-teal-500/30 transition-colors">ADD EVENT</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}