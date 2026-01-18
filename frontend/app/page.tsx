'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSocket } from '@/hooks/useSocket';

export default function Home() {
  const router = useRouter();
  const { socket, isConnected } = useSocket();
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  const handleCreateRoom = () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }

    if (!socket) {
      setError('Not connected to server');
      return;
    }

    setIsCreating(true);
    setError('');

    // Store player name for room page
    sessionStorage.setItem('playerName', playerName.trim());

    socket.emit('create-room', { playerName: playerName.trim() });

    socket.once('room-created', ({ roomCode }) => {
      router.push(`/room/${roomCode}`);
    });

    socket.once('error', ({ message }) => {
      setError(message);
      setIsCreating(false);
    });
  };

  const handleJoinRoom = () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }

    if (!roomCode.trim()) {
      setError('Please enter room code');
      return;
    }

    if (!socket) {
      setError('Not connected to server');
      return;
    }

    setIsJoining(true);
    setError('');

    // Store player name for room page
    sessionStorage.setItem('playerName', playerName.trim());

    socket.emit('join-room', {
      roomCode: roomCode.trim().toUpperCase(),
      playerName: playerName.trim()
    });

    socket.once('room-joined', () => {
      router.push(`/room/${roomCode.trim().toUpperCase()}`);
    });

    socket.once('error', ({ message }) => {
      setError(message);
      setIsJoining(false);
    });
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md fade-in">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-3 tracking-tight">
            Shadow Signal
          </h1>
          <p className="text-white/80 text-lg">
            A multiplayer social deduction game
          </p>
        </div>

        {/* Main Card */}
        <div className="glass rounded-3xl p-8 space-y-6">
          {/* Connection Status */}
          <div className="flex items-center justify-center gap-2 text-sm">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'} ${isConnected ? 'pulse' : ''}`} />
            <span className="text-white/70">
              {isConnected ? 'Connected' : 'Connecting...'}
            </span>
          </div>

          {/* Player Name Input */}
          <div>
            <label className="block text-white/90 font-medium mb-2">
              Your Name
            </label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
              maxLength={20}
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-smooth"
              onKeyDown={(e) => e.key === 'Enter' && handleCreateRoom()}
            />
          </div>

          {/* Create Room Button */}
          <button
            onClick={handleCreateRoom}
            disabled={!isConnected || isCreating}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold text-lg btn-hover disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isCreating ? 'Creating...' : 'Create Room'}
          </button>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/20"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-transparent text-white/60">or</span>
            </div>
          </div>

          {/* Join Room */}
          <div>
            <label className="block text-white/90 font-medium mb-2">
              Room Code
            </label>
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="Enter 6-digit code"
              maxLength={6}
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-smooth uppercase tracking-widest text-center text-xl font-mono"
              onKeyDown={(e) => e.key === 'Enter' && handleJoinRoom()}
            />
          </div>

          <button
            onClick={handleJoinRoom}
            disabled={!isConnected || isJoining}
            className="w-full py-4 rounded-xl bg-white/10 border border-white/30 text-white font-semibold text-lg btn-hover disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isJoining ? 'Joining...' : 'Join Room'}
          </button>

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200 text-sm text-center">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-white/50 text-sm">
          Built with Next.js, Socket.io & Gemini AI
        </div>
      </div>
    </div>
  );
}
