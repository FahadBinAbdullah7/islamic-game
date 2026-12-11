import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useEffect, useRef } from 'react';
import type { Surface } from '@/content/waqtGames';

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

type Players = { ambient: AudioPlayer; meadow: AudioPlayer; steps: AudioPlayer[]; chime: AudioPlayer; complete: AudioPlayer };

/**
 * Sound for a waqt journey: a recorded hardship ambience (fire, storm, wind, crickets) that
 * fades into a meadow of birds as the count nears the end, a real footstep on every
 * dhikr, a chime between dhikr segments and a bell chord at the end. No music.
 */
export function useGameAudio(surface: Surface, enabled: boolean) {
  const p = useRef<Players | null>(null);
  const voice = useRef(0);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false }).catch(() => {});
    const players: Players = {
      ambient: createAudioPlayer(AMBIENT[surface]),
      meadow: createAudioPlayer(MEADOW),
      // one player per recorded step, used in turn: rapid taps overlap and never repeat back to back
      steps: STEPS[STEP_KIND[surface]].map((src) => createAudioPlayer(src)),
      chime: createAudioPlayer(CHIME),
      complete: createAudioPlayer(COMPLETE),
    };
    players.ambient.loop = true;
    players.ambient.volume = 0.8;
    players.meadow.loop = true;
    players.meadow.volume = 0;
    players.steps.forEach((s) => (s.volume = 0.9));
    p.current = players;
    return () => {
      p.current = null;
      const all = [players.ambient, players.meadow, players.chime, players.complete, ...players.steps];
      all.forEach((x) => {
        try {
          x.pause();
          x.remove();
        } catch {
          // already released
        }
      });
    };
  }, [surface]);

  useEffect(() => {
    const x = p.current;
    if (!x) return;
    if (enabled) {
      x.ambient.play();
      x.meadow.play();
    } else {
      x.ambient.pause();
      x.meadow.pause();
    }
  }, [enabled, surface]);

  const play = (pl: AudioPlayer) => {
    pl.seekTo(0).catch(() => {});
    pl.play();
  };

  return {
    /** call with progress 0..1 after each dhikr */
    progress(prog: number) {
      const x = p.current;
      if (!x) return;
      x.ambient.volume = 0.75 * (1 - smooth(0.6, 1, prog)) + 0.05;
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
