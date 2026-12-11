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

export function Motif({ kind }: { kind: ArtKind }) {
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
    case 'office':
      return (
        <G>
          {/* wall clock */}
          <Circle cx={90} cy={60} r={20} fill="#f4efe4" stroke="#6b4a2e" strokeWidth={3} />
          <Path d="M90 60 v-12 M90 60 h9" stroke={ink} strokeWidth={2.5} strokeLinecap="round" />
          {/* desk */}
          <Rect x={150} y={150} width={200} height={12} rx={3} fill="#8a6040" />
          <Rect x={160} y={162} width={10} height={64} fill="#6b4a2e" />
          <Rect x={330} y={162} width={10} height={64} fill="#6b4a2e" />
          <Rect x={268} y={162} width={60} height={40} rx={3} fill="#7a5636" />
          {/* laptop */}
          <Path d="M210 148 l8 -50 h76 l-8 50z" fill="#2c3440" />
          <Path d="M214 144 l7 -42 h68 l-7 42z" fill="#8fd0ff" opacity={0.85} />
          <Path d="M200 150 h96 v4 h-96z" fill="#3c4450" />
          {/* mug and plant */}
          <Rect x={306} y={128} width={16} height={22} rx={3} fill="#e8c27a" />
          <Path d="M322 134 q8 4 0 10" stroke="#e8c27a" strokeWidth={3} fill="none" />
          <Rect x={164} y={128} width={18} height={22} rx={3} fill="#b0623a" />
          <Path d="M173 128 q-14 -20 -4 -34 M173 128 q2 -24 14 -30 M173 128 q-4 -16 -16 -18" stroke="#5f9a4a" strokeWidth={5} fill="none" strokeLinecap="round" />
          {/* chair */}
          <Rect x={120} y={150} width={44} height={10} rx={4} fill="#3a3f4a" />
          <Rect x={124} y={110} width={10} height={44} rx={4} fill="#3a3f4a" />
          <Rect x={138} y={160} width={6} height={64} fill="#2b2f38" />
        </G>
      );
    case 'school':
      return (
        <G>
          <Rect x={60} y={30} width={260} height={112} rx={4} fill="#8a6040" />
          <Rect x={68} y={38} width={244} height={96} fill="#2f4a3c" />
          <Path d="M90 64 q20 -14 40 0 t40 0" stroke="#e9f0e6" strokeWidth={3} fill="none" opacity={0.85} />
          <Path d="M90 90 h70 M90 108 h110 M230 60 l20 40 l20 -40" stroke="#e9f0e6" strokeWidth={3} opacity={0.75} strokeLinecap="round" />
          <Rect x={92} y={138} width={30} height={5} fill="#f4efe4" />
          {[0, 1].map((k) => (
            <G key={k} transform={`translate(${150 + k * 110} 0)`}>
              <Rect x={0} y={176} width={84} height={10} rx={3} fill="#c9a26a" />
              <Rect x={6} y={186} width={8} height={40} fill="#8a6040" />
              <Rect x={70} y={186} width={8} height={40} fill="#8a6040" />
              <Rect x={18} y={166} width={30} height={10} rx={2} fill={k ? '#c4553a' : '#3f7f9a'} />
              <Rect x={22} y={160} width={26} height={6} rx={2} fill="#e8c27a" />
            </G>
          ))}
        </G>
      );
    case 'family':
      return (
        <G>
          {/* framed calligraphy */}
          <Rect x={150} y={36} width={90} height={56} rx={3} fill="#6b4a2e" />
          <Rect x={156} y={42} width={78} height={44} fill="#f4efe4" />
          <Path d="M170 70 q12 -18 24 0 q10 10 22 -6" stroke="#2f6f5a" strokeWidth={3} fill="none" />
          {/* sofa */}
          <Rect x={150} y={140} width={190} height={50} rx={14} fill="#5f8a7a" />
          <Rect x={150} y={118} width={190} height={40} rx={14} fill="#6f9a8a" />
          <Rect x={140} y={140} width={26} height={60} rx={10} fill="#527a6c" />
          <Rect x={324} y={140} width={26} height={60} rx={10} fill="#527a6c" />
          <Rect x={190} y={126} width={36} height={26} rx={8} fill="#e8c27a" />
          {/* rug, broom and basket */}
          <Ellipse cx={210} cy={226} rx={150} ry={12} fill="#b0623a" opacity={0.7} />
          <Path d="M96 80 l10 130" stroke="#8a6040" strokeWidth={5} strokeLinecap="round" />
          <Path d="M98 206 l-12 22 h40 l-14 -24z" fill="#d9b46a" />
          <Path d="M30 180 h56 l-6 44 h-44z" fill="#c9a26a" />
          <Path d="M36 176 q22 -14 44 0" stroke="#f4efe4" strokeWidth={8} fill="none" />
        </G>
      );
    case 'masjid_in':
      return (
        <G>
          {/* mihrab */}
          <Path d="M140 226 v-120 q50 -90 100 0 v120z" fill="#d9c79c" />
          <Path d="M156 226 v-112 q34 -66 68 0 v112z" fill="#2f6f8a" />
          <Path d="M168 226 v-104 q22 -46 44 0 v104z" fill="#e8c27a" opacity={0.25} />
          <Path d="M140 106 h100" stroke="#e8c27a" strokeWidth={4} />
          {/* minbar */}
          <Path d="M270 226 v-30 h20 v-24 h20 v-24 h20 v78z" fill="#8a6040" />
          <Path d="M330 148 v-26" stroke="#8a6040" strokeWidth={4} />
          {/* hanging lamps */}
          {[60, 190, 320].map((x, k) => (
            <G key={k}>
              <Path d={`M${x} 0 v${36 + (k % 2) * 14}`} stroke="#8a6a2a" strokeWidth={2} />
              <Path d={`M${x - 12} ${36 + (k % 2) * 14} h24 l-6 18 h-12z`} fill="#ffcf6b" />
              <Circle cx={x} cy={46 + (k % 2) * 14} r={26} fill="#ffcf6b" opacity={0.16} />
            </G>
          ))}
          {/* prayer rows on the carpet */}
          {[0, 1, 2].map((k) => (
            <Rect key={k} x={0} y={206 + k * 10} width={380} height={4} fill="#7a1f2a" opacity={0.6} />
          ))}
        </G>
      );
    case 'sickbed':
      return (
        <G>
          <Rect x={150} y={160} width={200} height={40} rx={8} fill="#e8e1d2" />
          <Rect x={150} y={196} width={200} height={10} fill="#6b4a2e" />
          <Rect x={340} y={130} width={12} height={96} rx={4} fill="#6b4a2e" />
          <Rect x={150} y={150} width={60} height={24} rx={10} fill="#ffffff" />
          {/* friend resting (faceless) */}
          <Circle cx={186} cy={146} r={16} fill="#c99a72" />
          <Path d="M202 156 q60 -20 130 0 v14 h-130z" fill="#9ab0d0" />
          {/* bedside table, flowers and a cup */}
          <Rect x={60} y={168} width={70} height={58} rx={4} fill="#8a6040" />
          <Rect x={80} y={140} width={18} height={28} rx={6} fill="#cfe8f0" opacity={0.9} />
          {[0, 1, 2].map((k) => (
            <G key={k}>
              <Path d={`M89 142 q${-14 + k * 14} -20 ${-10 + k * 10} -34`} stroke="#5f9a4a" strokeWidth={3} fill="none" />
              <Circle cx={79 + k * 10} cy={106 + (k % 2) * 6} r={7} fill={['#e45a7a', '#f2b33a', '#e47a5a'][k]} />
            </G>
          ))}
          <Rect x={106} y={154} width={16} height={14} rx={3} fill="#f4efe4" />
        </G>
      );
    case 'graveyard':
      return (
        <G>
          <Path d="M0 226 q190 -12 380 0 v14 h-380z" fill="#5a7a4a" />
          {/* low wall and a tree */}
          <Rect x={0} y={196} width={380} height={10} fill="#9a8a72" opacity={0.7} />
          <Rect x={318} y={120} width={10} height={100} fill="#5a4030" />
          <Circle cx={323} cy={112} r={34} fill="#4a7040" />
          {/* plain mounds with simple upright stones */}
          {[[70, 0.9], [150, 1], [232, 0.85]].map(([x, k], i) => (
            <G key={i}>
              <Path d={`M${x - 34 * k} 222 q${34 * k} ${-22 * k} ${68 * k} 0z`} fill="#7a6a52" />
              <Rect x={x - 4} y={222 - 34 * k} width={8} height={18 * k} rx={2} fill="#c8c0b0" />
            </G>
          ))}
        </G>
      );
    case 'park':
      return (
        <G>
          <Path d="M0 226 q190 -16 380 0 v14 h-380z" fill="#4f8a44" />
          {[[60, 120, 44], [300, 110, 52], [200, 140, 30]].map(([x, y, r], k) => (
            <G key={k}>
              <Rect x={x - 6} y={y} width={12} height={226 - y} fill="#6b4a2e" />
              <Circle cx={x} cy={y - r * 0.3} r={r} fill={k === 2 ? '#5f9a4a' : '#4a8a40'} />
              <Circle cx={x - r * 0.5} cy={y + r * 0.1} r={r * 0.7} fill="#3f7a38" />
            </G>
          ))}
          {/* bench */}
          <Rect x={130} y={190} width={90} height={8} rx={3} fill="#8a6040" />
          <Rect x={130} y={174} width={90} height={6} rx={3} fill="#8a6040" />
          <Rect x={138} y={198} width={6} height={26} fill="#4a3a2a" />
          <Rect x={206} y={198} width={6} height={26} fill="#4a3a2a" />
          {/* lamp post */}
          <Rect x={248} y={110} width={5} height={116} fill="#2b2f38" />
          <Circle cx={250} cy={106} r={9} fill="#ffe7a8" />
        </G>
      );
    case 'friends':
      return (
        <G>
          <Ellipse cx={200} cy={222} rx={160} ry={14} fill="#3f7f9a" opacity={0.5} />
          {/* low table with tea */}
          <Rect x={150} y={184} width={110} height={10} rx={4} fill="#8a6040" />
          <Rect x={160} y={194} width={8} height={28} fill="#6b4a2e" />
          <Rect x={242} y={194} width={8} height={28} fill="#6b4a2e" />
          <Path d="M184 184 q0 -26 22 -26 q22 0 22 26z" fill="#c4553a" />
          <Path d="M228 172 l14 -8" stroke="#c4553a" strokeWidth={4} strokeLinecap="round" />
          <Rect x={162} y={174} width={12} height={10} rx={2} fill="#f4efe4" />
          <Rect x={238} y={174} width={12} height={10} rx={2} fill="#f4efe4" />
          {/* two friends sitting (faceless) */}
          {[[296, '#d9cfbf', '#c4a888'], [352, '#9ab0d0', '#b98a66']].map(([x, robe, skin], k) => (
            <G key={k}>
              <Rect x={(x as number) - 22} y={196} width={44} height={22} rx={10} fill={robe as string} />
              <Path d={`M${(x as number) - 18} 200 q18 -60 36 0z`} fill={robe as string} />
              <Circle cx={x as number} cy={142} r={14} fill={skin as string} />
              <Path d={`M${(x as number) - 14} 138 q14 -14 28 0z`} fill="#ffffff" />
            </G>
          ))}
          <Rect x={260} y={210} width={120} height={14} rx={7} fill="#c9a26a" />
        </G>
      );
    case 'relatives':
      return (
        <G>
          <Path d="M70 120 L190 46 L310 120z" fill="#5a3a3a" />
          <Rect x={92} y={120} width={196} height={106} fill="#d9c7a2" />
          <Rect x={108} y={140} width={40} height={34} fill="#ffcf6b" />
          <Rect x={232} y={140} width={40} height={34} fill="#ffcf6b" />
          <Path d="M128 140 v34 M108 157 h40 M252 140 v34 M232 157 h40" stroke="#8a6040" strokeWidth={3} />
          {/* open door spilling light */}
          <Rect x={170} y={160} width={40} height={66} fill="#ffe7a8" />
          <Path d="M210 160 l16 6 v60 l-16 0z" fill="#7a5636" />
          <Path d="M170 226 h40 l40 14 h-120z" fill="#ffe7a8" opacity={0.45} />
          {/* string lights */}
          <Path d="M70 120 q60 18 120 0 q60 18 120 0" stroke="#3a2a20" strokeWidth={1.5} fill="none" />
          {Array.from({ length: 11 }, (_, k) => (
            <Circle key={k} cx={80 + k * 22} cy={124 + Math.sin((k / 10) * Math.PI * 2) * 4 + 4} r={3.5} fill={['#ffcf6b', '#ff9a7a', '#9fe0ff'][k % 3]} />
          ))}
          <Rect x={50} y={196} width={26} height={30} rx={4} fill="#8a5a3a" />
          <Circle cx={63} cy={186} r={16} fill="#3f7a38" />
          <Rect x={304} y={196} width={26} height={30} rx={4} fill="#8a5a3a" />
          <Circle cx={317} cy={186} r={16} fill="#3f7a38" />
        </G>
      );
    case 'evening':
      return (
        <G>
          <Path d="M0 214 q100 -30 190 -6 t190 -10 v42 h-380z" fill="#3a2234" />
          <Path d="M150 240 q30 -30 40 -60 q10 30 40 60z" fill="#5a3a4a" opacity={0.8} />
          {[[40, 150, 26], [90, 170, 18], [320, 140, 30], [270, 176, 16]].map(([x, y, r], k) => (
            <G key={k}>
              <Rect x={x - 3} y={y} width={6} height={214 - y + 4} fill="#24141f" />
              <Circle cx={x} cy={y - r * 0.4} r={r} fill="#24141f" />
            </G>
          ))}
          {[0, 1, 2].map((k) => (
            <Path key={k} d={`M${200 + k * 34} ${60 + k * 12} q6 -6 12 0 q6 -6 12 0`} stroke="#24141f" strokeWidth={2.5} fill="none" />
          ))}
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
