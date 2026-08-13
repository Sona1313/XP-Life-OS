# Recovery Insights Architecture

**Goal:** Factor impact breakdown based on Journal and Directives vs Biometrics/Fatigue.

**Inputs:**
- Journal entries.
- Directives completed.
- Biometrics (mass, fatigue).

**Logic / Rules:**
- Computed via Supabase Edge Function using correlation coefficients.
- The LLM phrasing labels, but NOT generating the impact percentages.
