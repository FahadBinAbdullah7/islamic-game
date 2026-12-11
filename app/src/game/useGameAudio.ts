import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useEffect, useRef } from 'react';
import type { Surface, Theme } from '@/content/waqtGames';

// Recorded ambiences and footsteps (CC0, see assets/sounds/CREDITS.md)
const AMBIENT: Record<Surface, number> = {
  lava: require('../../assets/sounds/amb_lava.m4a'),
  sea: require('../../assets/sounds/amb_storm.m4a'),
  abyss: require('../../assets/sounds/amb_wind.m4a'),
  dusk: require('../../assets/sounds/amb_crickets.m4a'),
  night: require('../../assets/sounds/amb_night.m4a'),
  desert: require('../../assets/sounds/amb_wind.m4a'),
  river: require('../../assets/sounds/amb_river.m4a'),
  ice: require('../../assets/sounds/amb_ice.m4a'),
};
// the situation on top of the ground: the weather you walk through and what floats in the air
const WEATHER: Record<string, number> = {
  rain: require('../../assets/sounds/amb_storm.m4a'),
  snow: require('../../assets/sounds/amb_ice.m4a'),
  sand: require('../../assets/sounds/amb_wind.m4a'),
};
const AIR: Record<string, number> = {
  embers: require('../../assets/sounds/amb_lava.m4a'),
  fireflies: require('../../assets/sounds/amb_crickets.m4a'),
};

/** the ambience layers for a world: ground, then weather, then air — each sound once */
function layersFor(theme: Pick<Theme, 'surface' | 'weather' | 'particles'>): { src: number; vol: number }[] {
  const out: { src: number; vol: number }[] = [{ src: AMBIENT[theme.surface], vol: 0.9 }];
  const add = (src: number | undefined, vol: number) => {
    if (src !== undefined && !out.some((x) => x.src === src)) out.push({ src, vol });
  };
  add(theme.weather ? WEATHER[theme.weather] : undefined, 0.7);
  add(AIR[theme.particles], 0.5);
  return out;
}

const MEADOW = require('../../assets/sounds/meadow.m4a');
const STEPS = {
  stone: [require('../../assets/sounds/step_stone_1.m4a'), require('../../assets/sounds/step_stone_2.m4a'), require('../../assets/sounds/step_stone_3.m4a')],
  wood: [require('../../assets/sounds/step_wood_1.m4a'), require('../../assets/sounds/step_wood_2.m4a'), require('../../assets/sounds/step_wood_3.m4a')],
  soft: [require('../../assets/sounds/step_soft_1.m4a'), require('../../assets/sounds/step_soft_2.m4a'), require('../../assets/sounds/step_soft_3.m4a')],
};
const STEP_KIND: Record<Surface, keyof typeof STEPS> = { lava: 'stone', abyss: 'stone', dusk: 'stone', sea: 'wood', night: 'soft', desert: 'soft', river: 'stone', ice: 'stone' };
const CHIME = require('../../assets/sounds/chime.wav');
const COMPLETE = require('../../assets/sounds/complete.wav');

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Players = { ambient: AudioPlayer[]; levels: number[]; meadow: AudioPlayer; steps: AudioPlayer[]; chime: AudioPlayer; complete: AudioPlayer };

/**
 * Sound for a waqt journey: a recorded hardship ambience (fire, storm, wind, crickets) that
 * fades into a meadow of birds as the count nears the end, a real footstep on every
 * dhikr, a chime between dhikr segments and a bell chord at the end. No music.
 */
export function useGameAudio(theme: Pick<Theme, 'surface' | 'weather' | 'particles'>, enabled: boolean) {
  const { surface, weather, particles } = theme;
  const p = useRef<Players | null>(null);
  const voice = useRef(0);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false }).catch(() => {});
    const layers = layersFor({ surface, weather, particles });
    const players: Players = {
      ambient: layers.map((x) => createAudioPlayer(x.src)),
      levels: layers.map((x) => x.vol),
      meadow: createAudioPlayer(MEADOW),
      // one player per recorded step, used in turn: rapid taps overlap and never repeat back to back
      steps: STEPS[STEP_KIND[surface]].map((src) => createAudioPlayer(src)),
      chime: createAudioPlayer(CHIME),
      complete: createAudioPlayer(COMPLETE),
    };
    players.ambient.forEach((a, k) => {
      a.loop = true;
      a.volume = players.levels[k];
    });
    players.meadow.loop = true;
    players.meadow.volume = 0;
    players.steps.forEach((s) => (s.volume = 0.9));
    p.current = players;
    return () => {
      p.current = null;
      const all = [...players.ambient, players.meadow, players.chime, players.complete, ...players.steps];
      all.forEach((x) => {
        try {
          x.pause();
          x.remove();
        } catch {
          // already released
        }
      });
    };
  }, [surface, weather, particles]);

  useEffect(() => {
    const x = p.current;
    if (!x) return;
    if (enabled) {
      // start each loop as soon as its file is ready (playing before it loads does nothing)
      const start = (pl: AudioPlayer) => {
        if (pl.isLoaded) return pl.play();
        const sub = pl.addListener('playbackStatusUpdate', (st) => {
          if (!st.isLoaded) return;
          sub.remove();
          if (p.current === x) pl.play();
        });
      };
      x.ambient.forEach(start);
      start(x.meadow);
    } else {
      x.ambient.forEach((a) => a.pause());
      x.meadow.pause();
    }
  }, [enabled, surface, weather, particles]);

  const play = (pl: AudioPlayer) => {
    pl.seekTo(0).catch(() => {});
    pl.play();
  };

  return {
    /** call with progress 0..1 after each dhikr */
    progress(prog: number) {
      const x = p.current;
      if (!x) return;
      const calm = 1 - smooth(0.6, 1, prog);
      x.ambient.forEach((a, k) => (a.volume = x.levels[k] * calm + 0.04));
      x.meadow.volume = 0.7 * smooth(0.55, 1, prog);
    },
    step() {
      const x = p.current;
      if (!x || !enabled) return;
      const s = x.steps[voice.current++ % x.steps.length];
      s.volume = 0.75 + Math.random() * 0.25;
      play(s);
    },
    chime() {
      const x = p.current;
      if (x && enabled) play(x.chime);
    },
    complete() {
      const x = p.current;
      if (x && enabled) play(x.complete);
    },
  };
}
