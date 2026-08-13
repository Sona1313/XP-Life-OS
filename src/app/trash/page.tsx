"use client";

import React, { useState, useEffect } from 'react';
import { Trash2, RefreshCw, Trash, AlertTriangle } from 'lucide-react';
import { getTrashCaptures, restoreCapture } from '@/app/actions/capture';
import { createClient } from '@/utils/supabase/client';
import { Chip } from '@/components/ui/heroui-chip';

export default function TrashPage() {
  const [trashItems, setTrashItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrash();
  }, []);

  const fetchTrash = async () => {
    setLoading(true);
    const data = await getTrashCaptures();
    if (data) {
      setTrashItems(data);
    }
    setLoading(false);
  };

  const handleRestore = async (id: number, content: string) => {
    try {
      await restoreCapture(id.toString(), content);
      setTrashItems(trashItems.filter(item => item.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const handlePermanentDelete = async (id: number) => {
    if (!confirm("Are you sure you want to permanently delete this capture? This cannot be undone.")) return;
    try {
      const supabase = createClient();
      await supabase.from("notes").delete().eq("id", id);
      setTrashItems(trashItems.filter(item => item.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const handleEmptyTrash = async () => {
    if (!confirm("Are you sure you want to permanently delete ALL items in the trash? This cannot be undone.")) return;
    try {
      const supabase = createClient();
      for (const item of trashItems) {
        await supabase.from("notes").delete().eq("id", item.id);
      }
      setTrashItems([]);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 animate-in fade-in duration-500">
      <div className="bg-[#1c1c1e] rounded-2xl border border-[#2c2c2e] p-6 shadow-xl relative overflow-hidden">
        
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />

        <div className="flex items-center justify-between mb-8 border-b border-[#2c2c2e] pb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-500/10 rounded-lg">
              <Trash2 className="w-6 h-6 text-red-400" />
            </div>
            <div>
              <h2 className="text-2xl font-mono text-zinc-100 uppercase tracking-wide">Trash</h2>
              <p className="text-xs text-zinc-500 font-mono mt-1">
                Items deleted with <span className="text-red-400">#Trash</span>. Auto-deleted after 10 days.
              </p>
            </div>
          </div>
          
          {trashItems.length > 0 && (
            <button 
              onClick={handleEmptyTrash}
              className="flex items-center gap-2 text-[10px] font-mono bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-lg border border-red-500/20 hover:border-red-500/40 transition-colors"
            >
              <AlertTriangle className="w-4 h-4" /> EMPTY TRASH
            </button>
          )}
        </div>

        {loading ? (
          <div className="p-12 text-center text-zinc-500 font-mono animate-pulse">
            SCANNING TRASH REPOSITORY...
          </div>
        ) : trashItems.length === 0 ? (
          <div className="text-center p-16 border border-dashed border-[#2c2c2e] rounded-xl flex flex-col items-center justify-center relative z-10">
            <div className="w-16 h-16 bg-[#232326] rounded-full flex items-center justify-center mb-4 border border-[#3f3f46]">
              <Trash2 className="w-8 h-8 text-zinc-600" />
            </div>
            <p className="text-zinc-500 font-mono text-sm tracking-widest uppercase">Trash is empty</p>
          </div>
        ) : (
          <div className="space-y-4 relative z-10">
            {trashItems.map((t, idx) => {
              // Calculate days left
              const deletedDate = new Date(t.created_at); // Wait, we don't store deleted_at, using created_at for now unless it's a recent change.
              // We'll just show the tags for now
              
              return (
                <div 
                  key={t.id} 
                  className="p-5 bg-[#232326] rounded-xl border border-[#2c2c2e] group animate-in fade-in flex flex-col sm:flex-row sm:items-center gap-4"
                  style={{ animationDelay: `${idx * 20}ms` }}
                >
                  <div className="flex-1">
                    <p className="text-zinc-400 text-sm mb-3 leading-relaxed line-through decoration-zinc-600">{t.content}</p>
                    <div className="flex flex-wrap gap-2">
                       {t.tags?.map((tag: string) => (
                         <Chip key={tag} size="sm" variant="soft" color="default" className="opacity-50">#{tag}</Chip>
                       ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 shrink-0">
                    <button 
                      onClick={() => handleRestore(t.id, t.content)}
                      className="flex items-center gap-2 text-[10px] font-mono bg-[#1c1c1e] hover:bg-emerald-500/10 text-emerald-400 px-3 py-2 rounded-lg border border-[#2c2c2e] hover:border-emerald-500/30 transition-colors"
                      title="Restore from Trash"
                    >
                      <RefreshCw className="w-4 h-4" /> RESTORE
                    </button>
                    <button 
                      onClick={() => handlePermanentDelete(t.id)}
                      className="flex items-center gap-2 text-[10px] font-mono bg-[#1c1c1e] hover:bg-red-500/10 text-red-400 px-3 py-2 rounded-lg border border-[#2c2c2e] hover:border-red-500/30 transition-colors"
                      title="Permanently Delete"
                    >
                      <Trash className="w-4 h-4" /> DELETE
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
