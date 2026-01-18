import { Server, Socket } from 'socket.io';
import {
    ClientToServerEvents,
    ServerToClientEvents,
    Player
} from '../types';
import GameManager from '../game/GameManager';

export function setupSocketHandlers(
    io: Server<ClientToServerEvents, ServerToClientEvents>
) {
    io.on('connection', (socket: Socket<ClientToServerEvents, ServerToClientEvents>) => {
        console.log('🔌 Client connected:', socket.id);

        /**
         * Create a new room
         */
        socket.on('create-room', ({ playerName }) => {
            try {
                const roomCode = GameManager.createRoom(socket.id, playerName);
                socket.join(roomCode);

                socket.emit('room-created', {
                    roomCode,
                    playerId: socket.id
                });

                const room = GameManager.getRoom(roomCode);
                if (room) {
                    const players = Array.from(room.players.values());
                    socket.emit('room-joined', {
                        playerId: socket.id,

                        players
                    });
                }
            } catch (error) {
                console.error('Error creating room:', error);
                socket.emit('error', { message: 'Failed to create room' });
            }
        });

        /**
         * Join an existing room
         */
        socket.on('join-room', ({ roomCode, playerName }) => {
            try {
                const room = GameManager.joinRoom(roomCode.toUpperCase(), socket.id, playerName);

                if (!room) {
                    socket.emit('error', { message: 'Room not found or game already started' });
                    return;
                }

                socket.join(roomCode);

                const players = Array.from(room.players.values());

                // Send to joiner
                socket.emit('room-joined', {
                    playerId: socket.id,
                    players
                });

                // Broadcast to others in room
                socket.to(roomCode).emit('player-joined', { players });
            } catch (error) {
                console.error('Error joining room:', error);
                socket.emit('error', { message: 'Failed to join room' });
            }
        });

        /**
         * Start the game
         */
        socket.on('start-game', async ({ gameMode }) => {
            try {
                // Find which room this socket is in
                const rooms = Array.from(socket.rooms).filter(r => r !== socket.id);
                if (rooms.length === 0) {
                    socket.emit('error', { message: 'Not in a room' });
                    return;
                }

                const roomCode = rooms[0];
                const room = GameManager.getRoom(roomCode);

                if (!room) {
                    socket.emit('error', { message: 'Room not found' });
                    return;
                }

                if (room.hostId !== socket.id) {
                    socket.emit('error', { message: 'Only host can start game' });
                    return;
                }

                if (room.players.size < 3) {
                    socket.emit('error', { message: 'Need at least 3 players' });
                    return;
                }

                const updatedRoom = await GameManager.startGame(roomCode, gameMode);

                if (!updatedRoom) {
                    socket.emit('error', { message: 'Failed to start game' });
                    return;
                }

                // Notify all players game started
                io.to(roomCode).emit('game-started', { gameMode });

                // Send each player their role and word privately
                updatedRoom.players.forEach((player, playerId) => {
                    io.to(playerId).emit('role-assigned', {
                        role: player.role!,
                        word: player.word
                    });
                });
            } catch (error) {
                console.error('Error starting game:', error);
                socket.emit('error', { message: 'Failed to start game' });
            }
        });

        /**
         * Player ready to proceed from role reveal
         */
        socket.on('ready-to-speak', () => {
            try {
                const rooms = Array.from(socket.rooms).filter(r => r !== socket.id);
                if (rooms.length === 0) return;

                const roomCode = rooms[0];
                GameManager.setPlayerReady(roomCode, socket.id);

                // Check if all players are ready
                if (GameManager.checkAllReady(roomCode)) {
                    const room = GameManager.startSpeakingPhase(roomCode);

                    if (room) {
                        io.to(roomCode).emit('speaking-phase-started', {
                            turnOrder: room.turnOrder,
                            currentPlayerId: room.turnOrder[0],
                            turnEndTime: room.turnEndTime!
                        });

                        // Set up turn timer
                        setupTurnTimer(io, roomCode);
                    }
                }
            } catch (error) {
                console.error('Error in ready-to-speak:', error);
            }
        });

        /**
         * Submit vote
         */
        socket.on('submit-vote', ({ targetPlayerId }) => {
            try {
                const rooms = Array.from(socket.rooms).filter(r => r !== socket.id);
                if (rooms.length === 0) return;

                const roomCode = rooms[0];
                GameManager.submitVote(roomCode, socket.id, targetPlayerId);

                // Check if all players have voted
                if (GameManager.checkAllVoted(roomCode)) {
                    const result = GameManager.processVotes(roomCode);

                    if (result) {
                        const { room, eliminatedId, voteCounts } = result;
                        const eliminatedPlayer = room.players.get(eliminatedId)!;

                        // Broadcast elimination result
                        io.to(roomCode).emit('elimination-result', {
                            eliminatedPlayerId: eliminatedId,
                            eliminatedPlayerName: eliminatedPlayer.name,
                            votes: voteCounts
                        });

                        // Check win condition after 3 seconds
                        setTimeout(() => {
                            const { hasWinner, winner } = GameManager.checkWinCondition(roomCode);

                            if (hasWinner && winner) {
                                const endedRoom = GameManager.endGame(roomCode, winner);
                                if (endedRoom) {
                                    io.to(roomCode).emit('game-ended', {
                                        winner,
                                        infiltratorId: endedRoom.infiltratorId,
                                        spyId: endedRoom.spyId,
                                        allPlayers: Array.from(endedRoom.players.values())
                                    });
                                }
                            } else {
                                // Continue to next round
                                const room = GameManager.startSpeakingPhase(roomCode);
                                if (room) {
                                    io.to(roomCode).emit('speaking-phase-started', {
                                        turnOrder: room.turnOrder,
                                        currentPlayerId: room.turnOrder[0],
                                        turnEndTime: room.turnEndTime!
                                    });

                                    setupTurnTimer(io, roomCode);
                                }
                            }
                        }, 3000);
                    }
                }
            } catch (error) {
                console.error('Error submitting vote:', error);
            }
        });

        /**
         * Handle disconnect
         */
        socket.on('disconnect', () => {
            console.log('🔌 Client disconnected:', socket.id);

            // Find which room this socket was in
            const rooms = Array.from(socket.rooms).filter(r => r !== socket.id);

            rooms.forEach(roomCode => {
                const { room, newHostId } = GameManager.removePlayer(roomCode, socket.id);

                if (room) {
                    const players = Array.from(room.players.values());
                    io.to(roomCode).emit('player-left', {
                        players,
                        newHostId
                    });
                }
            });
        });
    });
}

/**
 * Set up automatic turn advancement timer
 */
function setupTurnTimer(
    io: Server<ClientToServerEvents, ServerToClientEvents>,
    roomCode: string
) {
    const room = GameManager.getRoom(roomCode);
    if (!room || !room.turnEndTime) return;

    const timeRemaining = room.turnEndTime - Date.now();

    setTimeout(() => {
        const updatedRoom = GameManager.nextTurn(roomCode);

        if (updatedRoom) {
            if (updatedRoom.phase === 'voting') {
                // Moved to voting phase
                io.to(roomCode).emit('voting-phase-started');
            } else {
                // Next player's turn
                const currentPlayerId = updatedRoom.turnOrder[updatedRoom.currentTurnIndex];
                io.to(roomCode).emit('turn-changed', {
                    currentPlayerId,
                    turnEndTime: updatedRoom.turnEndTime!
                });

                // Set up timer for next turn
                setupTurnTimer(io, roomCode);
            }
        }
    }, timeRemaining);
}
