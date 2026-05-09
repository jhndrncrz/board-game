import { Alert } from '@mantine/core';
import { IconAlertTriangle, IconRefresh } from '@tabler/icons-react';

interface LobbyConnectionBannerProps {
  connectionStatus?: 'connected' | 'reconnecting' | 'error';
}

export function LobbyConnectionBanner({ connectionStatus }: LobbyConnectionBannerProps) {
  const activeConnectionStatus = connectionStatus || 'connected';

  const connectionBanner = activeConnectionStatus === 'connected'
    ? null
    : activeConnectionStatus === 'error'
      ? {
          color: 'red',
          title: 'Server Offline',
          message: 'The client cannot reach the game server right now. If you are running locally, start the server on port 3001 and refresh when it is back.',
          icon: <IconAlertTriangle size={16} />,
        }
      : {
          color: 'yellow',
          title: 'Reconnecting',
          message: 'Connection dropped. Retrying automatically in the background while you stay on this screen.',
          icon: <IconRefresh size={16} />,
        };

  if (!connectionBanner) {
    return null;
  }

  return (
    <Alert
      mb="md"
      color={connectionBanner.color}
      title={connectionBanner.title}
      icon={connectionBanner.icon}
      variant="light"
    >
      {connectionBanner.message}
    </Alert>
  );
}
