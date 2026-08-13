"use client";

import { FolderGit2, Cpu, Bot, GraduationCap, Globe, Clock, Plus, Target, Edit3, Crosshair, X, FileText, Check, List as ListIcon } from "lucide-react";
import { useState, Suspense, useEffect } from "react";
import { useSearchParams } from 'next/navigation';
import { readMarkdownFile, writeMarkdownFile } from '@/app/actions/files';
import SmartTextarea from '@/components/SmartTextarea';
import AssignedCaptures from '@/components/AssignedCaptures';
import { getAllCaptures } from '@/app/actions/capture';

type Task = {
  text: string;
  done: boolean;
};

type Project = {
  title: string;
  tasks: Task[];
};

function parseActiveProjects(markdown: string) {
  const sections: Record<string, Project[]> = {
    GENERAL: [],
    "AI/ML": [],
    ELECTRONICS: [],
    ROBOTICS: [],
    MASTERS: [],
  };
  
  let currentDomain = "";
  let currentProject = "";
  
  const lines = markdown.split('\n');
  for (const line of lines) {
    if (line.startsWith('# ')) {
      const domain = line.replace('# ', '').trim().toUpperCase();
      if (sections[domain] !== undefined) {
        currentDomain = domain;
        currentProject = "";
      } else {
        currentDomain = "";
      }
    } else if (line.startsWith('## ')) {
      if (currentDomain) {
        currentProject = line.replace('## ', '').trim();
        sections[currentDomain].push({
          title: currentProject,
          tasks: []
        });
      }
    } else if (line.match(/^- \[.\] /)) {
      if (currentDomain && currentProject) {
        const done = line.startsWith('- [x]') || line.startsWith('- [X]');
        const text = line.replace(/^- \[.\] /, '').trim();
        const projectsList = sections[currentDomain];
        if (projectsList.length > 0) {
          projectsList[projectsList.length - 1].tasks.push({ text, done });
        }
      }
    }
  }
  
  return sections;
}

function ProjectsContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get('view') || 'overview';

  const [editingFile, setEditingFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState('');
  
  const [projectsContent, setProjectsContent] = useState('');
  const [challengeContent, setChallengeContent] = useState('');
  const [parsedProjects, setParsedProjects] = useState<Record<string, Project[]>>({});
  
  const [recentLogs, setRecentLogs] = useState<any[]>([]);

  useEffect(() => {
    readMarkdownFile('active_projects.md').then((content) => {
      setProjectsContent(content);
      setParsedProjects(parseActiveProjects(content));
    });
    
    readMarkdownFile('project_challenges.md').then(setChallengeContent);
    
    // Fetch recent captures for the Project Logs placeholder
    getAllCaptures().then((data) => {
      if (data) {
        const logs = data
          .filter(item => item.tags && item.tags.some((tag: string) => tag.toLowerCase() === 'projects' || tag.toLowerCase() === 'general' || tag.toLowerCase() === 'generalp' || tag.toLowerCase() === 'ai/ml' || tag.toLowerCase() === 'robotics' || tag.toLowerCase() === 'electronics' || tag.toLowerCase() === 'masters'))
          .slice(0, 8);
        setRecentLogs(logs);
      }
    }).catch(console.error);
  }, []);

  const handleEditFile = async (filename: string) => {
    const content = await readMarkdownFile(filename);
    setFileContent(content);
    setEditingFile(filename);
  };

  const handleSaveFile = async () => {
    if (editingFile) {
      await writeMarkdownFile(editingFile, fileContent);
      if (editingFile === 'active_projects.md') {
        setProjectsContent(fileContent);
        setParsedProjects(parseActiveProjects(fileContent));
      }
      if (editingFile === 'project_challenges.md') {
        setChallengeContent(fileContent);
      }
      setEditingFile(null);
    }
  };

  const handleToggleTask = async (taskText: string, currentDone: boolean) => {
    // Escape regex special characters from task text
    const escapeRegExp = (string: string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`^- \\[[ xX]\\] ${escapeRegExp(taskText)}$`, 'm');
    const replaceString = currentDone ? `- [ ] ${taskText}` : `- [x] ${taskText}`;
    
    const newContent = projectsContent.replace(regex, replaceString);
    if (newContent !== projectsContent) {
      setProjectsContent(newContent);
      setParsedProjects(parseActiveProjects(newContent));
      await writeMarkdownFile('active_projects.md', newContent);
    }
  };

  const baseProjects = [
    { name: "General", icon: <Globe size={18} />, color: "var(--color-primary)" },
    { name: "AI/ML", icon: <Cpu size={18} />, color: "var(--color-secondary)" },
    { name: "Electronics", icon: <Cpu size={18} />, color: "var(--color-warning)" },
    { name: "Robotics", icon: <Bot size={18} />, color: "var(--color-urgency)" },
    { name: "Masters", icon: <GraduationCap size={18} />, color: "var(--text-primary)" },
  ];

  const projects = baseProjects.map(proj => ({
    ...proj,
    projectList: parsedProjects[proj.name.toUpperCase()] || []
  }));

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 animate-in fade-in duration-500 h-full overflow-y-auto">
      
      {view === 'overview' && (
        <>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1.5fr", gap: "24px", height: "100%" }}>
          
          {/* Left Column: Projects Overview */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h1 className="font-tech" style={{ fontSize: "1.2rem", display: "flex", alignItems: "center", gap: "8px" }}>
                <FolderGit2 size={20} /> ACTIVE PROJECTS OVERVIEW
              </h1>
              <button 
                onClick={() => handleEditFile('active_projects.md')} 
                className="btn-primary" 
                style={{ padding: "8px 12px", fontSize: "0.8rem", backgroundColor: "var(--bg-app)", border: "1px solid var(--border-color)", color: "var(--text-primary)" }}
              >
                <Edit3 size={14} /> EDIT PROJECTS
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", paddingBottom: "24px" }}>
              {projects.map((proj) => (
                <div key={proj.name} className="card" style={{ display: "flex", flexDirection: "column", gap: "16px", margin: 0 }}>
                  <div className="card-header font-tech" style={{ 
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    borderBottom: `1px solid var(--border-color)`, paddingBottom: "12px", margin: 0,
                    color: proj.color 
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "1rem" }}>
                      {proj.icon} {proj.name}
                    </div>
                    <span className="pill" style={{ border: `1px solid ${proj.color}`, color: proj.color }}>{proj.projectList.length} PROJECTS</span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "16px", flex: 1 }}>
                    <div style={{ flex: 1 }}>
                      <div className="font-tech" style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "8px" }}>
                        ACTIVE PROJECTS
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        {proj.projectList.length === 0 && (
                          <div className="text-zinc-500 text-xs italic">No projects found. Edit projects.</div>
                        )}
                        {proj.projectList.map((p, i) => (
                          <div 
                            key={i} 
                            style={{ display: "flex", flexDirection: "column", gap: "8px", backgroundColor: "var(--bg-app)", padding: "12px", borderRadius: "8px", border: "1px solid var(--border-color)" }}
                          >
                             <div style={{ fontSize: "0.95rem", color: "var(--text-primary)", fontWeight: 500 }}>
                               {p.title}
                             </div>
                             
                             <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "4px" }}>
                               {p.tasks.map((t, j) => (
                                 <div 
                                   key={j} 
                                   onClick={() => handleToggleTask(t.text, t.done)}
                                   className="cursor-pointer group"
                                   style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "0.85rem" }}
                                 >
                                   <div style={{ 
                                     marginTop: "2px",
                                     width: "14px", height: "14px", minWidth: "14px",
                                     border: `1px solid ${t.done ? proj.color : 'var(--border-color)'}`, 
                                     backgroundColor: t.done ? proj.color : 'transparent',
                                     borderRadius: "4px",
                                     display: "flex", alignItems: "center", justifyContent: "center",
                                     transition: "all 0.2s"
                                   }}>
                                     {t.done && <Check size={10} color="#000" strokeWidth={3} />}
                                   </div>
                                   <span style={{ 
                                     color: t.done ? "var(--text-disabled)" : "var(--text-secondary)",
                                     textDecoration: t.done ? "line-through" : "none",
                                     transition: "all 0.2s",
                                     lineHeight: "1.4"
                                   }}>{t.text}</span>
                                 </div>
                               ))}
                               {p.tasks.length === 0 && (
                                 <span style={{ fontSize: "0.75rem", color: "var(--text-disabled)" }}>No tasks</span>
                               )}
                             </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => window.dispatchEvent(new CustomEvent('open-capture', { detail: { tags: ['Projects', proj.name] } }))}
                    className="btn-primary" 
                    style={{ width: "100%", justifyContent: "center", backgroundColor: "var(--bg-app)", border: "1px solid var(--border-color)", color: "var(--text-primary)", fontSize: "0.8rem", padding: "8px", marginTop: "8px" }}
                  >
                    <Plus size={14} /> CAPTURE TO {proj.name.toUpperCase()}
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          {/* Right Column: Project Logs */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px", height: "100%", borderLeft: "1px solid var(--border-color)", paddingLeft: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h1 className="font-tech" style={{ fontSize: "1.2rem", display: "flex", alignItems: "center", gap: "8px" }}>
                <ListIcon size={20} /> RECENT PROJECT LOGS
              </h1>
            </div>

            <div className="card" style={{ padding: "0", flex: 1, display: "flex", flexDirection: "column", overflowY: "auto" }}>
              {recentLogs.length === 0 ? (
                 <div className="text-center p-8 text-zinc-600 font-mono text-xs">NO RECENT PROJECT CAPTURES FOUND</div>
              ) : (
                recentLogs.map((log, i) => (
                  <div key={log.id} style={{ 
                    display: "flex", flexDirection: "column", gap: "8px",
                    padding: "16px 20px", 
                    borderBottom: i < recentLogs.length - 1 ? "1px solid var(--border-color)" : "none",
                  }}>
                    <div style={{ fontSize: "0.9rem", color: "var(--text-primary)" }}>{log.content}</div>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {log.tags?.map((tag: string) => {
                        const isProjectTag = tag.toLowerCase().startsWith('project:');
                        if (isProjectTag) {
                          const projectTitle = tag.substring(8).replace(/-/g, ' ');
                          return (
                            <span key={tag} className="font-mono text-[10px] px-2 py-0.5 rounded bg-teal-500/10 text-teal-400 border border-teal-500/30 font-bold uppercase">
                              {projectTitle}
                            </span>
                          );
                        }
                        return (
                          <span key={tag} className="font-mono text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                            #{tag}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          
        </div>
        <AssignedCaptures currentTabId="projects-overview" />
        </>
      )}

      {['general', 'electronics', 'aiml', 'robotics', 'masters'].includes(view) && (() => {
        const currentProject = baseProjects.find(p => 
          p.name.toLowerCase().replace(/[^a-z0-9]/g, '') === view.toLowerCase().replace(/[^a-z0-9]/g, '') ||
          (view === 'aiml' && p.name === 'AI/ML') ||
          (view === 'general' && p.name === 'General')
        );
        
        if (!currentProject) return null;

        const specificProjects = parsedProjects[currentProject.name.toUpperCase()] || [];

        return (
          <div className="flex flex-col gap-6">
            <h1 className="font-tech text-xl flex items-center gap-2" style={{ color: currentProject.color }}>
              {currentProject.icon} {currentProject.name.toUpperCase()} DOMAIN
            </h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card">
                <div className="card-header font-tech flex items-center gap-2 justify-between">
                  <div className="flex items-center gap-2">
                    <Target size={16} /> PROJECTS & TASKS
                  </div>
                  <button 
                    onClick={() => handleEditFile('active_projects.md')}
                    className="btn-secondary text-xs p-1 px-2 border-zinc-700 hover:border-zinc-500"
                  >
                    <Edit3 size={12} /> CHANGE PROJECTS
                  </button>
                </div>
                <div className="p-4 flex flex-col gap-4 text-zinc-400">
                  <p>Current active projects and their tasks for this domain.</p>
                  <div className="p-4 bg-[#1c1c1e] border border-[#2c2c2e] rounded-lg">
                    <div className="font-mono text-xs whitespace-pre-wrap flex flex-col gap-4">
                      {specificProjects.length > 0 
                        ? specificProjects.map((p, i) => (
                            <div key={i} className="flex flex-col gap-2">
                              <div className="text-zinc-300 font-bold border-b border-[#2c2c2e] pb-1">## {p.title}</div>
                              {p.tasks.map((t, j) => (
                                <div 
                                  key={j} 
                                  onClick={() => handleToggleTask(t.text, t.done)}
                                  className="cursor-pointer group flex items-start gap-2 text-sm"
                                >
                                  <div style={{ 
                                    marginTop: "2px",
                                    width: "14px", height: "14px", minWidth: "14px",
                                    border: `1px solid ${t.done ? currentProject.color : 'var(--border-color)'}`, 
                                    backgroundColor: t.done ? currentProject.color : 'transparent',
                                    borderRadius: "4px",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    transition: "all 0.2s"
                                  }}>
                                    {t.done && <Check size={10} color="#000" strokeWidth={3} />}
                                  </div>
                                  <span style={{ 
                                    color: t.done ? "var(--text-disabled)" : "var(--text-secondary)",
                                    textDecoration: t.done ? "line-through" : "none",
                                    transition: "all 0.2s",
                                    lineHeight: "1.4"
                                  }}>{t.text}</span>
                                </div>
                              ))}
                            </div>
                          ))
                        : "[No active projects defined yet for this domain. Click Change Projects to add.]"}
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-header font-tech flex items-center gap-2 justify-between">
                  <div className="flex items-center gap-2">
                    <Crosshair size={16} /> CHALLENGES
                  </div>
                  <button 
                    onClick={() => handleEditFile('project_challenges.md')}
                    className="btn-secondary text-xs p-1 px-2 border-zinc-700 hover:border-zinc-500"
                  >
                    <Edit3 size={12} /> CHANGE CHALLENGES
                  </button>
                </div>
                <div className="p-4 flex flex-col gap-4 text-zinc-400">
                  <p>Active issues, blockers, and ongoing challenges for projects.</p>
                  <div className="p-4 bg-[#1c1c1e] border border-[#2c2c2e] rounded-lg font-mono text-xs whitespace-pre-wrap">
                    {challengeContent || "[No challenges defined. Click Change Challenges to add.]"}
                  </div>
                </div>
              </div>
            </div>
            
            <div style={{ marginTop: "16px" }}>
              <AssignedCaptures currentTabId={`projects-${view}`} />
            </div>
          </div>
        );
      })()}

      {/* Markdown Editor Modal */}
      {editingFile && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#1c1c1e] border border-[#3f3f46] rounded-2xl w-full max-w-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col h-[70vh]">
            <div className="p-4 border-b border-[#2c2c2e] flex justify-between items-center bg-[#232326]">
              <div className="flex items-center gap-2 text-zinc-100 font-mono text-sm uppercase tracking-wider">
                 <FileText className="w-4 h-4 text-teal-400" /> EDIT {editingFile}
              </div>
              <button type="button" onClick={() => setEditingFile(null)} className="text-zinc-500 hover:text-zinc-300 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 p-4 bg-[#121214] flex flex-col">
              <SmartTextarea 
                value={fileContent}
                onChange={setFileContent}
                className="w-full flex-1 bg-transparent border-none text-zinc-300 font-mono text-sm outline-none resize-none custom-scrollbar"
              />
            </div>
            <div className="p-4 border-t border-[#2c2c2e] bg-[#232326] flex justify-end gap-3">
              <button onClick={() => setEditingFile(null)} className="btn-secondary">
                CANCEL
              </button>
              <button onClick={handleSaveFile} className="btn-primary">
                SAVE CHANGES
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Projects() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Loading projects...</div>}>
      <ProjectsContent />
    </Suspense>
  );
}
