'use client';

import { useState } from 'react';
import { Player } from '@/types';

interface VotingPhaseProps {
    players: Player[];
    myPlayerId: string;
    myPlayer: Player;
    onSubmitVote: (targetPlayerId: string) => void;
}

export default function VotingPhase({ players, myPlayerId, myPlayer, onSubmitVote }: VotingPhaseProps) {
    const [selectedPlayerId, setSelectedPlayerId] = useState<string>('');
    const [hasSubmitted, setHasSubmitted] = useState(false);

    const alivePlayers = players.filter(p => p.isAlive && p.id !== myPlayerId);

    const handleSubmit = () => {
        if (selectedPlayerId) {
            onSubmitVote(selectedPlayerId);
            setHasSubmitted(true);
        }
    };

    if (hasSubmitted) {
        return (
            <div className="fade-in flex items-center justify-center min-h-[60vh]">
                <div className="glass rounded-3xl p-12 text-center max-w-md">
                    <div className="text-6xl mb-4">⏳</div>
                    <h2 className="text-white text-2xl font-bold mb-2">Vote Submitted</h2>
                    <p className="text-white/70">Waiting for other players...</p>
                    <div className="mt-6">
                        <div className="pulse w-12 h-12 mx-auto rounded-full bg-purple-500/30" />
                    </div>
                </div>
            </div>
        );
    }

    if (!myPlayer.isAlive) {
        return (
            <div className="fade-in flex items-center justify-center min-h-[60vh]">
                <div className="glass rounded-3xl p-12 text-center max-w-md">
                    <div className="text-6xl mb-4">👻</div>
                    <h2 className="text-white text-2xl font-bold mb-2">You&apos;re Eliminated</h2>
                    <p className="text-white/70">Watch as others vote...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fade-in">
            <div className="glass rounded-3xl p-8">
                {/* Header */}
                <div className="text-center mb-8">
                    <h2 className="text-white text-3xl font-bold mb-2">Voting Time</h2>
                    <p className="text-white/70">Who do you think is the impostor?</p>
                </div>

                {/* Player Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                    {alivePlayers.map((player) => (
                        <button
                            key={player.id}
                            onClick={() => setSelectedPlayerId(player.id)}
                            className={`p-4 rounded-xl border-2 transition-smooth ${selectedPlayerId === player.id
                                    ? 'border-purple-500 bg-purple-500/20 scale-105'
                                    : 'border-white/20 bg-white/5 hover:bg-white/10 hover:border-white/30'
                                }`}
                        >
                            <div className="text-white font-semibold text-lg">{player.name}</div>
                        </button>
                    ))}
                </div>

                {/* Submit Button */}
                <button
                    onClick={handleSubmit}
                    disabled={!selectedPlayerId}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold text-lg btn-hover disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                    {selectedPlayerId ? 'Submit Vote' : 'Select a Player'}
                </button>
            </div>
        </div>
    );
}
