export async function syncGoogleCalendar(userId: string) {
  // TODO: Implement Google Calendar Sync
  // 1. Fetch user's Google OAuth tokens from Supabase/Auth
  // 2. Use googleapis library to fetch events
  // 3. Sync events to the `directive` table
  console.log(`Syncing Google Calendar for user: ${userId}`);
}

export async function createGoogleCalendarEvent(userId: string, directiveId: string) {
  // TODO: Create a 2-way sync to push local directives to Google Calendar
  console.log(`Pushing directive ${directiveId} to Google Calendar for user: ${userId}`);
}
