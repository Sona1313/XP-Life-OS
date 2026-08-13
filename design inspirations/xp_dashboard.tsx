import React, { useState } from 'react';
import { 
  Plus, Check, X, Tag, Database, Folder, 
  BookOpen, Brain, Zap, Activity, Flame, 
  Crosshair, Briefcase, Heart,
  Thermometer, Battery, AlertTriangle, Cpu, Settings, Calendar, Clock, Sparkles
} from 'lucide-react';
import {
  LineChart, Line, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';

const DOMAIN_TAGS = {
  Robotics: { text: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20', shadow: 'shadow-[0_0_10px_rgba(168,85,247,0.2)]' },
  JobApp: { text: 'text-teal-400', bg: 'bg-teal-500/10 border-teal-500/20', shadow: 'shadow-[0_0_10px_rgba(45,212,191,0.2)]' },
  Dreams5Y: { text: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20', shadow: 'shadow-[0_0_10px_rgba(251,113,133,0.2)]' },
  Fitness: { text: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', shadow: 'shadow-[0_0_10px_rgba(52,211,153,0.2)]' },
  Academics: { text: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', shadow: 'shadow-[0_0_10px_rgba(251,191,36,0.2)]' }
};

const INITIAL_QUOTES = [
  "Amateurs sit and wait for inspiration, the rest of us just get up and go to work.",
  "The impediment to action advances action. What stands in the way becomes the way.",
  "We suffer more often in imagination than in reality."
];

const WEIGHT_DATA = [
  { day: 'Mon', weight: 75.2 }, { day: 'Tue', weight: 75.0 }, { day: 'Wed', weight: 74.8 },
  { day: 'Thu', weight: 75.1 }, { day: 'Fri', weight: 74.6 }, { day: 'Sat', weight: 74.5 }, { day: 'Sun', weight: 74.3 }
];

const XP_DATA = [
  { day: 'M', xp: 120 }, { day: 'T', xp: 210 }, { day: 'W', xp: 150 },
  { day: 'T', xp: 300 }, { day: 'F', xp: 180 }, { day: 'S', xp: 90 }, { day: 'S', xp: 450 }
];

const Tooltip = (props) => <RechartsTooltip {...props} />;

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [xp, setXp] = useState(10771);
  const [level, setLevel] = useState(42);
  const [streak, setStreak] = useState(14);
  const [calendarActivity, setCalendarActivity] = useState({ 12: 1, 13: 4, 14: 2 });
  
  // Quick Capture State
  const [captureOpen, setCaptureOpen] = useState(false);
  const [captureText, setCaptureText] = useState('');
  const [captureDate, setCaptureDate] = useState(null);

  // Tasks State
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Finalize kinematics model for UR5 arm', tags: ['Robotics', 'Academics'], untriaged: false, done: false },
    { id: 2, text: 'Submit Tesla Fall 2026 application', tags: ['JobApp'], untriaged: false, done: false },
    { id: 3, text: 'Look into that new SLAM paper', tags: [], untriaged: true, done: false },
    { id: 4, text: 'Buy protein powder', tags: ['Fitness'], untriaged: true, done: false }
  ]);

  // Routines State
  const [routines, setRoutines] = useState([
    { id: 1, label: 'LIFT', max: 5, val: 3, color: 'text-emerald-400', stroke: '#34d399' },
    { id: 2, label: 'MACROS', max: 5, val: 4, color: 'text-rose-400', stroke: '#fb7185' },
    { id: 3, label: 'CODE', max: 5, val: 5, color: 'text-teal-400', stroke: '#2dd4bf' },
    { id: 4, label: 'SLEEP', max: 8, val: 6, color: 'text-purple-400', stroke: '#a855f7' }
  ]);

  const triggerXpGain = (amount) => {
    setXp(prev => prev + amount);
  };

  const handleTaskComplete = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
    triggerXpGain(50);
  };

  const handleCaptureSubmit = (e) => {
    e.preventDefault();
    if (!captureText.trim()) return;
    setTasks([{ id: Date.now(), text: captureText, tags: [], untriaged: true, done: false }, ...tasks]);
    
    if (captureDate) {
       setCalendarActivity(prev => ({
          ...prev,
          [captureDate]: (prev[captureDate] || 0) + 1
       }));
    }

    setCaptureText('');
    setCaptureDate(null);
    setCaptureOpen(false);
    triggerXpGain(10);
  };

  const renderDashboard = () => (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-1 md:gap-4 p-2 md:p-6 animate-in fade-in duration-700 relative z-10 max-w-7xl mx-auto">
      
      {/* BACKGROUND DOT GRID */}
      <div className="absolute inset-0 pointer-events-none opacity-20" 
           style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #52525b 1px, transparent 0)', backgroundSize: '32px 32px' }}>
      </div>

      {/* --- COLUMN 1: OPERATOR & TELEMETRY --- */}
      <div className="col-span-1 md:col-span-3 space-y-4">
        
        {/* Operator Card */}
        <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 font-mono text-6xl font-bold">XP</div>
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1">OPERATOR STATUS</span>
              <h2 className="text-2xl font-bold text-zinc-100 tracking-tight">System Admin</h2>
            </div>
            <div className="bg-teal-500/20 text-teal-400 px-3 py-1 rounded-full text-xs font-mono font-bold border border-teal-500/30">
              LVL {level}
            </div>
          </div>
          
          <div className="flex justify-between items-end">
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

        {/* Telemetry Arc */}
        <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-5 flex flex-col items-center justify-center relative min-h-[250px]">
          <div className="absolute top-4 left-4 text-[10px] font-mono text-zinc-500 flex items-center gap-1 uppercase tracking-widest">
            <Activity className="w-3 h-3 text-teal-400" /> VELOCITY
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

        {/* Race Control Feed */}
        <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-4 h-[220px] flex flex-col">
          <div className="flex items-center gap-2 mb-4 text-[10px] font-mono text-zinc-500 uppercase tracking-widest border-b border-[#2c2c2e] pb-2">
            <AlertTriangle className="w-3 h-3" /> RACE CONTROL LOG
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            <div className="flex gap-3 text-sm">
              <div className="text-purple-400 font-mono text-xs whitespace-nowrap">09:00</div>
              <div className="text-zinc-300">Robotics Lab Session (Sector 1)</div>
            </div>
            <div className="flex gap-3 text-sm">
              <div className="text-teal-400 font-mono text-xs whitespace-nowrap">13:30</div>
              <div className="text-zinc-300">Submit Application (Sector 2)</div>
            </div>
            <div className="flex gap-3 text-sm">
              <div className="text-rose-400 font-mono text-xs whitespace-nowrap">17:00</div>
              <div className="text-zinc-500">Scheduled Pitstop (Gym)</div>
            </div>
             <div className="flex gap-3 text-sm">
              <div className="text-yellow-400 font-mono text-xs whitespace-nowrap">WARN</div>
              <div className="text-zinc-500 italic">3 untriaged items detected.</div>
            </div>
          </div>
        </div>
      </div>

      {/* --- COLUMN 2: CENTER CONSOLE --- */}
      <div className="col-span-1 md:col-span-5 space-y-4">
        
        {/* Top Speed Target */}
        <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-5 flex justify-between items-center">
           <div>
             <span className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">CURRENT SECTOR TARGET</span>
             <h3 className="text-lg text-zinc-100 font-medium">Kinematics Model Finalization</h3>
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
              const eventCount = calendarActivity[d] || 0;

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
                  onClick={() => {
                    setCaptureDate(d);
                    setCaptureOpen(true);
                  }}
                  className={`aspect-square rounded-md flex items-center justify-center text-[11px] font-mono border transition-all cursor-pointer hover:scale-110 hover:z-20 ${bgClass} ${textClass} ${shadowClass} ${ringClass}`}
                >
                  {d}
                </div>
              );
            })}
          </div>
        </div>

        {/* MICRO-CYCLE: Daily Timeline */}
        <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-5 relative group cursor-pointer hover:border-[#3f3f46] transition-colors"
             onClick={() => {
                setCaptureDate(14);
                setCaptureOpen(true);
             }}>
          <div className="flex justify-between items-center mb-6">
            <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <Clock className="w-3 h-3 text-teal-400" /> MICRO-CYCLE TIMELINE
            </div>
            <div className="text-[9px] font-mono text-zinc-600 bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700">T-MINUS 02:45:00</div>
          </div>

          <div className="relative pl-6 space-y-6">
            <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-[#2c2c2e] rounded-full" />

            {/* Completed Event */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <div className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-[#1c1c1e] border-2 border-zinc-600 z-10" />
              <div className="opacity-50">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="text-[10px] font-mono text-zinc-500">07:00 - 08:30</span>
                  <span className="text-[9px] font-mono text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">SECTOR 1</span>
                </div>
                <h4 className="text-sm text-zinc-400 line-through">Morning Routine & Lift</h4>
              </div>
            </div>

            {/* Active Event */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <div className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-teal-500 shadow-[0_0_10px_rgba(45,212,191,0.6)] z-10" />
              <div className="absolute -left-[23px] top-4 bottom-[-24px] w-0.5 bg-teal-500/30 z-0" />
              
              <div className="bg-[#232326] border border-teal-500/30 rounded-lg p-3 shadow-[0_0_15px_rgba(45,212,191,0.05)] relative group">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="text-[10px] font-mono text-teal-400 font-bold">09:00 - 12:00</span>
                  <span className="text-[9px] font-mono text-teal-400 bg-teal-500/10 px-1.5 py-0.5 rounded border border-teal-500/20 animate-pulse">ACTIVE</span>
                </div>
                <h4 className="text-sm text-zinc-100 font-medium mb-2 pr-8">Robotics Lab Session</h4>
                <div className="flex gap-2">
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded border text-purple-400 bg-purple-500/10 border-purple-500/20">Robotics</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded border text-amber-400 bg-amber-500/10 border-amber-500/20">Academics</span>
                </div>
              </div>
            </div>

            {/* Upcoming Event */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <div className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-[#1c1c1e] border-2 border-rose-500 z-10 shadow-[0_0_8px_rgba(244,63,94,0.3)]" />
              <div className="relative group pr-8">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="text-[10px] font-mono text-zinc-400">13:30 - 15:00</span>
                  <span className="text-[9px] font-mono text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">DUE SOON</span>
                </div>
                <h4 className="text-sm text-zinc-200">Submit Application Draft</h4>
                <div className="mt-1 flex gap-2">
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded border text-teal-400 bg-teal-500/10 border-teal-500/20">JobApp</span>
                </div>
              </div>
            </div>

            {/* Future Event */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <div className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-[#1c1c1e] border-2 border-zinc-600 z-10" />
              <div>
                <div className="flex justify-between items-baseline mb-1">
                  <span className="text-[10px] font-mono text-zinc-500">17:00 - 18:00</span>
                  <span className="text-[9px] font-mono text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">SECTOR 4</span>
                </div>
                <h4 className="text-sm text-zinc-400">Scheduled Pitstop (Dinner)</h4>
              </div>
            </div>

          </div>
          
          <div className="mt-6 pt-4 border-t border-[#2c2c2e] flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-[10px] font-mono text-zinc-500 flex items-center gap-1">
              <Plus className="w-3 h-3" /> CLICK ANYWHERE TO ADD ENTRY
            </span>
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
        
        {/* Classified Quote */}
        <div className="bg-[#27272a] rounded-2xl p-6 border border-[#3f3f46] relative overflow-hidden shadow-lg group hover:border-[#52525b] transition-colors cursor-pointer" onClick={() => triggerXpGain(5)}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-zinc-700/10 rounded-full blur-3xl group-hover:bg-zinc-600/20 transition-all" />
          <div className="flex items-center gap-2 mb-4 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
            <BookOpen className="w-3 h-3" /> CLASSIFIED COMMS
          </div>
          <p className="font-serif italic text-xl text-zinc-200 leading-snug">
            "{INITIAL_QUOTES[0]}"
          </p>
          <div className="mt-4 flex justify-between items-end">
            <span className="text-xs text-zinc-500 font-mono">— Marcus Aurelius</span>
            <button className="text-[10px] font-mono bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-2 py-1 rounded border border-zinc-700 transition-colors">
              + LOG QUOTE
            </button>
          </div>
        </div>

        {/* Core Routines Matrix */}
        <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-5">
          <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-4 flex justify-between items-center">
            <span>CORE PRESSURES (ROUTINES)</span>
            <span className="text-teal-400">ALL STABLE</span>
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
          <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-4 flex flex-col">
             <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2 flex justify-between">
                <span>XP OUTPUT (LAST 7 LAPS)</span>
                <span className="text-zinc-300">AVG: 200</span>
             </div>
             <div className="flex-1">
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
          <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-4 flex flex-col">
             <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2 flex justify-between">
                <span>BIOMETRIC MASS (KG)</span>
                <span className="text-zinc-300">74.3</span>
             </div>
             <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={WEIGHT_DATA}>
                    <Tooltip contentStyle={{backgroundColor: '#18181b', border: '1px solid #3f3f46', fontSize: '12px', fontFamily: 'monospace', color: '#fff'}} />
                    <Line type="monotone" dataKey="weight" stroke="#2dd4bf" strokeWidth={2} dot={{ fill: '#1c1c1e', stroke: '#2dd4bf', strokeWidth: 2, r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
             </div>
          </div>
        </div>

      </div>
    </div>
  );

  const renderTasks = () => (
    <div className="max-w-6xl mx-auto p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-500">
      <div className="bg-[#1c1c1e] rounded-2xl border border-rose-500/20 p-5 shadow-[0_0_30px_rgba(244,63,94,0.05)]">
        <div className="flex items-center gap-3 mb-6 border-b border-[#2c2c2e] pb-4">
          <div className="p-2 bg-rose-500/10 rounded-lg">
            <Folder className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <h2 className="text-lg font-mono text-zinc-100 uppercase tracking-wide">Untriaged Data</h2>
            <p className="text-xs text-zinc-500 font-mono">Raw input. Awaiting classification.</p>
          </div>
          <div className="ml-auto bg-rose-500/20 text-rose-400 font-mono text-xs px-2 py-1 rounded-md">
            {tasks.filter(t => t.untriaged).length} ITEMS
          </div>
        </div>

        <div className="space-y-3">
          {tasks.filter(t => t.untriaged).map(t => (
            <div key={t.id} className="p-4 bg-[#232326] rounded-xl border border-[#2c2c2e] hover:border-rose-500/30 transition-colors group">
              <p className="text-zinc-300 text-sm mb-3 group-hover:text-zinc-100 transition-colors">{t.text}</p>
              <div className="flex gap-2">
                <button className="text-[10px] font-mono bg-[#1c1c1e] hover:bg-zinc-800 text-zinc-400 px-3 py-1.5 rounded-md border border-[#2c2c2e] transition-colors flex items-center gap-1" onClick={() => {
                   setTasks(tasks.map(task => task.id === t.id ? {...task, untriaged: false, tags: ['JobApp']} : task));
                }}>
                  <Tag className="w-3 h-3" /> CLASSIFY
                </button>
                <button className="text-[10px] font-mono bg-[#1c1c1e] hover:bg-emerald-500/20 hover:text-emerald-400 hover:border-emerald-500/30 text-zinc-400 px-3 py-1.5 rounded-md border border-[#2c2c2e] transition-colors flex items-center gap-1" onClick={() => handleTaskComplete(t.id)}>
                  <Check className="w-3 h-3" /> RESOLVE
                </button>
              </div>
            </div>
          ))}
          {tasks.filter(t => t.untriaged).length === 0 && (
             <div className="text-center p-8 text-zinc-600 font-mono text-sm border border-dashed border-[#2c2c2e] rounded-xl">
               INBOX ZERO. SENSOR ARRAY CLEAR.
             </div>
          )}
        </div>
      </div>

      <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-5">
        <div className="flex items-center gap-3 mb-6 border-b border-[#2c2c2e] pb-4">
          <div className="p-2 bg-teal-500/10 rounded-lg">
            <Crosshair className="w-5 h-5 text-teal-400" />
          </div>
          <div>
            <h2 className="text-lg font-mono text-zinc-100 uppercase tracking-wide">Active Directives</h2>
            <p className="text-xs text-zinc-500 font-mono">Structured and tagged operations.</p>
          </div>
        </div>

        <div className="space-y-3">
          {tasks.filter(t => !t.untriaged).map(t => (
            <div key={t.id} className={`p-4 rounded-xl border transition-all ${t.done ? 'bg-[#18181b] border-[#2c2c2e] opacity-50' : 'bg-[#232326] border-[#3f3f46] hover:border-teal-500/30'}`}>
              <div className="flex items-start gap-3">
                <button 
                  onClick={() => handleTaskComplete(t.id)}
                  className={`mt-1 w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${t.done ? 'bg-teal-500 border-teal-500 text-zinc-900' : 'bg-[#1c1c1e] border-[#52525b] hover:border-teal-400'}`}
                >
                  {t.done && <Check className="w-3 h-3" />}
                </button>
                <div className="flex-1">
                  <p className={`text-sm mb-2 transition-all ${t.done ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}>
                    {t.text}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {t.tags.map(tag => {
                      const style = DOMAIN_TAGS[tag] || { text: 'text-zinc-400', bg: 'bg-zinc-800 border-zinc-700' };
                      return (
                        <span key={tag} className={`text-[10px] font-mono px-2 py-0.5 rounded border ${style.text} ${style.bg} ${t.done ? 'opacity-50' : ''}`}>
                          {tag}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const QuickCaptureModal = () => {
    if (!captureOpen) return null;
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={(e) => {
         if (e.target === e.currentTarget) {
            setCaptureOpen(false);
            setCaptureDate(null);
         }
      }}>
        <div className="bg-[#1c1c1e] border border-[#3f3f46] rounded-2xl w-full max-w-lg shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
          <div className="p-4 border-b border-[#2c2c2e] flex justify-between items-center bg-[#232326]">
            <div className="flex items-center gap-2 text-zinc-100 font-mono text-sm uppercase tracking-wider">
               <Zap className="w-4 h-4 text-teal-400" /> {captureDate ? `Log Event for Jul ${captureDate}` : 'Fast Data Entry'}
            </div>
            <button type="button" onClick={() => { setCaptureOpen(false); setCaptureDate(null); }} className="text-zinc-500 hover:text-zinc-300 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleCaptureSubmit} className="p-4 flex flex-col h-64">
            <textarea
              autoFocus
              value={captureText}
              onChange={(e) => setCaptureText(e.target.value)}
              placeholder="Dump thoughts, tasks, or links here. No classification required."
              className="flex-1 w-full bg-transparent text-zinc-100 placeholder-zinc-600 outline-none resize-none text-lg font-sans leading-relaxed custom-scrollbar"
              spellCheck="false"
            />
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-[#2c2c2e]">
              <div className="text-[10px] font-mono text-zinc-500 flex items-center gap-2">
                <span className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400 border border-zinc-700">INSERT MODE</span>
                <span>ENTER TO SUBMIT • +10 XP</span>
              </div>
              <button 
                type="submit"
                disabled={!captureText.trim()}
                className="bg-zinc-100 text-zinc-900 px-4 py-2 rounded-lg font-mono text-xs font-bold hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-[0_0_15px_rgba(255,255,255,0.2)]"
              >
                COMMIT
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#121214] text-zinc-300 font-sans selection:bg-teal-500/30 overflow-x-hidden">
      
      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-[#121214]/80 backdrop-blur-md border-b border-[#2c2c2e]">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
               <div className="w-8 h-8 rounded bg-gradient-to-br from-zinc-700 to-zinc-900 border border-zinc-600 flex items-center justify-center shadow-[0_0_10px_rgba(255,255,255,0.1)]">
                 <span className="font-mono font-bold text-white tracking-tighter">XP</span>
               </div>
            </div>
            
            <div className="hidden md:flex items-center gap-1 bg-[#1c1c1e] p-1 rounded-lg border border-[#2c2c2e]">
              {[
                { id: 'dashboard', icon: Activity, label: 'TELEMETRY' },
                { id: 'tasks', icon: Check, label: 'DIRECTIVES' },
                { id: 'projects', icon: Database, label: 'SYSTEMS' },
                { id: 'health', icon: Heart, label: 'BIOMETRICS' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-mono transition-all ${
                    activeTab === tab.id 
                      ? 'bg-[#27272a] text-zinc-100 shadow-sm border border-[#3f3f46]' 
                      : 'text-zinc-500 hover:text-zinc-300 hover:bg-[#232326]'
                  }`}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
             <div className="hidden sm:flex items-center gap-3 bg-[#1c1c1e] px-3 py-1.5 rounded-lg border border-[#2c2c2e]">
               <span className="text-[10px] font-mono text-zinc-500 uppercase">SYS ONLINE</span>
               <div className="w-2 h-2 rounded-full bg-teal-500 shadow-[0_0_8px_rgba(45,212,191,0.8)] animate-pulse" />
             </div>
            <button 
              onClick={() => setCaptureOpen(true)}
              className="flex items-center gap-2 bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/30 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(45,212,191,0.1)] hover:shadow-[0_0_20px_rgba(45,212,191,0.2)]"
            >
              <Plus className="w-4 h-4" /> CAPTURE
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="min-h-[calc(100vh-4rem)] pb-20">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'tasks' && renderTasks()}
        
        {(activeTab === 'projects' || activeTab === 'health') && (
           <div className="flex flex-col items-center justify-center h-[60vh] text-zinc-500 font-mono text-sm">
              <Settings className="w-12 h-12 mb-4 opacity-20 animate-spin-slow" />
              <p>MODULE [{activeTab.toUpperCase()}] OFFLINE.</p>
              <p className="text-[10px] mt-2">Awaiting deployment in next cycle.</p>
           </div>
        )}
      </main>

      <QuickCaptureModal />

      {/* Global styles */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #52525b; }
      `}} />
    </div>
  );
}