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
    vote?: string;
    isHost: boolean;
    isReady: boolean;
}
