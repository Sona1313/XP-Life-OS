import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';

export async function GET() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();

  const providerToken = session?.provider_token;

  if (providerToken) {
    try {
      // Get events from the first of the current month to the end of next month
      const now = new Date();
      const timeMin = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const timeMax = new Date(now.getFullYear(), now.getMonth() + 2, 0).toISOString();

      const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${timeMin}&timeMax=${timeMax}&singleEvents=true&orderBy=startTime`, {
        headers: {
          Authorization: `Bearer ${providerToken}`
        }
      });

      if (res.ok) {
        const data = await res.json();
        const events = data.items.map((item: any) => {
          const startDate = item.start.date || item.start.dateTime;
          const isMultiday = item.start.date !== undefined && item.end.date !== undefined;
          
          let span = 1;
          if (isMultiday) {
            const start = new Date(item.start.date);
            const end = new Date(item.end.date);
            span = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
          }

          let colorName = 'blue';
          if (item.colorId === '6' || item.colorId === '11') colorName = 'orange'; // Tangerine, Tomato
          else if (item.colorId === '10' || item.colorId === '2') colorName = 'green'; // Basil, Sage
          else if (item.colorId === '3') colorName = 'purple'; // Grape
          else if (item.colorId === '4') colorName = 'pink'; // Flamingo

          return {
            id: item.id,
            date: startDate.split('T')[0],
            startTime: item.start.dateTime || item.start.date,
            endTime: item.end.dateTime || item.end.date,
            title: item.summary,
            color: colorName,
            type: isMultiday ? 'multiday' : 'single',
            span: isMultiday ? span : undefined
          };
        });

        return NextResponse.json({ events });
      } else {
        console.error("Failed to fetch Google Calendar [GET]:", res.status, await res.text());
      }
    } catch (e) {
      console.error("Error fetching Google Calendar [GET]:", e);
    }
  } else {
    console.warn("No Google provider_token found for session [GET calendar]");
  }

  // Fallback to mock data if no token or error
  const mockEvents = [
    {
      id: '1',
      date: '2026-07-03',
      title: 'F1 R9: BRITISH GRAND PRIX WEEKEND',
      color: '#D35400', 
      type: 'multiday',
      span: 3
    },
    {
      id: '2',
      date: '2026-07-03',
      title: 'F1 R9 Britain - FP1',
      color: '#27AE60',
    },
    {
      id: '3',
      date: '2026-07-17',
      title: 'F1 R10: BELGIAN GRAND PRIX WEEKEND',
      color: '#D35400',
      type: 'multiday',
      span: 3
    },
    {
      id: '4',
      date: '2026-07-17',
      title: 'The Odyssey Release',
      color: '#20D5A5',
    },
    {
      id: '5',
      date: '2026-07-22',
      title: 'Eyebrows',
      color: '#20D5A5',
    },
    {
      id: '6',
      date: '2026-07-24',
      title: 'F1 R11: HUNGARIAN GRAND PRIX WEEKEND',
      color: '#D35400',
      type: 'multiday',
      span: 3
    },
    {
      id: '7',
      date: '2026-07-31',
      title: 'Spiderman Brand new Day releas',
      color: '#20D5A5',
    },
    {
      id: '8',
      date: '2026-07-31', 
      title: 'Abhi\'s sister\'s wedding',
      color: '#D35400',
      type: 'multiday',
      span: 2
    }
  ];

  return NextResponse.json({ events: mockEvents });
}

export async function PUT(req: Request) {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();

  const providerToken = session?.provider_token;
  if (!providerToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { id, title, startTime, endTime } = body;

    if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

    const patchBody: any = {};
    if (title) patchBody.summary = title;
    
    // If times are provided, determine if they are all-day or specific times
    if (startTime) {
      if (startTime.includes('T')) {
        patchBody.start = { dateTime: startTime };
      } else {
        patchBody.start = { date: startTime };
      }
    }
    if (endTime) {
      if (endTime.includes('T')) {
        patchBody.end = { dateTime: endTime };
      } else {
        patchBody.end = { date: endTime };
      }
    }

    const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${providerToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(patchBody)
    });

    if (res.ok) {
      const data = await res.json();
      revalidatePath('/', 'layout');
      return NextResponse.json({ success: true, event: data });
    } else {
      const errorText = await res.text();
      console.error("Failed to update Google Calendar:", errorText);
      return NextResponse.json({ error: 'Failed to update Google Calendar' }, { status: res.status });
    }
  } catch (e) {
    console.error("Error updating Google Calendar:", e);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();

  const providerToken = session?.provider_token;
  if (!providerToken) {
    return NextResponse.json({ error: 'Unauthorized. No provider token available.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { title, description, startTime, endTime, color } = body;

    if (!title || !startTime) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newEvent: any = {
      summary: title,
      description: description || '',
    };
    
    // Set color (Optional: Map color name to Google Calendar colorId)
    // 1: Lavender, 2: Sage, 3: Grape, 4: Flamingo, 5: Banana, 6: Tangerine, 7: Peacock, 8: Graphite, 9: Blueberry, 10: Basil, 11: Tomato
    const colorMap: Record<string, string> = {
      'purple': '3',
      'green': '10',
      'red': '11',
      'orange': '6',
      'blue': '9',
      'pink': '4'
    };
    if (color && colorMap[color.toLowerCase()]) {
      newEvent.colorId = colorMap[color.toLowerCase()];
    }

    if (startTime.includes('T')) {
      newEvent.start = { dateTime: startTime };
    } else {
      newEvent.start = { date: startTime };
    }

    if (endTime) {
      if (endTime.includes('T')) {
        newEvent.end = { dateTime: endTime };
      } else {
        newEvent.end = { date: endTime };
      }
    } else {
      // If no end time, default to 1 hour after start if dateTime, or same day if date
      if (startTime.includes('T')) {
        const end = new Date(new Date(startTime).getTime() + 60 * 60 * 1000);
        newEvent.end = { dateTime: end.toISOString() };
      } else {
        newEvent.end = { date: startTime };
      }
    }

    const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${providerToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newEvent)
    });

    if (res.ok) {
      const data = await res.json();
      revalidatePath('/', 'layout');
      return NextResponse.json({ success: true, event: data });
    } else {
      const errorText = await res.text();
      console.error("Failed to create Google Calendar event:", errorText);
      return NextResponse.json({ error: 'Failed to create Google Calendar event' }, { status: res.status });
    }
  } catch (e) {
    console.error("Error creating Google Calendar event:", e);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

