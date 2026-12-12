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

export function Motif({ kind }: { kind: ArtKind }) {
  switch (kind) {
    case 'bed':
      return (
        <G>
          {/* framed calligraphy over the bed (the room's own window is in the wall behind) */}
          <Rect x={112} y={64} width={96} height={52} rx={3} fill="#6b4a2e" />
          <Rect x={118} y={70} width={84} height={40} fill="#f4efe4" />
          <Path d="M130 96 q10 -16 22 -2 q8 8 18 -8 q6 -8 18 4" stroke="#2f6f5a" strokeWidth={2.6} fill="none" strokeLinecap="round" />
          {/* bed: headboard, mattress, pillow, folded quilt */}
          <Rect x={34} y={118} width={22} height={108} rx={5} fill="#5e3f26" />
          <Rect x={38} y={124} width={14} height={60} rx={3} fill="#7a5434" />
          <Rect x={284} y={150} width={16} height={76} rx={4} fill="#5e3f26" />
          <Rect x={50} y={194} width={240} height={14} rx={3} fill="#6b4a2e" />
          <Rect x={58} y={206} width={8} height={20} fill="#4a321e" />
          <Rect x={276} y={206} width={8} height={20} fill="#4a321e" />
          <Rect x={52} y={168} width={234} height={30} rx={9} fill="#efe8da" />
          <Rect x={52} y={190} width={234} height={6} fill="#ddd3c0" />
          <Rect x={60} y={150} width={64} height={24} rx={11} fill="#ffffff" />
          <Path d="M66 160 q26 -6 52 0" stroke="#e3ddd0" strokeWidth={2} fill="none" />
          <Path d="M132 164 h150 q6 0 6 6 v24 q-2 10 -12 10 h-138 q-8 0 -8 -8z" fill="#7d9bc4" />
          <Path d="M150 170 q4 14 0 30 M196 168 q4 16 0 32 M244 168 q4 16 0 32" stroke="#6a86ae" strokeWidth={2} fill="none" />
          {/* bedside table, lamp, alarm clock */}
          <Rect x={308} y={176} width={56} height={50} rx={3} fill="#7a5434" />
          <Rect x={312} y={188} width={48} height={16} rx={2} fill="#8a6040" />
          <Circle cx={336} cy={196} r={2.2} fill="#d9b46a" />
          <Circle cx={330} cy={128} r={34} fill="#ffe7a8" opacity={0.18} />
          <Rect x={327} y={146} width={6} height={30} fill="#6b5a48" />
          <Path d="M314 146 h32 l-6 -24 h-20z" fill="#f4e2b8" />
          <Circle cx={354} cy={168} r={8} fill="#f4efe4" stroke="#3a3a44" strokeWidth={2} />
          <Path d="M354 168 v-4 M354 168 h3" stroke="#3a3a44" strokeWidth={1.4} />
          {/* rug */}
          <Ellipse cx={170} cy={230} rx={120} ry={7} fill="#a85a3a" opacity={0.5} />
        </G>
      );
    case 'door':
      return (
        <G>
          {/* shoe rack */}
          <Rect x={36} y={170} width={86} height={56} rx={3} fill="#7a5434" />
          <Rect x={40} y={180} width={78} height={3} fill="#5e3f26" />
          <Rect x={40} y={202} width={78} height={3} fill="#5e3f26" />
          {[
            [48, '#3a3a44'],
            [84, '#8a5a3a'],
            [52, '#c4553a'],
            [88, '#2f4a6a'],
          ].map(([x, c], k) => (
            <Path key={k} d={`M${x} ${k < 2 ? 180 : 202} q0 -9 9 -9 h12 q6 0 8 9z`} fill={c as string} />
          ))}
          {/* door in its frame */}
          <Rect x={146} y={50} width={112} height={176} rx={2} fill="#e9dcc4" />
          <Rect x={154} y={58} width={96} height={168} fill="#7a5636" />
          <Rect x={164} y={70} width={76} height={62} rx={3} fill="#8a6644" />
          <Rect x={164} y={144} width={76} height={70} rx={3} fill="#8a6644" />
          <Rect x={232} y={138} width={12} height={6} rx={3} fill="#e8c27a" />
          <Circle cx={202} cy={100} r={4} fill="#3a2a1a" />
          <Rect x={150} y={222} width={104} height={6} rx={3} fill="#9a6a3a" />
          {/* key hooks, bag and umbrella */}
          <Rect x={282} y={98} width={64} height={8} rx={3} fill="#6b4a2e" />
          {[292, 312, 332].map((x) => (
            <Path key={x} d={`M${x} 106 v8 q0 4 4 4`} stroke="#c9b48a" strokeWidth={2} fill="none" />
          ))}
          <Path d="M300 118 l-8 34 h40 l-8 -34z" fill="#5a6a7a" />
          <Path d="M304 118 q12 -14 24 0" stroke="#5a6a7a" strokeWidth={3} fill="none" />
          <Rect x={300} y={180} width={34} height={46} rx={4} fill="#4a5a6a" />
          <Path d="M314 180 v-40 q0 -8 6 -8" stroke="#2a2a34" strokeWidth={3} fill="none" />
          <Path d="M306 150 q8 -20 16 0z" fill="#2f4a6a" />
          {/* light switch */}
          <Rect x={268} y={124} width={10} height={16} rx={2} fill="#f4efe4" stroke="#c9c0ad" strokeWidth={1} />
        </G>
      );
    case 'water':
      return (
        <G>
          {/* tiled wall behind the basin */}
          <Rect x={110} y={56} width={170} height={170} fill="#dfe9ec" />
          {Array.from({ length: 9 }, (_, k) => (
            <Path key={`h${k}`} d={`M110 ${56 + k * 19} h170`} stroke="#c3d2d6" strokeWidth={1.4} />
          ))}
          {Array.from({ length: 9 }, (_, k) => (
            <Path key={`v${k}`} d={`M${110 + k * 21} 56 v170`} stroke="#c3d2d6" strokeWidth={1.4} />
          ))}
          {/* small mirror and shelf */}
          <Rect x={162} y={64} width={60} height={34} rx={6} fill="#bcd8e6" stroke="#9aa8ae" strokeWidth={3} />
          <Path d="M172 90 l14 -18 M184 92 l20 -24" stroke="#ffffff" strokeWidth={3} opacity={0.6} strokeLinecap="round" />
          {/* tap and basin on its pedestal */}
          <Path d="M178 100 h28 v8 h-10 v8 h-8 v-8 h-10z" fill="#b8c2c6" />
          <Rect x={186} y={96} width={12} height={5} rx={2} fill="#9aa4a8" />
          <Path d="M136 130 h112 q-4 26 -56 26 q-52 0 -56 -26z" fill="#f6f8f8" stroke="#c9d2d4" strokeWidth={2} />
          <Ellipse cx={192} cy={132} rx={50} ry={6} fill="#cfe2ea" />
          <Path d="M178 156 h28 l-4 70 h-20z" fill="#eef2f2" stroke="#c9d2d4" strokeWidth={2} />
          {/* towel on a rail */}
          <Rect x={292} y={92} width={56} height={5} rx={2} fill="#9aa4a8" />
          <Path d="M298 97 h44 v58 q-22 8 -44 0z" fill="#e8a87a" />
          <Path d="M298 140 h44" stroke="#d48a5a" strokeWidth={3} />
          {/* low stool and water jug for wudu */}
          <Rect x={42} y={204} width={56} height={10} rx={4} fill="#8a6040" />
          <Rect x={48} y={212} width={6} height={14} fill="#6b4a2e" />
          <Rect x={86} y={212} width={6} height={14} fill="#6b4a2e" />
          <Path d="M58 202 q-6 -22 12 -26 q18 4 12 26z" fill="#3f8a9a" />
          <Path d="M82 186 l12 -8" stroke="#3f8a9a" strokeWidth={4} strokeLinecap="round" />
          <Rect x={0} y={222} width={380} height={4} fill="#c3d2d6" opacity={0.6} />
        </G>
      );
    case 'clothes':
      return (
        <G>
          {/* wardrobe, one door open */}
          <Rect x={30} y={44} width={150} height={182} rx={4} fill="#7a5434" />
          <Rect x={38} y={52} width={66} height={168} fill="#3a2a1e" />
          <Path d="M104 52 l52 -8 v186 l-52 -10z" fill="#8a6644" />
          <Circle cx={112} cy={140} r={3} fill="#e8c27a" />
          <Rect x={38} y={64} width={66} height={3} fill="#a8a29a" />
          {/* clothes hanging inside */}
          {[
            [50, '#e9e4d8'],
            [70, '#9ab0d0'],
            [90, '#c9a26a'],
          ].map(([x, c], k) => (
            <G key={k}>
              <Path d={`M${x} 66 v6`} stroke="#a8a29a" strokeWidth={2} />
              <Path d={`M${(x as number) - 10} 74 l10 -2 l10 2 l2 120 h-24z`} fill={c as string} />
            </G>
          ))}
          <Rect x={40} y={198} width={62} height={18} rx={3} fill="#2f6f5a" />
          {/* panjabi on a stand, cap on the shelf */}
          <Rect x={262} y={70} width={6} height={156} fill="#6b4a2e" />
          <Path d="M244 226 h42" stroke="#6b4a2e" strokeWidth={6} strokeLinecap="round" />
          <Path d="M240 84 q25 -10 50 0" stroke="#a8a29a" strokeWidth={3} fill="none" />
          <Path d="M242 86 l-14 30 l10 6 l8 -12 v88 h52 v-88 l8 12 l10 -6 l-14 -30 q-26 -8 -60 0z" fill="#f4f1e8" stroke="#d6cfbf" strokeWidth={2} />
          <Path d="M265 86 v40" stroke="#d6cfbf" strokeWidth={2} />
          {[96, 108, 120].map((y) => (
            <Circle key={y} cx={268} cy={y} r={1.8} fill="#c9b48a" />
          ))}
          <Rect x={300} y={60} width={70} height={6} rx={2} fill="#6b4a2e" />
          <Path d="M318 60 q16 -22 32 0z" fill="#ffffff" stroke="#d6cfbf" strokeWidth={1.5} />
        </G>
      );
    case 'mirror':
      return (
        <G>
          {/* dresser with a standing mirror */}
          <Rect x={110} y={150} width={170} height={76} rx={4} fill="#7a5434" />
          <Rect x={118} y={160} width={74} height={28} rx={3} fill="#8a6644" />
          <Rect x={198} y={160} width={74} height={28} rx={3} fill="#8a6644" />
          <Rect x={118} y={192} width={154} height={28} rx={3} fill="#8a6644" />
          {[155, 235, 195].map((x, k) => (
            <Circle key={k} cx={x} cy={k < 2 ? 174 : 206} r={3} fill="#e8c27a" />
          ))}
          <Rect x={104} y={144} width={182} height={8} rx={3} fill="#6b4a2e" />
          <Rect x={188} y={124} width={14} height={22} fill="#6b4a2e" />
          <Ellipse cx={195} cy={78} rx={52} ry={64} fill="#c9a86a" />
          <Ellipse cx={195} cy={78} rx={44} ry={56} fill="#bcd8e6" />
          <Path d="M168 60 l22 -26 M172 96 l40 -46" stroke="#ffffff" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
          {/* comb, miswak and attar */}
          <Rect x={124} y={136} width={26} height={6} rx={2} fill="#3a3a44" />
          <Rect x={232} y={138} width={30} height={4} rx={2} fill="#b98a5a" />
          <Path d="M266 142 v-14 h8 v14z" fill="#d9a85a" />
          <Rect x={268} y={122} width={4} height={6} fill="#8a6a2a" />
        </G>
      );
    case 'street':
      return (
        <G>
          {/* buildings with shops on the ground floor */}
          <Rect x={0} y={60} width={110} height={166} fill="#c9a483" />
          {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <Rect key={`${r}${c}`} x={12 + c * 32} y={74 + r * 30} width={20} height={18} fill="#f3d9a4" opacity={0.85} />))}
          <Path d="M0 166 h110 l-6 14 h-98z" fill="#c4553a" />
          <Path d="M6 180 h98" stroke="#a8432c" strokeWidth={2} />
          <Rect x={10} y={182} width={40} height={44} fill="#3a2a20" />
          <Rect x={60} y={186} width={40} height={30} fill="#f3d9a4" opacity={0.7} />
          <Rect x={278} y={40} width={102} height={186} fill="#b98d6a" />
          {[0, 1, 2, 3].map((r) => [0, 1].map((c) => <Rect key={`b${r}${c}`} x={292 + c * 44} y={54 + r * 30} width={26} height={18} fill="#f3d9a4" opacity={0.85} />))}
          <Path d="M278 176 h102 l-6 12 h-90z" fill="#3f7f9a" />
          <Rect x={292} y={188} width={36} height={38} fill="#3a2a20" />
          {/* pavement, road and a cycle-rickshaw */}
          <Path d="M110 226 L170 150 h40 L270 226z" fill="#5d5f66" />
          <Path d="M188 158 v10 M187 178 v14 M186 202 v18" stroke="#e8e1d2" strokeWidth={3} />
          <Path d="M100 226 L166 150 h4 L112 226z" fill="#b8b2a4" />
          <Path d="M280 226 L214 150 h-4 L268 226z" fill="#b8b2a4" />
          <G transform="translate(222 190)">
            <Circle cx={0} cy={26} r={10} fill="none" stroke="#2a2a34" strokeWidth={2.5} />
            <Circle cx={34} cy={26} r={10} fill="none" stroke="#2a2a34" strokeWidth={2.5} />
            <Path d="M-6 2 q20 -26 40 0 v12 h-40z" fill="#c4553a" />
            <Path d="M0 14 h34 l-8 12 h-20z" fill="#3f6f8a" />
          </G>
          {/* tree and street lamp */}
          <Rect x={126} y={150} width={6} height={76} fill="#5a4030" />
          <Circle cx={129} cy={144} r={20} fill="#4a8a40" />
          <Circle cx={118} cy={152} r={13} fill="#3f7a38" />
          <Rect x={258} y={120} width={4} height={106} fill="#2b2f38" />
          <Path d="M260 120 q12 -6 18 4" stroke="#2b2f38" strokeWidth={3} fill="none" />
          <Circle cx={278} cy={128} r={5} fill="#ffe7a8" />
        </G>
      );
    case 'bus':
      return (
        <G>
          {/* bus stop: shelter, bench and sign */}
          <Rect x={20} y={110} width={100} height={8} rx={3} fill="#3a4a5a" />
          <Rect x={26} y={118} width={5} height={108} fill="#4a5a6a" />
          <Rect x={110} y={118} width={5} height={108} fill="#4a5a6a" />
          <Rect x={34} y={122} width={74} height={60} fill="#cfe8f0" opacity={0.35} />
          <Rect x={36} y={190} width={70} height={7} rx={3} fill="#8a6040" />
          <Rect x={42} y={196} width={5} height={30} fill="#4a3a2a" />
          <Rect x={96} y={196} width={5} height={30} fill="#4a3a2a" />
          <Rect x={132} y={120} width={4} height={106} fill="#4a5a6a" />
          <Circle cx={134} cy={116} r={12} fill="#2f7f5a" stroke="#ffffff" strokeWidth={2} />
          <Rect x={128} y={112} width={12} height={8} rx={2} fill="#ffffff" />
          {/* the bus pulling in */}
          <Rect x={150} y={104} width={224} height={96} rx={14} fill="#3f8a6a" />
          <Rect x={150} y={176} width={224} height={14} fill="#2f6f52" />
          <Rect x={156} y={110} width={212} height={12} rx={4} fill="#2a2f38" />
          <Rect x={160} y={112} width={70} height={8} rx={2} fill="#ffcf6b" />
          {[0, 1, 2, 3].map((k) => (
            <Rect key={k} x={196 + k * 44} y={128} width={36} height={32} rx={4} fill="#cfe8f0" />
          ))}
          <Rect x={158} y={128} width={30} height={64} rx={3} fill="#2a3a44" />
          <Path d="M173 130 v60" stroke="#8fa0aa" strokeWidth={2} />
          <Circle cx={366} cy={180} r={5} fill="#ffe7a8" />
          {[200, 330].map((x) => (
            <G key={x}>
              <Circle cx={x} cy={204} r={17} fill="#22252c" />
              <Circle cx={x} cy={204} r={7} fill="#8a9098" />
            </G>
          ))}
          <Rect x={0} y={220} width={380} height={6} fill="#5d5f66" />
        </G>
      );
    case 'market':
      return (
        <G>
          {/* bunting */}
          <Path d="M0 40 q95 26 190 0 q95 26 190 0" stroke="#3a2a20" strokeWidth={1.5} fill="none" />
          {Array.from({ length: 12 }, (_, k) => {
            const x = 14 + k * 31;
            const y = 44 + Math.sin(((k % 6) / 6) * Math.PI) * 10;
            return <Path key={k} d={`M${x - 7} ${y} h14 l-7 12z`} fill={['#c4553a', '#f2b33a', '#3f7f9a'][k % 3]} />;
          })}
          {/* three stalls with striped awnings, crates of fruit and vegetables */}
          {[0, 1, 2].map((k) => {
            const x = 14 + k * 122;
            const c = ['#c4553a', '#3f7f9a', '#d49a2a'][k];
            return (
              <G key={k}>
                <Rect x={x + 4} y={96} width={5} height={130} fill="#6b4a2e" />
                <Rect x={x + 105} y={96} width={5} height={130} fill="#6b4a2e" />
                <Path d={`M${x - 4} 96 L${x + 10} 72 h94 l14 24z`} fill={c} />
                {[0, 1, 2, 3, 4].map((j) => (
                  <Path key={j} d={`M${x + 14 + j * 20} 72 h10 l3 24 h-10z`} fill="#f4efe4" opacity={0.85} />
                ))}
                <Path d={`M${x - 4} 96 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 20 0 q10 8 22 0`} fill={c} />
                <Rect x={x} y={168} width={114} height={58} fill="#a8794a" />
                <Path d={`M${x} 184 h114 M${x} 204 h114`} stroke="#8a6040" strokeWidth={2} />
                {[0, 1, 2, 3, 4, 5].map((j) => (
                  <Circle
                    key={j}
                    cx={x + 14 + j * 17}
                    cy={162 - (j % 2) * 5}
                    r={8}
                    fill={
                      [
                        ['#e45a3a', '#f2b33a'],
                        ['#7fb64a', '#5f9a4a'],
                        ['#f2b33a', '#e8853a'],
                      ][k][j % 2]
                    }
                  />
                ))}
              </G>
            );
          })}
          {/* hanging bananas and a scale */}
          <Path d="M70 100 v14" stroke="#6b4a2e" strokeWidth={2} />
          <Path d="M62 114 q8 26 16 0z" fill="#f2d24a" />
          <Path d="M240 104 v20" stroke="#3a3a44" strokeWidth={2} />
          <Path d="M226 124 h28 M228 124 q12 14 24 0" stroke="#3a3a44" strokeWidth={2} fill="none" />
        </G>
      );
    case 'meal':
      return (
        <G>
          {/* table with a cloth, rice, curry, dal and water */}
          <Rect x={70} y={150} width={240} height={10} rx={3} fill="#8a6040" />
          <Path
            d="M66 146 h248 v26 q-10 6 -20 0 q-10 6 -20 0 q-10 6 -20 0 q-10 6 -20 0 q-10 6 -20 0 q-10 6 -20 0 q-10 6 -20 0 q-10 6 -20 0 q-10 6 -20 0 q-10 6 -20 0 q-10 6 -20 0 q-10 6 -20 0 q-8 6 -8 0z"
            fill="#f4efe4"
          />
          <Rect x={82} y={170} width={10} height={56} fill="#6b4a2e" />
          <Rect x={288} y={170} width={10} height={56} fill="#6b4a2e" />
          <Ellipse cx={170} cy={142} rx={36} ry={9} fill="#ffffff" stroke="#e3ddd0" strokeWidth={1.5} />
          <Ellipse cx={162} cy={137} rx={18} ry={7} fill="#f6f1e2" />
          <Ellipse cx={184} cy={139} rx={12} ry={5} fill="#c4772a" />
          <Path d="M222 144 q0 -18 22 -18 q22 0 22 18z" fill="#e8d6b0" />
          <Ellipse cx={244} cy={127} rx={20} ry={4} fill="#e8b04a" />
          <Ellipse cx={112} cy={142} rx={16} ry={6} fill="#ffffff" stroke="#e3ddd0" strokeWidth={1.5} />
          <Rect x={276} y={112} width={18} height={32} rx={3} fill="#cfe8f0" opacity={0.9} />
          <Rect x={276} y={124} width={18} height={20} rx={2} fill="#9fd0e8" opacity={0.7} />
          {/* chairs */}
          <Rect x={22} y={110} width={8} height={116} rx={3} fill="#6b4a2e" />
          <Rect x={22} y={170} width={46} height={8} rx={3} fill="#7a5434" />
          <Rect x={60} y={176} width={6} height={50} fill="#6b4a2e" />
          <Rect x={350} y={110} width={8} height={116} rx={3} fill="#6b4a2e" />
          <Rect x={312} y={170} width={46} height={8} rx={3} fill="#7a5434" />
          <Rect x={314} y={176} width={6} height={50} fill="#6b4a2e" />
        </G>
      );
    case 'home':
      return (
        <G>
          {/* a two-storey house with a flat roof, balcony plants, gate and a tree */}
          <Rect x={96} y={62} width={190} height={164} fill="#e6d4b2" />
          <Rect x={90} y={56} width={202} height={10} fill="#c9b48a" />
          <Rect x={90} y={140} width={202} height={6} fill="#c9b48a" />
          {[118, 178, 238].map((x) => (
            <G key={x}>
              <Rect x={x} y={78} width={30} height={40} fill="#ffcf6b" />
              <Path d={`M${x + 15} 78 v40 M${x} 98 h30`} stroke="#8a6040" strokeWidth={2.5} />
            </G>
          ))}
          <Rect x={110} y={124} width={162} height={4} fill="#6b4a2e" />
          {Array.from({ length: 14 }, (_, k) => (
            <Rect key={k} x={112 + k * 11.5} y={118} width={2} height={8} fill="#6b4a2e" />
          ))}
          {[126, 246].map((x) => (
            <G key={x}>
              <Rect x={x} y={112} width={12} height={8} fill="#b0623a" />
              <Circle cx={x + 6} cy={108} r={8} fill="#4a8a40" />
            </G>
          ))}
          <Rect x={124} y={160} width={30} height={34} fill="#ffcf6b" />
          <Rect x={226} y={160} width={30} height={34} fill="#ffcf6b" />
          <Rect x={172} y={164} width={38} height={62} fill="#7a5636" />
          <Circle cx={204} cy={198} r={2.5} fill="#e8c27a" />
          {/* boundary wall and gate */}
          <Rect x={20} y={196} width={150} height={30} fill="#d6c9b0" />
          <Rect x={212} y={196} width={150} height={30} fill="#d6c9b0" />
          <Path d="M170 226 v-34 M212 226 v-34" stroke="#3a3a44" strokeWidth={4} />
          {Array.from({ length: 5 }, (_, k) => (
            <Path key={k} d={`M${176 + k * 8} 226 v-30`} stroke="#3a3a44" strokeWidth={2} />
          ))}
          <Rect x={326} y={110} width={10} height={86} fill="#5a4030" />
          <Circle cx={331} cy={102} r={30} fill="#4a8a40" />
          <Circle cx={312} cy={116} r={18} fill="#3f7a38" />
          <Circle cx={350} cy={118} r={16} fill="#3f7a38" />
        </G>
      );
    case 'moon':
      return (
        <G>
          {/* a rooftop balcony at night: the moon, the city asleep, a chair and plants */}
          <Circle cx={270} cy={56} r={26} fill="#fff3c4" />
          <Circle cx={282} cy={50} r={24} fill="#0b1530" opacity={0.95} />
          <Circle cx={270} cy={56} r={60} fill="#fff3c4" opacity={0.06} />
          {[
            [0, 120, 40],
            [40, 100, 36],
            [76, 130, 30],
            [300, 110, 44],
            [344, 126, 36],
          ].map(([x, y, w], k) => (
            <G key={k}>
              <Rect x={x} y={y} width={w} height={226 - y} fill="#0e1628" />
              {[0, 1, 2].map((j) => (
                <Rect key={j} x={x + 6 + (j % 2) * 14} y={y + 10 + j * 22} width={6} height={8} fill="#ffcf6b" opacity={(k + j) % 3 === 0 ? 0.8 : 0.15} />
              ))}
            </G>
          ))}
          <Rect x={0} y={176} width={380} height={50} fill="#1a2236" />
          <Rect x={0} y={170} width={380} height={6} fill="#2a3450" />
          {Array.from({ length: 20 }, (_, k) => (
            <Rect key={k} x={8 + k * 19} y={176} width={3} height={30} fill="#2a3450" />
          ))}
          <Rect x={0} y={204} width={380} height={4} fill="#2a3450" />
          <Path d="M300 226 v-30 h30 v30 M300 196 v-26" stroke="#3a4560" strokeWidth={4} fill="none" />
          <Rect x={296} y={192} width={38} height={6} rx={2} fill="#4a5570" />
          {[40, 80].map((x) => (
            <G key={x}>
              <Path d={`M${x - 12} 226 l4 -22 h16 l4 22z`} fill="#6a4a3a" />
              <Circle cx={x} cy={196} r={14} fill="#1f3a2a" />
            </G>
          ))}
        </G>
      );
    case 'mosque':
      return (
        <G>
          {/* courtyard wall, arched prayer hall, dome with its crescent, two minarets */}
          <Rect x={92} y={118} width={196} height={108} fill="#efe7d6" />
          <Path d="M130 118 q60 -98 120 0z" fill="#d9c79c" />
          <Path d="M138 118 q52 -84 104 0" stroke="#c9b48a" strokeWidth={3} fill="none" />
          <Path d="M190 30 v-14" stroke="#c9a86a" strokeWidth={3} />
          <Circle cx={190} cy={12} r={6} fill="#e8c27a" />
          <Circle cx={193} cy={10} r={5} fill="#d9c79c" />
          <Rect x={92} y={118} width={196} height={8} fill="#d9c79c" />
          {[0, 1, 2, 3, 4].map((k) => (
            <Path key={k} d={`M${104 + k * 36} 226 v-56 q12 -20 24 0 v56z`} fill={k === 2 ? '#7a5636' : '#c9b48a'} />
          ))}
          {[60, 306].map((x) => (
            <G key={x}>
              <Rect x={x} y={64} width={20} height={162} fill="#efe7d6" />
              <Rect x={x - 4} y={96} width={28} height={6} fill="#d9c79c" />
              <Rect x={x - 4} y={150} width={28} height={6} fill="#d9c79c" />
              <Path d={`M${x - 4} 66 l14 -28 l14 28z`} fill="#d9c79c" />
              <Path d={`M${x + 10} 38 v-8`} stroke="#c9a86a" strokeWidth={2} />
            </G>
          ))}
          <Rect x={0} y={206} width={92} height={20} fill="#d6c9b0" />
          <Rect x={288} y={206} width={92} height={20} fill="#d6c9b0" />
          <Rect x={18} y={150} width={8} height={56} fill="#5a4030" />
          <Circle cx={22} cy={140} r={22} fill="#4a7a40" />
          <Rect x={350} y={154} width={8} height={52} fill="#5a4030" />
          <Circle cx={354} cy={144} r={20} fill="#4a7a40" />
        </G>
      );
    case 'lantern':
      return (
        <G>
          {/* a street at night with lanterns strung between the houses */}
          <Rect x={0} y={110} width={90} height={116} fill="#1a1428" />
          <Rect x={290} y={100} width={90} height={126} fill="#1a1428" />
          {[
            [20, 130],
            [56, 160],
            [310, 124],
            [346, 156],
          ].map(([x, y], k) => (
            <Rect key={k} x={x} y={y} width={16} height={18} fill="#ffcf6b" opacity={0.75} />
          ))}
          <Path d="M90 120 q100 40 200 -10" stroke="#3a3040" strokeWidth={1.5} fill="none" />
          {[0, 1, 2, 3, 4].map((k) => {
            const x = 110 + k * 40;
            const y = 128 + Math.sin(((k + 0.5) / 5) * Math.PI) * 14 - k * 2;
            return (
              <G key={k}>
                <Circle cx={x} cy={y + 14} r={20} fill="#ffcf6b" opacity={0.18} />
                <Path d={`M${x - 7} ${y} h14 l-3 4 h-8z`} fill="#8a6a2a" />
                <Rect x={x - 7} y={y + 4} width={14} height={20} rx={5} fill="#ffcf6b" />
              </G>
            );
          })}
          <Path d="M0 226 h380" stroke="#2a2438" strokeWidth={6} />
        </G>
      );
    case 'dates':
      return (
        <G>
          {/* the iftar table: dates, water, a bowl of soup, fruit */}
          <Rect x={80} y={160} width={220} height={9} rx={3} fill="#8a6040" />
          <Rect x={92} y={168} width={10} height={58} fill="#6b4a2e" />
          <Rect x={278} y={168} width={10} height={58} fill="#6b4a2e" />
          <Ellipse cx={160} cy={154} rx={44} ry={9} fill="#c9a26a" />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <Ellipse key={k} cx={132 + k * 11} cy={149 - (k % 2) * 4} rx={7} ry={4.5} fill="#5a2a1a" />
          ))}
          <Rect x={212} y={122} width={18} height={34} rx={3} fill="#cfe8f0" opacity={0.9} />
          <Rect x={212} y={136} width={18} height={20} rx={2} fill="#9fd0e8" opacity={0.7} />
          <Path d="M240 156 q0 -16 20 -16 q20 0 20 16z" fill="#f4efe4" />
          <Ellipse cx={260} cy={141} rx={18} ry={3.5} fill="#d9a85a" />
          <Circle cx={108} cy={150} r={8} fill="#e45a3a" />
          <Circle cx={118} cy={153} r={6} fill="#f2b33a" />
          {/* hanging lantern for Ramadan */}
          <Path d="M300 0 v40" stroke="#8a6a2a" strokeWidth={2} />
          <Path d="M290 40 h20 l-4 6 h-12z" fill="#8a6a2a" />
          <Rect x={290} y={46} width={20} height={28} rx={5} fill="#ffcf6b" />
          <Circle cx={300} cy={60} r={30} fill="#ffcf6b" opacity={0.16} />
        </G>
      );
    case 'stars':
      return (
        <G>
          {Array.from({ length: 40 }, (_, k) => (
            <Circle key={k} cx={((k * 97) % 370) + 5} cy={((k * 53) % 150) + 6} r={(k % 3) * 0.6 + 0.8} fill="#fff6d8" opacity={0.5 + (k % 4) * 0.12} />
          ))}
          <Path d="M40 30 q120 60 300 40" stroke="#ffffff" strokeWidth={26} opacity={0.05} fill="none" />
          <Path d="M0 220 q100 -40 190 -10 t190 -10 v36 h-380z" fill="#0a0f1e" />
          <Path d="M300 206 l18 -30 l18 30z" fill="#1a1f30" />
          <Circle cx={318} cy={198} r={3} fill="#ffcf6b" />
        </G>
      );
    case 'mountain':
      return (
        <G>
          <Path d="M0 200 L70 120 L130 170 L200 96 L270 160 L330 118 L380 160 V226 H0z" fill="#8a9ab0" opacity={0.6} />
          <Path d="M0 226 L110 104 L170 162 L230 112 L380 226z" fill="#8a7458" />
          <Path d="M110 104 L132 128 L118 124 L106 132 L92 124z" fill="#f2ead8" />
          <Path d="M230 112 L248 132 L236 128 L224 134 L214 128z" fill="#f2ead8" />
          <Path d="M110 104 L170 162 L150 226 L60 226z" fill="#6e5a44" opacity={0.35} />
          {[
            [30, 214],
            [60, 220],
            [300, 212],
            [340, 218],
            [320, 224],
          ].map(([x, y], k) => (
            <Path key={k} d={`M${x} ${y} l-9 12 h18z M${x} ${y - 10} l-7 12 h14z`} fill="#2f5a3a" />
          ))}
          <Path d="M170 226 q20 -30 0 -60" stroke="#c9b48a" strokeWidth={4} fill="none" opacity={0.6} />
        </G>
      );
    case 'crescent':
      return (
        <G>
          {/* the new moon over the rooftops, someone looking from the roof */}
          <Circle cx={250} cy={72} r={20} fill="#fff3c4" />
          <Circle cx={259} cy={67} r={19} fill="#7a3d5a" />
          <Path d="M0 226 V170 h60 v-20 h50 v30 h70 v-12 h60 v24 h60 v-34 h80 V226z" fill="#1c1324" />
          {[
            [20, 180],
            [130, 188],
            [250, 186],
            [320, 160],
          ].map(([x, y], k) => (
            <Rect key={k} x={x} y={y} width={10} height={10} fill="#ffcf6b" opacity={0.6} />
          ))}
        </G>
      );
    case 'gift':
      return (
        <G>
          {/* Eid at a relative's door: lights, gifts on the step, a plate of sweets */}
          <Rect x={110} y={70} width={170} height={156} fill="#e6d4b2" />
          <Rect x={104} y={64} width={182} height={10} fill="#c9b48a" />
          <Rect x={172} y={120} width={46} height={106} fill="#7a5636" />
          <Rect x={176} y={124} width={38} height={102} fill="#ffe7a8" opacity={0.25} />
          <Path d="M104 80 q46 18 91 0 q46 18 91 0" stroke="#3a2a20" strokeWidth={1.5} fill="none" />
          {Array.from({ length: 9 }, (_, k) => (
            <Circle key={k} cx={112 + k * 21} cy={86 + Math.sin((k / 8) * Math.PI * 2) * 3} r={3.5} fill={['#ffcf6b', '#ff9a7a', '#9fe0ff'][k % 3]} />
          ))}
          <Rect x={150} y={216} width={90} height={10} fill="#c9b48a" />
          <Rect x={120} y={188} width={36} height={28} rx={3} fill="#3f7f9a" />
          <Rect x={135} y={188} width={6} height={28} fill="#e8c27a" />
          <Path d="M138 188 q-10 -12 -14 0 M138 188 q10 -12 14 0" stroke="#e8c27a" strokeWidth={3} fill="none" />
          <Rect x={232} y={196} width={30} height={20} rx={3} fill="#c4553a" />
          <Rect x={244} y={196} width={6} height={20} fill="#f4efe4" />
          <Ellipse cx={290} cy={214} rx={22} ry={5} fill="#f4efe4" />
          {[0, 1, 2].map((k) => (
            <Circle key={k} cx={280 + k * 10} cy={209} r={4} fill="#f2b33a" />
          ))}
        </G>
      );
    case 'sea':
      return (
        <G>
          <Rect x={0} y={130} width={380} height={60} fill="#2f6f8a" />
          <Rect x={0} y={130} width={380} height={4} fill="#5a9ab0" />
          {[0, 1, 2, 3].map((k) => (
            <Path key={k} d={`M0 ${146 + k * 12} q24 -6 48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0`} stroke="#ffffff" strokeWidth={1.5} opacity={0.25} fill="none" />
          ))}
          <Path d="M0 190 q190 -14 380 0 v36 h-380z" fill="#e2cf98" />
          <Path d="M0 190 q190 -14 380 0" stroke="#ffffff" strokeWidth={3} opacity={0.5} fill="none" />
          <G transform="translate(250 120)">
            <Path d="M0 14 h46 l-8 10 h-30z" fill="#7a5636" />
            <Path d="M22 14 v-34 l18 30z" fill="#f4efe4" />
          </G>
          <Path d="M60 226 q-4 -50 10 -90" stroke="#6b4a2e" strokeWidth={6} fill="none" />
          {[0, 1, 2, 3, 4].map((k) => (
            <Path key={k} d={`M70 136 q${-30 + k * 15} -12 ${-40 + k * 20} ${4 + (k % 2) * 6}`} stroke="#3f7a38" strokeWidth={6} fill="none" strokeLinecap="round" />
          ))}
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
          {/* arches along the qibla wall */}
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <G key={k}>
              <Path d={`M${k * 76 - 30} 226 v-120 q38 -54 76 0 v120`} fill="none" stroke="#c9b48a" strokeWidth={8} opacity={0.5} />
            </G>
          ))}
          {/* mihrab */}
          <Path d="M140 226 v-120 q50 -90 100 0 v120z" fill="#d9c79c" />
          <Path d="M156 226 v-112 q34 -66 68 0 v112z" fill="#2f6f8a" />
          <Path d="M166 226 v-104 q24 -50 48 0 v104z" fill="#3a7f9a" />
          {Array.from({ length: 5 }, (_, k) => (
            <Path key={k} d={`M${172 + k * 9} 120 l4 -8 l4 8z`} fill="#e8c27a" opacity={0.7} />
          ))}
          <Path d="M140 106 h100" stroke="#e8c27a" strokeWidth={4} />
          {/* minbar */}
          <Path d="M270 226 v-30 h20 v-24 h20 v-24 h20 v78z" fill="#8a6040" />
          <Path d="M270 196 l60 -72" stroke="#6b4a2e" strokeWidth={4} />
          <Path d="M330 148 v-26 q0 -10 10 -10" stroke="#8a6040" strokeWidth={4} fill="none" />
          {/* shelf of mushafs */}
          <Rect x={30} y={150} width={80} height={8} rx={2} fill="#8a6040" />
          {Array.from({ length: 8 }, (_, k) => (
            <Rect key={k} x={34 + k * 9} y={128 + (k % 3)} width={7} height={22 - (k % 3)} rx={1} fill={['#2f5a3a', '#6a2a2a', '#2f4a6a'][k % 3]} />
          ))}
          {/* hanging lamps */}
          {[60, 190, 320].map((x, k) => (
            <G key={k}>
              <Path d={`M${x} 0 v${36 + (k % 2) * 14}`} stroke="#8a6a2a" strokeWidth={2} />
              <Path d={`M${x - 12} ${36 + (k % 2) * 14} h24 l-6 18 h-12z`} fill="#ffcf6b" />
              <Circle cx={x} cy={46 + (k % 2) * 14} r={26} fill="#ffcf6b" opacity={0.16} />
            </G>
          ))}
          {/* the carpet: a row of prayer places */}
          <Rect x={0} y={210} width={380} height={16} fill="#7a1f2a" />
          {Array.from({ length: 10 }, (_, k) => (
            <Path key={k} d={`M${k * 40 + 4} 226 v-12 q16 -10 32 0 v12`} fill="#9a2f3a" stroke="#d9a85a" strokeWidth={1} />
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
          {[
            [70, 0.9],
            [150, 1],
            [232, 0.85],
          ].map(([x, k], i) => (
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
          {[
            [60, 120, 44],
            [300, 110, 52],
            [200, 140, 30],
          ].map(([x, y, r], k) => (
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
          {[
            [296, '#d9cfbf', '#c4a888'],
            [352, '#9ab0d0', '#b98a66'],
          ].map(([x, robe, skin], k) => (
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
          {[
            [40, 150, 26],
            [90, 170, 18],
            [320, 140, 30],
            [270, 176, 16],
          ].map(([x, y, r], k) => (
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
