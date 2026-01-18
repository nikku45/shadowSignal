# Shadow Signal 🎮

A production-ready realtime multiplayer social deduction game built with Next.js, Express, Socket.io, and Google Gemini AI.

## 🎯 Overview

Shadow Signal is a private-room multiplayer game where players must identify who doesn't belong based on hidden roles and secret words. The game demonstrates strong system design, clean TypeScript usage, correct realtime multiplayer logic, and practical AI integration.

## 🎮 Game Modes

### 1️⃣ Infiltrator Mode
- **Citizens** (majority) receive the SAME secret word
- **Infiltrator** (1 player) receives NO word
- **Win Conditions:**
  - Citizens win if infiltrator is eliminated
  - Infiltrator wins if they survive until 2 players remain

### 2️⃣ Spy Mode
- **Agents** (majority) receive the same word
- **Spy** (1 player) receives a SIMILAR but different word
- **Example:** Agents get "Beach", Spy gets "Island"

## 🏗️ Architecture

### System Design

```
┌─────────────┐         WebSocket          ┌─────────────┐
│   Frontend  │ ◄──────────────────────────► │   Backend   │
│  (Next.js)  │    Socket.io Events         │  (Express)  │
└─────────────┘                             └─────────────┘
                                                    │
                                                    ▼
                                            ┌──────────────┐
                                            │ Game Manager │
                                            │  (In-Memory) │
                                            └──────────────┘
                                                    │
                                                    ▼
                                            ┌──────────────┐
                                            │  AI Service  │
                                            │ (Gemini 2.0) │
                                            └──────────────┘
```

### Key Principles
- **Server-Authoritative**: All game state lives on the backend
- **Clients as Renderers**: Frontend only displays state, never computes it
- **Event-Driven**: Socket.io for realtime bidirectional communication
- **Type-Safe**: Shared TypeScript types across frontend and backend

## 🔄 Game Flow

```mermaid
graph TD
    A[Create/Join Room] --> B[Lobby]
    B --> C[Role & Word Assignment]
    C --> D[Role Reveal]
    D --> E[Speaking Phase]
    E --> F[Voting Phase]
    F --> G[Elimination]
    G --> H{Win Condition?}
    H -->|No| E
    H -->|Yes| I[Game End]
    I --> B
```

### Phase Details

1. **Lobby Phase**
   - Host creates room → receives 6-character code
   - Players join with name + code
   - Host selects game mode
   - Minimum 3 players required

2. **Role Assignment** (Server-Side)
   - Random selection of infiltrator/spy
   - AI generates words via Gemini Flash 2.0
   - Fallback to local dataset if AI fails

3. **Speaking Phase**
   - Turn-based, 30 seconds per player
   - Server controls turn order & timer
   - Auto-advances on timeout

4. **Voting Phase**
   - Simultaneous voting
   - Votes hidden until all submitted
   - Server tallies votes

5. **Elimination & Win Check**
   - Player with most votes eliminated
   - Immediate win condition check
   - Continue or end game

## 🧠 AI Integration

### Gemini Flash 2.0 Usage

The game uses Google's Gemini Flash 2.0 for dynamic content generation:

#### 1. Word Generation (Infiltrator Mode)
```typescript
// Prompt engineering for single word
const prompt = `Generate a single common English word suitable for a social deduction game.
The word should be:
- A concrete noun (object, animal, place, profession, etc.)
- Easy to describe without saying it directly
- Appropriate for all ages
- One or two words maximum

Respond with ONLY the word, nothing else.`;
```

#### 2. Spy Word Pair Generation
```typescript
// Generates similar but distinct words
const prompt = `Generate two similar but distinct English words for a spy game.
Requirements:
- Both should be concrete nouns
- They should be related or similar in concept
- But NOT the same thing
- Easy to confuse when described vaguely

Examples:
- Beach / Island
- Guitar / Piano
- Doctor / Nurse

Respond in this EXACT format:
AGENT: [word]
SPY: [word]`;
```

#### Error Handling
- **10-second timeout** on AI requests
- **Automatic fallback** to local word dataset
- **Response validation** before use
- **Graceful degradation** if API key missing

## 🌐 Realtime Logic

### Socket.io Events

#### Client → Server
- `create-room` - Create new game room
- `join-room` - Join existing room
- `start-game` - Begin game (host only)
- `ready-to-speak` - Acknowledge role reveal
- `submit-vote` - Cast vote for elimination

#### Server → Client
- `room-created` - Room code generated
- `room-joined` - Successfully joined
- `player-joined` / `player-left` - Lobby updates
- `game-started` - Game beginning
- `role-assigned` - Private role/word reveal
- `speaking-phase-started` - Turn order announced
- `turn-changed` - Next player's turn
- `voting-phase-started` - Begin voting
- `elimination-result` - Vote results
- `game-ended` - Winner announced

### State Synchronization

```typescript
// Server maintains single source of truth
interface Room {
  code: string;
  hostId: string;
  players: Map<string, Player>;
  gameMode?: GameMode;
  phase: GamePhase;
  currentTurnIndex: number;
  turnOrder: string[];
  turnEndTime?: number;
  votes: Map<string, string>;
  // ... more state
}
```

### Turn Timer Implementation
- Server calculates `turnEndTime` (timestamp)
- Broadcasts to all clients
- Clients render countdown independently
- Server auto-advances on timeout
- No client can manipulate timing

## 📁 Project Structure

```
shadow-signal/
├── backend/
│   ├── src/
│   │   ├── game/
│   │   │   └── GameManager.ts      # Core game logic
│   │   ├── socket/
│   │   │   └── handlers.ts         # Socket.io events
│   │   ├── services/
│   │   │   └── AIService.ts        # Gemini integration
│   │   ├── data/
│   │   │   └── words.json          # Fallback dataset
│   │   ├── types/
│   │   │   └── index.ts            # TypeScript types
│   │   └── server.ts               # Express + Socket.io server
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx                # Landing page
│   │   ├── room/[code]/page.tsx    # Game room
│   │   └── globals.css             # Custom styles
│   ├── components/
│   │   ├── Lobby.tsx
│   │   ├── RoleReveal.tsx
│   │   ├── SpeakingPhase.tsx
│   │   ├── VotingPhase.tsx
│   │   ├── EliminationResult.tsx
│   │   └── GameResult.tsx
│   ├── hooks/
│   │   └── useSocket.ts            # Socket.io hook
│   ├── lib/
│   │   └── socket.ts               # Socket client
│   ├── types/
│   │   └── index.ts                # Shared types
│   ├── package.json
│   └── .env.local.example
│
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Google Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Add your Gemini API key to .env
# GEMINI_API_KEY=your_actual_key_here
# PORT=3001

# Start development server
npm run dev
```

Backend will run on `http://localhost:3001`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local

# Start development server
npm run dev
```

Frontend will run on `http://localhost:3000`

### Running the Game

1. Start backend server (Terminal 1)
2. Start frontend server (Terminal 2)
3. Open browser to `http://localhost:3000`
4. Create a room or join with a code
5. Invite friends to join your room!

## 🎨 UI/UX Design

### Design Philosophy
- **Party-Game Aesthetic**: Vibrant gradients, smooth animations
- **Mobile-First**: Responsive design for all devices
- **Glassmorphism**: Modern frosted-glass effects
- **Clear Feedback**: Visual states for all interactions
- **Smooth Transitions**: Animated phase changes

### Custom Animations
- Gradient background shift
- Card flip for role reveal
- Pulse effects for active states
- Fade-in/slide-in page transitions
- Button hover effects

## 🚢 Deployment

### Frontend (Vercel)

```bash
cd frontend
vercel
```

Set environment variable:
- `NEXT_PUBLIC_BACKEND_URL` = your backend URL

### Backend (Railway/Render)

1. Connect GitHub repository
2. Set build command: `cd backend && npm install && npm run build`
3. Set start command: `cd backend && npm start`
4. Set environment variables:
   - `GEMINI_API_KEY` = your Gemini API key
   - `PORT` = 3001 (or Railway/Render assigned port)
   - `FRONTEND_URL` = your Vercel frontend URL

## 🧪 Testing Guide

### Manual Testing Checklist

#### Room Management
- [ ] Create room generates unique 6-char code
- [ ] Multiple players can join same room
- [ ] Room code is case-insensitive
- [ ] Invalid code shows error
- [ ] Player names display correctly

#### Game Flow
- [ ] Host can select game mode
- [ ] Start button disabled with <3 players
- [ ] All players receive roles
- [ ] Infiltrator/Spy gets correct word (or no word)
- [ ] Role reveal shows correct information

#### Speaking Phase
- [ ] Turn order randomized
- [ ] Timer counts down from 30s
- [ ] Auto-advances to next player
- [ ] All clients show same current speaker
- [ ] Timer syncs across all clients

#### Voting Phase
- [ ] Can only vote for alive players
- [ ] Cannot vote for self
- [ ] Vote submission disables further voting
- [ ] All votes required to proceed

#### Elimination
- [ ] Player with most votes eliminated
- [ ] Vote counts displayed correctly
- [ ] Eliminated player marked as dead
- [ ] Win condition checked immediately

#### Win Conditions
- [ ] Infiltrator eliminated → Citizens win
- [ ] 2 players remain + Infiltrator alive → Infiltrator wins
- [ ] Spy eliminated → Agents win
- [ ] 2 players remain + Spy alive → Spy wins

#### Edge Cases
- [ ] Host disconnect → new host assigned
- [ ] Player disconnect during game
- [ ] Tie votes (first in vote order eliminated)
- [ ] All players vote same person

### AI Testing
- [ ] Valid API key → AI generates words
- [ ] Invalid/missing key → fallback to dataset
- [ ] Spy mode words are similar but different
- [ ] Timeout handling works (10s limit)

## 🛠️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **Socket.io Client** - Realtime communication

### Backend
- **Node.js** - Runtime
- **Express** - HTTP server
- **Socket.io** - WebSocket server
- **TypeScript** - Type safety
- **Google Generative AI** - Gemini Flash 2.0

### Development
- **ts-node-dev** - Backend hot reload
- **ESLint** - Code linting

## 📝 Design Decisions

### Why In-Memory State?
- Simplifies architecture for assessment
- Fast read/write operations
- No database setup required
- Acceptable for private room-based games
- Production version would use Redis

### Why Server-Authoritative?
- Prevents cheating
- Single source of truth
- Easier to debug
- Consistent game state
- No client-side validation needed

### Why Socket.io?
- Bidirectional communication
- Automatic reconnection
- Room-based broadcasting
- Fallback to HTTP long-polling
- Wide browser support

### Why Gemini Flash 2.0?
- Fast response times (<1s)
- Cost-effective
- Good at creative tasks
- Structured output support
- Reliable availability

## 🔒 Security Considerations

- Room codes are random and unpredictable
- No authentication needed (private rooms)
- Server validates all game actions
- Clients cannot manipulate game state
- API keys stored in environment variables
- CORS configured for frontend origin

## 🎯 Future Enhancements

- [ ] Persistent rooms with database
- [ ] Player statistics and leaderboards
- [ ] Custom word lists
- [ ] Voice chat integration
- [ ] Spectator mode
- [ ] Replay system
- [ ] Mobile app (React Native)

## 📄 License

MIT

## 👨‍💻 Author

Built as a technical assessment demonstrating:
- ✅ Strong system design
- ✅ Clean TypeScript usage
- ✅ Correct realtime multiplayer logic
- ✅ Practical AI integration
- ✅ Clear frontend ↔ backend separation

---

**Ready to play?** Start both servers and open `http://localhost:3000`! 🎮
