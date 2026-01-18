import { Room, Player, GameMode, PlayerRole } from '../types';
import AIService from '../services/AIService';

class GameManager {
    private rooms: Map<string, Room> = new Map();

    /**
     * Generate a unique 6-character room code
     */
    private generateRoomCode(): string {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed ambiguous chars
        let code: string;
        do {
            code = Array.from({ length: 6 }, () =>
                chars[Math.floor(Math.random() * chars.length)]
            ).join('');
        } while (this.rooms.has(code));
        return code;
    }

    /**
     * Create a new room
     */
    createRoom(hostId: string, hostName: string): string {
        const code = this.generateRoomCode();

        const host: Player = {
            id: hostId,
            name: hostName,
            isAlive: true,
            hasVoted: false,
            isHost: true,
            isReady: false,
        };

        const room: Room = {
            code,
            hostId,
            players: new Map([[hostId, host]]),
            phase: 'lobby',
            currentTurnIndex: 0,
            turnOrder: [],
            votes: new Map(),
        };

        this.rooms.set(code, room);
        console.log(` Room created: ${code} by ${hostName}`);
        return code;
    }

    /**
     * Add a player to a room
     */
    joinRoom(roomCode: string, playerId: string, playerName: string): Room | null {
        const room = this.rooms.get(roomCode);
        if (!room) {
            return null;
        }

        if (room.phase !== 'lobby') {
            return null; // Can't join game in progress
        }

        // Check if player is already in the room (rejoining)
        const existingPlayer = room.players.get(playerId);
        if (existingPlayer) {
            // Player is rejoining, keep their existing state
            console.log(` ${playerName} rejoined room ${roomCode}`);
            return room;
        }

        // New player joining
        const player: Player = {
            id: playerId,
            name: playerName,
            isAlive: true,
            hasVoted: false,
            isHost: playerId === room.hostId, // Check if this player is the host
            isReady: false,
        };

        room.players.set(playerId, player);
        console.log(` ${playerName} joined room ${roomCode}`);
        return room;
    }

    /**
     * Remove a player from a room
     */
    removePlayer(roomCode: string, playerId: string): { room: Room | null; newHostId?: string } {
        const room = this.rooms.get(roomCode);
        if (!room) {
            return { room: null };
        }

        room.players.delete(playerId);

        // If room is empty, delete it
        if (room.players.size === 0) {
            this.rooms.delete(roomCode);
            console.log(`  Room ${roomCode} deleted (empty)`);
            return { room: null };
        }

        // If host left, assign new host
        let newHostId: string | undefined;
        if (room.hostId === playerId) {
            const firstPlayer = Array.from(room.players.values())[0];
            firstPlayer.isHost = true;
            room.hostId = firstPlayer.id;
            newHostId = firstPlayer.id;
            console.log(` New host: ${firstPlayer.name}`);
        }

        return { room, newHostId };
    }

    /**
     * Start the game - assign roles and words
     */
    async startGame(roomCode: string, gameMode: GameMode): Promise<Room | null> {
        const room = this.rooms.get(roomCode);
        if (!room || room.phase !== 'lobby') {
            return null;
        }

        if (room.players.size < 3) {
            return null; // Need at least 3 players
        }

        room.gameMode = gameMode;
        room.phase = 'role-reveal';

        // Assign roles
        const playerIds = Array.from(room.players.keys());
        const randomIndex = Math.floor(Math.random() * playerIds.length);

        if (gameMode === 'infiltrator') {
            // One infiltrator, rest are citizens
            const infiltratorId = playerIds[randomIndex];
            room.infiltratorId = infiltratorId;

            // Generate word for citizens
            const citizenWord = await AIService.generateWord();

            playerIds.forEach(id => {
                const player = room.players.get(id)!;
                if (id === infiltratorId) {
                    player.role = 'infiltrator';
                    player.word = undefined; // Infiltrator gets no word
                } else {
                    player.role = 'citizen';
                    player.word = citizenWord;
                }
            });

            console.log(` Infiltrator mode started. Word: "${citizenWord}". Infiltrator: ${room.players.get(infiltratorId)!.name}`);
        } else {
            // Spy mode - one spy, rest are agents
            const spyId = playerIds[randomIndex];
            room.spyId = spyId;

            // Generate word pair
            const { agentWord, spyWord } = await AIService.generateSpyWordPair();

            playerIds.forEach(id => {
                const player = room.players.get(id)!;
                if (id === spyId) {
                    player.role = 'spy';
                    player.word = spyWord;
                } else {
                    player.role = 'agent';
                    player.word = agentWord;
                }
            });

            console.log(` Spy mode started. Agent word: "${agentWord}", Spy word: "${spyWord}". Spy: ${room.players.get(spyId)!.name}`);
        }

        return room;
    }

    /**
     * Check if all players are ready to start speaking phase
     */
    checkAllReady(roomCode: string): boolean {
        const room = this.rooms.get(roomCode);
        if (!room) return false;

        return Array.from(room.players.values()).every(p => p.isReady);
    }

    /**
     * Start speaking phase
     */
    startSpeakingPhase(roomCode: string): Room | null {
        const room = this.rooms.get(roomCode);
        if (!room) return null;

        room.phase = 'speaking';

        // Create turn order from alive players
        room.turnOrder = Array.from(room.players.values())
            .filter(p => p.isAlive)
            .map(p => p.id);

        // Shuffle turn order
        for (let i = room.turnOrder.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [room.turnOrder[i], room.turnOrder[j]] = [room.turnOrder[j], room.turnOrder[i]];
        }

        room.currentTurnIndex = 0;
        room.turnEndTime = Date.now() + 30000; // 30 seconds

        console.log(`🗣️  Speaking phase started. Turn order: ${room.turnOrder.map(id => room.players.get(id)!.name).join(', ')}`);
        return room;
    }

    /**
     * Advance to next turn
     */
    nextTurn(roomCode: string): Room | null {
        const room = this.rooms.get(roomCode);
        if (!room) return null;

        room.currentTurnIndex++;

        // If all players have spoken, move to voting
        if (room.currentTurnIndex >= room.turnOrder.length) {
            room.phase = 'voting';
            room.votes.clear();
            room.players.forEach(p => p.hasVoted = false);
            console.log(` Voting phase started`);
            return room;
        }

        // Set new turn timer
        room.turnEndTime = Date.now() + 30000;
        return room;
    }

    /**
     * Submit a vote
     */
    submitVote(roomCode: string, voterId: string, targetId: string): Room | null {
        const room = this.rooms.get(roomCode);
        if (!room || room.phase !== 'voting') return null;

        const voter = room.players.get(voterId);
        if (!voter || !voter.isAlive) return null;

        room.votes.set(voterId, targetId);
        voter.hasVoted = true;
        voter.vote = targetId;

        console.log(` ${voter.name} voted for ${room.players.get(targetId)!.name}`);
        return room;
    }

    /**
     * Check if all alive players have voted
     */
    checkAllVoted(roomCode: string): boolean {
        const room = this.rooms.get(roomCode);
        if (!room) return false;

        const alivePlayers = Array.from(room.players.values()).filter(p => p.isAlive);
        return alivePlayers.every(p => p.hasVoted);
    }

    /**
     * Process votes and eliminate player
     */
    processVotes(roomCode: string): { room: Room; eliminatedId: string; voteCounts: Record<string, number> } | null {
        const room = this.rooms.get(roomCode);
        if (!room) return null;

        // Count votes
        const voteCounts: Record<string, number> = {};
        room.votes.forEach((targetId) => {
            voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
        });

        // Find player with most votes
        let maxVotes = 0;
        let eliminatedId = '';
        Object.entries(voteCounts).forEach(([playerId, count]) => {
            if (count > maxVotes) {
                maxVotes = count;
                eliminatedId = playerId;
            }
        });

        // Eliminate player
        const eliminatedPlayer = room.players.get(eliminatedId);
        if (eliminatedPlayer) {
            eliminatedPlayer.isAlive = false;
            room.eliminatedPlayerId = eliminatedId;
            room.phase = 'elimination';
            console.log(`{eliminatedPlayer.name} was eliminated with ${maxVotes} votes`);
        }

        return { room, eliminatedId, voteCounts };
    }

    /**
     * Check win conditions
     */
    checkWinCondition(roomCode: string): { hasWinner: boolean; winner?: 'citizens' | 'infiltrator' | 'agents' | 'spy' } {
        const room = this.rooms.get(roomCode);
        if (!room) return { hasWinner: false };

        const alivePlayers = Array.from(room.players.values()).filter(p => p.isAlive);

        if (room.gameMode === 'infiltrator') {
            const infiltrator = room.players.get(room.infiltratorId!);

            // Citizens win if infiltrator is eliminated
            if (infiltrator && !infiltrator.isAlive) {
                return { hasWinner: true, winner: 'citizens' };
            }

            // Infiltrator wins if only 2 players remain
            if (alivePlayers.length <= 2) {
                return { hasWinner: true, winner: 'infiltrator' };
            }
        } else {
            // Spy mode
            const spy = room.players.get(room.spyId!);

            // Agents win if spy is eliminated
            if (spy && !spy.isAlive) {
                return { hasWinner: true, winner: 'agents' };
            }

            // Spy wins if only 2 players remain
            if (alivePlayers.length <= 2) {
                return { hasWinner: true, winner: 'spy' };
            }
        }

        return { hasWinner: false };
    }

    /**
     * End the game
     */
    endGame(roomCode: string, winner: 'citizens' | 'infiltrator' | 'agents' | 'spy'): Room | null {
        const room = this.rooms.get(roomCode);
        if (!room) return null;

        room.phase = 'game-end';
        room.winner = winner;
        console.log(` Game ended. Winner: ${winner}`);
        return room;
    }

    /**
     * Get room by code
     */
    getRoom(roomCode: string): Room | null {
        return this.rooms.get(roomCode) || null;
    }

    /**
     * Mark player as ready
     */
    setPlayerReady(roomCode: string, playerId: string): Room | null {
        const room = this.rooms.get(roomCode);
        if (!room) return null;

        const player = room.players.get(playerId);
        if (player) {
            player.isReady = true;
        }

        return room;
    }
}

export default new GameManager();
