let ctx: AudioContext | null = null;
let musicOn = false;
let sfxOn = true;
let timer: ReturnType<typeof setTimeout> | null = null;
let level = 1;
let step = 0;
let master: GainNode | null = null;

function ensure(): AudioContext | null {
    try {
        if (!ctx) {
            const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
            if (!AC) return null;
            ctx = new AC();
            master = ctx!.createGain();
            master.gain.value = 0.9;
            master.connect(ctx!.destination);
        }
        if (ctx!.state === 'suspended') void ctx!.resume();
        return ctx;
    } catch {
        return null;
    }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number) {
    const c = ensure();
    if (!c || !master) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    const t = c.currentTime + start;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + dur + 0.05);
}

export function unlockAudio() { ensure(); }
export function setSfx(on: boolean) { sfxOn = on; }

export function sfx(kind: 'ok' | 'no' | 'tap' | 'star' | 'win' | 'key') {
    if (!sfxOn) return;
    if (kind === 'tap') tone(520, 0, 0.07, 'sine', 0.08);
    if (kind === 'ok') { tone(660, 0, 0.14, 'triangle', 0.18); tone(880, 0.12, 0.2, 'triangle', 0.18); tone(1175, 0.26, 0.3, 'triangle', 0.16); }
    if (kind === 'no') { tone(330, 0, 0.18, 'sine', 0.1); tone(262, 0.15, 0.24, 'sine', 0.1); }
    if (kind === 'star') { tone(988, 0, 0.1, 'sine', 0.12); tone(1319, 0.08, 0.2, 'sine', 0.12); }
    if (kind === 'key') { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.16)); }
    if (kind === 'win') { [523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.14, 0.4, 'triangle', 0.18)); }
}

const SCALES = [[0, 2, 4, 7, 9], [0, 2, 5, 7, 9], [0, 3, 5, 7, 10], [0, 2, 4, 7, 9]];
function loop() {
    if (!musicOn) return;
    const scale = SCALES[level % SCALES.length];
    const root = 196 * Math.pow(2, ((level * 2) % 7) / 12);
    const idx = scale[(step * 3 + (step % 2 ? 1 : 0)) % scale.length] + (step % 8 < 4 ? 0 : 12);
    const f = root * Math.pow(2, idx / 12);
    tone(f, 0, 0.55, 'sine', 0.05);
    if (step % 4 === 0) tone(root / 2, 0, 1.6, 'triangle', 0.035);
    step++;
    timer = setTimeout(loop, 520);
}
export function setMusic(on: boolean, lv = 1) {
    level = lv;
    if (on && !musicOn) { musicOn = true; ensure(); if (timer) clearTimeout(timer); loop(); }
    if (!on) { musicOn = false; if (timer) clearTimeout(timer); timer = null; }
}
export function setMusicLevel(lv: number) { level = lv; }

export function canSpeak() { return typeof window !== 'undefined' && 'speechSynthesis' in window; }
export function speak(text: string) {
    try {
        if (!canSpeak()) return;
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ar-SA';
        u.rate = 0.85;
        const v = window.speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith('ar'));
        if (v) u.voice = v;
        window.speechSynthesis.speak(u);
    } catch { /* speech not available */ }
}
