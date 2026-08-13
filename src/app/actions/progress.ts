"use server";

import fs from 'fs/promises';
import path from 'path';

// Progress structure: { "YYYY-MM-DD": { "EXERCISE": { "07:15 Morning exercise (Gym/Run)": true, ... }, ... } }
export async function readDailyProgress(dateStr: string) {
  try {
    const filePath = path.join(process.cwd(), 'daily_systems_progress.json');
    const content = await fs.readFile(filePath, 'utf-8');
    const data = JSON.parse(content);
    return data[dateStr] || {};
  } catch (error) {
    return {};
  }
}

export async function saveDailyProgress(dateStr: string, systemName: string, habitName: string, checked: boolean) {
  try {
    const filePath = path.join(process.cwd(), 'daily_systems_progress.json');
    let data: any = {};
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      data = JSON.parse(content);
    } catch (e) {
      // File doesn't exist or is invalid
    }

    if (!data[dateStr]) data[dateStr] = {};
    if (!data[dateStr][systemName]) data[dateStr][systemName] = {};

    data[dateStr][systemName][habitName] = checked;

    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return { success: true };
  } catch (error) {
    console.error("Error saving daily progress:", error);
    return { success: false, error };
  }
}
