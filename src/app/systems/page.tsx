"use client";

import { Activity, Apple, Briefcase, Sparkles, Check, X, Edit3, Target, Crosshair, FileText } from "lucide-react";
import { useState, Suspense, useEffect } from "react";
import { useSearchParams } from 'next/navigation';
import { readMarkdownFile, writeMarkdownFile } from '@/app/actions/files';
import { readDailyProgress, saveDailyProgress } from '@/app/actions/progress';
import { submitJournal } from '@/app/actions/journal';
import SmartTextarea from '@/components/SmartTextarea';
import AssignedCaptures from '@/components/AssignedCaptures';

function ProgressRing({ percentage }: { percentage: number }) {
  const radius = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-5 h-5">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 24 24">
        <circle
          cx="12"
          cy="12"
          r={radius}
          stroke="currentColor"
          strokeWidth="4"
          fill="transparent"
          className="text-zinc-800"
        />
        <circle
          cx="12"
          cy="12"
          r={radius}
          stroke="currentColor"
          strokeWidth="4"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="text-teal-400 transition-all duration-500 ease-out"
        />
      </svg>
    </div>
  );
}

function parseIdealRoutine(markdown: string) {
  const sections: Record<string, string[]> = {
    EXERCISE: [],
    DIET: [],
    WORK: [],
    "FAITH/MIND": [],
  };
  
  let currentSection = "";
  const lines = markdown.split('\n');
  
  for (const line of lines) {
    if (line.startsWith('# ')) {
      const header = line.replace('# ', '').trim().toUpperCase();
      if (header === 'MIND' || header === 'FAITH/MIND' || header === 'FAITH & MIND') {
        currentSection = 'FAITH/MIND';
      } else if (sections[header] !== undefined) {
        currentSection = header;
      } else {
        currentSection = "";
      }
    } else if (line.match(/^- \[.\] /)) {
      if (currentSection && sections[currentSection]) {
        const text = line.replace(/^- \[.\] /, '').trim();
        sections[currentSection].push(text);
      }
    }
  }
  
  return sections;
}

function SystemsContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get('view') || 'overview';

  const [editingFile, setEditingFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState('');
  
  const [routineContent, setRoutineContent] = useState('');
  const [challengeContent, setChallengeContent] = useState('');
  const [parsedRoutines, setParsedRoutines] = useState<Record<string, string[]>>({});
  
  // Daily Progress State
  const todayStr = new Date().toISOString().split('T')[0];
  const [dailyProgress, setDailyProgress] = useState<Record<string, Record<string, boolean>>>({});

  useEffect(() => {
    readMarkdownFile('ideal_routine.md').then((content) => {
      setRoutineContent(content);
      setParsedRoutines(parseIdealRoutine(content));
    });
    
    if (view !== 'overview') {
      readMarkdownFile('challenge_examples.md').then(setChallengeContent);
    }
    
    readDailyProgress(todayStr).then(setDailyProgress);
  }, [view, todayStr]);

  const handleEditFile = async (filename: string) => {
    const content = await readMarkdownFile(filename);
    setFileContent(content);
    setEditingFile(filename);
  };

  const handleSaveFile = async () => {
    if (editingFile) {
      await writeMarkdownFile(editingFile, fileContent);
      if (editingFile === 'ideal_routine.md') {
        setRoutineContent(fileContent);
        setParsedRoutines(parseIdealRoutine(fileContent));
      }
      if (editingFile === 'challenge_examples.md') setChallengeContent(fileContent);
      setEditingFile(null);
    }
  };

  const handleToggleHabit = async (sysName: string, habit: string) => {
    const isChecked = dailyProgress[sysName]?.[habit] || false;
    const newChecked = !isChecked;
    
    setDailyProgress(prev => ({
      ...prev,
      [sysName]: {
        ...(prev[sysName] || {}),
        [habit]: newChecked
      }
    }));
    
    await saveDailyProgress(todayStr, sysName, habit, newChecked);
  };

  const baseSystems = [
    { name: "EXERCISE", icon: <Activity size={20} />, color: "var(--color-primary)", routines: ["LIFT", "RUN", "STRETCH"] },
    { name: "DIET", icon: <Apple size={20} />, color: "var(--color-urgency)", routines: ["MACROS", "FASTING"] },
    { name: "WORK", icon: <Briefcase size={20} />, color: "#3B82F6", routines: ["CODE", "MEETINGS"] },
    { name: "FAITH/MIND", icon: <Sparkles size={20} />, color: "var(--color-secondary)", routines: ["SLEEP", "MEDITATE", "JOURNAL"] },
  ];

  const systems = baseSystems.map(sys => ({
    ...sys,
    timeline: parsedRoutines[sys.name] || []
  }));

  const [answers, setAnswers] = useState<Record<string, boolean | null>>({
    read: null,
    sunlight: null,
    stretch: true,
    sugar: false,
    caffeine: null
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleJournalSubmit = async () => {
    setIsSubmitting(true);
    setSubmitSuccess(false);
    try {
      const res = await submitJournal(todayStr, answers);
      if (res.success) {
        setSubmitSuccess(true);
        setTimeout(() => setSubmitSuccess(false), 3000);
      } else {
        alert("Failed to save journal: " + res.error);
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const questions = [
    { id: "read", text: "Did you read non-fiction?", category: "MIND" },
    { id: "sunlight", text: "Did you view morning sunlight?", category: "RECOVERY" },
    { id: "stretch", text: "Did you stretch?", category: "RECOVERY" },
    { id: "sugar", text: "Did you consume added sugar?", category: "DIET" },
    { id: "caffeine", text: "Did you consume caffeine?", category: "DIET" },
  ];

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 animate-in fade-in duration-500 h-full overflow-y-auto">
      {view === 'overview' && (
        <>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1.5fr", gap: "24px", height: "100%" }}>
          {/* Left Column: Systems */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px", overflowY: "auto" }}>
            <h1 className="font-tech" style={{ fontSize: "1.2rem" }}>SYSTEMS OVERVIEW</h1>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", paddingBottom: "24px" }}>
          {systems.map((sys) => {
            const completedCount = sys.timeline.filter(t => dailyProgress[sys.name]?.[t]).length;
            const totalCount = sys.timeline.length;
            const completionPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
            
            return (
              <div key={sys.name} className="card" style={{ display: "flex", flexDirection: "column", gap: "16px", margin: 0 }}>
                <div className="card-header font-tech" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", fontSize: "1rem", color: sys.color, borderBottom: `1px solid var(--border-color)`, paddingBottom: "12px", margin: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    {sys.icon} {sys.name}
                  </div>
                  {totalCount > 0 && <ProgressRing percentage={completionPercent} />}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "16px", flex: 1 }}>
                  <div>
                    <div className="font-tech" style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "8px" }}>ROUTINES</div>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {sys.routines.map(r => (
                        <span key={r} className="pill" style={{ border: `1px solid ${sys.color}`, color: sys.color }}>{r}</span>
                      ))}
                    </div>
                  </div>

                  <div style={{ flex: 1 }}>
                    <div className="font-tech" style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "8px", display: "flex", justifyContent: "space-between" }}>
                      TIMELINE
                      <button onClick={() => handleEditFile('ideal_routine.md')} className="text-zinc-500 hover:text-zinc-300 transition-colors">
                        <Edit3 size={12} />
                      </button>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {sys.timeline.length === 0 && (
                        <div className="text-zinc-500 text-xs italic">No habits found. Edit Ideal Routine.</div>
                      )}
                      {sys.timeline.map((t, i) => {
                        const isChecked = dailyProgress[sys.name]?.[t] || false;
                        return (
                          <div 
                            key={i} 
                            onClick={() => handleToggleHabit(sys.name, t)}
                            className="cursor-pointer group"
                            style={{ display: "flex", alignItems: "flex-start", gap: "12px", fontSize: "0.9rem" }}
                          >
                            <div style={{ 
                              marginTop: "4px",
                              width: "14px", height: "14px", minWidth: "14px",
                              border: `1px solid ${isChecked ? sys.color : 'var(--border-color)'}`, 
                              backgroundColor: isChecked ? sys.color : 'transparent',
                              borderRadius: "4px",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              transition: "all 0.2s"
                            }}>
                              {isChecked && <Check size={10} color="#000" strokeWidth={3} />}
                            </div>
                            <span style={{ 
                              color: isChecked ? "var(--text-disabled)" : "var(--text-primary)",
                              textDecoration: isChecked ? "line-through" : "none",
                              transition: "all 0.2s",
                              lineHeight: "1.4"
                            }}>{t}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Journal */}
      <div style={{ display: "flex", flexDirection: "column", gap: "16px", height: "100%", borderLeft: "1px solid var(--border-color)", paddingLeft: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1 className="font-tech" style={{ fontSize: "1.2rem", display: "flex", alignItems: "center", gap: "8px" }}><Edit3 size={20} /> DAILY JOURNAL</h1>
          <span className="pill" style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase()}</span>
        </div>

        <div className="card" style={{ padding: "0", flex: 1, display: "flex", flexDirection: "column" }}>
          {questions.map((q, i) => {
            const ans = answers[q.id];
            const isSuccessActive = ans === true;
            const isFailActive = ans === false;
            
            return (
              <div key={q.id} style={{ 
                display: "flex", justifyContent: "space-between", alignItems: "center", 
                padding: "16px 20px", 
                borderBottom: i < questions.length - 1 ? "1px solid var(--border-color)" : "none",
                backgroundColor: isSuccessActive ? "rgba(32, 213, 165, 0.05)" : isFailActive ? "rgba(255, 59, 48, 0.05)" : "transparent",
                transition: "background-color 0.2s"
              }}>
                <div>
                  <div className="font-tech" style={{ fontSize: "0.7rem", color: "var(--text-secondary)", marginBottom: "4px" }}>{q.category}</div>
                  <div style={{ fontSize: "0.9rem" }}>{q.text}</div>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button 
                    onClick={() => setAnswers({...answers, [q.id]: false})}
                    style={{ 
                      width: "36px", height: "36px", borderRadius: "10px", border: "1px solid", 
                      borderColor: isFailActive ? "var(--color-urgency)" : "var(--border-color)",
                      backgroundColor: isFailActive ? "var(--color-urgency)" : "var(--bg-app)",
                      color: isFailActive ? "var(--bg-app)" : "var(--text-disabled)",
                      display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.2s"
                    }}>
                    <X size={16} />
                  </button>
                  <button 
                    onClick={() => setAnswers({...answers, [q.id]: true})}
                    style={{ 
                      width: "36px", height: "36px", borderRadius: "10px", border: "1px solid", 
                      borderColor: isSuccessActive ? "var(--color-primary)" : "var(--border-color)",
                      backgroundColor: isSuccessActive ? "var(--color-primary)" : "var(--bg-app)",
                      color: isSuccessActive ? "var(--bg-app)" : "var(--text-disabled)",
                      display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.2s"
                    }}>
                    <Check size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <button 
          onClick={handleJournalSubmit}
          disabled={isSubmitting}
          className="btn-primary" 
          style={{ width: "100%", justifyContent: "center", padding: "16px", fontSize: "1rem", backgroundColor: submitSuccess ? "var(--color-primary)" : undefined }}
        >
          {isSubmitting ? "SAVING..." : submitSuccess ? "SAVED!" : "SUBMIT JOURNAL"}
        </button>
      </div>
      </div>
      <AssignedCaptures currentTabId="systems-overview" />
      </>
      )}

      {['exercise', 'diet', 'work', 'mind'].includes(view) && (() => {
        const systemNameForView = view === 'exercise' ? 'EXERCISE' : view === 'diet' ? 'DIET' : view === 'work' ? 'WORK' : 'FAITH/MIND';
        const specificRoutines = parsedRoutines[systemNameForView] || [];
        
        return (
        <div className="flex flex-col gap-6">
          <h1 className="font-tech text-xl flex items-center gap-2" style={{ 
            color: view === 'exercise' ? 'var(--color-primary)' : 
                   view === 'diet' ? 'var(--color-urgency)' : 
                   view === 'work' ? '#3B82F6' : 'var(--color-secondary)'
          }}>
            {view === 'exercise' && <Activity />}
            {view === 'diet' && <Apple />}
            {view === 'work' && <Briefcase />}
            {view === 'mind' && <Sparkles />}
            {view.toUpperCase()} SYSTEM
          </h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <div className="card-header font-tech flex items-center gap-2 justify-between">
                <div className="flex items-center gap-2">
                  <Target size={16} /> DAILY IDEAL
                </div>
                <button 
                  onClick={() => handleEditFile('ideal_routine.md')}
                  className="btn-secondary text-xs p-1 px-2 border-zinc-700 hover:border-zinc-500"
                >
                  <Edit3 size={12} /> CHANGE IDEALS
                </button>
              </div>
              <div className="p-4 flex flex-col gap-4 text-zinc-400">
                <p>Define the perfect daily routine and standards for this system here.</p>
                <div className="p-4 bg-[#1c1c1e] border border-[#2c2c2e] rounded-lg">
                  <div className="flex items-start gap-4">
                    <div className="flex-1 font-mono text-xs whitespace-pre-wrap flex flex-col gap-2">
                      {specificRoutines.length > 0 
                        ? specificRoutines.map((t, i) => <div key={i}>- {t}</div>)
                        : "[No ideal routine defined yet for this system. Click Change Ideals to add.]"}
                    </div>
                    {/* Mock Habit Tracker / Streak */}
                    <div className="w-16 flex flex-col items-center justify-start gap-2 border-l border-[#2c2c2e] pl-4">
                      <div className="text-[10px] font-tech text-teal-400">STREAK</div>
                      <div className="text-xl font-bold text-zinc-100 flex items-center gap-1">
                         🔥 5
                      </div>
                      <div className="flex gap-1 mt-2">
                        {['S','M','T','W','T','F','S'].map((day, i) => (
                           <div key={i} className={`w-1.5 h-1.5 rounded-full ${i < 5 ? 'bg-teal-500' : 'bg-zinc-700'}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header font-tech flex items-center gap-2 justify-between">
                <div className="flex items-center gap-2">
                  <Crosshair size={16} /> CHALLENGES
                </div>
                <button 
                  onClick={() => handleEditFile('challenge_examples.md')}
                  className="btn-secondary text-xs p-1 px-2 border-zinc-700 hover:border-zinc-500"
                >
                  <Edit3 size={12} /> CHANGE CHALLENGES
                </button>
              </div>
              <div className="p-4 flex flex-col gap-4 text-zinc-400">
                <p>Active and pending challenges related to this specific system.</p>
                <div className="p-4 bg-[#1c1c1e] border border-[#2c2c2e] rounded-lg font-mono text-xs whitespace-pre-wrap">
                  {challengeContent || "[No challenges defined. Click Change Challenges to add.]"}
                </div>
              </div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* Markdown Editor Modal */}
      {editingFile && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#1c1c1e] border border-[#3f3f46] rounded-2xl w-full max-w-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col h-[70vh]">
            <div className="p-4 border-b border-[#2c2c2e] flex justify-between items-center bg-[#232326]">
              <div className="flex items-center gap-2 text-zinc-100 font-mono text-sm uppercase tracking-wider">
                 <FileText className="w-4 h-4 text-teal-400" /> EDIT {editingFile}
              </div>
              <button type="button" onClick={() => setEditingFile(null)} className="text-zinc-500 hover:text-zinc-300 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 p-4 bg-[#121214] flex flex-col">
              <SmartTextarea 
                value={fileContent}
                onChange={setFileContent}
                className="w-full flex-1 bg-transparent border-none text-zinc-300 font-mono text-sm outline-none resize-none custom-scrollbar"
              />
            </div>
            <div className="p-4 border-t border-[#2c2c2e] bg-[#232326] flex justify-end gap-3">
              <button onClick={() => setEditingFile(null)} className="btn-secondary">
                CANCEL
              </button>
              <button onClick={handleSaveFile} className="btn-primary">
                SAVE CHANGES
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Systems() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Loading systems...</div>}>
      <SystemsContent />
    </Suspense>
  );
}
