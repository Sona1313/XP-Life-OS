"use client";

import { Trophy, Star, Target, CheckCircle, Clock, AlertCircle, XCircle, RefreshCw, Plus, Tag } from "lucide-react";
import { getAllCaptures } from '@/app/actions/capture';
import { useEffect, useState } from "react";

export default function XPPage() {
  const stats = [
    { label: "DAILY XP", value: "450", target: "500", color: "var(--color-primary)" },
    { label: "WEEKLY XP", value: "3,200", target: "3,500", color: "var(--color-secondary)" },
    { label: "MONTHLY XP", value: "12,500", target: "15,000", color: "var(--color-urgency)" },
  ];

  const [xpCaptures, setXpCaptures] = useState<any[]>([]);

  useEffect(() => {
    getAllCaptures().then((data) => {
      if (data) {
        // Filter out captures that explicitly have the 'XP' tag
        const filtered = data.filter(item => 
          item.tags && item.tags.some((tag: string) => tag.toLowerCase() === 'xp')
        );
        setXpCaptures(filtered);
      }
    }).catch(console.error);
  }, []);

  const handleLogXP = () => {
    window.dispatchEvent(new CustomEvent('open-capture', { detail: { tags: ['XP'] } }));
  };

  return (
    <div className="bg-[#121214] text-zinc-100 flex flex-col font-sans transition-all duration-300 relative z-10 w-full max-w-full">
      
      <main className="flex-1 p-4 md:p-6 max-w-5xl mx-auto w-full animate-in fade-in duration-500">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8 text-teal-400" />
            <h1 className="text-3xl font-bold tracking-tight uppercase">
              XP & REWARDS OVERVIEW
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card md:col-span-1 p-6 flex flex-col justify-center items-center gap-4 text-center">
            <Star size={40} className="text-teal-400" />
            <div>
              <div className="font-tech text-sm text-zinc-500">TOTAL XP</div>
              <div className="text-4xl font-bold">42,850</div>
            </div>
            <div className="text-xs font-mono text-zinc-400 bg-[#2c2c2e] px-3 py-1 rounded-full">
              LEVEL 14
            </div>
          </div>

          <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {stats.map((stat, i) => (
              <div key={i} className="card p-6 flex flex-col justify-between">
                <div className="font-tech text-sm mb-4" style={{ color: stat.color }}>
                  {stat.label}
                </div>
                <div>
                  <div className="text-3xl font-bold">{stat.value}</div>
                  <div className="text-sm font-mono text-zinc-500">TARGET: {stat.target}</div>
                </div>
                <div className="h-2 w-full bg-[#2c2c2e] mt-4 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full" 
                    style={{ 
                      width: `${(parseInt(stat.value.replace(',', '')) / parseInt(stat.target.replace(',', ''))) * 100}%`,
                      backgroundColor: stat.color 
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-6 border-b border-[#2c2c2e] pb-4">
            <h2 className="font-tech text-lg flex items-center gap-2">
              <Target size={20} /> XP CAPTURES
            </h2>
            <div className="flex gap-2">
              <button className="btn-primary p-2" onClick={handleLogXP}>
                <Plus size={16} /> LOG XP
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {xpCaptures.map((capture, i) => (
              <div 
                key={i} 
                className="p-4 rounded-xl border flex flex-col gap-3 relative overflow-hidden"
                style={{ 
                  backgroundColor: `var(--bg-app)`, 
                  borderColor: `var(--border-color)`
                }}
              >
                <div className="flex justify-between items-start">
                  <div className="text-teal-400">
                    <CheckCircle size={16} />
                  </div>
                  <div className="font-tech text-[10px] uppercase text-zinc-500">
                    {new Date(capture.created_at).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-sm font-medium text-zinc-200">{capture.content}</div>
                <div className="flex flex-wrap gap-2 mt-auto">
                   {capture.tags?.map((t: string) => (
                      <span key={t} className="text-[9px] font-mono px-1.5 py-0.5 rounded border text-teal-400 bg-teal-500/10 border-teal-500/20">#{t}</span>
                   ))}
                </div>
              </div>
            ))}
            {xpCaptures.length === 0 && (
              <div className="col-span-full text-zinc-500 text-sm italic py-4">No XP captures found. Try logging one with #XP tag.</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
