import { SOUND_URLS } from '../constants/sounds';
type SoundType =
  | 'click'
  | 'play_card'
  | 'world_event'
  | 'victory'
  | 'collapse'
  | 'trade'
  | 'milestone'
  | 'join'
  | 'start'
  | 'chat_send'
  | 'chat_receive'
  | 'player_join'
  | 'player_leave'
  | 'ready'
  | 'unready'
  | 'error'
  | 'phase'
  | 'notification';

class SoundManager {
  private static instance: SoundManager;
  private sounds: Record<string, HTMLAudioElement> = {};
  private sfxVolume: number = 0.5;
  private bgmVolume: number = 0.3;
  private muted: boolean = false;
  private sfxEnabled: boolean = true;
  private musicEnabled: boolean = true;
  private bgm: HTMLAudioElement | null = null;

  private constructor() {
    this.loadSound('click', SOUND_URLS.CLICK);
    this.loadSound('play_card', SOUND_URLS.PLAY_CARD);
    this.loadSound('world_event', SOUND_URLS.WORLD_EVENT);
    this.loadSound('victory', SOUND_URLS.VICTORY);
    this.loadSound('trade', SOUND_URLS.TRADE);
    this.loadSound('milestone', SOUND_URLS.MILESTONE);
    this.loadSound('join', SOUND_URLS.JOIN);
    this.loadSound('start', SOUND_URLS.START);
    this.loadSound('chat_send', SOUND_URLS.CHAT_SEND);
    this.loadSound('chat_receive', SOUND_URLS.CHAT_RECEIVE);
    this.loadSound('player_join', SOUND_URLS.PLAYER_JOIN);
    this.loadSound('player_leave', SOUND_URLS.PLAYER_LEAVE);
    this.loadSound('ready', SOUND_URLS.READY);
    this.loadSound('unready', SOUND_URLS.UNREADY);
    this.loadSound('error', SOUND_URLS.ERROR);
    this.loadSound('phase', SOUND_URLS.PHASE);
    this.loadSound('notification', SOUND_URLS.NOTIFICATION);
  }

  public static getInstance(): SoundManager {
    if (!SoundManager.instance) {
      SoundManager.instance = new SoundManager();
    }
    return SoundManager.instance;
  }

  private loadSound(key: string, url: string) {
    const audio = new Audio(url);
    audio.preload = 'auto';
    this.sounds[key] = audio;
  }

  public play(type: SoundType) {
    if (this.muted || !this.sfxEnabled) return;
    const sound = this.sounds[type];
    if (sound) {
      sound.volume = this.sfxVolume;
      sound.currentTime = 0;
      sound.play().catch(e => console.warn('Sound play failed', e));
    }
  }

  public playMusic(url: string) {
    if (this.bgm) {
      this.bgm.pause();
    }
    this.bgm = new Audio(url);
    this.bgm.loop = true;
    this.bgm.volume = this.bgmVolume;
    if (!this.muted && this.musicEnabled) {
      this.bgm.play().catch(e => console.warn('BGM play failed', e));
    }
  }

  public stopMusic() {
    if (this.bgm) {
      this.bgm.pause();
      this.bgm = null;
    }
  }

  public setVolume(val: number) {
    this.sfxVolume = Math.max(0, Math.min(1, val));
  }

  public setMusicVolume(val: number) {
    this.bgmVolume = Math.max(0, Math.min(1, val));
    if (this.bgm) {
      this.bgm.volume = this.bgmVolume;
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (this.bgm) {
      if (enabled && !this.muted) {
        this.bgm.play().catch(e => console.warn('BGM resume failed', e));
      } else {
        this.bgm.pause();
      }
    }
  }

  public getVolume() { return this.sfxVolume; }
  public getMusicVolume() { return this.bgmVolume; }
  public isSfxEnabled() { return this.sfxEnabled; }
  public isMusicEnabled() { return this.musicEnabled; }

  public toggleMute() {
    this.muted = !this.muted;
    if (this.bgm) {
      if (this.muted) this.bgm.pause();
      else this.bgm.play().catch(e => console.warn('BGM resume failed', e));
    }
    return this.muted;
  }

  public isMuted() { return this.muted; }
}

export const soundManager = SoundManager.getInstance();
