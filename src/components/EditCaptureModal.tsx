"use client";

import React, { useState, useEffect, useRef } from 'react';
import { X, Image as ImageIcon, Paperclip, Check, File, Trash2 } from 'lucide-react';
import SmartTextarea from '@/components/SmartTextarea';
import { Chip } from '@/components/ui/heroui-chip';
import { getAvailableProjects } from '@/app/actions/projects';

export type Capture = {
  id: number;
  text: string;
  tags: string[];
  untriaged: boolean;
  done: boolean;
  type: string;
  attachments?: { name: string; url: string; type: 'image' | 'file' }[];
};

interface EditCaptureModalProps {
  capture: Capture;
  onSave: (id: number, newText: string, newTags: string[], newAttachments: Capture['attachments'], untriaged: boolean, dueDate?: string, dueTime?: string) => void;
  onClose: () => void;
  onDelete?: (id: number) => void;
}

export default function EditCaptureModal({ capture, onSave, onClose, onDelete }: EditCaptureModalProps) {
  // Combine text and tags for editing in the SmartTextarea
  const initialText = `${capture.text} ${capture.tags.map(t => `#${t}`).join(' ')}`.trim() + ' ';
  const [text, setText] = useState(initialText);
  const [attachments, setAttachments] = useState<Capture['attachments']>(capture.attachments || []);
  const [availableProjects, setAvailableProjects] = useState<{domain: string, title: string, tag: string}[]>([]);
  const [selectedProjectTag, setSelectedProjectTag] = useState('');
  const [dueDate, setDueDate] = useState<string>('');
  const [dueTime, setDueTime] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getAvailableProjects().then(setAvailableProjects).catch(console.error);
    
    const pTag = capture.tags.find(t => t.toLowerCase().startsWith('project:'));
    if (pTag) {
      // Find exact case from available if possible, or just use what it had
      setSelectedProjectTag(pTag);
    }
    
    const dueTag = capture.tags.find(t => t.toLowerCase().startsWith('due:'));
    if (dueTag) {
      const dateTime = dueTag.substring(4); // remove Due:
      const parts = dateTime.split('T');
      if (parts.length === 2) {
        setDueDate(parts[0]);
        setDueTime(parts[1]);
      }
    }
  }, [capture.tags]);

  const handleSave = () => {
    // Parse tags out of the text
    const words = text.split(/\s+/);
    let newTags = words.filter(w => w.startsWith('#') && w.length > 1).map(w => w.slice(1));
    const newText = words.filter(w => !w.startsWith('#')).join(' ');

    if (selectedProjectTag && !newTags.some(t => t.toLowerCase() === selectedProjectTag.toLowerCase())) {
      newTags.push(selectedProjectTag);
    }

    onSave(capture.id, newText, newTags, attachments, newTags.length === 0, dueDate, dueTime);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map(file => {
        const isImage = file.type.startsWith('image/');
        return {
          name: file.name,
          url: URL.createObjectURL(file), // Mock URL for preview
          type: isImage ? 'image' as const : 'file' as const
        };
      });
      setAttachments(prev => [...(prev || []), ...newFiles]);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev?.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}>
      <div className="bg-[#1c1c1e] border border-[#3f3f46] rounded-2xl w-full max-w-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-visible animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        
        <div className="p-4 border-b border-[#2c2c2e] flex justify-between items-center bg-[#232326] rounded-t-2xl shrink-0">
          <div className="flex items-center gap-2 text-zinc-100 font-mono text-sm uppercase tracking-wider">
             Edit Capture
          </div>
          <button type="button" onClick={onClose} className="text-zinc-500 hover:text-zinc-300 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-4 flex flex-col flex-1 overflow-y-auto relative custom-scrollbar">
          <SmartTextarea
            autoFocus
            value={text}
            onChange={setText}
            onSubmit={handleSave}
            placeholder="Edit your capture... Type # for tags."
            className="w-full bg-transparent text-zinc-100 placeholder-zinc-600 outline-none resize-none text-lg font-sans leading-relaxed min-h-[150px]"
          />

          {/* Attachments Display */}
          {attachments && attachments.length > 0 && (
            <div className="mt-4 pt-4 border-t border-[#2c2c2e]">
              <div className="text-[10px] font-mono text-zinc-500 mb-3 uppercase tracking-widest">ATTACHMENTS</div>
              <div className="flex flex-wrap gap-4">
                {attachments.map((att, idx) => (
                  <div key={idx} className="relative group rounded-lg border border-[#3f3f46] bg-[#232326] p-2 flex flex-col items-center justify-center w-24 h-24 overflow-hidden hover:border-teal-500/50 transition-colors">
                    <button 
                      onClick={() => removeAttachment(idx)}
                      className="absolute top-1 right-1 bg-black/50 hover:bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-all z-10"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    {att.type === 'image' ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={att.url} alt={att.name} className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                    ) : (
                      <>
                        <File className="w-8 h-8 text-zinc-500 mb-1" />
                        <span className="text-[9px] font-mono text-zinc-400 text-center truncate w-full">{att.name}</span>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Hidden File Input */}
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileChange} 
          className="hidden" 
          multiple
        />

        <div className="p-4 border-t border-[#2c2c2e] flex justify-between items-center bg-[#232326] rounded-b-2xl shrink-0">
          <div className="flex gap-2">
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 text-[10px] font-mono bg-[#1c1c1e] hover:bg-zinc-800 text-zinc-400 px-3 py-2 rounded-lg border border-[#2c2c2e] transition-colors"
            >
              <ImageIcon className="w-4 h-4" /> ADD PHOTO
            </button>
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 text-[10px] font-mono bg-[#1c1c1e] hover:bg-zinc-800 text-zinc-400 px-3 py-2 rounded-lg border border-[#2c2c2e] transition-colors"
            >
              <Paperclip className="w-4 h-4" /> ADD FILE
            </button>
            {onDelete && (
              <button 
                type="button"
                onClick={() => onDelete(capture.id)}
                className="flex items-center gap-2 text-[10px] font-mono bg-[#1c1c1e] hover:bg-red-500/10 text-red-400 px-3 py-2 rounded-lg border border-[#2c2c2e] hover:border-red-500/30 transition-colors ml-2"
              >
                <Trash2 className="w-4 h-4" /> DELETE
              </button>
            )}
            
            <select
              value={selectedProjectTag}
              onChange={(e) => setSelectedProjectTag(e.target.value)}
              className="bg-[#1c1c1e] border border-[#2c2c2e] text-zinc-300 text-[10px] font-mono rounded-lg px-2 ml-2 outline-none focus:border-teal-500/50"
            >
              <option value="">No Project</option>
              {availableProjects.map(p => (
                <option key={p.tag} value={p.tag}>
                  {p.title}
                </option>
              ))}
            </select>
            
            <div className="flex items-center ml-2 border border-[#2c2c2e] rounded-lg overflow-hidden bg-[#1c1c1e]">
              <input 
                type="date" 
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="bg-transparent text-zinc-300 text-[10px] font-mono px-2 py-1.5 outline-none focus:bg-zinc-800"
                title="Due Date"
              />
              <div className="w-px h-4 bg-[#2c2c2e]" />
              <input 
                type="time" 
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="bg-transparent text-zinc-300 text-[10px] font-mono px-2 py-1.5 outline-none focus:bg-zinc-800"
                title="Due Time"
              />
            </div>
          </div>
          
          <div className="flex gap-3 items-center">
            <div className="hidden sm:block text-[10px] font-mono text-zinc-500">
              <span className="bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700 mr-2">ENTER</span> TO SAVE
            </div>
            <button 
              onClick={handleSave}
              disabled={!text.trim()}
              className="bg-teal-500 text-zinc-900 px-5 py-2 rounded-lg font-mono text-xs font-bold hover:bg-teal-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-[0_0_15px_rgba(45,212,191,0.2)] flex items-center gap-2"
            >
              <Check className="w-4 h-4" /> SAVE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
