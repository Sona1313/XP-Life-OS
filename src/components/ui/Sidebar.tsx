"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Activity,
  CheckSquare,
  Database,
  Briefcase,
  FolderGit2,
  Calendar,
  Heart,
  Trophy,
  Search as SearchIcon,
  ChevronDown as ChevronDownIcon,
  LayoutDashboard,
  Inbox,
  List,
  Dumbbell,
  Utensils,
  Code,
  Brain,
  CalendarRange,
  Folder,
  Cpu,
  Bot,
  Wrench,
  GraduationCap,
  Clock,
  Settings as SettingsIcon,
  User as UserIcon,
  Trash2,
} from "lucide-react";
import AuthButton from "@/components/AuthButton";
import AccountModal from "@/components/AccountModal";
const softSpringEasing = "cubic-bezier(0.25, 1.1, 0.4, 1)";

function InterfacesLogoSquare() {
  return (
    <div className="text-teal-400 font-mono font-bold text-lg flex items-center justify-center w-8 h-8 rounded bg-gradient-to-br from-zinc-800 to-zinc-900 border border-zinc-700 shadow-[0_0_15px_rgba(45,212,191,0.15)]">
      XP
    </div>
  );
}

function BrandBadge() {
  return (
    <div className="relative shrink-0 w-full">
      <div className="flex items-center p-1 w-full">
        <div className="h-10 w-8 flex items-center justify-center pl-2">
          <InterfacesLogoSquare />
        </div>
        <div className="px-2 py-1 ml-2">
          <div className="font-mono font-bold text-[16px] text-zinc-100 uppercase tracking-widest">
            LIFE OS
          </div>
        </div>
      </div>
    </div>
  );
}

function SearchContainer({ isCollapsed = false }: { isCollapsed?: boolean }) {
  const [searchValue, setSearchValue] = useState("");

  return (
    <div
      className={`relative shrink-0 transition-all duration-500 ${
        isCollapsed ? "w-full flex justify-center" : "w-full"
      }`}
      style={{ transitionTimingFunction: softSpringEasing }}
    >
      <div
        className={`bg-[#1c1c1e] h-10 relative rounded-lg flex items-center transition-all duration-500 border border-zinc-800 ${
          isCollapsed ? "w-10 min-w-10 justify-center" : "w-full"
        }`}
        style={{ transitionTimingFunction: softSpringEasing }}
      >
        <div
          className={`flex items-center justify-center shrink-0 transition-all duration-500 ${
            isCollapsed ? "p-1" : "px-1"
          }`}
          style={{ transitionTimingFunction: softSpringEasing }}
        >
          <div className="size-8 flex items-center justify-center">
            <SearchIcon size={16} className="text-zinc-400" />
          </div>
        </div>

        <div
          className={`flex-1 relative transition-opacity duration-500 overflow-hidden ${
            isCollapsed ? "opacity-0 w-0" : "opacity-100"
          }`}
          style={{ transitionTimingFunction: softSpringEasing }}
        >
          <div className="flex flex-col justify-center size-full">
            <div className="flex flex-col gap-2 items-start justify-center pr-2 py-1 w-full">
              <input
                type="text"
                placeholder="Search..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="w-full bg-transparent border-none outline-none font-mono text-[13px] text-zinc-100 placeholder:text-zinc-500 leading-[20px]"
                tabIndex={isCollapsed ? -1 : 0}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface MenuItemT {
  icon?: React.ReactNode;
  label: string;
  hasDropdown?: boolean;
  isActive?: boolean;
  path?: string;
  children?: MenuItemT[];
}
interface MenuSectionT {
  title: string;
  items: MenuItemT[];
}
interface SidebarContent {
  title: string;
  sections: MenuSectionT[];
}

function getSidebarContent(activeSection: string, currentPath: string, searchParams: URLSearchParams): SidebarContent {
  const currentView = searchParams.get("view");
  
  const contentMap: Record<string, SidebarContent> = {
    telemetry: {
      title: "Telemetry",
      sections: [
        {
          title: "Views",
          items: [
            { icon: <LayoutDashboard size={16} />, label: "Overview", isActive: currentPath === "/" && !currentView, path: "/" },
          ],
        },
      ],
    },
    directory: {
      title: "Directory",
      sections: [
        {
          title: "Views",
          items: [
            { icon: <LayoutDashboard size={16} />, label: "Overview", isActive: currentPath === "/directory" && (!currentView || currentView === "overview"), path: "/directory?view=overview" },
            { icon: <Inbox size={16} />, label: "Unsorted Captures", isActive: currentView === "unsorted", path: "/directory?view=unsorted" },
            { icon: <List size={16} />, label: "All Captures", isActive: currentView === "all", path: "/directory?view=all" },
            { icon: <SettingsIcon size={16} />, label: "Manage Tabs", isActive: currentView === "manage_tabs", path: "/directory?view=manage_tabs" },
          ],
        },
      ],
    },
    systems: {
      title: "Systems",
      sections: [
        {
          title: "Views",
          items: [
            { icon: <LayoutDashboard size={16} />, label: "Overview", isActive: currentPath === "/systems" && (!currentView || currentView === "overview"), path: "/systems?view=overview" },
            { icon: <Dumbbell size={16} />, label: "Exercise", isActive: currentView === "exercise", path: "/systems?view=exercise" },
            { icon: <Utensils size={16} />, label: "Diet", isActive: currentView === "diet", path: "/systems?view=diet" },
            { icon: <Code size={16} />, label: "Work", isActive: currentView === "work", path: "/systems?view=work" },
            { icon: <Brain size={16} />, label: "Faith & Mind", isActive: currentView === "mind", path: "/systems?view=mind" },
          ],
        },
      ],
    },
    work: {
      title: "Work",
      sections: [
        {
          title: "Views",
          items: [
            { icon: <CalendarRange size={16} />, label: "Work Calendar", isActive: currentPath === "/work", path: "/work" },
          ],
        },
      ],
    },
    projects: {
      title: "Projects",
      sections: [
        {
          title: "Views",
          items: [
            { icon: <LayoutDashboard size={16} />, label: "Overview", isActive: currentPath === "/projects" && (!currentView || currentView === "overview"), path: "/projects?view=overview" },
            { icon: <Folder size={16} />, label: "General", isActive: currentView === "general", path: "/projects?view=general" },
            { icon: <Cpu size={16} />, label: "Electronics", isActive: currentView === "electronics", path: "/projects?view=electronics" },
            { icon: <Bot size={16} />, label: "AI/ML", isActive: currentView === "aiml", path: "/projects?view=aiml" },
            { icon: <Wrench size={16} />, label: "Robotics", isActive: currentView === "robotics", path: "/projects?view=robotics" },
            { icon: <GraduationCap size={16} />, label: "Masters", isActive: currentView === "masters", path: "/projects?view=masters" },
          ],
        },
      ],
    },
    calendar: {
      title: "Calendar and Timeline",
      sections: [
        {
          title: "Views",
          items: [
            { icon: <Calendar size={16} />, label: "Calendar", isActive: currentPath === "/calendar" && (!currentView || currentView === "calendar"), path: "/calendar" },
            { icon: <Clock size={16} />, label: "Timeline", isActive: currentView === "timeline", path: "/calendar?view=timeline" },
          ],
        },
      ],
    },
    biometrics: {
      title: "Biometrics",
      sections: [
        {
          title: "Views",
          items: [
            { icon: <LayoutDashboard size={16} />, label: "Overview", isActive: currentPath === "/biometrics" && (!currentView || currentView === "overview"), path: "/biometrics?view=overview" },
            { icon: <Dumbbell size={16} />, label: "Exercise", isActive: currentView === "exercise", path: "/biometrics?view=exercise" },
            { icon: <Utensils size={16} />, label: "Diet", isActive: currentView === "diet", path: "/biometrics?view=diet" },
          ],
        },
      ],
    },
    xp: {
      title: "XP & Rewards",
      sections: [
        {
          title: "Views",
          items: [
            { icon: <Trophy size={16} />, label: "Overview", isActive: currentPath === "/xp", path: "/xp" },
          ],
        },
      ],
    },
    trash: {
      title: "Trash",
      sections: [
        {
          title: "Views",
          items: [
            { icon: <Trash2 size={16} />, label: "Deleted Captures", isActive: currentPath === "/trash", path: "/trash" },
          ],
        },
      ],
    },
  };

  return contentMap[activeSection] || contentMap.telemetry;
}

function IconNavButton({
  children,
  isActive = false,
  onClick,
}: {
  children: React.ReactNode;
  isActive?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className={`flex items-center justify-center rounded-lg size-10 min-w-10 transition-colors duration-200
        ${isActive ? "bg-[#27272a] text-teal-400 border border-[#3f3f46] shadow-sm" : "hover:bg-[#1c1c1e] text-zinc-500 hover:text-zinc-300 border border-transparent"}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function IconNavigation({
  activeSection,
  onSectionChange,
}: {
  activeSection: string;
  onSectionChange: (section: string, path: string) => void;
}) {
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const navItems = [
    { id: "telemetry", icon: <Activity size={18} />, label: "Telemetry", path: "/" },
    { id: "directory", icon: <CheckSquare size={18} />, label: "Directory", path: "/directory" },
    { id: "systems", icon: <Database size={18} />, label: "Systems", path: "/systems" },
    { id: "work", icon: <Briefcase size={18} />, label: "Work", path: "/work" },
    { id: "projects", icon: <FolderGit2 size={18} />, label: "Projects", path: "/projects" },
    { id: "calendar", icon: <Calendar size={18} />, label: "Calendar and Timeline", path: "/calendar" },
    { id: "biometrics", icon: <Heart size={18} />, label: "Biometrics", path: "/biometrics" },
    { id: "xp", icon: <Trophy size={18} />, label: "XP & Rewards", path: "/xp" },
    { id: "trash", icon: <Trash2 size={18} />, label: "Trash", path: "/trash" },
  ];

  return (
    <aside className="bg-[#121214] flex flex-col gap-3 items-center p-3 w-16 md:w-20 h-full border-r border-[#2c2c2e] shrink-0 z-50">
      <div className="mb-6 mt-3 size-10 flex items-center justify-center">
        <InterfacesLogoSquare />
      </div>

      <div className="flex flex-col gap-3 w-full items-center">
        {navItems.map((item) => (
          <div key={item.id} className="relative group flex justify-center w-full">
            <IconNavButton
              isActive={activeSection === item.id}
              onClick={() => onSectionChange(item.id, item.path)}
            >
              {item.icon}
            </IconNavButton>
            <div className="absolute left-full ml-4 top-1/2 -translate-y-1/2 bg-[#1c1c1e] border border-[#3f3f46] text-zinc-100 px-3 py-1.5 rounded-md font-mono text-[10px] uppercase tracking-widest opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 shadow-xl">
              {item.label}
            </div>
          </div>
        ))}
      </div>

      <div className="flex-1" />

      <div className="flex flex-col items-center gap-4 mt-auto mb-4">
        <IconNavButton isActive={false} onClick={() => setIsAccountModalOpen(true)}>
          <SettingsIcon size={18} />
        </IconNavButton>
        <div className="scale-75 origin-bottom">
          <AuthButton />
        </div>
      </div>
      
      <AccountModal isOpen={isAccountModalOpen} onClose={() => setIsAccountModalOpen(false)} />
    </aside>
  );
}

function SectionTitle({
  title,
  onToggleCollapse,
  isCollapsed,
}: {
  title: string;
  onToggleCollapse: () => void;
  isCollapsed: boolean;
}) {
  if (isCollapsed) {
    return (
      <div className="w-full flex justify-center transition-all duration-500 my-2" style={{ transitionTimingFunction: softSpringEasing }}>
        <button
          type="button"
          onClick={onToggleCollapse}
          className="flex items-center justify-center rounded-lg size-10 min-w-10 transition-all duration-500 hover:bg-[#1c1c1e] text-zinc-500 hover:text-zinc-300"
          style={{ transitionTimingFunction: softSpringEasing }}
          aria-label="Expand sidebar"
        >
          <span className="inline-block -rotate-90">
            <ChevronDownIcon size={16} />
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden transition-all duration-500 my-2" style={{ transitionTimingFunction: softSpringEasing }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center h-10">
          <div className="px-2 py-1">
            <div className="font-mono font-bold text-[14px] text-zinc-300 uppercase tracking-wider">
              {title}
            </div>
          </div>
        </div>
        <div className="pr-1">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex items-center justify-center rounded-lg size-8 min-w-8 transition-all duration-500 hover:bg-[#1c1c1e] text-zinc-500 hover:text-zinc-300"
            style={{ transitionTimingFunction: softSpringEasing }}
            aria-label="Collapse sidebar"
          >
            <ChevronDownIcon size={16} className="rotate-90" />
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailSidebar({ activeSection, currentPath, searchParams }: { activeSection: string, currentPath: string, searchParams: URLSearchParams }) {
  const router = useRouter();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [isCollapsed, setIsCollapsed] = useState(false);
  const content = getSidebarContent(activeSection, currentPath, searchParams);

  const toggleExpanded = (itemKey: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemKey)) next.delete(itemKey);
      else next.add(itemKey);
      return next;
    });
  };

  const toggleCollapse = () => setIsCollapsed((s) => !s);

  return (
    <aside
      className={`bg-[#121214] flex flex-col gap-2 items-start p-3 border-r border-[#2c2c2e] transition-all duration-500 h-full shrink-0 ${
        isCollapsed ? "w-16 min-w-16 !px-1 justify-start pt-3" : "w-64"
      }`}
      style={{ transitionTimingFunction: softSpringEasing }}
    >
      {!isCollapsed && <BrandBadge />}

      <SectionTitle title={content.title} onToggleCollapse={toggleCollapse} isCollapsed={isCollapsed} />
      
      {!isCollapsed && <SearchContainer isCollapsed={isCollapsed} />}

      <div
        className={`flex flex-col w-full overflow-y-auto custom-scrollbar mt-4 transition-all duration-500 ${
          isCollapsed ? "gap-2 items-center" : "gap-4 items-start"
        }`}
        style={{ transitionTimingFunction: softSpringEasing }}
      >
        {content.sections.map((section, index) => (
          <MenuSection
            key={`${activeSection}-${index}`}
            section={section}
            expandedItems={expandedItems}
            onToggleExpanded={toggleExpanded}
            isCollapsed={isCollapsed}
            onNavigate={(path) => router.push(path)}
          />
        ))}
      </div>
    </aside>
  );
}

function MenuItem({
  item,
  isExpanded,
  onToggle,
  onItemClick,
  isCollapsed,
}: {
  item: MenuItemT;
  isExpanded?: boolean;
  onToggle?: () => void;
  onItemClick?: () => void;
  isCollapsed?: boolean;
}) {
  const handleClick = () => {
    if (item.hasDropdown && onToggle) onToggle();
    else onItemClick?.();
  };

  return (
    <div
      className={`relative shrink-0 transition-all duration-500 ${
        isCollapsed ? "w-full flex justify-center" : "w-full"
      }`}
      style={{ transitionTimingFunction: softSpringEasing }}
    >
      <div
        className={`rounded-lg cursor-pointer transition-all duration-200 flex items-center relative border border-transparent ${
          item.isActive ? "bg-[#27272a] border-[#3f3f46] text-teal-400" : "hover:bg-[#1c1c1e] text-zinc-400 hover:text-zinc-200"
        } ${isCollapsed ? "w-10 min-w-10 h-10 justify-center p-2" : "w-full h-9 px-3 py-1.5"}`}
        style={{ transitionTimingFunction: softSpringEasing }}
        onClick={handleClick}
        title={isCollapsed ? item.label : undefined}
      >
        <div className={`flex items-center justify-center shrink-0 ${item.isActive ? "text-teal-400" : ""}`}>
          {item.icon}
        </div>

        <div
          className={`flex-1 relative transition-opacity duration-500 overflow-hidden ${
            isCollapsed ? "opacity-0 w-0" : "opacity-100 ml-3"
          }`}
          style={{ transitionTimingFunction: softSpringEasing }}
        >
          <div className="font-mono text-[11px] uppercase tracking-wider truncate">
            {item.label}
          </div>
        </div>

        {item.hasDropdown && (
          <div
            className={`flex items-center justify-center shrink-0 transition-opacity duration-500 ${
              isCollapsed ? "opacity-0 w-0" : "opacity-100 ml-2"
            }`}
            style={{ transitionTimingFunction: softSpringEasing }}
          >
            <ChevronDownIcon
              size={14}
              className="text-zinc-500 transition-transform duration-500"
              style={{
                transitionTimingFunction: softSpringEasing,
                transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function SubMenuItem({ item, onItemClick }: { item: MenuItemT; onItemClick?: () => void }) {
  return (
    <div className="w-full pl-8 pr-1 py-[1px]">
      <div
        className={`h-8 w-full rounded-lg cursor-pointer transition-colors flex items-center px-3 py-1 ${
          item.isActive ? "bg-[#27272a] text-teal-400" : "hover:bg-[#1c1c1e] text-zinc-500 hover:text-zinc-300"
        }`}
        onClick={onItemClick}
      >
        <div className="flex-1 min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-wider truncate">
            {item.label}
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuSection({
  section,
  expandedItems,
  onToggleExpanded,
  isCollapsed,
  onNavigate,
}: {
  section: MenuSectionT;
  expandedItems: Set<string>;
  onToggleExpanded: (itemKey: string) => void;
  isCollapsed?: boolean;
  onNavigate: (path: string) => void;
}) {
  return (
    <div className="flex flex-col w-full">
      <div
        className={`relative shrink-0 w-full transition-all duration-500 overflow-hidden ${
          isCollapsed ? "h-0 opacity-0" : "h-8 opacity-100"
        }`}
        style={{ transitionTimingFunction: softSpringEasing }}
      >
        <div className="flex items-center h-8 px-3">
          <div className="font-mono font-bold text-[10px] text-zinc-600 uppercase tracking-widest">
            {section.title}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1 w-full">
        {section.items.map((item, index) => {
          const itemKey = `${section.title}-${index}`;
          const isExpanded = expandedItems.has(itemKey);
          return (
            <div key={itemKey} className="w-full flex flex-col">
              <MenuItem
                item={item}
                isExpanded={isExpanded}
                onToggle={() => onToggleExpanded(itemKey)}
                onItemClick={() => item.path && onNavigate(item.path)}
                isCollapsed={isCollapsed}
              />
              {isExpanded && item.children && !isCollapsed && (
                <div className="flex flex-col gap-1 mt-1 mb-2">
                  {item.children.map((child, childIndex) => (
                    <SubMenuItem
                      key={`${itemKey}-${childIndex}`}
                      item={child}
                      onItemClick={() => child.path && onNavigate(child.path)}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleToggle = () => setMobileOpen(prev => !prev);
    window.addEventListener('toggle-mobile-sidebar', handleToggle);
    return () => window.removeEventListener('toggle-mobile-sidebar', handleToggle);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, searchParams]);
  
  let activeSection = "telemetry";
  if (pathname.startsWith("/directory")) activeSection = "directory";
  else if (pathname.startsWith("/systems")) activeSection = "systems";
  else if (pathname.startsWith("/work")) activeSection = "work";
  else if (pathname.startsWith("/projects")) activeSection = "projects";
  else if (pathname.startsWith("/calendar")) activeSection = "calendar";
  else if (pathname.startsWith("/biometrics")) activeSection = "biometrics";
  else if (pathname.startsWith("/xp")) activeSection = "xp";
  else if (pathname.startsWith("/trash")) activeSection = "trash";

  const handleSectionChange = (section: string, path: string) => {
    router.push(path);
  };

  return (
    <>
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-200"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <div className={`fixed inset-y-0 left-0 z-50 flex flex-row h-full transform transition-transform duration-300 ease-in-out md:relative md:transform-none ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <IconNavigation activeSection={activeSection} onSectionChange={handleSectionChange} />
        <DetailSidebar activeSection={activeSection} currentPath={pathname} searchParams={searchParams} />
      </div>
    </>
  );
}
