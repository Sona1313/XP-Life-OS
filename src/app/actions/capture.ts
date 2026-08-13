"use server";

import { createClient } from "@/utils/supabase/server";
import { syncWithCalendarAndTimeline } from "./sync";
import { revalidatePath } from "next/cache";

export async function addCapture(text: string, dueDate?: string, dueTime?: string) {
  const supabase = await createClient();

  // Extract tags: any word starting with '#'
  const tagRegex = /#[\w-]+/g;
  const extractedTags = text.match(tagRegex)?.map(tag => {
    let t = tag.slice(1).toLowerCase();
    if (t === 'weights') t = 'weight';
    return t.charAt(0).toUpperCase() + t.slice(1);
  }) || [];

  let finalText = text;
  if (dueDate && dueTime && !finalText.includes(`#Due:${dueDate}T${dueTime}`)) {
    finalText += `\n#Due:${dueDate}T${dueTime}`;
    extractedTags.push(`Due:${dueDate}T${dueTime}`);
  }

  const { data, error } = await supabase
    .from("notes")
    .insert([{ content: finalText, tags: extractedTags }])
    .select()
    .single();

  if (error) {
    console.error("Error inserting capture:", error);
    throw new Error("Failed to save capture");
  }

  if (dueDate && dueTime) {
    await syncWithCalendarAndTimeline(finalText, dueDate, dueTime, extractedTags);
  }

  revalidatePath('/', 'layout');
  return data;
}

export async function updateCapture(id: string, text: string, dueDate?: string, dueTime?: string) {
  const supabase = await createClient();

  // Extract tags: any word starting with '#'
  const tagRegex = /#[\w-]+/g;
  const extractedTags = text.match(tagRegex)?.map(tag => {
    let t = tag.slice(1).toLowerCase();
    if (t === 'weights') t = 'weight';
    return t.charAt(0).toUpperCase() + t.slice(1);
  }) || [];

  let finalText = text;
  if (dueDate && dueTime && !finalText.includes(`#Due:${dueDate}T${dueTime}`)) {
    finalText += `\n#Due:${dueDate}T${dueTime}`;
    extractedTags.push(`Due:${dueDate}T${dueTime}`);
  }

  const { data, error } = await supabase
    .from("notes")
    .update({ content: finalText, tags: extractedTags })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating capture:", error);
    throw new Error("Failed to update capture");
  }

  if (dueDate && dueTime) {
    await syncWithCalendarAndTimeline(finalText, dueDate, dueTime, extractedTags);
  }

  revalidatePath('/', 'layout');
  return data;
}

export async function getWeightCaptures() {
  const supabase = await createClient();

  // Fetch notes that have 'Weight' in their tags array (and lowercase/plural variations just in case of old data)
  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .contains("tags", ["Weight"])
    .order("created_at", { ascending: true });
    
  const { data: data2, error: error2 } = await supabase
    .from("notes")
    .select("*")
    .contains("tags", ["weight"])
    .order("created_at", { ascending: true });
    
  const { data: data3, error: error3 } = await supabase
    .from("notes")
    .select("*")
    .contains("tags", ["weights"])
    .order("created_at", { ascending: true });

  if (error || error2 || error3) {
    console.error("Error fetching weight captures:", error || error2 || error3);
    return [];
  }
  
  // Combine and deduplicate just in case
  const allData = [...(data || []), ...(data2 || []), ...(data3 || [])];
  const uniqueData = Array.from(new Map(allData.map(item => [item.id, item])).values());
  uniqueData.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  // Parse the weight number from the content (e.g. "75.2 #weight")
  return uniqueData.map((note) => {
    const match = note.content.match(/\d+(\.\d+)?/);
    const weight = match ? parseFloat(match[0]) : null;
    
    // Format date as "Mon", "Tue" etc. or short date
    const date = new Date(note.created_at);
    const day = date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    
    return {
      id: note.id,
      day,
      weight,
      rawContent: note.content,
      created_at: note.created_at
    };
  }).filter(item => item.weight !== null);
}

export async function getAllCaptures() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching all captures:", error);
    return [];
  }
  
  // Filter out any captures that are in the trash
  return data.filter(note => {
    return !note.tags.some((t: string) => t.toLowerCase().startsWith('trash-ts-'));
  });
}

export async function softDeleteCapture(id: string, currentText: string) {
  // Append a special tag with the current timestamp so we can track when it was deleted
  const timestamp = Date.now();
  const newText = `${currentText}\n\n#Trash-TS-${timestamp}`;
  return updateCapture(id, newText);
}

export async function restoreCapture(id: string, currentText: string) {
  // Remove the #Trash-TS-[timestamp] tag from the text
  const newText = currentText.replace(/#Trash-TS-\d+/i, '').trim();
  return updateCapture(id, newText);
}

export async function deleteCapturePermanently(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("notes").delete().eq("id", id);
  if (error) {
    console.error("Error permanently deleting capture:", error);
    throw new Error("Failed to delete permanently");
  }
  revalidatePath('/', 'layout');
  return true;
}

export async function getTrashCaptures() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching trash captures:", error);
    return [];
  }

  const trashCaptures = [];
  const TEN_DAYS_MS = 10 * 24 * 60 * 60 * 1000;
  const now = Date.now();

  for (const note of data) {
    const trashTag = note.tags.find((t: string) => t.toLowerCase().startsWith('trash-ts-'));
    if (trashTag) {
      const timestampPart = trashTag.split('-')[2];
      const deletedAt = parseInt(timestampPart, 10);
      
      if (!isNaN(deletedAt) && now - deletedAt > TEN_DAYS_MS) {
        // Automatically delete permanently if it's been more than 10 days
        await supabase.from("notes").delete().eq("id", note.id);
      } else {
        // Calculate days left
        const daysLeft = Math.ceil((TEN_DAYS_MS - (now - deletedAt)) / (1000 * 60 * 60 * 24));
        trashCaptures.push({ ...note, daysLeft });
      }
    }
  }

  return trashCaptures;
}
