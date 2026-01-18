'use client';

import { useState } from 'react';
import { Player, GameMode } from '@/types';

interface LobbyProps {
    roomCode: string;
    players: Player[];
    isHost: boolean;
    onStartGame: (mode: GameMode) => void;
}

export default function Lobby({ roomCode, players, isHost, onStartGame }: LobbyProps) {
    console.log('Lobby props:', roomCode, players, isHost);
    const [selectedMode, setSelectedMode] = useState<GameMode>('infiltrator');
    const [copied, setCopied] = useState(false);

    const handleCopyCode = () => {
        navigator.clipboard.writeText(roomCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleStart = () => {
        if (players.length >= 3) {
            onStartGame(selectedMode);
        }
    };

    return (
        <div className="fade-in">
            {/* Room Code Display */}
            <div className="text-center mb-8">
                <h2 className="text-white/70 text-sm uppercase tracking-wider mb-2">Room Code</h2>
                <div className="flex items-center justify-center gap-3">
                    <div className="text-5xl font-bold text-white tracking-widest font-mono">
                        {roomCode}
                    </div>
                    <button
                        onClick={handleCopyCode}
                        className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm transition-smooth"
                    >
                        {copied ? '✓ Copied' : 'Copy'}
                    </button>
                </div>
            </div>

            {/* Main Card */}
            <div className="glass rounded-3xl p-8 space-y-6">
                {/* Players List */}
                <div>
                    <h3 className="text-white font-semibold text-lg mb-4">
                        Players ({players.length})
                    </h3>
                    <div className="space-y-2">
                        {players.map((player) => (
                            <div
                                key={player.id}
                                className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10"
                            >
                                <span className="text-white font-medium">{player.name}</span>
                                {player.isHost && (
                                    <span className="px-3 py-1 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-semibold">
                                        HOST
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Game Mode Selection (Host Only) */}
                {isHost && (
                    <div>
                        <h3 className="text-white font-semibold text-lg mb-4">Game Mode</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setSelectedMode('infiltrator')}
                                className={`p-4 rounded-xl border-2 transition-smooth ${selectedMode === 'infiltrator'
                                    ? 'border-purple-500 bg-purple-500/20'
                                    : 'border-white/20 bg-white/5 hover:bg-white/10'
                                    }`}
                            >
                                <div className="text-white font-semibold mb-1">Infiltrator</div>
                                <div className="text-white/60 text-xs">
                                    Find who has no word
                                </div>
                            </button>

                            <button
                                onClick={() => setSelectedMode('spy')}
                                className={`p-4 rounded-xl border-2 transition-smooth ${selectedMode === 'spy'
                                    ? 'border-pink-500 bg-pink-500/20'
                                    : 'border-white/20 bg-white/5 hover:bg-white/10'
                                    }`}
                            >
                                <div className="text-white font-semibold mb-1">Spy</div>
                                <div className="text-white/60 text-xs">
                                    Find who has different word
                                </div>
                            </button>
                        </div>
                    </div>
                )}

                {/* Start Button (Host Only) */}
                {isHost && (
                    <button
                        onClick={handleStart}
                        disabled={players.length < 3}
                        className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold text-lg btn-hover disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                        {players.length < 3 ? 'Need 3+ Players' : 'Start Game'}
                    </button>
                )}

                {/* Waiting Message (Non-Host) */}
                {!isHost && (
                    <div className="text-center py-4 text-white/60">
                        Waiting for host to start the game...
                    </div>
                )}
            </div>
        </div>
    );
}
