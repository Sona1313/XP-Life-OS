import React, { useState } from 'react';
import { X, Calendar as CalendarIcon, Clock, Save, Loader2 } from 'lucide-react';

export default function EditEventModal({ event, onClose, onSave }: { event: any, onClose: () => void, onSave: (ev: any) => void }) {
  const [title, setTitle] = useState(event.title || '');
  
  // Format times for datetime-local input
  const formatForInput = (iso?: string) => {
    if (!iso || !iso.includes('T')) return '';
    return new Date(iso).toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm
  };

  const [startTime, setStartTime] = useState(formatForInput(event.startTime));
  const [endTime, setEndTime] = useState(formatForInput(event.endTime));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      const res = await fetch('/api/calendar', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: event.id,
          title,
          startTime: startTime ? new Date(startTime).toISOString() : event.startTime,
          endTime: endTime ? new Date(endTime).toISOString() : event.endTime,
        })
      });

      if (!res.ok) {
        throw new Error('Failed to save changes. Make sure you have edit permissions.');
      }

      onSave({ 
        id: event.id, 
        title, 
        startTime: startTime ? new Date(startTime).toISOString() : event.startTime, 
        endTime: endTime ? new Date(endTime).toISOString() : event.endTime 
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}>
      <div className="bg-[#1c1c1e] border border-[#3f3f46] rounded-2xl w-full max-w-lg shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in zoom-in-95 duration-300">
        
        <div className="px-6 py-4 border-b border-[#2c2c2e] flex justify-between items-center bg-[#232326]">
          <div className="flex items-center gap-2 text-zinc-100 font-mono text-sm uppercase tracking-wider">
             <CalendarIcon className="w-4 h-4 text-teal-400" /> EDIT EVENT PROTOCOL
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-mono p-3 rounded-lg">
              [ERR] {error}
            </div>
          )}

          <div>
            <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-1.5">EVENT DESIGNATION</label>
            <input 
              autoFocus
              type="text" 
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-[#121214] border border-[#2c2c2e] focus:border-teal-500/50 rounded-lg px-4 py-3 text-zinc-100 placeholder-zinc-600 outline-none font-sans text-lg transition-colors"
              placeholder="Event Title..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-1.5 flex items-center gap-1"><Clock className="w-3 h-3"/> START TIME</label>
              <input 
                type="datetime-local" 
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                disabled={!event.startTime || !event.startTime.includes('T')}
                className="w-full bg-[#121214] border border-[#2c2c2e] focus:border-teal-500/50 rounded-lg px-3 py-2.5 text-zinc-100 outline-none font-mono text-xs transition-colors disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-1.5 flex items-center gap-1"><Clock className="w-3 h-3"/> END TIME</label>
              <input 
                type="datetime-local" 
                value={endTime}
                onChange={e => setEndTime(e.target.value)}
                disabled={!event.endTime || !event.endTime.includes('T')}
                className="w-full bg-[#121214] border border-[#2c2c2e] focus:border-teal-500/50 rounded-lg px-3 py-2.5 text-zinc-100 outline-none font-mono text-xs transition-colors disabled:opacity-50"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button 
              type="submit"
              disabled={isSaving}
              className="bg-teal-500 hover:bg-teal-400 text-teal-950 px-6 py-2.5 rounded-lg font-mono text-sm font-bold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(45,212,191,0.2)] disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isSaving ? 'SYNCING...' : 'SAVE TO CALENDAR'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
