import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

const quotes = [
  '"You have power over your mind - not outside events. Realize this, and you will find strength." — Marcus Aurelius #Quotes',
  '"The obstacle in the path becomes the path. Never forget, within every obstacle is an opportunity to improve our condition." — Ryan Holiday #Quotes',
  '"We suffer more often in imagination than in reality." — Seneca #Quotes',
  '"Waste no more time arguing what a good man should be. Be one." — Marcus Aurelius #Quotes',
  '"First say to yourself what you would be; and then do what you have to do." — Epictetus #Quotes',
  '"He who fears death will never do anything worth of a man who is alive." — Seneca #Quotes',
  '"It is not death that a man should fear, but he should fear never beginning to live." — Marcus Aurelius #Quotes',
  '"If a man knows not to which port he sails, no wind is favorable." — Seneca #Quotes',
  '"Wealth consists not in having great possessions, but in having few wants." — Epictetus #Quotes',
  '"No man is free who is not master of himself." — Epictetus #Quotes',
  '"The more we value things outside our control, the less control we have." — Epictetus #Quotes',
  '"Difficulty shows what men are." — Epictetus #Quotes',
  '"To love only what happens, what was destined. No greater harmony." — Marcus Aurelius #Quotes',
  '"Sometimes even to live is an act of courage." — Seneca #Quotes',
  '"Luck is what happens when preparation meets opportunity." — Seneca #Quotes'
];

async function insertQuotes() {
  const { data: userNote } = await supabase.from('notes').select('user_id').limit(1).single();
  const userId = userNote?.user_id;

  if (!userId) {
    console.error("No user found!");
    return;
  }

  for (const q of quotes) {
    const { error } = await supabase.from('notes').insert([
      { content: q, tags: ['Quotes'], user_id: userId }
    ]);
    if (error) {
      console.error("Error inserting:", error);
    } else {
      console.log("Inserted:", q.slice(0, 30) + '...');
    }
  }
  console.log("Finished inserting quotes.");
}

insertQuotes();
