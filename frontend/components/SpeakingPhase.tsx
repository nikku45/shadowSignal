'use client';

import { useEffect, useState } from 'react';
import { Player } from '@/types';

interface SpeakingPhaseProps {
    players: Player[];
    turnOrder: string[];
    currentPlayerId: string;
    turnEndTime: number;
    myPlayerId: string;
    myWord?: string;
}

export default function SpeakingPhase({
    players,
    turnOrder,
    currentPlayerId,
    turnEndTime,
    myPlayerId,
    myWord
}: SpeakingPhaseProps) {
    const [timeRemaining, setTimeRemaining] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            const remaining = Math.max(0, Math.floor((turnEndTime - Date.now()) / 1000));
            setTimeRemaining(remaining);
        }, 100);

        return () => clearInterval(interval);
    }, [turnEndTime]);

    const currentPlayer = players.find(p => p.id === currentPlayerId);
    const isMyTurn = currentPlayerId === myPlayerId;
    const progress = (timeRemaining / 30) * 100;

    return (
        <div className="fade-in">
            {/* My Word Reminder */}
            <div className="mb-6 text-center">
                <div className="inline-block px-6 py-3 rounded-xl glass">
                    <div className="text-white/60 text-sm mb-1">Your Word</div>
                    {myWord ? (
                        <div className="text-white text-2xl font-bold">{myWord}</div>
                    ) : (
                        <div className="text-white/40 text-lg italic">No word</div>
                    )}
                </div>
            </div>

            {/* Main Card */}
            <div className="glass rounded-3xl p-8">
                {/* Current Speaker */}
                <div className="text-center mb-6">
                    <div className="text-white/60 text-sm uppercase tracking-wider mb-2">
                        {isMyTurn ? 'Your Turn' : 'Current Speaker'}
                    </div>
                    <div className="text-white text-3xl font-bold mb-4">
                        {currentPlayer?.name}
                    </div>

                    {/* Timer */}
                    <div className="max-w-xs mx-auto">
                        <div className="flex items-center justify-center gap-3 mb-2">
                            <div className="text-white text-4xl font-bold font-mono">
                                {timeRemaining}s
                            </div>
                        </div>
                        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                            <div
                                className={`h-full transition-all duration-300 ${timeRemaining <= 5 ? 'bg-red-500' : 'bg-gradient-to-r from-purple-500 to-pink-500'
                                    }`}
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Instructions */}
                <div className="mb-6 p-4 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-white/80 text-center">
                        {isMyTurn
                            ? myWord
                                ? 'Describe your word without saying it directly!'
                                : 'Blend in! Pretend you have a word.'
                            : 'Listen carefully to what they say...'}
                    </p>
                </div>

                {/* Turn Order */}
                <div>
                    <h3 className="text-white/70 text-sm uppercase tracking-wider mb-3">
                        Speaking Order
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {turnOrder.map((playerId, index) => {
                            const player = players.find(p => p.id === playerId);
                            if (!player) return null;

                            const isCurrent = playerId === currentPlayerId;
                            const hasSpoken = index < turnOrder.indexOf(currentPlayerId);

                            return (
                                <div
                                    key={playerId}
                                    className={`p-3 rounded-lg border transition-smooth ${isCurrent
                                        ? 'border-purple-500 bg-purple-500/20 scale-105'
                                        : hasSpoken
                                            ? 'border-white/10 bg-white/5 opacity-50'
                                            : 'border-white/20 bg-white/5'
                                        }`}
                                >
                                    <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${isCurrent ? 'bg-purple-500 pulse' : hasSpoken ? 'bg-white/30' : 'bg-white/50'
                                            }`} />
                                        <span className="text-white text-sm font-medium">
                                            {player.name}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
