export interface Profile {
  name: string;
  color: string;
  volume: number;
  muted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  animationsEnabled: boolean;
  reduceMotion: boolean;
  preferredTheme: 'light' | 'dark';
  highContrastMode: boolean;
  uiDensity: 'compact' | 'comfortable';
  showShortcuts: boolean;
}

const DEFAULT_PROFILE: Profile = {
  name: '',
  color: '#' + Math.floor(Math.random()*16777215).toString(16),
  volume: 0.5,
  muted: false,
  musicEnabled: true,
  sfxEnabled: true,
  musicVolume: 0.3,
  animationsEnabled: true,
  reduceMotion: false,
  preferredTheme: 'dark',
  highContrastMode: false,
  uiDensity: 'comfortable',
  showShortcuts: true,
};

class ProfileManager {
  private key = 'antigravity_profile';

  public getProfile(): Profile {
    const data = localStorage.getItem(this.key);
    if (!data) return { ...DEFAULT_PROFILE };
    try {
      return { ...DEFAULT_PROFILE, ...JSON.parse(data) };
    } catch {
      return { ...DEFAULT_PROFILE };
    }
  }

  public updateProfile(updates: Partial<Profile>) {
    const current = this.getProfile();
    const updated = { ...current, ...updates };
    localStorage.setItem(this.key, JSON.stringify(updated));
    return updated;
  }

  public getName() { return this.getProfile().name; }
  public getColor() { return this.getProfile().color; }
  public getVolume() { return this.getProfile().volume; }
  public getMusicVolume() { return this.getProfile().musicVolume; }
  public isMusicEnabled() { return this.getProfile().musicEnabled; }
  public isSfxEnabled() { return this.getProfile().sfxEnabled; }
  public isAnimationsEnabled() { return this.getProfile().animationsEnabled; }
  public prefersReducedMotion() { return this.getProfile().reduceMotion; }
  public getPreferredTheme() { return this.getProfile().preferredTheme; }
  public isMuted() { return this.getProfile().muted; }
  public isHighContrastEnabled() { return this.getProfile().highContrastMode; }
  public getUIDensity() { return this.getProfile().uiDensity; }
  public isShowShortcutsEnabled() { return this.getProfile().showShortcuts; }
}

export const profileManager = new ProfileManager();
