"use server";

import fs from 'fs/promises';
import path from 'path';

export async function getAvailableProjects() {
  const filePath = path.join(process.cwd(), 'active_projects.md');
  const markdown = await fs.readFile(filePath, 'utf-8');
  
  const projects: { domain: string; title: string; tag: string }[] = [];
  
  let currentDomain = "";
  
  const lines = markdown.split('\n');
  for (const line of lines) {
    if (line.startsWith('# ')) {
      currentDomain = line.replace('# ', '').trim().toUpperCase();
    } else if (line.startsWith('## ')) {
      if (currentDomain) {
        const currentProject = line.replace('## ', '').trim();
        projects.push({
          domain: currentDomain,
          title: currentProject,
          tag: `Project:${currentProject.replace(/\s+/g, '-')}`
        });
      }
    }
  }
  
  return projects;
}

export async function addProjectToDomain(domain: string, projectTitle: string) {
  const filePath = path.join(process.cwd(), 'active_projects.md');
  const markdown = await fs.readFile(filePath, 'utf-8');
  
  const lines = markdown.split('\n');
  const newLines = [];
  let currentDomain = "";
  let inserted = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    if (line.startsWith('# ')) {
      // If we found a new domain header and we were in the target domain, append at the end of it
      if (currentDomain === domain.toUpperCase() && !inserted) {
         newLines.push('');
         newLines.push(`## ${projectTitle}`);
         inserted = true;
      }
      currentDomain = line.replace('# ', '').trim().toUpperCase();
    }
    
    newLines.push(line);
  }
  
  // End of file check
  if (currentDomain === domain.toUpperCase() && !inserted) {
     newLines.push('');
     newLines.push(`## ${projectTitle}`);
     inserted = true;
  }
  
  // Domain not found
  if (!inserted) {
    newLines.push('');
    newLines.push(`# ${domain.toUpperCase()}`);
    newLines.push(`## ${projectTitle}`);
  }
  
  await fs.writeFile(filePath, newLines.join('\n'), 'utf-8');
}
