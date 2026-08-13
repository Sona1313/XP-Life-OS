"use client";

import React, { useState, useMemo, Suspense, useEffect } from 'react';
import { Check, Tag, Folder, Crosshair, Search, Zap, Flame, List as ListIcon, Settings, Trash2, Play } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Chip } from '@/components/ui/heroui-chip';
import EditCaptureModal from '@/components/EditCaptureModal';
import { getAllCaptures, softDeleteCapture, updateCapture } from '@/app/actions/capture';
import { readJsonFile, writeJsonFile } from '@/app/actions/files';

const DOMAIN_TAGS = {
  Robotics: { text: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20', shadow: 'shadow-[0_0_10px_rgba(168,85,247,0.2)]' },
  JobApp: { text: 'text-teal-400', bg: 'bg-teal-500/10 border-teal-500/20', shadow: 'shadow-[0_0_10px_rgba(45,212,191,0.2)]' },
  Dreams5Y: { text: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20', shadow: 'shadow-[0_0_10px_rgba(251,113,133,0.2)]' },
  Fitness: { text: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', shadow: 'shadow-[0_0_10px_rgba(52,211,153,0.2)]' },
  Academics: { text: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', shadow: 'shadow-[0_0_10px_rgba(251,191,36,0.2)]' }
};

function DirectoryContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get('view') || 'overview';
  
  const [searchQuery, setSearchQuery] = useState('');
  const [editingCaptureId, setEditingCaptureId] = useState<number | null>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  
  // Tags Config State
  const [customTags, setCustomTags] = useState<any[]>([]);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('teal');
  const [newTagTab, setNewTagTab] = useState('systems-overview');

  useEffect(() => {
    readJsonFile('tags_config.json').then((data) => {
      if (data && Array.isArray(data)) {
        setCustomTags(data);
      }
    });

    getAllCaptures().then((data) => {
      if (data) {
        setTasks(data.map(item => ({
          id: item.id,
          text: item.content,
          tags: item.tags || [],
          untriaged: !item.tags || item.tags.length === 0,
          done: item.tags?.some((tag: string) => tag.toLowerCase() === 'xp-completed'),
          started: item.tags?.some((tag: string) => tag.toLowerCase() === 'xp-started'),
          type: item.tags?.includes('Projects') ? 'challenge' : 'capture',
          created_at: item.created_at
        })));
      }
    }).catch(console.error);
  }, []);

  const handleTaskComplete = async (id: number) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const isNowDone = !task.done;
    
    // Update local state optimistically
    setTasks(tasks.map(t => t.id === id ? { ...t, done: isNowDone, started: false } : t));
    
    try {
      // Modify text to add/remove tags
      let newText = task.text;
      if (isNowDone) {
        newText = newText.replace(/#xp-started/ig, '').trim() + ' #xp-completed';
      } else {
        newText = newText.replace(/#xp-completed/ig, '').trim();
      }
      await updateCapture(id.toString(), newText);
    } catch (e) {
      console.error(e);
      // Revert on error
      setTasks(tasks.map(t => t.id === id ? { ...t, done: task.done, started: task.started } : t));
    }
  };

  const handleTaskStart = async (id: number) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const isNowStarted = !task.started;
    
    // Update local state optimistically
    setTasks(tasks.map(t => t.id === id ? { ...t, started: isNowStarted } : t));
    
    try {
      let newText = task.text;
      if (isNowStarted) {
        newText = newText.replace(/#xp-completed/ig, '').trim() + ' #xp-started';
      } else {
        newText = newText.replace(/#xp-started/ig, '').trim();
      }
      await updateCapture(id.toString(), newText);
    } catch (e) {
      console.error(e);
      setTasks(tasks.map(t => t.id === id ? { ...t, started: task.started } : t));
    }
  };

  const filteredTasks = useMemo(() => {
    if (!searchQuery) return tasks;
    const lowerQuery = searchQuery.toLowerCase();
    return tasks.filter(t => 
      t.text.toLowerCase().includes(lowerQuery) || 
      t.tags.some((tag: string) => tag.toLowerCase().includes(lowerQuery) || `#${tag.toLowerCase()}`.includes(lowerQuery))
    );
  }, [searchQuery, tasks]);

  const untriagedTasks = filteredTasks.filter(t => t.untriaged);
  
  const activeDirectives = useMemo(() => {
    const allXp = filteredTasks.filter(t => !t.untriaged && t.tags?.some((tag: string) => tag.toLowerCase() === 'xp'));
    
    // Separate into completed, started, and unstarted
    const completed = allXp.filter(t => t.done);
    const started = allXp.filter(t => t.started && !t.done);
    const unstarted = allXp.filter(t => !t.done && !t.started);
    
    // Rotate unstarted (Yellow) weekly
    const d = new Date();
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay()||7));
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
    const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1)/7);
    
    // Deterministic shuffle of unstarted based on weekNo
    const shuffledUnstarted = [...unstarted].sort((a, b) => {
      const hashA = (a.id * weekNo) % 100;
      const hashB = (b.id * weekNo) % 100;
      return hashA - hashB;
    });
    
    const assignedThisWeek = shuffledUnstarted.slice(0, 3); // Pick 3 for the week
    
    // Combine them in order: Started (Blue), Assigned (Yellow), Completed (Green)
    return [...started, ...assignedThisWeek, ...completed];
  }, [filteredTasks]);
  
  const editingCapture = tasks.find(t => t.id === editingCaptureId);

  const handleSaveTag = async () => {
    if (!newTagName) return;
    const newTag = { name: newTagName, color: newTagColor, mappedTab: newTagTab };
    
    let updatedTags;
    const existingIndex = customTags.findIndex(t => t.name.toLowerCase() === newTagName.toLowerCase());
    
    if (existingIndex >= 0) {
      updatedTags = [...customTags];
      updatedTags[existingIndex] = newTag;
    } else {
      updatedTags = [...customTags, newTag];
    }
    
    setCustomTags(updatedTags);
    await writeJsonFile('tags_config.json', updatedTags);
    setNewTagName('');
  };

  const handleDeleteCapture = async (id: string, text: string) => {
    if (!confirm("Move this capture to trash?")) return;
    try {
      await softDeleteCapture(id, text);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteTag = async (tagName: string) => {
    const updatedTags = customTags.filter(t => t.name !== tagName);
    setCustomTags(updatedTags);
    await writeJsonFile('tags_config.json', updatedTags);
  };

  // Merge domain tags with custom tags
  const getTagStyle = (tagName: string) => {
    const defaultStyle = (DOMAIN_TAGS as any)[tagName];
    if (defaultStyle) return defaultStyle;
    
    const custom = customTags.find(t => t.name.toLowerCase() === tagName.toLowerCase());
    if (custom) {
      return { text: `text-${custom.color}-400`, bg: `bg-${custom.color}-500/10 border-${custom.color}-500/20`, shadow: 'none' };
    }
    return { text: 'text-zinc-400', bg: 'default' };
  };

  // Extract all distinct tags from captures
  const allDiscoveredTags = useMemo(() => {
    const tagSet = new Set<string>();
    tasks.forEach(t => {
      if (t.tags) t.tags.forEach((tag: string) => tagSet.add(tag));
    });
    return Array.from(tagSet);
  }, [tasks]);

  const unmappedTags = allDiscoveredTags.filter(tag => 
    !customTags.find(t => t.name.toLowerCase() === tag.toLowerCase()) && 
    !(DOMAIN_TAGS as any)[tag]
  );

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 animate-in fade-in duration-500">
      
      {/* Search Header - Only shown in Overview and All Captures */}
      {(view === 'overview' || view === 'all') && (
        <div className="mb-8 bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-2 flex items-center shadow-lg transition-all focus-within:border-teal-500/50 focus-within:shadow-[0_0_20px_rgba(45,212,191,0.1)]">
          <div className="pl-4 pr-2">
             <Search className="w-5 h-5 text-zinc-500" />
          </div>
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search captures, tasks, or #tags..."
            className="flex-1 bg-transparent border-none text-zinc-100 placeholder-zinc-500 outline-none p-3 font-sans text-lg"
          />
          {searchQuery && (
            <div className="px-4 text-[10px] font-mono text-teal-400 bg-teal-500/10 py-1 rounded-md border border-teal-500/20 mr-2">
              FILTER ACTIVE
            </div>
          )}
        </div>
      )}

      {view === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Column: XP Challenges / Active Directives */}
          <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-6">
            <div className="flex items-center gap-3 mb-6 border-b border-[#2c2c2e] pb-4">
            <div className="p-2 bg-teal-500/10 rounded-lg">
              <Crosshair className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <h2 className="text-lg font-mono text-zinc-100 uppercase tracking-wide flex items-center gap-2">
                XP Challenges <Zap className="w-4 h-4 text-amber-400" />
              </h2>
              <p className="text-xs text-zinc-500 font-mono">Structured and tagged operations.</p>
            </div>
          </div>

          <div className="space-y-4">
            {activeDirectives.map((t, idx) => {
              const isStarted = t.started && !t.done;
              const isUnstarted = !t.started && !t.done;
              
              let bgStyle = 'bg-[#232326] border-[#3f3f46] hover:border-amber-500/40';
              if (t.done) bgStyle = 'bg-[#18181b] border-[#2c2c2e] opacity-50';
              else if (isStarted) bgStyle = 'bg-[#1c1c2e] border-blue-500/50 hover:border-blue-400';
              else if (isUnstarted) bgStyle = 'bg-[#26261c] border-amber-500/40 hover:border-amber-400';

              return (
              <div 
                key={t.id} 
                onClick={() => setEditingCaptureId(t.id)}
                className={`p-5 rounded-xl border transition-all duration-300 cursor-pointer animate-in slide-in-from-left-4 ${bgStyle} hover:shadow-[0_0_15px_rgba(45,212,191,0.1)] hover:-translate-y-0.5 group`}
                style={{ animationDelay: `${idx * 75}ms` }}
              >
                <div className="flex items-start gap-4">
                  {isUnstarted ? (
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleTaskStart(t.id); }}
                      className="mt-1 w-5 h-5 rounded-full flex items-center justify-center shrink-0 border bg-[#1c1c1e] border-amber-500/50 hover:bg-amber-500 hover:text-zinc-900 transition-all text-amber-500"
                    >
                      <Play className="w-3 h-3 ml-0.5" />
                    </button>
                  ) : (
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleTaskComplete(t.id); }}
                      className={`mt-1 w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-all duration-300 ${t.done ? 'bg-teal-500 border-teal-500 text-zinc-900 shadow-[0_0_10px_rgba(45,212,191,0.5)]' : 'bg-[#1c1c1e] border-blue-500 group-hover:bg-blue-500 group-hover:text-zinc-900'}`}
                    >
                      {t.done && <Check className="w-3.5 h-3.5" />}
                    </button>
                  )}
                  <div className="flex-1">
                    <p className={`text-base font-medium mb-3 transition-all ${t.done ? 'text-zinc-500 line-through' : isStarted ? 'text-blue-100' : 'text-zinc-200'}`}>
                      {t.text}
                    </p>
                    <div className="flex flex-wrap gap-2 items-center">
                      {t.tags.map((tag: string) => {
                        const style = getTagStyle(tag);
                        return (
                          <Chip key={tag} size="sm" variant="soft" color={style.bg === 'default' ? 'default' : 'accent'} className={`${t.done ? 'opacity-50' : ''}`}>
                            <span className={style.text}>#{tag}</span>
                          </Chip>
                        );
                      })}
                      {isUnstarted && (
                        <div className="ml-auto flex items-center gap-1 text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Flame className="w-3 h-3" /> ASSIGNED
                        </div>
                      )}
                      {isStarted && (
                        <div className="ml-auto flex items-center gap-1 text-[10px] font-mono text-blue-400 bg-blue-500/10 px-2 py-1 rounded border border-blue-500/20">
                          <Zap className="w-3 h-3" /> IN PROGRESS
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              );
            })}
            {activeDirectives.length === 0 && (
              <div className="text-center p-12 text-zinc-600 font-mono text-sm border border-dashed border-[#2c2c2e] rounded-xl">
                NO ACTIVE DIRECTIVES
              </div>
            )}
          </div>
        </div>

          {/* Right Column: Recent Captures */}
          <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-6">
            <div className="flex items-center gap-3 mb-6 border-b border-[#2c2c2e] pb-4">
              <div className="p-2 bg-indigo-500/10 rounded-lg">
                <ListIcon className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h2 className="text-lg font-mono text-zinc-100 uppercase tracking-wide">Recent Captures</h2>
                <p className="text-xs text-zinc-500 font-mono">Latest notes and logs.</p>
              </div>
            </div>

            <div className="space-y-4">
              {filteredTasks.slice(0, 5).map((t, idx) => (
                <div 
                  key={t.id} 
                  onClick={() => setEditingCaptureId(t.id)}
                  className="p-5 bg-[#232326] rounded-xl border border-[#2c2c2e] hover:border-indigo-500/30 transition-all duration-300 cursor-pointer group animate-in fade-in"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <p className="text-zinc-300 text-sm group-hover:text-zinc-100 transition-colors leading-relaxed flex-1">{t.text}</p>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCapture(t.id, t.text);
                      }}
                      className="text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1 shrink-0 mt-0.5"
                      title="Move to Trash"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                     {t.tags.map((tag: string) => (
                       <Chip key={tag} size="sm" variant="soft" color="default">#{tag}</Chip>
                     ))}
                  </div>
                </div>
              ))}
              {filteredTasks.length === 0 && (
                 <div className="text-center p-12 text-zinc-600 font-mono text-sm border border-dashed border-[#2c2c2e] rounded-xl">
                   NO RECENT CAPTURES
                 </div>
              )}
            </div>
          </div>
        </div>
      )}

      {view === 'unsorted' && (
        <div className="bg-[#1c1c1e] rounded-2xl border border-rose-500/20 p-6 shadow-[0_0_30px_rgba(244,63,94,0.02)] max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6 border-b border-[#2c2c2e] pb-4">
            <div className="p-2 bg-rose-500/10 rounded-lg">
              <Folder className="w-5 h-5 text-rose-400" />
            </div>
            <div>
              <h2 className="text-lg font-mono text-zinc-100 uppercase tracking-wide">Untriaged Captures</h2>
              <p className="text-xs text-zinc-500 font-mono">Raw input. Awaiting classification.</p>
            </div>
            <div className="ml-auto bg-rose-500/20 text-rose-400 font-mono text-xs px-3 py-1.5 rounded-md border border-rose-500/20">
              {untriagedTasks.length} ITEMS
            </div>
          </div>

          <div className="space-y-4">
            {untriagedTasks.map((t, idx) => (
              <div 
                key={t.id} 
                onClick={() => setEditingCaptureId(t.id)}
                className="p-5 bg-[#232326] rounded-xl border border-[#2c2c2e] hover:border-rose-500/30 transition-all duration-300 cursor-pointer group animate-in fade-in"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="flex justify-between items-start gap-4 mb-4">
                  <p className="text-zinc-300 text-sm group-hover:text-zinc-100 transition-colors leading-relaxed flex-1">{t.text}</p>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCapture(t.id, t.text);
                    }}
                    className="text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1 shrink-0 mt-0.5"
                    title="Move to Trash"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                   {t.tags.map((tag: string) => (
                     <Chip key={tag} size="sm" variant="soft" color="default">#{tag}</Chip>
                   ))}
                </div>
                <div className="flex gap-2">
                  <button className="text-[10px] font-mono bg-[#1c1c1e] hover:bg-zinc-800 text-zinc-400 px-3 py-1.5 rounded-md border border-[#2c2c2e] transition-colors flex items-center gap-1" onClick={(e) => {
                     e.stopPropagation();
                     setEditingCaptureId(t.id);
                  }}>
                    <Tag className="w-3 h-3" /> CLASSIFY
                  </button>
                  <button className="text-[10px] font-mono bg-[#1c1c1e] hover:bg-emerald-500/20 hover:text-emerald-400 hover:border-emerald-500/30 text-zinc-400 px-3 py-1.5 rounded-md border border-[#2c2c2e] transition-colors flex items-center gap-1" onClick={(e) => {
                    e.stopPropagation();
                    handleTaskComplete(t.id);
                  }}>
                    <Check className="w-3 h-3" /> RESOLVE
                  </button>
                </div>
              </div>
            ))}
            {untriagedTasks.length === 0 && (
               <div className="text-center p-12 text-zinc-600 font-mono text-sm border border-dashed border-[#2c2c2e] rounded-xl">
                 INBOX ZERO. SENSOR ARRAY CLEAR.
               </div>
            )}
          </div>
        </div>
      )}

      {view === 'all' && (
        <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-6 max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6 border-b border-[#2c2c2e] pb-4">
            <div className="p-2 bg-indigo-500/10 rounded-lg">
              <ListIcon className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-lg font-mono text-zinc-100 uppercase tracking-wide">All Captures</h2>
              <p className="text-xs text-zinc-500 font-mono">Every logged item across all systems.</p>
            </div>
            <div className="ml-auto bg-indigo-500/20 text-indigo-400 font-mono text-xs px-3 py-1.5 rounded-md border border-indigo-500/20">
              {filteredTasks.length} ITEMS
            </div>
          </div>

          <div className="space-y-4">
            {filteredTasks.map((t, idx) => (
              <div 
                key={t.id} 
                onClick={() => setEditingCaptureId(t.id)}
                className="p-5 bg-[#232326] rounded-xl border border-[#2c2c2e] hover:border-teal-500/30 transition-all duration-300 cursor-pointer group animate-in fade-in"
                style={{ animationDelay: `${idx * 20}ms` }}
              >
                <div className="flex justify-between items-start gap-4 mb-4">
                  <p className="text-zinc-300 text-sm group-hover:text-zinc-100 transition-colors leading-relaxed flex-1">{t.text}</p>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCapture(t.id, t.text);
                    }}
                    className="text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1 shrink-0 mt-0.5"
                    title="Move to Trash"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                   {t.tags.map((tag: string) => (
                     <Chip key={tag} size="sm" variant="soft" color="default">#{tag}</Chip>
                   ))}
                </div>
              </div>
            ))}
            {filteredTasks.length === 0 && (
               <div className="text-center p-12 text-zinc-600 font-mono text-sm border border-dashed border-[#2c2c2e] rounded-xl">
                 NO CAPTURES FOUND
               </div>
            )}
          </div>
        </div>
      )}

      {view === 'manage_tabs' && (
        <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-6 max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6 border-b border-[#2c2c2e] pb-4">
            <div className="p-2 bg-emerald-500/10 rounded-lg">
              <Settings className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-mono text-zinc-100 uppercase tracking-wide">Manage Tags & Tabs</h2>
              <p className="text-xs text-zinc-500 font-mono">Create custom tags and map them to appear at the bottom of specific tabs.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-[#18181b] p-5 rounded-xl border border-[#2c2c2e]">
              <h3 className="font-mono text-sm text-zinc-300 mb-4">Create New Mapped Tag</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-zinc-500 font-mono mb-1 block">TAG NAME (NO #)</label>
                  <input 
                    type="text" 
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    placeholder="e.g. Workout" 
                    className="w-full bg-[#232326] border border-[#3f3f46] rounded-md px-3 py-2 text-sm text-zinc-200 outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-500 font-mono mb-1 block">COLOR ACCENT</label>
                  <select 
                    value={newTagColor}
                    onChange={(e) => setNewTagColor(e.target.value)}
                    className="w-full bg-[#232326] border border-[#3f3f46] rounded-md px-3 py-2 text-sm text-zinc-200 outline-none focus:border-emerald-500/50"
                  >
                    <option value="teal">Teal</option>
                    <option value="emerald">Emerald</option>
                    <option value="rose">Rose</option>
                    <option value="purple">Purple</option>
                    <option value="amber">Amber</option>
                    <option value="indigo">Indigo</option>
                    <option value="blue">Blue</option>
                    <option value="orange">Orange</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-zinc-500 font-mono mb-1 block">MAP TO TAB</label>
                  <select 
                    value={newTagTab}
                    onChange={(e) => setNewTagTab(e.target.value)}
                    className="w-full bg-[#232326] border border-[#3f3f46] rounded-md px-3 py-2 text-sm text-zinc-200 outline-none focus:border-emerald-500/50"
                  >
                    <option value="biometrics-overview">Biometrics - Overview</option>
                    <option value="biometrics-exercise">Biometrics - Exercise</option>
                    <option value="biometrics-diet">Biometrics - Diet</option>
                    <option value="systems-overview">Systems - Overview</option>
                    <option value="systems-exercise">Systems - Exercise</option>
                    <option value="systems-diet">Systems - Diet</option>
                    <option value="systems-work">Systems - Work</option>
                    <option value="systems-mind">Systems - Faith & Mind</option>
                    <option value="projects-overview">Projects - Overview</option>
                    <option value="projects-general">Projects - General</option>
                    <option value="projects-electronics">Projects - Electronics</option>
                    <option value="projects-aiml">Projects - AI/ML</option>
                    <option value="projects-robotics">Projects - Robotics</option>
                    <option value="projects-masters">Projects - Masters</option>
                    <option value="work-overview">Work - Calendar</option>
                  </select>
                </div>
                <button 
                  onClick={handleSaveTag}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-900 font-mono font-bold text-sm py-2 rounded-md transition-colors"
                >
                  SAVE TAG MAPPING
                </button>
              </div>
            </div>

            <div className="space-y-3">
               <h3 className="font-mono text-sm text-zinc-300 mb-4">Active Mappings</h3>
               {customTags.length === 0 ? (
                 <div className="text-center p-6 text-zinc-600 font-mono text-xs border border-dashed border-[#2c2c2e] rounded-xl">
                   NO TAGS CONFIGURED
                 </div>
               ) : (
                 customTags.map((t, idx) => (
                   <div key={idx} className="flex items-center justify-between p-3 bg-[#232326] rounded-lg border border-[#2c2c2e]">
                     <div>
                       <div className="flex items-center gap-2 mb-1">
                         <div className={`w-2 h-2 rounded-full bg-${t.color}-500`} />
                         <span className="font-mono text-sm text-zinc-200 uppercase">#{t.name}</span>
                       </div>
                       <p className="text-[10px] text-zinc-500 font-mono uppercase">MAPPED: {t.mappedTab}</p>
                     </div>
                     <button onClick={() => handleDeleteTag(t.name)} className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors">
                       <Check className="w-4 h-4 rotate-45" /> {/* Use Check rotated as X */}
                     </button>
                   </div>
                 ))
               )}
            </div>

            {unmappedTags.length > 0 && (
              <div className="space-y-3 md:col-span-2">
                <h3 className="font-mono text-sm text-zinc-300 mb-4 mt-4">Unmapped Discovered Tags</h3>
                <div className="flex flex-wrap gap-2 p-5 bg-[#18181b] rounded-xl border border-[#2c2c2e]">
                  {unmappedTags.map(tag => (
                    <button 
                      key={tag}
                      onClick={() => {
                        setNewTagName(tag);
                        setNewTagColor('teal');
                        setNewTagTab('projects-general');
                      }}
                      className="px-3 py-1.5 bg-[#232326] border border-[#3f3f46] hover:border-emerald-500/50 rounded-md text-xs font-mono text-zinc-300 transition-colors flex items-center gap-2 group"
                    >
                      #{tag}
                      <span className="opacity-0 group-hover:opacity-100 text-emerald-400 text-[9px] uppercase tracking-widest transition-opacity">+ Map</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {editingCapture && (
        <EditCaptureModal
          capture={editingCapture as any}
          onSave={async (id, newText, newTags, newAttachments, untriaged, dueDate, dueTime) => {
            // Optimistic update
            setTasks(tasks.map(t => t.id === id ? { 
              ...t, 
              text: newText, 
              tags: newTags, 
              attachments: newAttachments, 
              untriaged 
            } : t) as any);
            setEditingCaptureId(null);

            // Persist to backend
            try {
              let finalText = newText;
              if (newTags.length > 0) {
                 finalText += ' ' + newTags.map(t => `#${t}`).join(' ');
              }
              await updateCapture(id.toString(), finalText, dueDate, dueTime);
            } catch (err) {
              console.error(err);
            }
          }}
          onDelete={(id) => {
            handleDeleteCapture(id.toString(), editingCapture.text);
            setEditingCaptureId(null);
          }}
          onClose={() => setEditingCaptureId(null)}
        />
      )}
    </div>
  );
}

export default function Directory() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Loading directory...</div>}>
      <DirectoryContent />
    </Suspense>
  );
}
