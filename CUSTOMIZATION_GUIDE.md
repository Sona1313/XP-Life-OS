# Customization Guide: XP Life OS

This guide explains how to make modifications to your application by yourself.

## How to Test Changes Locally Before Deploying
Whenever you make a change, you should test it on your local computer first.
1. Open a terminal in `/Users/Sonakshi/Desktop/Projects/XP`.
2. Run `npm run dev`.
3. Open `http://localhost:3000` in your browser. Any time you save a file, the browser will automatically update to reflect your changes!
4. Once you are happy with the change, run `git add .`, `git commit -m "my update"`, and `git push` to send the code to GitHub. Vercel will automatically detect the push and deploy the new version!

## 1. Changing Colors & Design
The entire visual identity of the app is controlled by CSS Variables in a single file.
- **Where to edit:** `src/app/globals.css`
- **What to look for:** At the top of the file, you'll see `:root { ... }`.
  - Want a different Primary color? Change `--color-primary: #20D5A5;` to your new hex code.
  - Want to tweak the background? Change `--bg-app: #0F1115;`.
- **Note:** The "Login Page" has custom CSS injected directly into its React component. To edit the login page's animated background and glass styling, edit `src/app/login/page.tsx` directly.

## 2. Changing Directory Names or Adding New Tabs
The left sidebar and the tabs for routing tasks are hardcoded for speed and simplicity.
- **Where to edit (Sidebar Menu):** `src/components/GlobalHeader.tsx`
  - Find the `<nav>` section. You can rename "Biometrics" to "Health", or add a completely new `Link` to a new page.
- **Where to edit (Tag Mapping Dropdowns):** `src/app/directory/page.tsx`
  - Search for `systems-overview` or `projects-general`. You'll find a `<select>` dropdown menu with hardcoded `<option>` values. If you want a new tag destination, add it here.
  - You will also need to update the actual page (e.g., `src/app/projects/page.tsx` or `src/app/systems/page.tsx`) to filter and render that new tab name.

## 3. Modifying the "Words of Wisdom" / Quotes Logic
- **Where to edit:** `src/components/DashboardClient.tsx`
- **What to look for:** Search for the `quotes` variable. The app filters any task with the tag `#Quotes`. It splits the text by `"-"` to separate the quote from the author. If you want to use a different symbol like `~`, change it there.

## 4. Modifying Server Logic (Calendar Sync, Open AI)
- **Where to edit:** `src/app/actions/`
  - `calendar.ts`: Handles the Google Calendar API calls. Edit this if you want to push events to a specific Calendar ID instead of `primary`.
  - `openai.ts`: Edit this to change the prompt used when AI parses your captures to extract metrics (e.g., weight, macros).
  - `capture.ts`: Controls how notes are saved to Supabase. This is where `#Due:` tags are automatically appended to the capture string.

## 5. Adding New Global Features
To add an entirely new page:
1. Create a new folder in `src/app/`, e.g., `src/app/finances/`.
2. Inside that folder, create `page.tsx`.
3. Add a basic React component: `export default function FinancesPage() { return <div>Hello</div>; }`
4. Add a link to `/finances` in `GlobalHeader.tsx`.
