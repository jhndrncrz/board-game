import { LOBBY_MODE } from './constants/state';
import { APP_ROUTES } from './constants/routes';
import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { useGameStore } from './store';
import { profileManager, soundManager, notify } from './utils';
import { ActionIcon, Box, Button, Stack, Text, Title, Tooltip, useMantineColorScheme, Center, Modal, Group } from '@mantine/core';
import { IconAlertTriangle, IconGhost, IconPlayerPause } from '@tabler/icons-react';
import { Link, Navigate, Route, Routes, useLocation, useMatch, useNavigate } from 'react-router-dom';
import { StatePanel } from './shared/ui';

const MainMenu = lazy(() => import('./features/menu').then(mod => ({ default: mod.MainMenu })));
const Lobby = lazy(() => import('./features/lobby').then(mod => ({ default: mod.Lobby })));
const SettingsModal = lazy(() => import('./features/settings').then(mod => ({ default: mod.SettingsModal })));
const EndGameView = lazy(() => import('./features/gameplay').then(mod => ({ default: mod.EndGameView })));
const HUD = lazy(() => import('./features/gameplay').then(mod => ({ default: mod.HUD })));
const Hand = lazy(() => import('./features/gameplay').then(mod => ({ default: mod.Hand })));
const PhaseSplash = lazy(() => import('./features/gameplay').then(mod => ({ default: mod.PhaseSplash })));
const LaunchCountdown = lazy(() => import('./features/gameplay').then(mod => ({ default: mod.LaunchCountdown })));
const BoardCanvas = lazy(() => import('./canvas/BoardCanvas').then(mod => ({ default: mod.BoardCanvas })));

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const roomRouteMatch = useMatch('/lobby/:roomId');
  const gameState = useGameStore(state => state.gameState);
  const roomId = useGameStore(state => state.roomId);
  const { setPlayerDetails, setRoomId, setGameState, dispatchAction } = useGameStore();
  const [countdown, setCountdown] = useState<number | null>(null);
  const [pauseOpened, setPauseOpened] = useState(false);
  const [leaveConfirmOpened, setLeaveConfirmOpened] = useState(false);
  const autoJoinRoomRef = useRef<string | null>(null);
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const matchedRoomId = roomRouteMatch?.params.roomId;
  const routeRoomId = matchedRoomId && matchedRoomId !== LOBBY_MODE.CREATE ? matchedRoomId : undefined;
  const themeColor = colorScheme === 'dark' ? '#1a1b1e' : '#f8fbff';

  const isManagedPath = (pathname: string) => {
    return pathname === '/'
      || pathname === '/lobby'
      || pathname === '/lobby/create'
      || /^\/lobby\/[^/]+$/.test(pathname)
      || pathname === '/game'
      || pathname === '/results';
  };

  const resolveAppPath = (): string | null => {
    if (gameState?.status === GAME_STATUS.FINISHED && gameState.result) return '/results';
    if (roomId && gameState && (gameState.status === GAME_STATUS.SETUP || gameState.status === GAME_STATUS.PLAYING)) return '/game';
    if (roomId) return `/lobby/${roomId}`;
    return null;
  };

  const handleReturnToMenu = (options?: { surrender?: boolean }) => {
      if (roomId) {
        if (options?.surrender && gameState?.status === GAME_STATUS.PLAYING) {
          dispatchAction({ type: 'SURRENDER' });
        } else {
          dispatchAction({ type: 'LEAVE_ROOM' });
        }
      }
      setRoomId('');
      setGameState(null);
      setCountdown(null);
      navigate(APP_ROUTES.HOME);
  };

  useEffect(() => {
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', themeColor);
    }
  }, [themeColor]);

  useEffect(() => {
    // Hydrate audio from profile
    const profile = profileManager.getProfile();
    soundManager.setVolume(profile.volume);
    soundManager.setMusicVolume?.(profile.musicVolume);
    soundManager.setMusicEnabled?.(profile.musicEnabled);
    soundManager.setSfxEnabled?.(profile.sfxEnabled);
    setColorScheme(profile.preferredTheme);
    if (profile.muted !== soundManager.isMuted()) {
      soundManager.toggleMute();
    }
  }, []);

  useEffect(() => {
    if (!routeRoomId) {
      return;
    }

    if (roomId && roomId !== routeRoomId) {
      navigate(APP_ROUTES.ERROR, {
        replace: true,
        state: {
          title: 'Room Conflict',
          message: `You are already connected to room ${roomId}. Leave the current room before joining ${routeRoomId}.`,
        },
      });
      return;
    }

    // Only auto-join when the user opened a room URL directly.
    if (roomId) {
      return;
    }

    setRoomId(routeRoomId);

    const name = profileManager.getName();
    if (!name || autoJoinRoomRef.current === routeRoomId) {
      return;
    }

    autoJoinRoomRef.current = routeRoomId;
    setPlayerDetails(name, routeRoomId);
    dispatchAction({ type: 'JOIN_ROOM', roomId: routeRoomId, playerName: name });
    notify.joiningRoom(routeRoomId);
  }, [dispatchAction, navigate, roomId, routeRoomId, setPlayerDetails, setRoomId]);

  useEffect(() => {
    if (countdown !== null && gameState?.status !== GAME_STATUS.PLAYING) {
      setCountdown(null);
    }
  }, [countdown, gameState?.status]);

  useEffect(() => {
    if (!isManagedPath(location.pathname)) {
      return;
    }

    const targetPath = resolveAppPath();
    if (targetPath && location.pathname !== targetPath) {
      navigate(targetPath, { replace: true });
    }
  }, [gameState?.result, gameState?.status, location.pathname, navigate, roomId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isInGame = !!(roomId && gameState && gameState.status === GAME_STATUS.PLAYING);
      if (!isInGame) return;
      if (event.key === 'Escape') {
        setPauseOpened(prev => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [roomId, gameState]);

  // Countdown logic when transitioning to Playing
  useEffect(() => {
    if (gameState?.status === GAME_STATUS.PLAYING && countdown === null) {
        setCountdown(3);
        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev === 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev ? prev - 1 : null;
            });
        }, 1000);
        return () => clearInterval(timer);
    }
  }, [gameState?.status]);

  const renderActiveGame = () => {
    if (!roomId || !gameState) {
      return (
        <Navigate
          to="/error"
          replace
          state={{ title: 'No Active Match', message: 'Start or join a lobby before entering the game board.' }}
        />
      );
    }

    if (gameState.status === GAME_STATUS.FINISHED) {
      return <Navigate to="/results" replace />;
    }

    if (gameState.status !== GAME_STATUS.SETUP && gameState.status !== GAME_STATUS.PLAYING) {
      return <Navigate to={`/lobby/${roomId}`} replace />;
    }

    return (
      <Suspense fallback={<Center style={{ width: '100%', minHeight: '100dvh' }}><Text c="dimmed">Loading game...</Text></Center>}>
        {gameState.status === GAME_STATUS.PLAYING && (countdown === null || countdown > 0) ? (
          <LaunchCountdown countdown={countdown ?? 3} />
        ) : (
          <Box style={{ width: '100%', height: '100dvh', overflow: 'hidden', position: 'relative' }}>
            <BoardCanvas />
            <HUD />
            {gameState.status === GAME_STATUS.PLAYING ? <Hand /> : null}
            {gameState.status === GAME_STATUS.PLAYING ? <PhaseSplash /> : null}

            <Tooltip label="Pause Menu (Esc)">
              <ActionIcon
                onClick={() => setPauseOpened(true)}
                variant="filled"
                color="dark"
                size="lg"
                style={{
                  position: 'absolute',
                  top: 'max(0.5rem, env(safe-area-inset-top))',
                  right: 'max(0.5rem, env(safe-area-inset-right))',
                  zIndex: 2500,
                }}
                aria-label="Open pause menu"
              >
                <IconPlayerPause size={18} />
              </ActionIcon>
            </Tooltip>

            <Suspense fallback={null}>
              <SettingsModal
                opened={pauseOpened}
                onClose={() => setPauseOpened(false)}
                inGame
                onLeaveGame={() => {
                  setLeaveConfirmOpened(true);
                }}
                onReturnToMenu={() => {
                  setPauseOpened(false);
                  handleReturnToMenu();
                }}
              />
            </Suspense>

            <Modal
              opened={leaveConfirmOpened}
              onClose={() => setLeaveConfirmOpened(false)}
              centered
              title="Surrender Match"
              withinPortal
            >
              <Stack gap="sm">
                <Text size="sm">
                  Surrender this match? This will remove your nation from the active game.
                </Text>
                <Group justify="flex-end">
                  <Button variant="default" onClick={() => setLeaveConfirmOpened(false)}>
                    Cancel
                  </Button>
                  <Button
                    color="red"
                    onClick={() => {
                      setLeaveConfirmOpened(false);
                      setPauseOpened(false);
                      handleReturnToMenu({ surrender: true });
                    }}
                  >
                    Surrender
                  </Button>
                </Group>
              </Stack>
            </Modal>
          </Box>
        )}
      </Suspense>
    );

  };

  const renderMenu = () => {
    return (
      <Suspense fallback={<Center style={{ width: '100%', minHeight: '100dvh' }}><Text c="dimmed">Loading menu...</Text></Center>}>
        <MainMenu
          onPlayGame={() => {
            navigate(APP_ROUTES.LOBBY);
          }}
          onCreateRoom={() => {
            navigate(APP_ROUTES.LOBBY_CREATE);
          }}
          onJoinRoom={(roomCode) => {
            navigate(APP_ROUTES.LOBBY_ROOM(roomCode));
          }}
        />
      </Suspense>
    );
  };

  const renderLobby = (mode: typeof LOBBY_MODE[keyof typeof LOBBY_MODE]) => {
    return (
      <Suspense fallback={<Center style={{ width: '100%', minHeight: '100dvh' }}><Text c="dimmed">Loading lobby...</Text></Center>}>
        <Lobby onBack={() => navigate(APP_ROUTES.HOME)} mode={mode} />
      </Suspense>
    );
  };

  const renderResults = () => {
    if (!gameState || gameState.status !== GAME_STATUS.FINISHED || !gameState.result) {
      return (
        <Navigate
          to="/error"
          replace
          state={{ title: 'Results Unavailable', message: 'No finished game was found for the results page.' }}
        />
      );
    }

    return (
      <Suspense fallback={<Center style={{ width: '100%', minHeight: '100dvh' }}><Text c="dimmed">Loading results...</Text></Center>}>
        <EndGameView result={gameState.result} onReturnToMenu={handleReturnToMenu} />
      </Suspense>
    );
  };

  return (
    <Routes>
      <Route path={APP_ROUTES.HOME} element={renderMenu()} />
      <Route path={APP_ROUTES.LOBBY} element={renderLobby(LOBBY_MODE.BROWSE)} />
      <Route path={APP_ROUTES.LOBBY_CREATE} element={renderLobby(LOBBY_MODE.CREATE)} />
      <Route path={APP_ROUTES.LOBBY_BETA_BROWSE} element={renderLobby(LOBBY_MODE.BROWSE)} />
      <Route path={APP_ROUTES.GAME} element={renderActiveGame()} />
      <Route path={APP_ROUTES.RESULTS} element={renderResults()} />
      <Route path={APP_ROUTES.ERROR} element={<ErrorStatePage />} />
      <Route path={APP_ROUTES.WILDCARD} element={<NotFoundPage />} />
    </Routes>
  );
}

interface ErrorRouteState {
  title?: string;
  message?: string;
}

function ErrorStatePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as ErrorRouteState | undefined;

  return (
    <Box style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '1rem' }}>
      <StatePanel
        variant="error"
        title={state?.title || 'Something went wrong'}
        message={state?.message || 'The requested game route is not valid right now.'}
        icon={<IconAlertTriangle size={22} />}
        actions={(
          <Button onClick={() => navigate(APP_ROUTES.HOME, { replace: true })}>
            Return to main menu
          </Button>
        )}
      />
    </Box>
  );
}

function NotFoundPage() {
  return (
    <Box style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '1rem' }}>
      <StatePanel
        variant="empty"
        title="Page not found"
        message="This route does not exist in the game client."
        icon={<IconGhost size={22} />}
        actions={(
          <Button component={Link} to="/">
            Go to main menu
          </Button>
        )}
      />
    </Box>
  );
}

export default App;
