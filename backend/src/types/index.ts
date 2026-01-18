export type GameMode = 'infiltrator' | 'spy';

export type GamePhase =
    | 'lobby'
    | 'role-reveal'
    | 'speaking'
    | 'voting'
    | 'elimination'
    | 'game-end';

export type PlayerRole = 'citizen' | 'infiltrator' | 'agent' | 'spy';

export interface Player {
    id: string;
    name: string;
    role?: PlayerRole;
    word?: string;
    isAlive: boolean;
    hasVoted: boolean;
    vote?: string; // player id they voted for
    isHost: boolean;
    isReady: boolean; // ready to proceed from role reveal
}

export interface Room {
    code: string;
    hostId: string;
    players: Map<string, Player>;
    gameMode?: GameMode;
    phase: GamePhase;
    currentTurnIndex: number;
    turnOrder: string[]; // player ids
    turnEndTime?: number; // timestamp when current turn ends
    votes: Map<string, string>; // voterId -> targetId
    eliminatedPlayerId?: string;
    winner?: 'citizens' | 'infiltrator' | 'agents' | 'spy';
    infiltratorId?: string; // for reveal at end
    spyId?: string; // for reveal at end
}

// Socket event payloads
export interface CreateRoomPayload {
    playerName: string;
}

export interface JoinRoomPayload {
    roomCode: string;
    playerName: string;
}

export interface StartGamePayload {
    gameMode: GameMode;
}

export interface SubmitVotePayload {
    targetPlayerId: string;
}

// Server -> Client events
export interface ServerToClientEvents {
    'room-created': (data: { roomCode: string; playerId: string }) => void;
    'room-joined': (data: { playerId: string; players: Player[] }) => void;
    'player-joined': (data: { players: Player[] }) => void;
    'player-left': (data: { players: Player[]; newHostId?: string }) => void;
    'game-started': (data: { gameMode: GameMode }) => void;
    'role-assigned': (data: { role: PlayerRole; word?: string }) => void;
    'all-ready': () => void;
    'speaking-phase-started': (data: {
        turnOrder: string[];
        currentPlayerId: string;
        turnEndTime: number;
    }) => void;
    'turn-changed': (data: {
        currentPlayerId: string;
        turnEndTime: number;
    }) => void;
    'voting-phase-started': () => void;
    'elimination-result': (data: {
        eliminatedPlayerId: string;
        eliminatedPlayerName: string;
        votes: Record<string, number>; // playerId -> vote count
    }) => void;
    'game-ended': (data: {
        winner: 'citizens' | 'infiltrator' | 'agents' | 'spy';
        infiltratorId?: string;
        spyId?: string;
        allPlayers: Player[];
    }) => void;
    'error': (data: { message: string }) => void;
}

// Client -> Server events
export interface ClientToServerEvents {
    'create-room': (data: CreateRoomPayload) => void;
    'join-room': (data: JoinRoomPayload) => void;
    'start-game': (data: StartGamePayload) => void;
    'ready-to-speak': () => void;
    'submit-vote': (data: SubmitVotePayload) => void;
    'disconnect': () => void;
}
