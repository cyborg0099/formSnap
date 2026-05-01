# FormSnap 

FormSnap is a powerful, full-stack platform that allows you to create, manage, and embed custom feedback widgets on any website with a single `<script>` tag.

##  Architecture

- **Frontend**: React 19 + Tailwind CSS for a modern, responsive dashboard.
- **Backend**: Express.js server handling API requests and serving the widget script.
- **Storage**: Local JSON database (stored in `/data`) for forms and submissions (no external DB required).
- **AI**: Gemini AI integration for smart form suggestions and sentiment analysis.
- **Widget**: Vanilla JS + Shadow DOM for style isolation and lightweight delivery.

##  Setup & Run

1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Environment Variables**:
   Copy `.env.example` to `.env` and add your `GEMINI_API_KEY`.
3. **Start Development Server**:
   ```bash
   npm run dev
   ```
4. **Access Dashboard**:
   Open `http://localhost:3000`. Any email/password will work for the demo login.

##  How to Use

1. **Login**: Click login on the home screen.
2. **Create Form**: Click "Create New Form" in the dashboard.
3. **Configure**: Use the builder to add fields. Use the **AI Suggestion** button to bootstrap a form for your industry!
4. **Customize**: Change colors and positioning in the "Look & Feel" section.
5. **Embed**: Go back to the dashboard, click "Embed", and copy the script tag.
6. **Deploy**: Paste the script tag into any HTML page.

##  4 Self-Initiated Improvements


1. **Sentiment Analysis**:
   Every submission is automatically analyzed by Gemini AI to tag it as **POSITIVE**, **NEUTRAL**, or **NEGATIVE**, helping admins prioritize responses.
2. **Data Export (CSV)**:
   Added a robust "Export CSV" feature in the analytics view, allowing users to download their feedback for offline analysis.
3. **Honeypot Anti-Spam**:
   Built-in invisible honeypot protection in the embeddable widget to prevent bot submissions without introducing friction (like CAPTCHAs) for real users.

##  Bonus: NPM Distribution Strategy

If we wanted to distribute this widget as `npm install @formsnap/widget`:

- **Build Setup**: Use `vite` in library mode or `tsup` to generate ESM/CJS bundles. Optimize for tree-shaking.
- **Props Model**:
  ```tsx
  <FormWidget id="form-uuid" onReady={() => {}} />
  ```
  The component would accept an `id` (to fetch config) or a full `config` object for headless/manual control.
- **SSR Considerations**: 
  - Ensure the component uses `useEffect` for all browser-side logic (DOM injection).
  - Use `useId` for stable hydration of form labels.
  - Mark as `'use client'` for Next.js compatibility.
  - provide a "no-flash" solution where styles are pre-injected or bundled as a CSS-in-JS solution.

---