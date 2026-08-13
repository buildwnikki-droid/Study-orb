# StudyOrb — Student Productivity Dashboard

A complete, static, all-in-one productivity dashboard for students. Pure HTML/CSS/JavaScript — no backend, no build step, no dependencies.

## Run it locally
Just open `index.html` in a browser. That's it.

(Some browsers restrict `localStorage` on `file://` pages — if your data doesn't seem to save, run a tiny local server instead: `python3 -m http.server` in this folder, then visit `http://localhost:8000`.)

## Deploy to GitHub Pages
1. Create a new GitHub repository and push these files (`index.html`, `style.css`, `script.js`, `assets/`) to the root (or a `/docs` folder).
2. In the repo, go to **Settings → Pages**, set the source branch/folder, and save.
3. Your dashboard will be live at `https://<username>.github.io/<repo>/`.

No environment variables, secrets, or server config needed — everything runs client-side and saves to the visitor's browser via `localStorage`.

## What's included
Dashboard, To-Do list, Calendar, Study Schedule, Exam Planner (with chapter tracking), Student Area (subjects), Notes, Grades tracker with charts, Pomodoro study timer + distraction-free Focus Mode, Wellness (water/mood/sleep), Habit tracker, mock Study Music player, Productivity Analytics with achievements, Journal, 8 pastel/neon themes, and Settings — all with working add/edit/delete, search, filters, and persistence.

## Data & privacy
All data is stored only in the browser's `localStorage` under the key `studyorb_static_v1`. Nothing is sent anywhere. Clearing your browser data (or using "Reset all data" in Settings) erases it permanently.

## Folder structure
```
index.html
style.css
script.js
assets/
  icons/
  images/
  audio/   (optional — drop real audio files here and wire them into script.js's TRACKS if you want real playback)
```
