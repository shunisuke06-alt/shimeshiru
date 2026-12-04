import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { C } from '../lib/theme';

// ロゴマーク：めくれる日めくりカレンダーに、締切の印（〆の形のリボン）
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" style={{ width: size, height: size, flexShrink: 0 }}>
      <Rect x="0" y="0" width="48" height="48" rx="13" fill={C.shu} />
      <Rect x="11" y="13" width="26" height="24" rx="5" fill="#fff" />
      <Rect x="11" y="13" width="26" height="7" rx="3" fill="#ffe3cc" />
      <Rect x="16" y="9.5" width="3" height="7" rx="1.5" fill="#fff" />
      <Rect x="29" y="9.5" width="3" height="7" rx="1.5" fill="#fff" />
      <Path d="M17 30.5 L22 34.5 L31 25" stroke={C.green} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// トップの挿絵：締切ボードに貼られたカード、時計、紙飛行機
export function HeroArt({ width = 300 }: { width?: number }) {
  const h = width * 0.72;
  return (
    <Svg width={width} height={h} viewBox="0 0 300 216">
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#ffe9d6" />
          <Stop offset="1" stopColor="#fff6ee" />
        </LinearGradient>
        <LinearGradient id="board" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#ffffff" />
          <Stop offset="1" stopColor="#fbf7f2" />
        </LinearGradient>
      </Defs>
      <Circle cx="168" cy="108" r="100" fill="url(#sky)" />
      <Circle cx="268" cy="38" r="14" fill="#d8f2e6" />
      <Circle cx="40" cy="176" r="9" fill="#ffd3ad" />
      {/* 影 */}
      <Rect x="70" y="190" width="190" height="8" rx="4" fill="#f3e3d3" />
      {/* ボード */}
      <G>
        <Rect x="66" y="44" width="176" height="146" rx="16" fill="url(#board)" stroke="#f1dccb" strokeWidth="2" />
        <Rect x="66" y="44" width="176" height="30" rx="16" fill={C.shu} />
        <Rect x="66" y="60" width="176" height="14" fill={C.shu} />
        <Circle cx="98" cy="44" r="6" fill="#fff" stroke={C.shu} strokeWidth="3" />
        <Circle cx="210" cy="44" r="6" fill="#fff" stroke={C.shu} strokeWidth="3" />
        {/* カレンダーのマス */}
        {[0, 1, 2, 3, 4].map((col) =>
          [0, 1, 2].map((row) => {
            const x = 80 + col * 31;
            const y = 86 + row * 33;
            const hot = col === 2 && row === 0;
            const green = (col === 4 && row === 1) || (col === 0 && row === 2);
            return <Rect key={`${col}-${row}`} x={x} y={y} width="25" height="26" rx="6" fill={hot ? C.shu : green ? '#c9eedd' : '#f6efe8'} />;
          })
        )}
        <Path d="M141 99 l5 4 l9 -9" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </G>
      {/* 付箋 */}
      <G>
        <Rect x="200" y="112" width="70" height="56" rx="8" fill="#fff" stroke="#f1dccb" strokeWidth="2" />
        <Rect x="200" y="112" width="70" height="14" rx="7" fill="#c9eedd" />
        <Rect x="210" y="134" width="44" height="6" rx="3" fill="#f0e4d8" />
        <Rect x="210" y="146" width="30" height="6" rx="3" fill="#f0e4d8" />
      </G>
      {/* 時計 */}
      <G>
        <Circle cx="64" cy="112" r="30" fill="#fff" stroke={C.shu} strokeWidth="5" />
        <Path d="M64 96 V112 L75 119" stroke={C.ink} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx="64" cy="112" r="3" fill={C.ink} />
        <Rect x="58" y="74" width="12" height="7" rx="3" fill={C.shu} />
      </G>
      {/* 紙飛行機 */}
      <G>
        <Path d="M222 18 L282 6 L246 50 Z" fill="#fff" stroke={C.green} strokeWidth="2.5" strokeLinejoin="round" />
        <Path d="M246 50 L240 30 L282 6" fill="#e9f7f0" stroke={C.green} strokeWidth="2.5" strokeLinejoin="round" />
        <Path d="M218 30 C200 36 196 52 188 58" stroke={C.green} strokeWidth="2" strokeDasharray="4 5" fill="none" strokeLinecap="round" />
      </G>
    </Svg>
  );
}

// 面談の挿絵：向かい合って話す2人
export function TalkArt({ size = 96 }: { size?: number }) {
  return (
    <Svg width={size * 1.6} height={size} viewBox="0 0 160 100">
      <Circle cx="80" cy="56" r="44" fill="#d8f2e6" />
      <Circle cx="52" cy="44" r="13" fill="#ffd9bf" />
      <Path d="M39 42 C39 28 65 28 65 42 C60 36 46 36 39 42 Z" fill={C.ink} />
      <Path d="M30 96 C30 70 74 70 74 96 Z" fill={C.shu} />
      <Circle cx="108" cy="44" r="13" fill="#f6cfae" />
      <Path d="M95 44 C93 26 123 26 121 44 C118 34 99 34 95 44 Z" fill="#5a3b2e" />
      <Path d="M86 96 C86 70 130 70 130 96 Z" fill={C.green} />
      <Rect x="62" y="8" width="38" height="20" rx="10" fill="#fff" />
      <Path d="M74 28 L80 34 L82 28 Z" fill="#fff" />
      <Circle cx="72" cy="18" r="2.4" fill={C.shu} />
      <Circle cx="81" cy="18" r="2.4" fill={C.shu} />
      <Circle cx="90" cy="18" r="2.4" fill={C.shu} />
    </Svg>
  );
}
