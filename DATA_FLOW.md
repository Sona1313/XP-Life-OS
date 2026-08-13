# Data Flow Guide: XP Life OS

This document explains how data moves around in your application. Understanding this will make debugging and customizing the app much easier.

## 1. Supabase (The Single Source of Truth)
Every single "Capture", "Challenge", or "Metric" originates as a text string stored in your Supabase `notes` table.
- **Table:** `notes`
- **Columns:**
  - `id` (numeric, primary key)
  - `content` (text) — This contains the raw text you typed into the capture bar.
  - `tags` (text[]) — An array of tags (e.g., `['Xp', 'Started']`).
  - `created_at` (timestamp)

**Magic via Tags:** The app doesn't have a complicated database schema. Instead, it relies on tags to decide what a note is.
- If a note has `#Quotes`, it shows up in the Words of Wisdom widget.
- If a note has `#xp-started`, it's rendered as an active XP Challenge.
- If a note has `#Due:2026-07-24T10:00`, it is synced as a calendar event.

## 2. Server Actions (`src/app/actions`)
Next.js uses "Server Actions" to talk to the database securely. You can think of these as hidden API endpoints that the browser calls.
- `capture.ts`: When you type a capture and hit enter, the browser calls `addCapture()` here. This function uses regex to find hashtags (`#tag`), strips the `#`, and inserts a new row into the Supabase `notes` table.
- `sync.ts`: Right after saving to Supabase, `addCapture()` calls `syncWithCalendarAndTimeline()`. This is where the magic happens: it looks for `#Due` tags and Google OAuth tokens, and pushes the event to Google Calendar.

## 3. The Front-End (React Components)
The UI gets data by fetching all notes from Supabase on page load.
- Pages like `src/app/systems/page.tsx` fetch the notes, and use React's `useMemo` to filter them down. For example, it filters for notes that contain a tag mapped to the `systems-overview` tab.
- This means the app is very fast because it does all the filtering in memory on the client side, rather than asking the database for complex filtered queries.

## 4. System Configurations (`tags_config`)
The tags you map using the "Directory -> Manage Tags" UI are saved in the Supabase `notes` table as well! 
To avoid adding new tables, the app creates a special hidden note with the tag `#_system_config`. The content of this note is the stringified JSON array of your color and tab mappings. When the app loads, `src/app/actions/files.ts` searches for this specific note, parses the JSON, and tells the UI how to color your chips.
