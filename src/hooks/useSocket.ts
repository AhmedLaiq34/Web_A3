'use client';

import { useEffect } from 'react';
import { io } from 'socket.io-client';

export function useSocket() {
  useEffect(() => {
    const socket = io({ path: '/api/socket' });

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    return () => {
      socket.disconnect();
    };
  }, []);
}
