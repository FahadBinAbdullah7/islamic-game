import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { useEffect, useState } from 'react';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

// GLTFLoader decodes the GLB's JSON chunk with TextDecoder; give Hermes a UTF-8 one if it lacks it.
if (typeof globalThis.TextDecoder === 'undefined') {
  class Utf8Decoder {
    decode(input?: ArrayBufferView | ArrayBuffer) {
      if (!input) return '';
      const b = input instanceof ArrayBuffer ? new Uint8Array(input) : new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
      let out = '';
      for (let i = 0; i < b.length; ) {
        const c = b[i++];
        let cp = c;
        if (c >= 0xf0) cp = ((c & 7) << 18) | ((b[i++] & 63) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63);
        else if (c >= 0xe0) cp = ((c & 15) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63);
        else if (c >= 0xc0) cp = ((c & 31) << 6) | (b[i++] & 63);
        out += String.fromCodePoint(cp);
      }
      return out;
    }
  }
  (globalThis as unknown as { TextDecoder: unknown }).TextDecoder = Utf8Decoder;
}

let runner: Promise<GLTF> | null = null;

/**
 * The runner: a faceless mannequin with motion-captured clips
 * (Universal Animation Library by Quaternius, CC0 — see assets/models/CREDITS.md).
 */
function loadRunner() {
  if (!runner)
    runner = (async () => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const asset = Asset.fromModule(require('../../assets/models/runner.glb'));
      await asset.downloadAsync();
      const data = await new File(asset.localUri ?? asset.uri).arrayBuffer();
      return new GLTFLoader().parseAsync(data, '');
    })();
  return runner;
}

/** start loading early (at app start) so scenes that show the figure open with it ready */
export function preloadRunner() {
  loadRunner().catch(() => {});
}

/** null until the model is ready (or if it fails: callers keep their fallback). */
export function useRunnerModel() {
  const [gltf, setGltf] = useState<GLTF | null>(null);
  useEffect(() => {
    let live = true;
    loadRunner()
      .then((g) => live && setGltf(g))
      .catch((e) => console.warn('runner model failed to load', e));
    return () => {
      live = false;
    };
  }, []);
  return gltf;
}
