'use client';

import { Player } from '@/types';

interface EliminationResultProps {
    eliminatedPlayerName: string;
    voteCounts: Record<string, number>;
    players: Player[];
}

export default function EliminationResult({
    eliminatedPlayerName,
    voteCounts,
    players
}: EliminationResultProps) {
    const sortedVotes = Object.entries(voteCounts)
        .map(([playerId, count]) => ({
            player: players.find(p => p.id === playerId),
            count
        }))
        .filter(v => v.player)
        .sort((a, b) => b.count - a.count);

    return (
        <div className="fade-in flex items-center justify-center min-h-[70vh]">
            <div className="w-full max-w-2xl">
                <div className="glass rounded-3xl p-8">
                    {/* Elimination Announcement */}
                    <div className="text-center mb-8">
                        <div className="text-6xl mb-4">💀</div>
                        <h2 className="text-white text-3xl font-bold mb-2">Player Eliminated</h2>
                        <div className="text-red-400 text-4xl font-bold mb-4">
                            {eliminatedPlayerName}
                        </div>
                        <p className="text-white/70">has been voted out</p>
                    </div>

                    {/* Vote Breakdown */}
                    <div className="bg-white/5 rounded-xl p-6">
                        <h3 className="text-white font-semibold mb-4 text-center">Vote Results</h3>
                        <div className="space-y-3">
                            {sortedVotes.map(({ player, count }) => (
                                <div
                                    key={player!.id}
                                    className="flex items-center justify-between p-3 rounded-lg bg-white/5"
                                >
                                    <span className="text-white font-medium">{player!.name}</span>
                                    <div className="flex items-center gap-2">
                                        <div className="text-white/60 text-sm">{count} vote{count !== 1 ? 's' : ''}</div>
                                        <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                                                style={{ width: `${(count / Math.max(...Object.values(voteCounts))) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Continue Message */}
                    <div className="text-center mt-6 text-white/60 text-sm">
                        Checking win conditions...
                    </div>
                </div>
            </div>
        </div>
    );
}
