"use client";

import React, { useEffect, useState } from 'react';
import { getAllCaptures, updateCapture, softDeleteCapture } from '@/app/actions/capture';
import { readJsonFile } from '@/app/actions/files';
import { Chip } from '@/components/ui/heroui-chip';
import { Tag as TagIcon, Check, Trash2 } from 'lucide-react';

interface AssignedCapturesProps {
  currentTabId: string;
}

function ProjectTimelineCapture({ capture, mappedTags, onUpdate, onDelete }: { capture: any, mappedTags: any[], onUpdate: (id: string, newText: string) => void, onDelete: (id: string, text: string) => void }) {
  const lines = capture.content.split('\n');
  
  const toggleLine = async (index: number) => {
    let line = lines[index];
    if (line.includes('[x] ')) {
      line = line.replace('[x] ', '');
    } else {
      // Find where the actual text starts (after indentation/numbers/dashes)
      const match = line.match(/^(\s*(?:\d+\.\s+)?(?:-\s+)?)(.*)$/);
      if (match) {
        line = `${match[1]}[x] ${match[2]}`;
      } else {
        line = `[x] ${line}`;
      }
    }
    const newLines = [...lines];
    newLines[index] = line;
    const newText = newLines.join('\n');
    
    // Optimistic UI update can be handled by parent, but we will just call the update.
    onUpdate(capture.id, newText);
    await updateCapture(capture.id, newText);
  };

  return (
    <div className="p-5 bg-[#1c1c1e] rounded-xl border border-teal-500/30 shadow-[0_0_15px_rgba(45,212,191,0.05)] transition-all duration-300 relative group">
      <div className="flex justify-between items-start mb-2">
        <div className="text-[10px] font-mono text-teal-400 uppercase tracking-widest bg-teal-500/10 inline-block px-2 py-1 rounded border border-teal-500/20">
          INTERACTIVE TIMELINE
        </div>
        <button 
          onClick={() => onDelete(capture.id, capture.content)}
          className="text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1"
          title="Move to Trash"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
       <div className="relative mt-4">
         {/* Timeline Line */}
         <div className="absolute left-[7px] top-2 bottom-2 w-[2px] bg-zinc-800"></div>

         {lines.map((line: string, i: number) => {
            const trimmed = line.trim();
            const normalized = trimmed.toLowerCase().replace(/\s+/g, '');
            if (normalized.startsWith('#requirements') || normalized.startsWith('#steps') || normalized.startsWith('#title')) {
               const cleanLine = line.replace(/^#\s*(Title|Requirements|Steps)/i, '').trim() || line;
               return (
                 <div key={i} className="relative flex items-center gap-4 mb-4 mt-6">
                   <div className="w-4 h-4 rounded-full bg-[#1c1c1e] border-2 border-teal-500 z-10 shrink-0 shadow-[0_0_8px_rgba(45,212,191,0.4)]"></div>
                   <h3 className="text-teal-400 font-mono uppercase tracking-widest text-sm">{cleanLine}</h3>
                 </div>
               );
            }
            if (trimmed.startsWith('#') && !trimmed.includes(' ')) {
               return <div key={i} className="text-zinc-500 font-mono text-xs my-1 ml-8">{line}</div>;
            }
            if (trimmed === '') return <div key={i} className="h-2"></div>;

            const isChecked = line.includes('[x] ');
            const displayText = line.replace('[x] ', '');
            
            return (
               <div key={i} className={`relative flex items-start gap-4 cursor-pointer group my-3 ml-1 ${isChecked ? 'opacity-40 line-through text-zinc-500' : 'text-zinc-300'}`} onClick={() => toggleLine(i)}>
                 <div className={`mt-1 w-3 h-3 rounded-full border flex items-center justify-center z-10 shrink-0 transition-colors ${isChecked ? 'bg-teal-500 border-teal-500' : 'bg-[#1c1c1e] border-zinc-600 group-hover:border-teal-500'}`}>
                   {isChecked && <Check className="w-2 h-2 text-[#1c1c1e]" strokeWidth={3} />}
                 </div>
                 <div className="font-mono text-sm whitespace-pre-wrap flex-1 -mt-0.5">{displayText}</div>
               </div>
            );
         })}
       </div>
       <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-[#2c2c2e]">
          {capture.tags.map((tag: string, i: number) => {
            const matchedConfig = mappedTags.find((mt: any) => mt.name.toLowerCase() === tag.toLowerCase());
            return (
              <Chip key={`${tag}-${i}`} size="sm" variant="soft" color="default">
                <span style={{ color: matchedConfig?.color ? `var(--tw-colors-${matchedConfig.color}-400, ${matchedConfig.color})` : 'inherit' }}>
                  #{tag}
                </span>
              </Chip>
            );
          })}
       </div>
    </div>
  )
}

export default function AssignedCaptures({ currentTabId }: AssignedCapturesProps) {
  const [captures, setCaptures] = useState<any[]>([]);
  const [mappedTags, setMappedTags] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [allTags, allCaptures] = await Promise.all([
          readJsonFile('tags_config.json'),
          getAllCaptures()
        ]);
        
        const mapped = (allTags || []).filter((t: any) => t.mappedTab === currentTabId);
        setMappedTags(mapped);
        
        if (mapped.length > 0 && allCaptures) {
          const mappedNames = mapped.map((t: any) => t.name.toLowerCase());
          
          const matchingCaptures = allCaptures.filter(cap => 
            cap.tags && cap.tags.some((tag: string) => mappedNames.includes(tag.toLowerCase()))
          );
          setCaptures(matchingCaptures);
        } else {
          setCaptures([]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [currentTabId]);

  const handleUpdateCapture = (id: string, newText: string) => {
    setCaptures(prev => prev.map(c => c.id === id ? { ...c, content: newText } : c));
  };

  const handleDeleteCapture = async (id: string, text: string) => {
    if (!confirm("Move this capture to trash?")) return;
    try {
      await softDeleteCapture(id, text);
      setCaptures(prev => prev.filter(c => c.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return null;
  if (mappedTags.length === 0) return null;

  return (
    <div className="mt-8 border-t border-[#2c2c2e] pt-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-zinc-800/50 rounded-lg">
          <TagIcon className="w-5 h-5 text-zinc-400" />
        </div>
        <div>
          <h2 className="text-lg font-mono text-zinc-100 uppercase tracking-wide">Assigned Captures</h2>
          <p className="text-xs text-zinc-500 font-mono">Dynamically linked based on active tags.</p>
        </div>
      </div>
      
      <div className="space-y-4">
        {captures.length === 0 ? (
          <div className="text-center p-8 text-zinc-600 font-mono text-sm border border-dashed border-[#2c2c2e] rounded-xl">
            NO CAPTURES FOUND FOR MAPPED TAGS
          </div>
        ) : (
          captures.map((t, idx) => {
            const hasM2T = t.tags && t.tags.some((tag: string) => tag.toLowerCase() === 'm2t');
            const lowerContent = t.content.toLowerCase().replace(/\s+/g, '');
            const isTimeline = hasM2T && lowerContent.includes('#requirements') && lowerContent.includes('#steps');
            if (isTimeline) {
              return <ProjectTimelineCapture key={t.id} capture={t} mappedTags={mappedTags} onUpdate={handleUpdateCapture} onDelete={handleDeleteCapture} />;
            }
            
            return (
              <div 
                key={t.id} 
                className="p-5 bg-[#1c1c1e] rounded-xl border border-[#2c2c2e] hover:border-zinc-700 transition-all duration-300 relative group"
              >
                <div className="flex justify-between items-start gap-4 mb-4">
                  <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap flex-1">{t.content}</p>
                  <button 
                    onClick={() => handleDeleteCapture(t.id, t.content)}
                    className="text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1 shrink-0 mt-0.5"
                    title="Move to Trash"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                   {t.tags.map((tag: string, i: number) => {
                     const matchedConfig = mappedTags.find(mt => mt.name.toLowerCase() === tag.toLowerCase());
                     return (
                       <Chip key={`${tag}-${i}`} size="sm" variant="soft" color="default">
                         <span style={{ color: matchedConfig?.color ? `var(--tw-colors-${matchedConfig.color}-400, ${matchedConfig.color})` : 'inherit' }}>
                           #{tag}
                         </span>
                       </Chip>
                     );
                   })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
