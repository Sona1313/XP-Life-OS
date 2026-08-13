"use server";

import { createClient } from "@/utils/supabase/server";
import { addTimelineEvent } from "@/app/actions/timeline";

export async function syncWithCalendarAndTimeline(fullText: string, date: string, time: string, tags: string[]) {
  // Extract first 4 words for the title
  const words = fullText.trim().split(/\s+/);
  let shortTitle = words.slice(0, 4).join(' ');
  if (words.length > 4) {
    shortTitle += '...';
  }
  if (!shortTitle) {
    shortTitle = 'New Capture';
  }

  // Calculate start and end date/time strings
  // date is YYYY-MM-DD
  // time is HH:MM
  const startDateTimeStr = `${date}T${time}:00`;
  const startDateObj = new Date(startDateTimeStr);
  
  // Default duration 1 hour
  const endDateObj = new Date(startDateObj.getTime() + 60 * 60 * 1000);
  
  const endTimeStr = `${endDateObj.getHours().toString().padStart(2, '0')}:${endDateObj.getMinutes().toString().padStart(2, '0')}`;

  // 1. Sync with Timeline
  try {
    await addTimelineEvent({
      title: shortTitle,
      startTime: time,
      endTime: endTimeStr,
      sector: 'CAPTURE',
      tags: tags
    });
  } catch (err) {
    console.error("Failed to add timeline event:", err);
  }

  // 2. Sync with Google Calendar
  try {
    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const providerToken = session?.provider_token;

    if (providerToken) {
      // Find or create 'XP' calendar
      const listRes = await fetch("https://www.googleapis.com/calendar/v3/users/me/calendarList", {
        headers: { Authorization: `Bearer ${providerToken}` }
      });
      
      let calendarId = 'primary'; // fallback

      if (listRes.ok) {
        const listData = await listRes.json();
        const xpCalendar = listData.items?.find((c: any) => c.summary === 'XP');
        
        if (xpCalendar) {
          calendarId = xpCalendar.id;
        } else {
          // Create XP calendar
          const createRes = await fetch("https://www.googleapis.com/calendar/v3/calendars", {
            method: 'POST',
            headers: { 
              Authorization: `Bearer ${providerToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ summary: 'XP' })
          });
          
          if (createRes.ok) {
            const createData = await createRes.json();
            calendarId = createData.id;
          } else {
            console.error("Failed to create XP calendar:", await createRes.text());
          }
        }
      } else {
        console.error("Failed to fetch calendar list:", await listRes.text());
      }

      // Add event to calendar
      const eventRes = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${providerToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          summary: shortTitle,
          description: fullText,
          start: {
            dateTime: startDateObj.toISOString(),
          },
          end: {
            dateTime: endDateObj.toISOString(),
          }
        })
      });

      if (!eventRes.ok) {
        console.error("Failed to add event to Google Calendar:", await eventRes.text());
      }
    } else {
      console.log("No provider_token found for Google Calendar sync. Skipping.");
    }
  } catch (err) {
    console.error("Error syncing with Google Calendar:", err);
  }
}
