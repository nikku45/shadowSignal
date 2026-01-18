'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSocket } from '@/hooks/useSocket';
import { Player, GameMode, GamePhase, PlayerRole } from '@/types';
import Lobby from '@/components/Lobby';
import RoleReveal from '@/components/RoleReveal';
import SpeakingPhase from '@/components/SpeakingPhase';
import VotingPhase from '@/components/VotingPhase';
import EliminationResult from '@/components/EliminationResult';
import GameResult from '@/components/GameResult';

export default function RoomPage() {
    const params = useParams();
    const router = useRouter();
    const { socket, isConnected } = useSocket();
    const roomCode = params.code as string;

    const [playerId, setPlayerId] = useState<string>('');
    const [players, setPlayers] = useState<Player[]>([]);
    const [gameMode, setGameMode] = useState<GameMode | undefined>();
    const [phase, setPhase] = useState<GamePhase>('lobby');
    const [myRole, setMyRole] = useState<PlayerRole | undefined>();
    const [myWord, setMyWord] = useState<string | undefined>();
    const [turnOrder, setTurnOrder] = useState<string[]>([]);
    const [currentPlayerId, setCurrentPlayerId] = useState<string>('');
    const [turnEndTime, setTurnEndTime] = useState<number>(0);
    const [eliminatedPlayerId, setEliminatedPlayerId] = useState<string>('');
    const [eliminatedPlayerName, setEliminatedPlayerName] = useState<string>('');
    const [voteCounts, setVoteCounts] = useState<Record<string, number>>({});
    const [winner, setWinner] = useState<'citizens' | 'infiltrator' | 'agents' | 'spy' | undefined>();
    const [allPlayersRevealed, setAllPlayersRevealed] = useState<Player[]>([]);

    useEffect(() => {
        if (!socket || !isConnected) return;

        // Auto-rejoin room if we have a stored player name
        const storedPlayerName = sessionStorage.getItem('playerName');
        console.log("players", players)
        console.log('Stored player name:', storedPlayerName);
        if (storedPlayerName && roomCode && !playerId) {
            console.log('Auto-rejoining room:', roomCode, 'as', storedPlayerName);
            socket.emit('join-room', {
                roomCode: roomCode.toUpperCase(),
                playerName: storedPlayerName
            });
        }

        // Room joined
        socket.on('room-joined', ({ playerId: pid, players: p }) => {
            console.log('Room joined event received:', pid, p);
            setPlayerId(pid);
            setPlayers(p);
        });

        // Player joined
        socket.on('player-joined', ({ players: p }) => {
            console.log('Player joined event:', p);
            setPlayers(p);
        });

        // Player left
        socket.on('player-left', ({ players: p, newHostId }) => {
            setPlayers(p);
            if (newHostId === playerId) {
                // You're the new host
            }
        });

        // Game started
        socket.on('game-started', ({ gameMode: gm }) => {
            setGameMode(gm);
            setPhase('role-reveal');
        });

        // Role assigned
        socket.on('role-assigned', ({ role, word }) => {
            setMyRole(role);
            setMyWord(word);
        });

        // Speaking phase started
        socket.on('speaking-phase-started', ({ turnOrder: to, currentPlayerId: cpid, turnEndTime: tet }) => {
            setPhase('speaking');
            setTurnOrder(to);
            setCurrentPlayerId(cpid);
            setTurnEndTime(tet);
        });

        // Turn changed
        socket.on('turn-changed', ({ currentPlayerId: cpid, turnEndTime: tet }) => {
            setCurrentPlayerId(cpid);
            setTurnEndTime(tet);
        });

        // Voting phase started
        socket.on('voting-phase-started', () => {
            setPhase('voting');
        });

        // Elimination result
        socket.on('elimination-result', ({ eliminatedPlayerId: epid, eliminatedPlayerName: epname, votes }) => {
            setPhase('elimination');
            setEliminatedPlayerId(epid);
            setEliminatedPlayerName(epname);
            setVoteCounts(votes);
        });

        // Game ended
        socket.on('game-ended', ({ winner: w, infiltratorId, spyId, allPlayers }) => {
            setPhase('game-end');
            setWinner(w);
            setAllPlayersRevealed(allPlayers);
        });

        // Error
        socket.on('error', ({ message }) => {
            console.error('Socket error:', message);
            alert(message);
        });

        return () => {
            socket.off('room-joined');
            socket.off('player-joined');
            socket.off('player-left');
            socket.off('game-started');
            socket.off('role-assigned');
            socket.off('speaking-phase-started');
            socket.off('turn-changed');
            socket.off('voting-phase-started');
            socket.off('elimination-result');
            socket.off('game-ended');
            socket.off('error');
        };
    }, [socket, isConnected, roomCode, playerId]);

    const handleStartGame = (mode: GameMode) => {
        if (socket) {
            socket.emit('start-game', { gameMode: mode });
        }
    };

    const handleReadyToSpeak = () => {
        if (socket) {
            socket.emit('ready-to-speak');
        }
    };

    const handleSubmitVote = (targetPlayerId: string) => {
        if (socket) {
            socket.emit('submit-vote', { targetPlayerId });
        }
    };

    const handlePlayAgain = () => {
        router.push('/');
    };

    const myPlayer = players.find(p => p.id === playerId);
    const isHost = myPlayer?.isHost || false;

    return (
        <div className="min-h-screen bg-[var(--background)] flex items-center justify-center p-4">
            <div className="w-full max-w-4xl">
                {phase === 'lobby' && (
                    <Lobby
                        roomCode={roomCode}
                        players={players}
                        isHost={isHost}
                        onStartGame={handleStartGame}
                    />
                )}

                {phase === 'role-reveal' && myRole && (
                    <RoleReveal
                        role={myRole}
                        word={myWord}
                        onReady={handleReadyToSpeak}
                    />
                )}

                {phase === 'speaking' && (
                    <SpeakingPhase
                        players={players}
                        turnOrder={turnOrder}
                        currentPlayerId={currentPlayerId}
                        turnEndTime={turnEndTime}
                        myPlayerId={playerId}
                        myWord={myWord}
                    />
                )}

                {phase === 'voting' && myPlayer && (
                    <VotingPhase
                        players={players}
                        myPlayerId={playerId}
                        myPlayer={myPlayer}
                        onSubmitVote={handleSubmitVote}
                    />
                )}

                {phase === 'elimination' && (
                    <EliminationResult
                        eliminatedPlayerName={eliminatedPlayerName}
                        voteCounts={voteCounts}
                        players={players}
                    />
                )}

                {phase === 'game-end' && winner && (
                    <GameResult
                        winner={winner}
                        gameMode={gameMode!}
                        allPlayers={allPlayersRevealed}
                        onPlayAgain={handlePlayAgain}
                    />
                )}
            </div>
        </div>
    );
}
