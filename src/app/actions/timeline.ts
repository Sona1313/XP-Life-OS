"use server";

import fs from 'fs/promises';
import path from 'path';
import { createClient } from "@/utils/supabase/server";

export interface TimelineEvent {
  id: string;
  startTime: string; // "HH:MM"
  endTime: string;   // "HH:MM"
  title: string;
  sector: string;
  tags: string[];
}

const TIMELINE_FILE = path.join(process.cwd(), 'timeline_events.json');

const DUMMY_EVENTS: TimelineEvent[] = [
  {
    id: '1',
    startTime: '07:00',
    endTime: '08:30',
    title: 'Morning Routine & Lift',
    sector: 'SECTOR 1',
    tags: []
  },
  {
    id: '2',
    startTime: '09:00',
    endTime: '12:00',
    title: 'Robotics Lab Session',
    sector: 'ACTIVE', // Used purely as a display badge in dummy data originally, but we'll adapt. Let's make it 'SECTOR 2' instead.
    tags: ['Robotics', 'Academics']
  },
  {
    id: '3',
    startTime: '13:30',
    endTime: '15:00',
    title: 'Submit Application Draft',
    sector: 'JobApp',
    tags: ['JobApp']
  },
  {
    id: '4',
    startTime: '17:00',
    endTime: '18:00',
    title: 'Scheduled Pitstop (Dinner)',
    sector: 'SECTOR 4',
    tags: []
  }
];

export async function getTimelineEvents(): Promise<TimelineEvent[]> {
  try {
    const data = await fs.readFile(TIMELINE_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      // File doesn't exist, create it with dummy data
      await fs.writeFile(TIMELINE_FILE, JSON.stringify(DUMMY_EVENTS, null, 2), 'utf-8');
      return DUMMY_EVENTS;
    }
    return DUMMY_EVENTS;
  }
}

export async function addTimelineEvent(event: Omit<TimelineEvent, 'id'>): Promise<TimelineEvent[]> {
  const currentEvents = await getTimelineEvents();
  
  const newEvent: TimelineEvent = {
    ...event,
    id: Date.now().toString()
  };
  
  // Sort events by startTime
  const updatedEvents = [...currentEvents, newEvent].sort((a, b) => 
    a.startTime.localeCompare(b.startTime)
  );

  await fs.writeFile(TIMELINE_FILE, JSON.stringify(updatedEvents, null, 2), 'utf-8');
  
  // Sync with Google Calendar for today
  try {
    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const providerToken = session?.provider_token;

    if (providerToken) {
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];
      const startDateTimeStr = `${dateStr}T${event.startTime}:00`;
      const endDateTimeStr = `${dateStr}T${event.endTime}:00`;
      
      const startDateObj = new Date(startDateTimeStr);
      const endDateObj = new Date(endDateTimeStr);

      const eventRes = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${providerToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          summary: event.title,
          description: `Sector: ${event.sector}\nTags: ${event.tags.join(', ')}`,
          start: { dateTime: startDateObj.toISOString() },
          end: { dateTime: endDateObj.toISOString() }
        })
      });
      if (!eventRes.ok) {
        console.error("Failed to add Micro-cycle to GCAL:", await eventRes.text());
      }
    }
  } catch (err) {
    console.error("Error syncing to GCAL:", err);
  }

  return updatedEvents;
}
