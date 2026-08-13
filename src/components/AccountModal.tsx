"use client";

import React, { useState, useEffect } from 'react';
import { User, X, Check } from 'lucide-react';

export default function AccountModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [username, setUsername] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const stored = localStorage.getItem('operatorUsername') || 'System Admin';
      setUsername(stored);
      setIsSaved(false);
    }
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem('operatorUsername', username || 'System Admin');
    setIsSaved(true);
    // Dispatch event to update components listening for username changes
    window.dispatchEvent(new Event('username-updated'));
    setTimeout(() => {
      onClose();
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-[#1c1c1e] border border-[#3f3f46] rounded-2xl w-full max-w-sm shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-4 border-b border-[#2c2c2e] flex justify-between items-center bg-[#232326]">
          <div className="flex items-center gap-2 text-zinc-100 font-mono text-sm uppercase tracking-wider">
             <User className="w-4 h-4 text-teal-400" /> ACCOUNT SETTINGS
          </div>
          <button type="button" onClick={onClose} className="text-zinc-500 hover:text-zinc-300 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 flex flex-col gap-4">
          <div>
            <label className="font-mono text-xs text-zinc-400 mb-2 block">OPERATOR ALIAS / USERNAME</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-[#121214] border border-[#2c2c2e] rounded-lg p-3 text-zinc-100 font-mono outline-none focus:border-teal-500/50"
              placeholder="System Admin"
            />
          </div>
          <button 
            onClick={handleSave} 
            className="btn-primary w-full justify-center py-3 mt-4 flex items-center gap-2"
          >
            {isSaved ? <><Check size={16} /> SAVED</> : 'SAVE CHANGES'}
          </button>
        </div>
      </div>
    </div>
  );
}
