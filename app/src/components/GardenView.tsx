import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { GardenItem } from '@/lib/store';

const rand = (i: number) => {
  const x = Math.sin(i * 91.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
};

function Item({ item, i }: { item: GardenItem; i: number }) {
  // place items on a gently sloping meadow, back rows smaller
  const row = rand(i * 3) ;
  const x = 15 + rand(i * 7 + 1) * 350;
  const y = 120 + row * 110;
  const k = 0.55 + row * 0.6;
  const t = `translate(${x} ${y}) scale(${k})`;
  switch (item.kind) {
    case 'tree':
      return (
        <G transform={t}>
          <Rect x={-4} y={-30} width={8} height={30} fill="#6b4a2e" />
          <Circle cx={0} cy={-40} r={18} fill={rand(i) > 0.5 ? '#4f8f3a' : '#3f7f34'} />
        </G>
      );
    case 'flower':
      return (
        <G transform={t}>
          <Path d="M0 0 v-14" stroke="#4f8f3a" strokeWidth={2} />
          <Circle cx={0} cy={-16} r={5} fill={['#f2b33a', '#e45a8a', '#ffffff', '#c79bf2'][i % 4]} />
        </G>
      );
    case 'palm':
      return (
        <G transform={t}>
          <Path d="M0 0 q4 -30 -2 -56" stroke="#7a5636" strokeWidth={6} fill="none" />
          <Path d="M-2 -56 q-24 -6 -34 10 M-2 -56 q24 -6 34 10 M-2 -56 q-14 -18 -28 -14 M-2 -56 q14 -18 28 -14" stroke="#3f8a3a" strokeWidth={5} fill="none" />
        </G>
      );
    case 'lantern':
      return (
        <G transform={t}>
          <Rect x={-1.5} y={-40} width={3} height={40} fill="#2b1d14" />
          <Rect x={-6} y={-52} width={12} height={14} rx={3} fill="#ffcf6b" />
          <Circle cx={0} cy={-45} r={14} fill="#ffcf6b" opacity={0.2} />
        </G>
      );
    case 'bench':
      return (
        <G transform={t}>
          <Rect x={-20} y={-14} width={40} height={5} fill="#8a6644" />
          <Rect x={-20} y={-24} width={40} height={4} fill="#8a6644" />
          <Rect x={-18} y={-10} width={3} height={10} fill="#5a3e28" />
          <Rect x={15} y={-10} width={3} height={10} fill="#5a3e28" />
        </G>
      );
    case 'stream':
      return (
        <G transform={t}>
          <Path d="M-40 0 q20 -10 40 0 t40 0" stroke="#7ec8e3" strokeWidth={7} fill="none" strokeLinecap="round" />
        </G>
      );
    case 'star':
      return (
        <G transform={`translate(${x} ${20 + rand(i) * 60})`}>
          <Path d="M0 -6 L1.8 -1.8 L6 0 L1.8 1.8 L0 6 L-1.8 1.8 L-6 0 L-1.8 -1.8z" fill="#fff6d8" />
        </G>
      );
    case 'crescent':
      return (
        <G transform={`translate(${x} ${30 + rand(i) * 30})`}>
          <Circle r={9} fill="#fff3c4" />
          <Circle cx={4} cy={-3} r={8.5} fill="#8cc6ec" />
        </G>
      );
  }
}

export function GardenView({ items }: { items: GardenItem[] }) {
  const lush = Math.min(1, items.length / 60);
  const ground = lush > 0.5 ? '#5f9b4a' : lush > 0.15 ? '#8a9a52' : '#a08a62';
  // draw sky items first, then ground items by depth
  const indexed = items.map((item, i) => ({ item, i }));
  const sky = indexed.filter((x) => x.item.kind === 'star' || x.item.kind === 'crescent');
  const land = indexed.filter((x) => !(x.item.kind === 'star' || x.item.kind === 'crescent')).sort((a, b) => rand(a.i * 3) - rand(b.i * 3));
  return (
    <Svg width="100%" height="100%" viewBox="0 0 380 240">
      <Defs>
        <LinearGradient id="gsky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#8cc6ec" />
          <Stop offset="1" stopColor="#e7f3f6" />
        </LinearGradient>
      </Defs>
      <Rect width={380} height={240} fill="url(#gsky)" />
      {sky.map(({ item, i }) => <Item key={i} item={item} i={i} />)}
      <Path d="M0 110 q90 -20 190 -6 t190 -4 v140 h-380z" fill={ground} />
      {land.map(({ item, i }) => <Item key={i} item={item} i={i} />)}
    </Svg>
  );
}
