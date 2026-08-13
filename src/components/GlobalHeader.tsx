"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Plus, X, Zap, Calendar, Upload, Menu } from 'lucide-react';
import { addCapture } from '@/app/actions/capture';
import { getAvailableProjects, addProjectToDomain } from '@/app/actions/projects';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import SmartTextarea from '@/components/SmartTextarea';

export default function GlobalHeader() {
  const [captureOpen, setCaptureOpen] = useState(false);
  const [captureText, setCaptureText] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [isDue, setIsDue] = useState(false);
  
  const [availableProjects, setAvailableProjects] = useState<{domain: string, title: string, tag: string}[]>([]);
  const [selectedProjectTag, setSelectedProjectTag] = useState('');
  
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjectDomain, setNewProjectDomain] = useState('GENERAL');
  const [newProjectTitle, setNewProjectTitle] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const router = useRouter();
  const pathname = usePathname() || '';
  const searchParams = useSearchParams();

  useEffect(() => {
    getAvailableProjects().then(setAvailableProjects).catch(console.error);

    const handleOpenCapture = (e: CustomEvent) => {
      setCaptureOpen(true);
      if (e.detail?.tags) {
        setCaptureText(e.detail.tags.map((t: string) => `#${t} `).join(''));
      }
    };
    window.addEventListener('open-capture', handleOpenCapture as EventListener);
    return () => window.removeEventListener('open-capture', handleOpenCapture as EventListener);
  }, []);

  const handleCaptureClick = () => {
    let defaultTags = "";
    
    // Determine tags based on pathname
    if (pathname.includes("/biometrics")) {
      defaultTags += "#Biometrics ";
      const view = searchParams?.get('view');
      if (view === 'diet') defaultTags += "#Diet ";
      else if (view === 'exercise') defaultTags += "#Exercise ";
    } else if (pathname.includes("/projects")) {
      defaultTags += "#Projects ";
    } else if (pathname.includes("/systems")) {
      defaultTags += "#Systems ";
    } else if (pathname.includes("/work")) {
      defaultTags += "#Work ";
    }
    
    setCaptureText(defaultTags);
    setCaptureOpen(true);
  };

  const insertDateTime = () => {
    if (selectedDate) {
      setIsDue(true);
      setShowDatePicker(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCaptureText(prev => prev + (prev ? '\n\n' : '') + content);
    };
    reader.readAsText(file);
    // Reset the input so the same file can be uploaded again if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCaptureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captureText.trim()) return;
    
    // Create new project if applicable
    let finalProjectTag = selectedProjectTag;
    if (showNewProject && newProjectTitle.trim()) {
      await addProjectToDomain(newProjectDomain, newProjectTitle.trim());
      finalProjectTag = `Project:${newProjectTitle.trim().replace(/\s+/g, '-')}`;
      // Refresh available projects
      getAvailableProjects().then(setAvailableProjects).catch(console.error);
    }

    // Append the selected project tag if it's not already in the text
    let finalCaptureText = captureText;
    if (finalProjectTag && !finalCaptureText.includes(finalProjectTag)) {
      finalCaptureText += ` #${finalProjectTag}`;
    }
    
    // Call Server Action
    try {
      let dDate, dTime;
      if (isDue && selectedDate) {
        const parts = selectedDate.split('T');
        dDate = parts[0];
        dTime = parts[1];
      }
      await addCapture(finalCaptureText, dDate, dTime);
    } catch (err) {
      console.error(err);
    }

    setCaptureText('');
    setCaptureOpen(false);
    setShowNewProject(false);
    setNewProjectTitle('');
    setSelectedDate('');
    setIsDue(false);
    
    // Refresh to show new capture if on directives page
    router.refresh();
  };

  return (
    <>
      <nav className="sticky top-0 z-40 bg-[#121214]/80 backdrop-blur-md border-b border-[#2c2c2e]">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <button 
            className="md:hidden p-2 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-md transition-colors"
            onClick={() => window.dispatchEvent(new CustomEvent('toggle-mobile-sidebar'))}
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-4 ml-auto">
             <div className="hidden sm:flex items-center gap-3 bg-[#1c1c1e] px-3 py-1.5 rounded-lg border border-[#2c2c2e]">
               <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">SYS ONLINE</span>
               <div className="w-2 h-2 rounded-full bg-teal-500 shadow-[0_0_8px_rgba(45,212,191,0.8)] animate-pulse" />
             </div>
            <button 
              onClick={handleCaptureClick}
              className="flex items-center gap-2 bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/30 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(45,212,191,0.1)] hover:shadow-[0_0_20px_rgba(45,212,191,0.2)]"
            >
              <Plus className="w-4 h-4" /> CAPTURE
            </button>
          </div>
        </div>
      </nav>

      {/* Quick Capture Modal */}
      {captureOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={(e) => {
           if (e.target === e.currentTarget) setCaptureOpen(false);
        }}>
          <div className="bg-[#1c1c1e] border border-[#3f3f46] rounded-2xl w-[95vw] md:w-full max-w-lg shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-visible animate-in slide-in-from-bottom-4 duration-300 relative">
            <div className="p-4 border-b border-[#2c2c2e] flex justify-between items-center bg-[#232326] rounded-t-2xl">
              <div className="flex items-center gap-2 text-zinc-100 font-mono text-sm uppercase tracking-wider">
                 <Zap className="w-4 h-4 text-teal-400" /> Fast Data Entry
              </div>
              <button type="button" onClick={() => setCaptureOpen(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCaptureSubmit} className="p-4 flex flex-col h-64 relative">
              <SmartTextarea
                autoFocus
                value={captureText}
                onChange={setCaptureText}
                onSubmit={() => handleCaptureSubmit({ preventDefault: () => {} } as any)}
                placeholder="Dump thoughts, tasks, or links here. Type # for tags."
                className="flex-1 w-full bg-transparent text-zinc-100 placeholder-zinc-600 outline-none resize-none text-lg font-sans leading-relaxed custom-scrollbar h-full"
              />

              <div className="flex justify-between items-center mt-4 pt-4 border-t border-[#2c2c2e]">
                <div className="text-[10px] font-mono text-zinc-500 flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400 border border-zinc-700">INSERT MODE</span>
                    <span>ENTER TO SUBMIT</span>
                  </div>
                  
                  {/* Date/Time Picker Trigger */}
                  <button 
                    type="button" 
                    onClick={() => setShowDatePicker(!showDatePicker)} 
                    className={`text-zinc-500 hover:text-zinc-300 transition-colors p-1.5 rounded border flex items-center justify-center gap-1 ${isDue ? 'bg-teal-500/20 border-teal-500/30 text-teal-400' : 'bg-zinc-800/50 border-zinc-800'}`}
                    title="Set Due Date"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    {isDue && <span className="text-[9px] font-mono ml-1">{selectedDate.replace('T', ' ')}</span>}
                  </button>
                  
                  {/* Markdown File Upload */}
                  <input 
                    type="file" 
                    accept=".md,.txt" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    className="hidden" 
                  />
                  <button 
                    type="button" 
                    onClick={() => fileInputRef.current?.click()} 
                    className="text-zinc-500 hover:text-zinc-300 transition-colors bg-zinc-800/50 p-1.5 rounded border border-zinc-800 flex items-center justify-center gap-1"
                    title="Upload Markdown File"
                  >
                    <Upload className="w-3.5 h-3.5" />
                  </button>

                  <select
                    value={selectedProjectTag}
                    onChange={(e) => setSelectedProjectTag(e.target.value)}
                    disabled={showNewProject}
                    className="bg-zinc-800/50 border border-zinc-800 text-zinc-300 text-[10px] rounded p-1 outline-none focus:border-teal-500/50 disabled:opacity-50"
                  >
                    <option value="">No Project Assigned</option>
                    {availableProjects.map(p => (
                      <option key={p.tag} value={p.tag}>
                        {p.title}
                      </option>
                    ))}
                  </select>

                  <button 
                    type="button"
                    onClick={() => setShowNewProject(!showNewProject)}
                    className={`text-[10px] font-mono px-2 py-1 rounded border transition-colors ${showNewProject ? 'bg-teal-500/20 text-teal-400 border-teal-500/30' : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:text-zinc-300'}`}
                  >
                    + NEW PROJECT
                  </button>
                </div>

                <button 
                  type="submit"
                  disabled={!captureText.trim()}
                  className="bg-zinc-100 text-zinc-900 px-4 py-2 rounded-lg font-mono text-xs font-bold hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                >
                  COMMIT
                </button>
              </div>
              
              {showNewProject && (
                <div className="absolute bottom-16 right-4 bg-[#232326] p-3 rounded-lg border border-[#3f3f46] flex gap-2 items-center shadow-lg animate-in fade-in zoom-in-95 duration-150">
                  <select 
                    value={newProjectDomain} 
                    onChange={e => setNewProjectDomain(e.target.value)}
                    className="bg-[#1c1c1e] text-zinc-300 border border-[#2c2c2e] rounded p-1 text-xs font-mono outline-none focus:border-teal-500/50"
                  >
                    <option value="GENERAL">General</option>
                    <option value="AI/ML">AI/ML</option>
                    <option value="ELECTRONICS">Electronics</option>
                    <option value="ROBOTICS">Robotics</option>
                    <option value="MASTERS">Masters</option>
                  </select>
                  <input 
                    type="text" 
                    placeholder="Project Title" 
                    value={newProjectTitle}
                    onChange={e => setNewProjectTitle(e.target.value)}
                    className="bg-[#1c1c1e] text-zinc-300 border border-[#2c2c2e] rounded p-1.5 text-xs font-mono outline-none focus:border-teal-500/50 w-40"
                  />
                </div>
              )}

              {/* Date/Time Picker Popover */}
              {showDatePicker && (
                <div className="absolute bottom-16 left-4 bg-[#232326] p-2 rounded-lg border border-[#3f3f46] flex gap-2 items-center shadow-lg animate-in fade-in zoom-in-95 duration-150">
                  <input 
                    type="datetime-local" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="bg-[#1c1c1e] text-zinc-300 border border-[#2c2c2e] rounded p-1 text-xs font-mono outline-none focus:border-teal-500/50"
                  />
                  <button 
                    type="button" 
                    onClick={insertDateTime} 
                    className="text-xs font-mono bg-teal-500/20 text-teal-400 hover:bg-teal-500/30 px-3 py-1 rounded transition-colors"
                  >
                    Add
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  );
}
