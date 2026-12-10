import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { ArtKind, TimeOfDay } from '@/content/scenes';

const SKY: Record<TimeOfDay, [string, string, string]> = {
  dawn: ['#1c2440', '#5a5a86', '#f0a77a'],
  morning: ['#7fb6e0', '#b9dcf0', '#fbe7c4'],
  day: ['#4f9fd8', '#8cc6ec', '#d8eef8'],
  sunset: ['#2c1d44', '#b0506a', '#f4a35c'],
  night: ['#03060f', '#0b1530', '#1d2a55'],
};

const ink = '#1d1a22';
const warm = '#f3d9a4';

function Motif({ kind }: { kind: ArtKind }) {
  switch (kind) {
    case 'bed':
      return (
        <G>
          <Rect x={230} y={60} width={90} height={70} rx={6} fill="#2b3a5a" stroke="#c9b48a" strokeWidth={3} />
          <Path d="M232 128 L318 62" stroke="#c9b48a" strokeWidth={2} />
          <Rect x={50} y={170} width={230} height={40} rx={10} fill="#e8e1d2" />
          <Rect x={50} y={150} width={60} height={26} rx={10} fill="#ffffff" />
          <Rect x={110} y={160} width={170} height={30} rx={12} fill="#7d9bc4" />
          <Rect x={50} y={205} width={230} height={14} fill="#6b4a2e" />
        </G>
      );
    case 'door':
      return (
        <G>
          <Rect x={130} y={60} width={110} height={170} rx={4} fill="#7a5636" />
          <Rect x={142} y={74} width={86} height={66} rx={3} fill="#8a6644" />
          <Rect x={142} y={150} width={86} height={66} rx={3} fill="#8a6644" />
          <Circle cx={226} cy={150} r={5} fill={warm} />
        </G>
      );
    case 'water':
      return (
        <G>
          <Rect x={80} y={170} width={220} height={30} rx={14} fill="#dfe8ea" />
          <Path d="M180 70 h50 v14 h-30 v24 h-20z" fill="#b8c2c6" />
          {[0, 1, 2, 3].map((k) => (
            <Path key={k} d={`M${188 + k * 3} ${120 + k * 14} q4 8 0 12 q-4 -4 0 -12z`} fill="#8fd0ff" />
          ))}
          <Ellipse cx={190} cy={178} rx={50} ry={7} fill="#8fd0ff" opacity={0.6} />
        </G>
      );
    case 'clothes':
      return (
        <G>
          <Path d="M140 70 l30 -14 h40 l30 14 l26 40 l-24 12 l-12 -18 v110 h-80 v-110 l-12 18 l-24 -12z" fill="#e9e4d8" stroke="#c9c0ad" strokeWidth={2} />
          <Path d="M175 56 q15 20 30 0" stroke="#c9c0ad" strokeWidth={3} fill="none" />
        </G>
      );
    case 'mirror':
      return (
        <G>
          <Ellipse cx={190} cy={130} rx={70} ry={92} fill="#c9a86a" />
          <Ellipse cx={190} cy={130} rx={60} ry={82} fill="#bcd8e6" />
          <Path d="M150 90 l30 -30 M160 120 l50 -50" stroke="#ffffff" strokeWidth={6} opacity={0.5} strokeLinecap="round" />
        </G>
      );
    case 'street':
      return (
        <G>
          <Rect x={20} y={80} width={80} height={130} fill="#c9a483" />
          <Rect x={270} y={60} width={100} height={150} fill="#b98d6a" />
          {[0, 1, 2].map((k) => (
            <Rect key={k} x={35 + (k % 2) * 34} y={95 + k * 34} width={20} height={22} fill={warm} opacity={0.8} />
          ))}
          <Path d="M100 230 L160 150 h60 L280 230z" fill="#5d5f66" />
          <Path d="M188 160 v12 M188 185 v16 M188 214 v14" stroke="#e8e1d2" strokeWidth={4} />
          <Circle cx={190} cy={70} r={18} fill="#ffe7a8" />
        </G>
      );
    case 'bus':
      return (
        <G>
          <Rect x={60} y={100} width={260} height={90} rx={16} fill="#3f8a6a" />
          {[0, 1, 2, 3, 4].map((k) => (
            <Rect key={k} x={78 + k * 46} y={114} width={36} height={30} rx={4} fill="#cfe8f0" />
          ))}
          <Circle cx={110} cy={194} r={16} fill={ink} />
          <Circle cx={270} cy={194} r={16} fill={ink} />
          <Rect x={40} y={208} width={300} height={8} fill="#5d5f66" />
        </G>
      );
    case 'market':
      return (
        <G>
          {[0, 1, 2].map((k) => (
            <G key={k} transform={`translate(${30 + k * 112} 90)`}>
              <Path d="M0 30 L50 0 L100 30z" fill={['#c4553a', '#3f7f9a', '#d49a2a'][k]} />
              <Rect x={6} y={30} width={88} height={70} fill="#d8c6a2" />
              {[0, 1, 2].map((j) => (
                <Circle key={j} cx={24 + j * 26} cy={60} r={9} fill={['#e45a3a', '#f2b33a', '#7fb64a'][(j + k) % 3]} />
              ))}
            </G>
          ))}
        </G>
      );
    case 'meal':
      return (
        <G>
          <Ellipse cx={190} cy={170} rx={130} ry={40} fill="#e9dcc0" />
          <Ellipse cx={190} cy={160} rx={70} ry={22} fill="#ffffff" />
          <Ellipse cx={170} cy={154} rx={30} ry={10} fill="#e9e0c8" />
          <Ellipse cx={212} cy={156} rx={18} ry={8} fill="#c4772a" />
          <Rect x={290} y={120} width={22} height={40} rx={4} fill="#bde0f0" opacity={0.9} />
        </G>
      );
    case 'home':
      return (
        <G>
          <Path d="M90 120 L190 50 L290 120z" fill="#8a4a3a" />
          <Rect x={110} y={120} width={160} height={100} fill="#e6d4b2" />
          <Rect x={172} y={160} width={36} height={60} fill="#7a5636" />
          <Rect x={124} y={140} width={30} height={26} fill={warm} />
          <Rect x={226} y={140} width={30} height={26} fill={warm} />
        </G>
      );
    case 'moon':
      return (
        <G>
          <Circle cx={260} cy={70} r={30} fill="#fff3c4" />
          <Circle cx={274} cy={62} r={28} fill="#0b1530" />
          <Rect x={40} y={180} width={300} height={40} rx={10} fill="#2b3a5a" />
          <Rect x={40} y={166} width={70} height={22} rx={10} fill="#d9d4c8" />
        </G>
      );
    case 'mosque':
      return (
        <G>
          <Rect x={110} y={130} width={160} height={90} fill="#efe7d6" />
          <Path d="M130 130 q60 -90 120 0z" fill="#d9c79c" />
          <Rect x={70} y={70} width={22} height={150} fill="#efe7d6" />
          <Path d="M66 72 l15 -26 l15 26z" fill="#d9c79c" />
          <Rect x={288} y={70} width={22} height={150} fill="#efe7d6" />
          <Path d="M284 72 l15 -26 l15 26z" fill="#d9c79c" />
          <Path d="M172 220 v-40 q18 -24 36 0 v40z" fill="#7a5636" />
        </G>
      );
    case 'lantern':
      return (
        <G>
          <Path d="M190 40 v20" stroke={ink} strokeWidth={3} />
          <Path d="M160 60 h60 l-10 20 h-40z" fill="#8a6a2a" />
          <Rect x={162} y={80} width={56} height={80} rx={8} fill="#ffcf6b" opacity={0.95} />
          <Path d="M162 160 h56 l-10 18 h-36z" fill="#8a6a2a" />
          <Circle cx={190} cy={120} r={60} fill="#ffcf6b" opacity={0.15} />
        </G>
      );
    case 'dates':
      return (
        <G>
          <Ellipse cx={190} cy={180} rx={100} ry={26} fill="#c9a26a" />
          {[0, 1, 2, 3, 4].map((k) => (
            <Ellipse key={k} cx={140 + k * 25} cy={168 - (k % 2) * 6} rx={13} ry={8} fill="#5a2a1a" />
          ))}
          <Rect x={276} y={110} width={30} height={60} rx={6} fill="#cfe8f0" opacity={0.9} />
        </G>
      );
    case 'stars':
      return (
        <G>
          {Array.from({ length: 28 }, (_, k) => (
            <Circle key={k} cx={(k * 97) % 360 + 10} cy={(k * 53) % 150 + 10} r={(k % 3) + 1} fill="#fff6d8" />
          ))}
          <Path d="M0 220 q100 -40 190 -10 t190 -10 v40 h-380z" fill="#0a0f1e" />
        </G>
      );
    case 'mountain':
      return (
        <G>
          <Path d="M0 230 L120 90 L200 170 L260 110 L380 230z" fill="#a08566" />
          <Path d="M120 90 L140 114 L100 114z" fill="#f2ead8" />
          <Path d="M0 230 h380 v10 h-380z" fill="#c9b48a" />
        </G>
      );
    case 'crescent':
      return (
        <G>
          <Circle cx={250} cy={80} r={22} fill="#fff3c4" />
          <Circle cx={260} cy={74} r={21} fill="#7a3d5a" />
          <Path d="M0 220 q120 -30 200 -10 t180 -6 v36 h-380z" fill="#1c1324" />
        </G>
      );
    case 'gift':
      return (
        <G>
          <Rect x={130} y={120} width={120} height={90} rx={6} fill="#3f7f9a" />
          <Rect x={182} y={120} width={16} height={90} fill="#e8c27a" />
          <Rect x={124} y={104} width={132} height={22} rx={4} fill="#4f93ae" />
          <Path d="M190 104 q-30 -30 -40 0 M190 104 q30 -30 40 0" stroke="#e8c27a" strokeWidth={6} fill="none" />
        </G>
      );
    case 'sea':
      return (
        <G>
          <Path d="M0 120 q60 -40 120 0 v120 h-120z" fill="#2f6f8a" />
          <Path d="M380 120 q-60 -40 -120 0 v120 h120z" fill="#2f6f8a" />
          <Path d="M120 240 L160 120 h60 L260 240z" fill="#e2cf98" />
        </G>
      );
  }
}

export function SceneArt({ kind, time }: { kind: ArtKind; time: TimeOfDay }) {
  const [a, b, c] = SKY[time];
  return (
    <Svg width="100%" height="100%" viewBox="0 0 380 240" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={a} />
          <Stop offset="0.6" stopColor={b} />
          <Stop offset="1" stopColor={c} />
        </LinearGradient>
      </Defs>
      <Rect width={380} height={240} fill="url(#sky)" />
      <Motif kind={kind} />
    </Svg>
  );
}
