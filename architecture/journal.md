# Journal Architecture

**Goal:** WHOOP-style daily yes/no journal.

**Inputs:**
- Questions configured in DB.
- User responses per day.

**Logic / Rules:**
- Saves to `journal_entry` in a single transaction.
- "DAYTIME" section known. 
- "NIGHTTIME" section is deferred for later implementation (will track how habits have a positive/negative improvement on weight and movements/steps).
