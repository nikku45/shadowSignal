'use client';

import { useState } from 'react';
import { PlayerRole } from '@/types';

interface RoleRevealProps {
    role: PlayerRole;
    word?: string;
    onReady: () => void;
}

export default function RoleReveal({ role, word, onReady }: RoleRevealProps) {
    const [isRevealed, setIsRevealed] = useState(false);

    const handleReveal = () => {
        setIsRevealed(true);
    };

    const getRoleInfo = () => {
        switch (role) {
            case 'infiltrator':
                return {
                    title: 'Infiltrator',
                    color: 'from-red-500 to-orange-500',
                    description: 'You have NO word. Blend in and survive!',
                    icon: '🕵️'
                };
            case 'citizen':
                return {
                    title: 'Citizen',
                    color: 'from-blue-500 to-cyan-500',
                    description: 'Find the infiltrator!',
                    icon: '👤'
                };
            case 'spy':
                return {
                    title: 'Spy',
                    color: 'from-purple-500 to-pink-500',
                    description: 'You have a DIFFERENT word. Stay hidden!',
                    icon: '🎭'
                };
            case 'agent':
                return {
                    title: 'Agent',
                    color: 'from-green-500 to-emerald-500',
                    description: 'Find the spy!',
                    icon: '🛡️'
                };
        }
    };

    const roleInfo = getRoleInfo();

    return (
        <div className="fade-in flex items-center justify-center min-h-[80vh]">
            <div className="w-full max-w-md">
                {!isRevealed ? (
                    <div className="text-center">
                        <div className="glass rounded-3xl p-12">
                            <div className="text-6xl mb-6">🎴</div>
                            <h2 className="text-white text-2xl font-bold mb-4">
                                Your Role Awaits
                            </h2>
                            <p className="text-white/70 mb-8">
                                Click below to reveal your secret role
                            </p>
                            <button
                                onClick={handleReveal}
                                className="px-8 py-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold text-lg btn-hover"
                            >
                                Reveal Role
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="card-flip">
                        <div className={`glass rounded-3xl p-8 border-2 border-transparent bg-gradient-to-r ${roleInfo.color} bg-clip-padding`}>
                            <div className="bg-[var(--background)] rounded-2xl p-8">
                                <div className="text-center mb-6">
                                    <div className="text-6xl mb-4">{roleInfo.icon}</div>
                                    <h2 className="text-white text-3xl font-bold mb-2">
                                        {roleInfo.title}
                                    </h2>
                                    <p className="text-white/70">
                                        {roleInfo.description}
                                    </p>
                                </div>

                                {/* Word Display */}
                                <div className="my-8 p-6 rounded-xl bg-white/5 border border-white/10">
                                    <div className="text-white/60 text-sm mb-2 text-center">Your Word</div>
                                    {word ? (
                                        <div className="text-white text-3xl font-bold text-center tracking-wide">
                                            {word}
                                        </div>
                                    ) : (
                                        <div className="text-white/40 text-xl text-center italic">
                                            No word - you&apos;re the {role}!
                                        </div>
                                    )}
                                </div>

                                {/* Instructions */}
                                <div className="mb-6 p-4 rounded-xl bg-white/5">
                                    <p className="text-white/80 text-sm text-center">
                                        {role === 'infiltrator' || role === 'spy'
                                            ? 'Listen carefully and blend in. Avoid suspicion!'
                                            : 'Discuss the word without saying it directly. Find the impostor!'}
                                    </p>
                                </div>

                                <button
                                    onClick={onReady}
                                    className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold text-lg btn-hover"
                                >
                                    I&apos;m Ready
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
