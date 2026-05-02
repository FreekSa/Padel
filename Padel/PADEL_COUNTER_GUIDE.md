# Padel Score Counter

A touch-friendly mobile web application for referees to easily track scores for multiple Padel matches simultaneously.

## Features

### 1. **Multiple Match Management**
- Create and manage multiple Padel matches at the same time
- Switch between matches instantly
- View all active and completed matches in a list
- Delete matches when needed

### 2. **Traditional Tennis Scoring**
- Authentic tennis/padel scoring system: 0, 15, 30, 40, Game
- Deuce handling for tied games (40-40)
- Automatic game and set tracking
- First to 6 games wins a set (with 2-game lead)

### 3. **Real-Time Score Tracking**
- Large, easy-to-tap buttons (minimum 48px) for scoring points
- Live score display for both teams
- Shows:
  - Sets won
  - Games won
  - Current points (0, 15, 30, 40, AD)
- Elapsed match time counter

### 4. **Match History**
- Detailed log of every point scored
- Timestamps for each action
- Team names and score progression
- Collapsible history panel for easy reference
- Helpful for settling disputes or reviewing match progression

### 5. **Undo/Correction Features**
- **Undo button**: Revert the last point scored
- **Reset button**: Start the match over from 0-0
- **End button**: Mark the match as finished

### 6. **Sound Notifications**
- Audio feedback for:
  - Point scored (low tone)
  - Game won (medium tone)
  - Set won (high tone)
- Web Audio API based (no external dependencies)
- Non-intrusive sound design

### 7. **Mobile-First Design**
- Optimized for smartphones and tablets
- Responsive layout that adapts to any screen size
- Touch-friendly interface
- Prevents zoom on input focus (iOS compatibility)
- Works in landscape and portrait modes

## How to Use

### Starting a New Match

1. Click **+ New Match**
2. Enter names for each team
3. (Optional) Add more teams by clicking **+ Add Team**
4. Click **Start Match**

### Scoring Points

1. When a team scores, click their **+ POINT** button
2. Score updates automatically with traditional tennis scoring
3. Games and sets update automatically
4. History is updated in real-time

### Correcting Mistakes

- **Undo**: Click the **↶ Undo** button to revert the last point
- **Reset**: Click the **Reset** button to start the match over
- **Delete**: From the matches list, click **Delete Match** to remove it

### Viewing History

1. Click **📋 History** to expand the match history panel
2. View all points scored with timestamps
3. Click **✕ Hide** to collapse the history

### Managing Matches

1. Click **← Back** to return to the matches list
2. Click on a match to resume scoring
3. View match status (In Progress / Finished)
4. Delete completed matches as needed

## Technical Stack

- **Framework**: Angular 21
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Build Tool**: Vite (via Angular)
- **Architecture**: Standalone Components, Signals (Angular's reactive system)

## Installation & Running

```bash
cd Padel
npm install
npm start
```

Then open `http://localhost:4200/` in your browser.

## Project Structure

```
src/app/
├── services/
│   ├── score.service.ts      # Core scoring logic
│   ├── audio.service.ts      # Sound notifications
│   └── match.model.ts        # Data models
├── components/
│   ├── match-setup.component.ts    # Team setup UI
│   ├── score-display.component.ts  # Live score display
│   └── match-list.component.ts     # Matches management
├── app.ts                    # Main app component
├── app.html                  # App template
└── app.css                   # Global styles
```

## Scoring Rules Implemented

- **Points**: 0, 15, 30, 40, then Game
- **Deuce**: At 40-40, players must win by 2 points (AD system)
- **Games**: First to 6 games with 2-game lead wins the set
- **Sets**: Tracks number of sets won per team
- **Match History**: All actions timestamped and reversible

## Features Highlights

✅ Support for multiple simultaneous matches  
✅ Traditional tennis/padel scoring with deuce  
✅ Undo/Reset functionality  
✅ Match history with timestamps  
✅ Sound notifications for scoring events  
✅ Smartphone-optimized interface  
✅ No internet required (works offline)  
✅ Real-time elapsed time tracking  
✅ Large touch-friendly buttons  
✅ Responsive design (mobile, tablet, desktop)  

## Browser Support

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Development Notes

The application uses Angular Signals for reactive state management, making the UI automatically update whenever scores change. The scoring logic is implemented in the `ScoreService` with complete deuce handling and set/game calculations.

Enjoy easy match scoring!
