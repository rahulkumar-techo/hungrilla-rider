import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from "expo-audio";

const SOUND_ASSETS = {
  click: require("@/assets/sounds/click.mp3"),
  success: require("@/assets/sounds/success.mp3"),
  error: require("@/assets/sounds/error.mp3"),
  notification: require("@/assets/sounds/notification.mp3"),
  alert: require("@/assets/sounds/alert.wav"),
} as const;

type SoundKey = keyof typeof SOUND_ASSETS;

/**
 * Non-blocking, glitch-free SoundService.
 *
 * Optimizations:
 * 1. Deferred Non-Blocking Preload: Audio mode setup and native player initialization
 *    are deferred to prevent audio thread lockup/glitching during app startup & splash animations.
 * 2. On-Demand Lazy Instantiation: If a sound is triggered before preloading finishes,
 *    it is instantiated smoothly on-the-fly without blocking the UI thread.
 * 3. Safe Replay & Cleanup: Auto-resets playback offset safely to prevent audio clipping.
 */
class SoundService {
  private players = new Map<SoundKey, AudioPlayer>();
  private isAudioModeConfigured = false;
  private loadPromise: Promise<void> | null = null;
  private muted = false;

  /**
   * Initializes audio mode and preloads sound players asynchronously.
   * Safe to call multiple times — non-blocking to prevent startup frame drops.
   */
  async load(): Promise<void> {
    if (this.loadPromise) return this.loadPromise;

    this.loadPromise = (async () => {
      try {
        await this.configureAudioMode();

        // Stagger player creation across microtasks so we never freeze the native audio thread
        setTimeout(() => {
          for (const key of Object.keys(SOUND_ASSETS) as SoundKey[]) {
            this.getOrCreatePlayer(key);
          }
        }, 300);
      } catch (e) {
        console.warn("SoundService: failed to configure audio mode", e);
      }
    })();

    return this.loadPromise;
  }

  private async configureAudioMode() {
    if (this.isAudioModeConfigured) return;
    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: false,
      });
      this.isAudioModeConfigured = true;
    } catch (e) {
      console.warn("SoundService: setAudioModeAsync warning:", e);
    }
  }

  private getOrCreatePlayer(key: SoundKey): AudioPlayer | null {
    if (this.players.has(key)) {
      return this.players.get(key) ?? null;
    }

    try {
      const asset = SOUND_ASSETS[key];
      if (!asset) return null;

      const player = createAudioPlayer(asset);
      this.players.set(key, player);
      return player;
    } catch (e) {
      console.warn(`SoundService: failed to instantiate player for "${key}"`, e);
      return null;
    }
  }

  /** Mute/unmute sounds */
  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stop();
    }
  }

  isMuted() {
    return this.muted;
  }

  private play(key: SoundKey) {
    if (this.muted) return;

    try {
      const player = this.getOrCreatePlayer(key);
      if (!player) return;

      player.loop = false;
      player.seekTo(0);
      player.play();
    } catch (e) {
      console.warn(`SoundService: failed to play "${key}"`, e);
    }
  }

  playClick() {
    this.play("click");
  }

  playSuccess() {
    this.play("success");
  }

  playError() {
    this.play("error");
  }

  private lastNotificationTime = 0;

  playNotification() {
    const now = Date.now();
    if (now - this.lastNotificationTime < 800) return;
    this.lastNotificationTime = now;
    this.play("notification");
  }

  playAlert() {
    this.play("alert");
  }

  /**
   * Plays a sound on continuous loop (e.g. incoming delivery broadcast).
   */
  playLoop(key: SoundKey) {
    if (this.muted) return;

    try {
      const player = this.getOrCreatePlayer(key);
      if (!player) return;

      player.loop = true;
      player.seekTo(0);
      player.play();
    } catch (e) {
      console.warn(`SoundService: failed to playLoop "${key}"`, e);
    }
  }

  /**
   * Stops a specific playing sound or all sounds if key is omitted.
   */
  stop(key?: SoundKey) {
    if (key) {
      const player = this.players.get(key);
      if (player) {
        try {
          player.pause();
          player.seekTo(0);
          player.loop = false;
        } catch (e) {
          console.warn(`SoundService: failed to stop "${key}"`, e);
        }
      }
    } else {
      this.players.forEach((player, k) => {
        try {
          player.pause();
          player.seekTo(0);
          player.loop = false;
        } catch (e) {
          console.warn(`SoundService: failed to stop "${k}"`, e);
        }
      });
    }
  }

  /** Call on app teardown to release native audio instances cleanly. */
  release() {
    this.players.forEach((player) => {
      try {
        player.release();
      } catch {
        // already released
      }
    });
    this.players.clear();
    this.loadPromise = null;
    this.isAudioModeConfigured = false;
  }
}

export default new SoundService();