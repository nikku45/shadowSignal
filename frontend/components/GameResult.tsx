'use client';

import { Player, GameMode } from '@/types';

interface GameResultProps {
    winner: 'citizens' | 'infiltrator' | 'agents' | 'spy';
    gameMode: GameMode;
    allPlayers: Player[];
    onPlayAgain: () => void;
}

export default function GameResult({ winner, gameMode, allPlayers, onPlayAgain }: GameResultProps) {
    const getWinnerInfo = () => {
        switch (winner) {
            case 'citizens':
                return {
                    title: 'Citizens Win!',
                    color: 'from-blue-500 to-cyan-500',
                    icon: '🎉',
                    message: 'The infiltrator has been found!'
                };
            case 'infiltrator':
                return {
                    title: 'Infiltrator Wins!',
                    color: 'from-red-500 to-orange-500',
                    icon: '🕵️',
                    message: 'The infiltrator survived!'
                };
            case 'agents':
                return {
                    title: 'Agents Win!',
                    color: 'from-green-500 to-emerald-500',
                    icon: '🛡️',
                    message: 'The spy has been caught!'
                };
            case 'spy':
                return {
                    title: 'Spy Wins!',
                    color: 'from-purple-500 to-pink-500',
                    icon: '🎭',
                    message: 'The spy remained hidden!'
                };
        }
    };

    const winnerInfo = getWinnerInfo();

    return (
        <div className="fade-in">
            <div className="glass rounded-3xl p-8">
                {/* Winner Announcement */}
                <div className="text-center mb-8">
                    <div className="text-7xl mb-4">{winnerInfo.icon}</div>
                    <h2 className={`text-4xl font-bold mb-2 bg-gradient-to-r ${winnerInfo.color} bg-clip-text text-transparent`}>
                        {winnerInfo.title}
                    </h2>
                    <p className="text-white/70 text-lg">{winnerInfo.message}</p>
                </div>

                {/* Role Reveals */}
                <div className="bg-white/5 rounded-xl p-6 mb-6">
                    <h3 className="text-white font-semibold mb-4 text-center">Role Reveals</h3>
                    <div className="space-y-2">
                        {allPlayers.map((player) => {
                            const getRoleColor = (role?: string) => {
                                switch (role) {
                                    case 'infiltrator':
                                        return 'text-red-400';
                                    case 'spy':
                                        return 'text-purple-400';
                                    case 'citizen':
                                        return 'text-blue-400';
                                    case 'agent':
                                        return 'text-green-400';
                                    default:
                                        return 'text-white/60';
                                }
                            };

                            const getRoleIcon = (role?: string) => {
                                switch (role) {
                                    case 'infiltrator':
                                        return '🕵️';
                                    case 'spy':
                                        return '🎭';
                                    case 'citizen':
                                        return '👤';
                                    case 'agent':
                                        return '🛡️';
                                    default:
                                        return '❓';
                                }
                            };

                            return (
                                <div
                                    key={player.id}
                                    className="flex items-center justify-between p-3 rounded-lg bg-white/5"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">{getRoleIcon(player.role)}</span>
                                        <div>
                                            <div className="text-white font-medium">{player.name}</div>
                                            <div className="text-white/60 text-sm">
                                                {player.word || 'No word'}
                                            </div>
                                        </div>
                                    </div>
                                    <div className={`font-semibold uppercase text-sm ${getRoleColor(player.role)}`}>
                                        {player.role}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Play Again Button */}
                <button
                    onClick={onPlayAgain}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold text-lg btn-hover"
                >
                    Back to Home
                </button>
            </div>
        </div>
    );
}
