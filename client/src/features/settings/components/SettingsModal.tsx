import {
  Accordion,
  Group,
  Modal,
  Stack,
  Text,
  useMantineColorScheme,
} from '@mantine/core';
import {
  IconPlayerPause,
  IconSpeakerphone,
} from '@tabler/icons-react';
import { soundManager } from '../../../utils';
import { useState } from 'react';
import { profileManager } from '../../../utils';
import { AudioSettingsSection } from './AudioSettingsSection';
import { GameplaySettingsSection } from './GameplaySettingsSection';
import { HelpSettingsSection } from './HelpSettingsSection';
import { SystemSettingsSection } from './SystemSettingsSection';

interface SettingsModalProps {
  opened: boolean;
  onClose: () => void;
  inGame?: boolean;
  onLeaveGame?: () => void;
  onReturnToMenu?: () => void;
}

export const SettingsModal = ({
  opened,
  onClose,
  inGame = false,
  onLeaveGame,
  onReturnToMenu,
}: SettingsModalProps) => {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const initial = profileManager.getProfile();

  const [masterVolume, setMasterVolume] = useState(initial.volume * 100);
  const [musicVolume, setMusicVolume] = useState(initial.musicVolume * 100);
  const [sfxEnabled, setSfxEnabled] = useState(initial.sfxEnabled);
  const [musicEnabled, setMusicEnabled] = useState(initial.musicEnabled);
  const [animationsEnabled, setAnimationsEnabled] = useState(initial.animationsEnabled);
  const [reduceMotion, setReduceMotion] = useState(initial.reduceMotion);
  const [highContrastMode, setHighContrastMode] = useState(initial.highContrastMode);
  const [uiDensity, setUiDensity] = useState(initial.uiDensity);
  const [showShortcuts, setShowShortcuts] = useState(initial.showShortcuts);
  const [defaultUsername, setDefaultUsername] = useState(initial.name);

  const persist = (updates: Partial<typeof initial>) => {
    profileManager.updateProfile(updates);
  };

  const handleVolumeChange = (val: number) => {
    setMasterVolume(val);
    soundManager.setVolume(val / 100);
    persist({ volume: val / 100 });
  };

  const handleMusicVolumeChange = (val: number) => {
    setMusicVolume(val);
    soundManager.setMusicVolume(val / 100);
    persist({ musicVolume: val / 100 });
  };

  const handleSfxToggle = (next: boolean) => {
    setSfxEnabled(next);
    soundManager.setSfxEnabled(next);
    persist({ sfxEnabled: next });
    soundManager.play('click');
  };

  const handleMusicToggle = (next: boolean) => {
    setMusicEnabled(next);
    soundManager.setMusicEnabled(next);
    persist({ musicEnabled: next });
    soundManager.play('click');
  };

  const handleAnimationToggle = (next: boolean) => {
    setAnimationsEnabled(next);
    persist({ animationsEnabled: next });
    soundManager.play('click');
  };

  const handleReduceMotion = (next: boolean) => {
    setReduceMotion(next);
    persist({ reduceMotion: next });
    soundManager.play('click');
  };

  const handleHighContrastToggle = (next: boolean) => {
    setHighContrastMode(next);
    persist({ highContrastMode: next });
    soundManager.play('click');
  };

  const handleUIDensityChange = (next: 'compact'|'comfortable') => {
    setUiDensity(next);
    persist({ uiDensity: next });
    soundManager.play('click');
  };

  const handleShowShortcutsToggle = (next: boolean) => {
    setShowShortcuts(next);
    persist({ showShortcuts: next });
    soundManager.play('click');
  };

  const handleThemeToggle = (next: boolean) => {
    const nextScheme = next ? 'dark' : 'light';
    setColorScheme(nextScheme);
    persist({ preferredTheme: nextScheme });
    soundManager.play('click');
  };

  const handleSaveDefaultUsername = () => {
    const trimmed = defaultUsername.trim();
    persist({ name: trimmed });
    soundManager.play('click');
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="xs">
          {inGame ? <IconPlayerPause size={18} /> : <IconSpeakerphone size={18} />}
          <Text fw={700} size="lg">{inGame ? 'Pause Menu' : 'Settings'}</Text>
        </Group>
      }
      centered
      size="lg"
    >
      <Stack gap="md" py="xs">
        <Accordion defaultValue="audio" variant="contained" radius="md">
          <AudioSettingsSection
            masterVolume={masterVolume}
            musicVolume={musicVolume}
            musicEnabled={musicEnabled}
            sfxEnabled={sfxEnabled}
            onMasterVolumeChange={handleVolumeChange}
            onMusicVolumeChange={handleMusicVolumeChange}
            onMusicToggle={handleMusicToggle}
            onSfxToggle={handleSfxToggle}
          />

          <GameplaySettingsSection
            animationsEnabled={animationsEnabled}
            reduceMotion={reduceMotion}
            highContrastMode={highContrastMode}
            uiDensity={uiDensity}
            showShortcuts={showShortcuts}
            onAnimationsToggle={handleAnimationToggle}
            onReduceMotionToggle={handleReduceMotion}
            onHighContrastToggle={handleHighContrastToggle}
            onUIDensityChange={handleUIDensityChange}
            onShowShortcutsToggle={handleShowShortcutsToggle}
          />

          <HelpSettingsSection />

          <SystemSettingsSection
            colorScheme={colorScheme}
            defaultUsername={defaultUsername}
            setDefaultUsername={setDefaultUsername}
            onThemeToggle={handleThemeToggle}
            onSaveDefaultUsername={handleSaveDefaultUsername}
            inGame={inGame}
            onClose={onClose}
            onLeaveGame={onLeaveGame}
            onReturnToMenu={onReturnToMenu}
          />
        </Accordion>
      </Stack>
    </Modal>
  );
};
