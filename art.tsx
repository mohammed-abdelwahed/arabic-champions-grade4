import React from 'react';

export const Star = ({ size = 24, off = false }: { size?: number; off?: boolean }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 1.8l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.4 5.6 21.1l1.6-7.1L1.8 9.2l7.2-.8z" fill={off ? '#cfd6e4' : '#ffc928'} stroke={off ? '#aab3c5' : '#e29a00'} strokeWidth="1.3" strokeLinejoin="round" />
        {!off && <path d="M9.5 9.2l2.5-4" stroke="#fff3b0" strokeWidth="1.5" strokeLinecap="round" />}
    </svg>
);
export const Gem = ({ size = 24, off = false }: { size?: number; off?: boolean }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 3h12l4 6-10 12L2 9z" fill={off ? '#d9deea' : '#2fc4e8'} stroke={off ? '#aab3c5' : '#0b8fb3'} strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M2 9h20M9 3l-2 6 5 12 5-12-2-6" fill="none" stroke={off ? '#b9c1d3' : '#b6f0ff'} strokeWidth="1" />
    </svg>
);
export const Lock = ({ size = 28 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="10" width="16" height="11" rx="3" fill="#8b94a9" /><path d="M8 10V7a4 4 0 018 0v3" fill="none" stroke="#6b7388" strokeWidth="2.4" />
        <circle cx="12" cy="15.5" r="1.8" fill="#fff" />
    </svg>
);
export const Key = ({ size = 40, off = false }: { size?: number; off?: boolean }) => (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="13" cy="15" r="9" fill={off ? '#d6dbe7' : '#ffc928'} stroke={off ? '#aab3c5' : '#d98b00'} strokeWidth="2" />
        <circle cx="13" cy="15" r="3.5" fill="#fff" opacity=".9" />
        <path d="M20 21l14 14M28 29l4-4M32 33l3-3" stroke={off ? '#aab3c5' : '#d98b00'} strokeWidth="4.5" strokeLinecap="round" fill="none" />
    </svg>
);
export const Chest = ({ size = 64, open = false }: { size?: number; open?: boolean }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        {open && <g className="lg-pop"><circle cx="22" cy="18" r="4" fill="#ffc928" /><circle cx="34" cy="12" r="5" fill="#2fc4e8" /><circle cx="44" cy="19" r="4" fill="#ff7a8a" /></g>}
        <rect x="6" y="28" width="52" height="28" rx="5" fill="#a8602b" stroke="#6b3a14" strokeWidth="2" />
        <path d={open ? 'M6 28L10 12h44l4 16z' : 'M6 28c0-12 8-18 26-18s26 6 26 18z'} fill="#c97a3a" stroke="#6b3a14" strokeWidth="2" />
        <rect x="27" y="26" width="10" height="12" rx="2" fill="#ffc928" stroke="#c98200" strokeWidth="1.5" />
        <path d="M6 40h52" stroke="#6b3a14" strokeWidth="2" />
    </svg>
);
export const Trophy = ({ size = 120 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" className="lg-trophy">
        <defs><linearGradient id="tg" x1="0" x2="1"><stop offset="0" stopColor="#ffe27a" /><stop offset=".5" stopColor="#ffc41f" /><stop offset="1" stopColor="#e39a00" /></linearGradient></defs>
        <path d="M30 14h60v26c0 22-14 36-30 36S30 62 30 40z" fill="url(#tg)" stroke="#c98200" strokeWidth="3" />
        <path d="M30 22H14c0 20 8 30 22 32M90 22h16c0 20-8 30-22 32" fill="none" stroke="#e39a00" strokeWidth="6" strokeLinecap="round" />
        <rect x="54" y="74" width="12" height="16" fill="#e39a00" /><rect x="38" y="90" width="44" height="10" rx="3" fill="url(#tg)" stroke="#c98200" strokeWidth="3" />
        <rect x="30" y="100" width="60" height="12" rx="4" fill="#7a4a1a" />
        <path d="M60 26l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" fill="#fff6c7" />
    </svg>
);

const LETTERS = ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف'];
const PAL = [['#ff7a8a', '#c93a4e'], ['#2fc4e8', '#0b8fb3'], ['#8bd450', '#4a9a1a'], ['#ffb02e', '#d97a00'], ['#a78bfa', '#6d4cd6']];
export const DayBadge = ({ day, off = false, size = 64 }: { day: number; off?: boolean; size?: number }) => {
    const [c1, c2] = off ? ['#dfe4ee', '#b4bccd'] : PAL[(day - 1) % PAL.length];
    const shape = (day - 1) % 4;
    const p = shape === 0 ? <circle cx="32" cy="32" r="26" /> : shape === 1 ? <path d="M32 4l24 10v20c0 12-10 22-24 26C18 56 8 46 8 34V14z" /> : shape === 2 ? <path d="M32 4l8 10 12-2 2 12 10 8-8 10 0 12-12 0-12 10-12-10H12V42L4 32l10-8 2-12 12 2z" /> : <path d="M32 3l22 12v26L32 61 10 41V15z" />;
    return (
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
            <g fill={c1} stroke={c2} strokeWidth="3" strokeLinejoin="round">{p}</g>
            <circle cx="32" cy="32" r="15" fill="#fff" opacity={off ? 0.5 : 0.92} />
            <text x="32" y="40" textAnchor="middle" fontSize="22" fontWeight="800" fill={off ? '#9aa3b8' : c2}>{off ? '؟' : LETTERS[day - 1]}</text>
        </svg>
    );
};
export const MainBadge = ({ level, off = false, size = 76 }: { level: number; off?: boolean; size?: number }) => {
    const col = off ? ['#dfe4ee', '#b4bccd'] : ['#ffc928', '#d98b00'];
    return (
        <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
            <path d="M40 4l9 8 12-1 4 11 11 5-3 12 6 10-10 7-1 12-12 2-8 9-8-9-12-2-1-12-10-7 6-10-3-12 11-5 4-11 12 1z" fill={col[0]} stroke={col[1]} strokeWidth="3" strokeLinejoin="round" />
            <circle cx="40" cy="40" r="22" fill={off ? '#f2f4f9' : '#fff7d6'} stroke={col[1]} strokeWidth="2" />
            <LevelIcon level={level} off={off} />
        </svg>
    );
};
const LevelIcon = ({ level, off }: { level: number; off: boolean }) => {
    const c = off ? '#aab3c5' : '#6d4cd6';
    const icons: Record<number, React.ReactNode> = {
        1: <g><ellipse cx="40" cy="42" rx="9" ry="7" fill={c} /><circle cx="48" cy="36" r="5" fill={c} /><path d="M52 36l5 2-5 2z" fill={off ? '#ccd' : '#ffa21f'} /></g>,
        2: <g><path d="M24 40c8-6 14-6 16 0 2-6 8-6 16 0-8-1-12 3-16 8-4-5-8-9-16-8z" fill={c} /></g>,
        3: <path d="M22 54l14-24 8 12 6-8 8 20z" fill={c} />,
        4: <g><path d="M24 46h32M24 52h32" stroke={c} strokeWidth="4" /><path d="M28 36c4-6 20-6 24 0" stroke={c} strokeWidth="4" fill="none" /></g>,
        5: <g><path d="M24 48h32l-6 8H30z" fill={c} /><path d="M40 26v22M40 28l14 14H40" fill={c} /></g>,
        6: <g><path d="M40 24c2 8 12 10 12 20a12 12 0 01-24 0c0-10 10-12 12-20z" fill={c} /></g>,
        7: <g><circle cx="48" cy="32" r="8" fill={c} /><circle cx="52" cy="30" r="7" fill={off ? '#f2f4f9' : '#fff7d6'} /><rect x="26" y="40" width="10" height="16" fill={c} /><rect x="38" y="34" width="10" height="22" fill={c} /></g>,
        8: <g><path d="M24 54c2-18 12-26 32-24-6 4-8 10-8 14 4 0 8-2 10-4-2 12-12 20-34 14z" fill={c} /></g>,
        9: <g><path d="M24 52L56 30M24 36L56 52M28 28L52 56" stroke={c} strokeWidth="4" strokeLinecap="round" /></g>,
        10: <g><path d="M22 56V32h6v-6h6v6h4v-6h6v6h4v-6h6v6h4v24z" fill={c} /></g>,
    };
    return <g>{icons[level]}</g>;
};

export const Owl = ({ mood = 'happy', size = 110 }: { mood?: 'happy' | 'think' | 'cheer'; size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" className={mood === 'cheer' ? 'lg-bounce' : 'lg-float'}>
        <ellipse cx="60" cy="116" rx="26" ry="3" fill="#0002" />
        <path d="M22 46l-8-24 24 10M98 46l8-24-24 10" fill="#7a4a1a" />
        <ellipse cx="60" cy="68" rx="42" ry="44" fill="#9a6428" stroke="#6b3a14" strokeWidth="3" />
        <ellipse cx="60" cy="82" rx="26" ry="28" fill="#f6dfb0" />
        <path d="M44 74q4 4 8 0M56 82q4 4 8 0M68 74q4 4 8 0M50 92q4 4 8 0M62 92q4 4 8 0" stroke="#d9b072" strokeWidth="2" fill="none" />
        <circle cx="42" cy="50" r="17" fill="#fff" stroke="#6b3a14" strokeWidth="3" /><circle cx="78" cy="50" r="17" fill="#fff" stroke="#6b3a14" strokeWidth="3" />
        <circle cx={mood === 'think' ? 46 : 43} cy={mood === 'think' ? 46 : 51} r="7" fill="#1d2433" /><circle cx={mood === 'think' ? 82 : 77} cy={mood === 'think' ? 46 : 51} r="7" fill="#1d2433" />
        <circle cx="40" cy="48" r="2.4" fill="#fff" /><circle cx="74" cy="48" r="2.4" fill="#fff" />
        <path d="M54 58l6 10 6-10z" fill="#ffa21f" stroke="#d97a00" strokeWidth="2" strokeLinejoin="round" />
        <path d="M30 96c-12-4-16-18-10-30 2 14 8 22 18 24zM90 96c12-4 16-18 10-30-2 14-8 22-18 24z" fill="#7a4a1a" />
        <path d="M34 28h52l-6-12H40z" fill="#2c3e8c" stroke="#1b2766" strokeWidth="2" /><path d="M28 30h64" stroke="#1b2766" strokeWidth="4" strokeLinecap="round" /><path d="M86 28v14" stroke="#ffc928" strokeWidth="3" /><circle cx="86" cy="44" r="3" fill="#ffc928" />
        {mood === 'cheer' && <g><Star size={0} /><path d="M12 20l3 6 6 1-5 4 1 6-5-3-5 3 1-6-4-4 6-1z" fill="#ffc928" /></g>}
    </svg>
);

export const AVATARS = [
    { id: 0, name: 'مستكشف', skin: '#f2c9a0', top: '#2fc4e8', acc: 'hat' },
    { id: 1, name: 'مستكشفة', skin: '#e8b88c', top: '#ff7a8a', acc: 'scarf' },
    { id: 2, name: 'صاحب الكمّة', skin: '#d9a679', top: '#8bd450', acc: 'kuma' },
    { id: 3, name: 'عالم صغير', skin: '#f2c9a0', top: '#a78bfa', acc: 'glasses' },
    { id: 4, name: 'بطلة النجوم', skin: '#d9a679', top: '#ffb02e', acc: 'crown' },
    { id: 5, name: 'قائد الرحلة', skin: '#e8b88c', top: '#2c3e8c', acc: 'helmet' },
];
export const Avatar = ({ id, size = 72 }: { id: number; size?: number }) => {
    const a = AVATARS[id] || AVATARS[0];
    return (
        <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="40" r="38" fill="#e9f5ff" />
            <path d="M12 76c2-16 14-22 28-22s26 6 28 22z" fill={a.top} />
            <circle cx="40" cy="36" r="17" fill={a.skin} />
            <circle cx="34" cy="36" r="2.4" fill="#1d2433" /><circle cx="46" cy="36" r="2.4" fill="#1d2433" />
            <path d="M34 44q6 5 12 0" stroke="#1d2433" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            {a.acc === 'hat' && <g><path d="M20 28h40l-4-12H24z" fill="#a8602b" /><rect x="16" y="26" width="48" height="5" rx="2.5" fill="#7a4a1a" /></g>}
            {a.acc === 'scarf' && <g><path d="M21 34c0-14 8-20 19-20s19 6 19 20c-4-8-10-12-19-12s-15 4-19 12z" fill="#ff7a8a" /><path d="M24 52q16 8 32 0" stroke="#ff7a8a" strokeWidth="6" fill="none" /></g>}
            {a.acc === 'kuma' && <g><path d="M22 28c0-10 8-14 18-14s18 4 18 14z" fill="#fff" stroke="#d8dee9" strokeWidth="1.5" /><path d="M26 24h28M24 27h32" stroke="#8bd450" strokeWidth="2" /></g>}
            {a.acc === 'glasses' && <g fill="none" stroke="#1d2433" strokeWidth="2"><circle cx="34" cy="36" r="6" /><circle cx="46" cy="36" r="6" /><path d="M40 36h0" /></g>}
            {a.acc === 'crown' && <path d="M26 24l4-10 5 6 5-8 5 8 5-6 4 10z" fill="#ffc928" stroke="#d98b00" strokeWidth="1.5" />}
            {a.acc === 'helmet' && <path d="M22 32c0-14 8-20 18-20s18 6 18 20z" fill="#e9eef8" stroke="#2c3e8c" strokeWidth="2.5" />}
        </svg>
    );
};

/** Scenery per level: sky, hills and a motif. */
const SKY: [string, string][] = [['#bfeaff', '#e8f9d6'], ['#7cc7ff', '#fff2cf'], ['#ffd9a0', '#ffeecb'], ['#ffe3b0', '#fff6dc'], ['#8fe0ff', '#fff0c4'], ['#ffdca8', '#ffeed0'], ['#1b2766', '#4b3a8c'], ['#c8f0b0', '#f2ffd0'], ['#a8e6cf', '#fffbd0'], ['#3a2a7a', '#e58a5a']];
export const Scene = ({ level, w = 320, h = 140 }: { level: number; w?: number; h?: number }) => {
    const [a, b] = SKY[level - 1];
    const night = level === 7 || level === 10;
    return (
        <svg viewBox="0 0 320 140" width="100%" height={h} preserveAspectRatio="xMidYMid slice" role="img" aria-label="مشهد المستوى" style={{ display: 'block' }}>
            <defs><linearGradient id={`sk${level}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
            <rect width="320" height="140" fill={`url(#sk${level})`} />
            {night ? <g><circle cx="262" cy="30" r="14" fill="#fff6c7" /><circle cx="268" cy="26" r="12" fill={a} />{[[30, 20], [80, 40], [140, 16], [200, 34], [300, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill="#fff" />)}</g> : <circle cx="258" cy="32" r="18" fill="#fff3a8" />}
            {level === 1 && <g><path d="M0 120c60-30 120-20 180-6 60 14 100 4 140-10v36H0z" fill="#7bc65a" />{[40, 120, 220].map((x) => <g key={x}><rect x={x} y="76" width="8" height="40" fill="#7a4a1a" /><circle cx={x + 4} cy="68" r="22" fill="#3f9a3a" /></g>)}<ellipse cx="170" cy="46" rx="6" ry="4" fill="#9a6428" /><ellipse cx="196" cy="34" rx="6" ry="4" fill="#9a6428" /></g>}
            {level === 2 && <g><path d="M0 110L60 50l50 50 40-40 60 60 50-50 60 40v30H0z" fill="#6f8fbf" /><path d="M60 50l-12 14h24zM150 60l-10 12h20z" fill="#fff" /><path d="M120 40c10-8 20-8 30 0-10-2-20-2-30 0zM100 30c8-6 16-6 24 0" stroke="#7a4a1a" strokeWidth="3" fill="none" /></g>}
            {level === 3 && <g><path d="M0 130L50 60l40 40 50-70 60 80 50-50 70 50v10H0z" fill="#b98a5a" /><path d="M50 60l-8 12h16zM140 30l-10 18h20z" fill="#f6e7d0" /><path d="M0 135c60-20 140-30 320-6v11H0z" fill="#8a6a40" /><circle cx="200" cy="112" r="3" fill="#2c3e8c" /><circle cx="212" cy="108" r="3" fill="#ff7a8a" /></g>}
            {level === 4 && <g><path d="M0 115h320v25H0z" fill="#d9b072" />{[40, 80, 250].map((x) => <g key={x}><rect x={x} y="78" width="6" height="40" fill="#7a4a1a" /><path d={`M${x + 3} 80c-20-4-26 8-30 10 12-2 20-2 30-4 10 4 18 4 30 2-4-2-10-14-30-8z`} fill="#3f9a3a" /></g>)}<path d="M120 124c40-6 80-6 110 0" stroke="#4aa8d8" strokeWidth="8" fill="none" strokeLinecap="round" /><rect x="150" y="84" width="40" height="32" fill="#e9c58f" stroke="#b98a5a" strokeWidth="2" /></g>}
            {level === 5 && <g><rect y="86" width="320" height="54" fill="#38b6e8" /><path d="M0 98c20-6 40 6 60 0s40 6 60 0 40 6 60 0 40 6 60 0 40 6 80 0" stroke="#fff" strokeWidth="2" fill="none" opacity=".7" /><path d="M96 92h90l-14 14H110z" fill="#8a4b1a" /><path d="M140 40v52M140 42l34 40h-34M138 48l-26 34h26" fill="#fff" stroke="#c9a46a" strokeWidth="2" /><path d="M0 120h320v20H0z" fill="#f2d79a" /></g>}
            {level === 6 && <g><path d="M0 112c60-12 120-10 180 0s100 6 140-6v34H0z" fill="#efc47a" /><rect x="190" y="70" width="6" height="40" fill="#7a4a1a" /><path d="M193 72c-22-6-30 8-34 12 14-2 22-2 34-4 12 4 22 4 34 2-4-2-10-16-34-10z" fill="#3f9a3a" /><ellipse cx="120" cy="120" rx="34" ry="8" fill="#4aa8d8" /><circle cx="60" cy="100" r="10" fill="#ffc928" /></g>}
            {level === 7 && <g>{[[20, 70, 36], [62, 52, 40], [110, 80, 30], [150, 60, 44], [200, 74, 34], [246, 48, 42], [290, 70, 30]].map(([x, y, w2], i) => <g key={i}><rect x={x} y={y} width={w2} height={140 - y} fill="#232e6b" />{[0, 1, 2].map((r) => <rect key={r} x={x + 6} y={y + 8 + r * 16} width="6" height="8" fill="#ffd96a" />)}</g>)}<path d="M0 126h320v14H0z" fill="#161d4c" /></g>}
            {level === 8 && <g><path d="M0 120c80-14 160-14 320 0v20H0z" fill="#5fb74a" />{[30, 100, 200, 280].map((x, i) => <g key={x}><rect x={x} y={64 - i * 4} width="9" height="60" fill="#6b4a1a" /><circle cx={x + 4} cy={58 - i * 4} r="26" fill="#2e8a3a" /></g>)}<path d="M150 112c4-16 20-16 26-10l8-4-4 12 6 6-14 2z" fill="#e8742a" /></g>}
            {level === 9 && <g><path d="M0 106c60-24 120-24 180-8 60 16 100 12 140-4v46H0z" fill="#79c76a" /><path d="M0 128c80-16 180-6 320-4v16H0z" fill="#5aa84a" />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={120 + i * 14} y="82" width="7" height="44" rx="3" transform={`rotate(${(i - 2.5) * 6} ${124 + i * 14} 126)`} fill="#a8602b" />)}<path d="M112 100h100" stroke="#ffc928" strokeWidth="6" strokeLinecap="round" /></g>}
            {level === 10 && <g><path d="M0 124c80-12 240-12 320 0v16H0z" fill="#6b3a6b" /><path d="M96 124V62h20v12h14V62h20v12h14V62h20v12h14V62h20v62z" fill="#e0a868" stroke="#8a5a2a" strokeWidth="2" /><path d="M148 124v-26a12 12 0 0124 0v26z" fill="#3a2250" /><path d="M160 50v12M160 50l14 4-14 4" stroke="#ffc928" strokeWidth="3" fill="#ffc928" /></g>}
        </svg>
    );
};
