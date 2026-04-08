import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

/**
 * Hook kết nối WebSocket STOMP đến bid-service.
 * Subscribe topic /topic/auctions/{auctionId} để nhận bid realtime.
 *
 * @param {string|number} auctionId - ID phiên đấu giá
 * @returns {{ connected: boolean, lastBid: object|null }}
 */
const useBidSocket = (auctionId, onNewBid) => {
  const [connected, setConnected] = useState(false);
  const clientRef = useRef(null);

  useEffect(() => {
    if (!auctionId) return;

    // Khi chạy trong Docker: nginx proxy /ws → bid-service
    // Khi dev: Vite proxy /ws → localhost:18086
    const wsUrl = `${window.location.protocol}//${window.location.host}/ws`;

    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      reconnectDelay: 3000,
      onConnect: () => {
        setConnected(true);
        client.subscribe(`/topic/auctions/${auctionId}`, (message) => {
          try {
            const bid = JSON.parse(message.body);
            onNewBid?.(bid);
          } catch {
            // ignore parse error
          }
        });
      },
      onDisconnect: () => setConnected(false),
      onStompError: () => setConnected(false),
    });

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
      setConnected(false);
    };
  }, [auctionId]); // eslint-disable-line react-hooks/exhaustive-deps

  return { connected };
};

export default useBidSocket;
