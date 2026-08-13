"use server";

import { createClient } from "@/utils/supabase/server";

export async function submitJournal(date: string, answers: any) {
  const supabase = await createClient();

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData?.user) {
    console.error("Authentication error:", userError);
    return { success: false, error: "Not authenticated" };
  }

  const payload = {
    user_id: userData.user.id,
    date,
    read: answers.read,
    sunlight: answers.sunlight,
    stretch: answers.stretch,
    sugar: answers.sugar,
    caffeine: answers.caffeine,
    updated_at: new Date().toISOString()
  };

  const { data, error } = await supabase
    .from("daily_journal")
    .upsert([payload], { onConflict: 'user_id, date' })
    .select()
    .single();

  if (error) {
    console.error("Error inserting journal:", error);
    return { success: false, error: error.message };
  }

  return { success: true, data };
}
