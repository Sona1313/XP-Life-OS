# App Design & Theme Guidelines: "Telemetry" Interface

## 1. Core Design Philosophy
The application follows a **"Telemetry / Mission Control"** aesthetic. It is a highly structured, data-dense, and gamified productivity and lifestyle tracker. The interface should feel like a futuristic dashboard, utilizing a strictly dark mode environment with high-contrast, neon accents to highlight actionable data, metrics, and progress.

## 2. Color Palette
The color system relies on a deep, immersive background to allow bright, color-coded functional elements to pop.

*   **Backgrounds:**
    *   **Base/Canvas:** Deep Charcoal/Black (e.g., `#0F1115` or `#121212`)
    *   **Cards/Containers:** Dark Grey/Elevated (e.g., `#1E2024` or `#1C1C1E`)
*   **Primary Accents (Neon & Cyber-inspired):**
    *   **Active/Positive (Cyber Mint):** `#20D5A5` (Used for active states, 'Helps' recovery metrics, positive habits)
    *   **Secondary Action (Bright Purple):** `#8A2BE2` or `#A855F7` (Used for specific macro-cycles or focused tasks)
    *   **Warning/Urgent (Neon Orange/Yellow):** `#FFB800` or `#FF4500` (Used for due soon, fatigue, streaks)
    *   **Alert/Negative (Crimson/Pink):** `#FF3B30` or `#FF1493` (Used for energy depletion, 'Hurts' recovery metrics)
*   **Typography Colors:**
    *   **Primary Text:** Pure White (`#FFFFFF`) for key metrics and headers.
    *   **Secondary Text:** Light Grey (`#A0A0A5`) for labels, timestamps, and quotes.
    *   **Disabled/Inactive:** Dark Grey (`#4A4A52`) for past days or inactive toggles.

## 3. Typography
The typography should mix clean readability with a technical, engineering feel.
*   **Headers & Primary UI:** A clean, modern sans-serif (e.g., *Inter*, *SF Pro*, or *Roboto*).
*   **Numbers, Clocks & Metrics:** A monospaced or highly geometric font (e.g., *JetBrains Mono*, *Roboto Mono*, or *Space Grotesk*) to emphasize the "data terminal" aesthetic.
*   **Styling:** Use ALL-CAPS with wide letter-spacing for small section labels (e.g., `OPERATOR STATUS`, `CORE PRESSURES`).

## 4. UI Components & Elements

### A. Cards & Panels
*   Panels should have slightly rounded corners (approx. 8px - 12px border radius).
*   Use subtle borders (e.g., 1px solid `#2A2A30`) instead of heavy drop shadows to create separation between elements.
*   Backgrounds should be flat or have an extremely subtle radial gradient to signify depth.

### B. Progress Indicators
*   **Circular Gauges:** Used for capacity, velocity, and core pressures (e.g., Lift, Code, Macros, Sleep). Use a thick neon stroke for the active progress over a muted, translucent track.
*   **Horizontal Bars:** Used for Biometric Mass, Fatigue Level, and Energy (Fuel). Segmented bars (like battery indicators) work well for fatigue.
*   **Impact Sliders:** Used in Recovery Insights, featuring a central nodal point with bars extending left (Hurts/Negative) or right (Helps/Positive).

### C. Tags & Labels
*   Pill-shaped containers with a very dark background, thin colored borders, and matching colored text (e.g., `[ Robotics ]`, `[ Academics ]`, `[ JobApp ]`).

## 5. Gamification & Tracking Elements

*   **XP & Leveling:** Prominent display of "Global XP", "Level", and "Streak".
*   **Streaks (The Flame):** Use a dynamic, glowing flame graphic for day streaks. Include an interactive weekly timeline showing which days the streak was maintained (fire icons) versus missed (dotted empty circles).
*   **Journaling Checklists:** A daily habit tracker with distinct `[ x ]` (dismiss/fail) and `[ ✔ ]` (complete/success) toggle buttons. Completed items should highlight the row or button in the active Cyber Mint/Blue.

## 6. Calendar & Timeline Integration (Adapting the Light Theme)

To adapt the standard light-mode calendar into this Telemetry theme, apply the following rules:

*   **The Grid:** Change the white background to the deep charcoal Base (`#0F1115`). Gridlines should be faint dark grey (`#2A2A30`).
*   **Current Day Highlight:** Instead of a bright purple block, use a subtle Cyber Mint or Purple border around the current day's cell, or a muted tinted background.
*   **Event Blocks (Time-blocking):**
    *   Maintain the color-coding (Green, Red, Blue, Purple) but convert them to neon borders with dark, slightly tinted backgrounds.
    *   Text inside event blocks should be bright and legible (e.g., white or matching the neon accent).
    *   Use the "Micro-Cycle Timeline" vertical line aesthetic (from the original designs) to show the flow of the day within the calendar. An active vertical timeline with glowing nodes for current/upcoming events.
*   **Task Inbox/Sidebar:** Sidebar background should match the cards (`#1E2024`). Use minimalist icons. Overdue tasks should flash or highlight in the Warning Orange/Red colors.

## 7. Layout & Spacing
*   Maintain a modular, grid-based layout. Information should be densely packed but highly legible, mimicking an aircraft dashboard or IDE (Integrated Development Environment).
*   Use generous padding inside cards, but keep gutters between cards relatively tight (16px - 24px) to maintain the cohesive dashboard feel.
