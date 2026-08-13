"use server";

import fs from 'fs/promises';
import path from 'path';
import { createClient } from "@/utils/supabase/server";

export async function readMarkdownFile(filename: string) {
  try {
    const filePath = path.join(process.cwd(), filename);
    const content = await fs.readFile(filePath, 'utf-8');
    return content;
  } catch (error) {
    console.error(`Error reading ${filename}:`, error);
    return "";
  }
}

export async function writeMarkdownFile(filename: string, content: string) {
  try {
    const filePath = path.join(process.cwd(), filename);
    await fs.writeFile(filePath, content, 'utf-8');
    return { success: true };
  } catch (error) {
    console.error(`Error writing ${filename}:`, error);
    return { success: false, error };
  }
}

export async function readJsonFile(filename: string) {
  if (filename === 'tags_config.json') {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('notes')
        .select('content')
        .contains('tags', ['_system_config'])
        .like('content', '_system_config:tags_config:%')
        .single();
        
      if (data && data.content) {
        const jsonStr = data.content.split('_system_config:tags_config:')[1];
        return JSON.parse(jsonStr);
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  // Fallback for other files
  try {
    const filePath = path.join(process.cwd(), filename);
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    return [];
  }
}

export async function writeJsonFile(filename: string, data: any) {
  if (filename === 'tags_config.json') {
    try {
      const supabase = await createClient();
      // check if it exists
      const { data: existing, error: findError } = await supabase
        .from('notes')
        .select('id')
        .contains('tags', ['_system_config'])
        .like('content', '_system_config:tags_config:%')
        .maybeSingle();

      const newContent = `_system_config:tags_config:${JSON.stringify(data)}`;
      
      if (existing) {
        await supabase
          .from('notes')
          .update({ content: newContent })
          .eq('id', existing.id);
      } else {
        await supabase
          .from('notes')
          .insert([{ content: newContent, tags: ['_system_config'] }]);
      }
      return { success: true };
    } catch (e) {
      console.error(e);
      return { success: false, error: e };
    }
  }

  try {
    const filePath = path.join(process.cwd(), filename);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return { success: true };
  } catch (error) {
    console.error(`Error writing JSON ${filename}:`, error);
    return { success: false, error };
  }
}
