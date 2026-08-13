"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, CheckSquare, Database, Heart, Briefcase, FolderGit2, Trophy, Calendar, Trash2 } from "lucide-react";
import AuthButton from "@/components/AuthButton";

export default function SideNav() {
  const pathname = usePathname();

  const navItems = [
    { name: "TELEMETRY", path: "/", icon: Activity },
    { name: "DIRECTORY", path: "/directory", icon: CheckSquare },
    { name: "SYSTEMS", path: "/systems", icon: Database },
    { name: "WORK", path: "/work", icon: Briefcase },
    { name: "PROJECTS", path: "/projects", icon: FolderGit2 },
    { name: "CALENDAR", path: "/calendar", icon: Calendar },
    { name: "BIOMETRICS", path: "/biometrics", icon: Heart },
    { name: "XP", path: "/xp", icon: Trophy },
    { name: "TRASH", path: "/trash", icon: Trash2 },
  ];

  return (
    <nav className="w-16 md:w-20 shrink-0 flex flex-col items-center bg-[#121214] border-r border-[#2c2c2e] py-6 z-50 h-full relative">
      <div className="text-teal-400 font-mono font-bold text-xl mb-12 flex items-center justify-center w-10 h-10 rounded bg-gradient-to-br from-zinc-800 to-zinc-900 border border-zinc-700 shadow-[0_0_15px_rgba(45,212,191,0.15)]">
        XP
      </div>

      <div className="flex flex-col gap-3 flex-1 w-full px-3 md:px-4">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;
          return (
            <div key={item.path} className="relative group flex justify-center w-full">
              <Link 
                href={item.path} 
                className={`flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-lg transition-all duration-200 ${
                  isActive 
                    ? "bg-[#27272a] text-zinc-100 shadow-sm border border-[#3f3f46]" 
                    : "text-zinc-500 hover:text-zinc-300 hover:bg-[#1c1c1e] border border-transparent"
                }`}
              >
                <Icon size={18} className={isActive ? "text-teal-400" : ""} />
              </Link>
              
              {/* Tooltip */}
              <div className="absolute left-full ml-4 top-1/2 -translate-y-1/2 bg-[#1c1c1e] border border-[#3f3f46] text-zinc-100 px-3 py-1.5 rounded-md font-mono text-[10px] uppercase tracking-widest opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 shadow-xl">
                {item.name}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-6 mt-auto">
        <div className="scale-75 origin-bottom">
          <AuthButton />
        </div>
        <div className="flex flex-col items-center gap-2 text-[9px] font-mono text-zinc-600 uppercase tracking-widest">
           <div className="w-2 h-2 rounded-full bg-teal-500 shadow-[0_0_8px_rgba(45,212,191,0.8)] animate-pulse" />
           <span className="rotate-180" style={{ writingMode: 'vertical-rl' }}>V1.0.5</span>
        </div>
      </div>
    </nav>
  );
}
