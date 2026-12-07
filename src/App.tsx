import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CopyButton, FileCard, useLocalState } from './shim';
import logo from './logo.jpg';
import { DAYS, DAY_TITLES, LEVELS } from './data';
import { Avatar, AVATARS, Chest, DayBadge, Gem, Key, Lock, MainBadge, Owl, Scene, Star, Trophy } from './art';
import { Challenge, ar, instruction } from './challenge';
import { canSpeak, setMusic, setSfx, sfx, speak, unlockAudio } from './audio';

const TOTAL = DAYS.reduce((n, d) => n + d.length, 0); // 120
const DAYCOUNT = DAYS.length; // 20
const bit = (s: string, i: number) => s[i] === '1';
const setBit = (s: string, i: number) => s.slice(0, i) + '1' + s.slice(i + 1);
const ZERO = (n: number) => '0'.repeat(n);
const dayStart = (d: number) => d * 6;

interface Student { id: string; name: string; avatar: number; solved: string; clean: string; chests: string; made: string }
interface G { v: 1; startDate: string; unlockAll: boolean; pin: string; music: boolean; sfx: boolean; active: string; students: Student[] }
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const INIT: G = { v: 1, startDate: '', unlockAll: false, pin: '1234', music: true, sfx: true, active: '', students: [] };
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const dateAr = (s: string) => { const [y, m, d] = s.split('-').map(Number); return ar(`${d} ${MONTHS[m - 1]} ${y}`); };
const dayDiff = (a: string, b: string) => Math.round((new Date(b + 'T00:00:00').getTime() - new Date(a + 'T00:00:00').getTime()) / 86400000);

function stats(s: Student) {
    const dayDone: boolean[] = [];
    const dayCount: number[] = [];
    for (let d = 0; d < DAYCOUNT; d++) { let c = 0; for (let i = 0; i < DAYS[d].length; i++) if (bit(s.solved, dayStart(d) + i)) c++; dayCount.push(c); dayDone.push(c === DAYS[d].length); }
    const solved = dayCount.reduce((a, b) => a + b, 0);
    const clean = s.clean.split('').filter((c) => c === '1').length;
    const levelDone = LEVELS.map((_, l) => dayDone[2 * l] && dayDone[2 * l + 1]);
    const daysDone = dayDone.filter(Boolean).length;
    const levelsDone = levelDone.filter(Boolean).length;
    const chests = s.chests.split('').filter((c) => c === '1').length;
    const stars = solved + daysDone * 3 + chests * 5;
    const pct = Math.round((solved / TOTAL) * 100);
    const curDay = Math.min(dayDone.findIndex((x) => !x) === -1 ? DAYCOUNT - 1 : dayDone.findIndex((x) => !x), DAYCOUNT - 1);
    return { dayDone, dayCount, solved, clean, levelDone, daysDone, levelsDone, chests, stars, pct, curDay, left: TOTAL - solved, all: levelsDone === 10 };
}

type Screen = 'intro' | 'home' | 'map' | 'level' | 'play' | 'ach' | 'help' | 'about' | 'dash' | 'cert' | 'code' | 'done';

const toHex = (bits: string) => { let o = ''; for (let i = 0; i < bits.length; i += 4) o += parseInt(bits.slice(i, i + 4).padEnd(4, '0'), 2).toString(16); return o; };
const fromHex = (h: string, n: number) => { let o = ''; for (const c of h) o += parseInt(c, 16).toString(2).padStart(4, '0'); return o.slice(0, n).padEnd(n, '0'); };

export function App() {
    const [g, setG, saved] = useLocalState<G>('lughati.v1', INIT);
    const [screen, setScreen] = useState<Screen>('intro');
    const [lv, setLv] = useState(1);
    const [day, setDay] = useState(0);
    const [ci, setCi] = useState(0);
    const [msg, setMsg] = useState<{ t: string; mood: 'happy' | 'think' | 'cheer' }>({ t: 'مرحبًا يا بطل! أنا «نبراس» مرشدك في الرحلة.', mood: 'happy' });
    const [teacher, setTeacher] = useState(false);
    const [celebrate, setCelebrate] = useState<{ day: number; levelDone: boolean } | null>(null);

    const student = g.students.find((s) => s.id === g.active) || null;
    const st = student ? stats(student) : null;

    useEffect(() => { setSfx(g.sfx); }, [g.sfx]);
    useEffect(() => { setMusic(g.music && screen !== 'intro', lv); }, [g.music, screen, lv]);

    const gRef = useRef(g);
    gRef.current = g;
    const update = (fn: (g: G) => G) => { if (!saved.ready) return; const nx = fn(gRef.current); gRef.current = nx; setG(nx); };
    const updStudent = (fn: (s: Student) => Student) => update((x) => ({ ...x, students: x.students.map((s) => (s.id === x.active ? fn(s) : s)) }));

    const today = todayStr();
    const dayOpen = (d: number): { open: boolean; why: string } => {
        if (!student || !st) return { open: false, why: '' };
        if (g.unlockAll) return { open: true, why: '' };
        if (d > 0 && !st.dayDone[d - 1]) return { open: false, why: 'أكمل اليوم السابق أولًا' };
        const start = g.startDate || today;
        const diff = dayDiff(start, today);
        if (diff < d) return { open: false, why: 'يفتح في موعده المحدد' };
        return { open: true, why: '' };
    };

    const go = (s: Screen) => { sfx('tap'); setScreen(s); if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 }); };
    const openDay = (d: number) => {
        if (!st) return;
        setDay(d); setLv(Math.floor(d / 2) + 1);
        const first = DAYS[d].findIndex((_, i) => !bit(student!.solved, dayStart(d) + i));
        setCi(first === -1 ? 0 : first);
        setMsg({ t: 'هيا نبدأ! اقرأ السؤال جيدًا.', mood: 'happy' });
        go('play');
    };

    const solvedNow = (clean: boolean) => {
        const cur = gRef.current;
        const student = cur.students.find((x) => x.id === cur.active);
        if (!student) return;
        const idx = dayStart(day) + ci;
        if (bit(student.solved, idx)) return;
        const before = stats(student);
        const ns: Student = { ...student, solved: setBit(student.solved, idx), clean: clean ? setBit(student.clean, idx) : student.clean };
        const after = stats(ns);
        let fin = ns;
        let celeb: { day: number; levelDone: boolean } | null = null;
        if (after.dayDone[day] && !before.dayDone[day]) {
            const l = Math.floor(day / 2);
            const levelDone = after.levelDone[l] && !before.levelDone[l];
            if (levelDone) fin = { ...ns, chests: setBit(ns.chests, l) };
            celeb = { day, levelDone };
        }
        update((x) => ({ ...x, students: x.students.map((s) => (s.id === x.active ? fin : s)) }));
        setCelebrate(celeb);
    };

    const next = () => {
        sfx('tap');
        if (celebrate) { setScreen('done'); return; }
        const n = DAYS[day].length;
        let k = ci + 1;
        for (let t = 0; t < n; t++) { const j = (ci + 1 + t) % n; if (!bit(student!.solved, dayStart(day) + j)) { k = j; break; } }
        setCi(k % n);
        setMsg({ t: 'استمر، أنت تتقدم!', mood: 'happy' });
    };

    const askName = !student;

    // ---------- screens ----------
    let body: React.ReactNode = null;
    if (!saved.ready) body = <div className="lg-center"><Owl mood="think" /><p>جارٍ تجهيز المغامرة…</p></div>;
    else if (screen === 'intro') body = <Intro onStart={() => { unlockAudio(); sfx('key'); setScreen('home'); }} />;
    else if (askName && screen !== 'dash' && screen !== 'code') body = <Welcome g={g} onCreate={(name, avatar) => { const id = 's' + Date.now().toString(36); update((x) => ({ ...x, startDate: x.startDate || todayStr(), active: id, students: [...x.students, { id, name, avatar, solved: ZERO(TOTAL), clean: ZERO(TOTAL), chests: ZERO(10), made: todayStr() }] })); sfx('ok'); setMsg({ t: `أهلًا ${name}! ابدأ مغامرتك الآن.`, mood: 'cheer' }); }} onTeacher={() => go('dash')} onCode={() => go('code')} onPick={(id) => { update((x) => ({ ...x, active: id })); sfx('tap'); }} />;
    else if (screen === 'home' && student && st) body = <Home g={g} s={student} st={st} msg={msg} onGo={go} onContinue={() => { const d = st.curDay; if (dayOpen(d).open) openDay(d); else go('map'); }} onToggle={(k) => { sfx('tap'); update((x) => ({ ...x, [k]: !x[k] })); }} onSwitch={() => update((x) => ({ ...x, active: '' }))} />;
    else if (screen === 'map' && student && st) body = <MapScreen st={st} dayOpen={dayOpen} onLevel={(l) => { setLv(l); go('level'); }} onBack={() => go('home')} />;
    else if (screen === 'level' && student && st) body = <LevelScreen l={lv} s={student} st={st} dayOpen={dayOpen} onDay={openDay} onBack={() => go('map')} />;
    else if (screen === 'play' && student && st) body = <Play day={day} ci={ci} setCi={(i) => { sfx('tap'); setCi(i); }} s={student} st={st} msg={msg} setMsg={(t, mood) => setMsg({ t, mood })} onSolved={solvedNow} onNext={next} celebrating={!!celebrate} onBack={() => { setCelebrate(null); go('level'); }} />;
    else if (screen === 'done' && student && celebrate) body = <DayDone s={student} cel={celebrate} st={st!} onMap={() => { setCelebrate(null); go('level'); }} onCert={() => { setCelebrate(null); go('cert'); }} />;
    else if (screen === 'ach' && student && st) body = <Ach s={student} st={st} onBack={() => go('home')} onCert={() => go('cert')} />;
    else if (screen === 'help') body = <Help onBack={() => go('home')} />;
    else if (screen === 'about') body = <About onBack={() => go('home')} />;
    else if (screen === 'cert' && student && st) body = <Cert s={student} st={st} onBack={() => go('ach')} />;
    else if (screen === 'code') body = <Code g={g} s={student} onBack={() => go(student ? 'home' : 'home')} onImport={(s) => { update((x) => ({ ...x, startDate: x.startDate || todayStr(), active: s.id, students: [...x.students.filter((y) => y.id !== s.id), s] })); sfx('ok'); go('home'); }} />;
    else if (screen === 'dash') body = <Dash g={g} update={update} teacher={teacher} setTeacher={setTeacher} onBack={() => go('home')} onPick={(id) => { update((x) => ({ ...x, active: id })); go('home'); }} />;
    else body = <Home g={g} s={student!} st={st!} msg={msg} onGo={go} onContinue={() => go('map')} onToggle={() => undefined} onSwitch={() => undefined} />;

    return (
        <FileCard lang="ar" dir="rtl">
            <div className="lg-app" dir="rtl" lang="ar">
                {screen !== 'intro' && saved.ready && <TopBar g={g} student={student} st={st} onHome={() => go('home')} />}
                {body}
                {saved.message && <p className="lg-savenote" role="status">{saved.message}</p>}
                <footer className="lg-footer"><span>مدرسة البشرى الخاصة – سلطنة عُمان</span><strong>برمجة: المهندس محمد عبد الواحد</strong><a className="lg-wa" href="https://wa.me/96871787129" target="_blank" rel="noopener noreferrer">تواصل عبر واتساب</a></footer>
            </div>
        </FileCard>
    );
}

// ---------- parts ----------
function Credits() {
    return (
        <div className="lg-credit">
            <span>المشرفة</span><strong>الأستاذة أميرة خرفوش</strong>
            <span>معلمة المادة (إعداد وتنفيذ)</span><strong>الأستاذة مروة محمود</strong>
            <span>الصف الرابع أحادي – مادة أحب لغتي</span>
        </div>
    );
}

function TopBar({ g, student, st, onHome }: { g: G; student: Student | null; st: ReturnType<typeof stats> | null; onHome: () => void }) {
    return (
        <header className="lg-top">
            <button type="button" className="lg-logo" onClick={onHome} aria-label="الصفحة الرئيسية"><img src={logo} alt="شعار مدرسة البشرى الخاصة" /></button>
            <div className="lg-topmid"><strong>مغامرة أبطال اللغة العربية</strong><span>Arabic Champions Adventure</span></div>
            {student && st && <div className="lg-chips"><span className="lg-pill"><Star size={18} />{ar(st.stars)}</span><span className="lg-pill"><Key size={20} />{ar(st.levelsDone)}</span></div>}
        </header>
    );
}

function Intro({ onStart }: { onStart: () => void }) {
    return (
        <section className="lg-intro">
            <div className="lg-introsky">
                <Scene level={10} h={230} />
                <div className="lg-introtrophy"><Trophy size={150} /></div>
                {[10, 30, 55, 78, 90].map((l, i) => <span key={i} className="lg-spark" style={{ insetInlineStart: l + '%', animationDelay: i * 0.4 + 's', top: 14 + (i % 3) * 22 + 'px' }}><Star size={16 + (i % 3) * 4} /></span>)}
            </div>
            <div className="lg-introbody">
                <img className="lg-biglogo" src={logo} alt="شعار مدرسة البشرى الخاصة" />
                <p className="lg-school">مدرسة البشرى الخاصة – سلطنة عُمان</p>
                <h1 className="lg-title">مغامرة أبطال اللغة العربية</h1>
                <p className="lg-en" dir="ltr">Arabic Champions Adventure</p>
                <p className="lg-slogan">تعلّم، العب، اجمع النجوم، وكن بطل اللغة العربية!</p>
                <p className="lg-lead">{ar('٢٠')} يومًا من المغامرة والتعلم والإبداع، والكأس الذهبي بانتظارك!</p>
                <button type="button" className="lg-start" onClick={onStart}>ابدأ المغامرة</button>
                <Credits />
            </div>
        </section>
    );
}

function Welcome({ g, onCreate, onTeacher, onCode, onPick }: { g: G; onCreate: (n: string, a: number) => void; onTeacher: () => void; onCode: () => void; onPick: (id: string) => void }) {
    const [name, setName] = useState('');
    const [av, setAv] = useState(0);
    return (
        <section className="lg-card lg-welcome">
            <div className="lg-guide"><Owl mood="happy" size={96} /><div className="lg-bubble">أهلًا بك يا مستكشف! أنا «نبراس». أخبرني باسمك واختر شخصيتك لننطلق إلى قلعة أبطال اللغة العربية.</div></div>
            <label className="lg-label" htmlFor="lg-name">اسم الطالب</label>
            <input id="lg-name" className="lg-input" value={name} maxLength={24} placeholder="اكتب اسمك هنا" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && name.trim()) onCreate(name.trim(), av); }} />
            <p className="lg-label">اختر شخصيتك</p>
            <div className="lg-avatars">{AVATARS.map((a) => <button type="button" key={a.id} className={'lg-av' + (av === a.id ? ' is-sel' : '')} onClick={() => { setAv(a.id); sfx('tap'); }} aria-label={a.name} aria-pressed={av === a.id}><Avatar id={a.id} size={64} /><span>{a.name}</span></button>)}</div>
            <button type="button" className="lg-btn lg-btn-go lg-wide" disabled={!name.trim() || g.students.length >= 25} onClick={() => onCreate(name.trim(), av)}>هيا بنا</button>
            {g.students.length > 0 && <div className="lg-prev"><p className="lg-label">أو تابع كطالب سبق له اللعب هنا</p><div className="lg-inline">{g.students.map((s) => <button type="button" key={s.id} className="lg-btn lg-btn-ghost" onClick={() => onPick(s.id)}>{s.name}</button>)}</div></div>}
            <div className="lg-linkrow"><button type="button" className="lg-btn lg-btn-ghost" onClick={onCode}>لدي رمز تقدم سابق</button><button type="button" className="lg-btn lg-btn-ghost" onClick={onTeacher}>لوحة المعلم</button></div>
        </section>
    );
}

function Home({ g, s, st, msg, onGo, onContinue, onToggle, onSwitch }: { g: G; s: Student; st: ReturnType<typeof stats>; msg: { t: string; mood: 'happy' | 'think' | 'cheer' }; onGo: (s: Screen) => void; onContinue: () => void; onToggle: (k: 'music' | 'sfx') => void; onSwitch: () => void }) {
    const started = st.solved > 0;
    const level = LEVELS[Math.floor(st.curDay / 2)];
    return (
        <section>
            <div className="lg-card lg-hero">
                <Avatar id={s.avatar} size={72} />
                <div><h2 className="lg-h2">أهلًا يا {s.name}!</h2><p className="lg-sub">{st.all ? 'أنت بطل اللغة العربية!' : `مستواك الحالي: ${level.name}`}</p></div>
            </div>
            <div className="lg-guide"><Owl mood={msg.mood} size={84} /><div className="lg-bubble">{ar(msg.t)}</div></div>
            <div className="lg-motive">
                <div className="lg-motivetro"><Trophy size={80} /></div>
                <div><h3>مغامرتك اليوم… وتكريمك غدًا!</h3><p>عزيزي الطالب، أكمل مغامرة أبطال اللغة العربية، واجتز جميع المستويات، واحصل على الكأس الذهبي، لتكون من أبطال اللغة العربية الذين سيتم تكريمهم في مدرسة البشرى الخاصة مع بداية الفصل الدراسي الثاني.</p></div>
            </div>
            <div className="lg-counters">
                <Counter label="اليوم الحالي" value={ar(Math.min(st.curDay + 1, 20))} />
                <Counter label="الأيام المكتملة" value={`${ar(st.daysDone)} من ${ar(20)}`} />
                <Counter label="المستويات المكتملة" value={`${ar(st.levelsDone)} من ${ar(10)}`} />
                <Counter label="النجوم" value={ar(st.stars)} />
                <Counter label="نسبة الإنجاز" value={ar(st.pct) + '٪'} />
                <Counter label="المستوى الحالي" value={ar(Math.floor(st.curDay / 2) + 1)} />
                <Counter label="المهام المتبقية" value={ar(st.left)} />
                <Counter label="المفاتيح الذهبية" value={`${ar(st.levelsDone)} من ${ar(10)}`} />
            </div>
            <div className="lg-bar" role="progressbar" aria-valuenow={st.pct} aria-valuemin={0} aria-valuemax={100} aria-label="نسبة الإنجاز"><span style={{ width: st.pct + '%' }} /></div>
            <div className="lg-menu">
                <button type="button" className="lg-big lg-big-primary" onClick={onContinue}>{started ? 'تابع المغامرة' : 'ابدأ المغامرة'}</button>
                <button type="button" className="lg-big" onClick={() => onGo('map')}>خريطة المغامرات</button>
                <button type="button" className="lg-big" onClick={() => onGo('ach')}>خزانة إنجازاتي</button>
                <button type="button" className="lg-big" onClick={() => onGo('help')}>التعليمات</button>
                <button type="button" className={'lg-big' + (g.music ? ' is-on' : '')} onClick={() => onToggle('music')} aria-pressed={g.music}>الموسيقى: {g.music ? 'تعمل' : 'متوقفة'}</button>
                <button type="button" className={'lg-big' + (g.sfx ? ' is-on' : '')} onClick={() => onToggle('sfx')} aria-pressed={g.sfx}>المؤثرات: {g.sfx ? 'تعمل' : 'متوقفة'}</button>
                <button type="button" className="lg-big" onClick={() => onGo('about')}>عن اللعبة</button>
                <button type="button" className="lg-big" onClick={() => onGo('code')}>حفظ التقدم برمز</button>
                <button type="button" className="lg-big" onClick={() => onGo('dash')}>لوحة المعلم</button>
                <button type="button" className="lg-big" onClick={onSwitch}>طالب آخر</button>
            </div>
        </section>
    );
}
const Counter = ({ label, value }: { label: string; value: string }) => <div className="lg-counter"><strong>{value}</strong><span>{label}</span></div>;

function Back({ onBack, label = 'رجوع' }: { onBack: () => void; label?: string }) { return <button type="button" className="lg-btn lg-btn-ghost lg-back" onClick={onBack}>→ {label}</button>; }

function MapScreen({ st, dayOpen, onLevel, onBack }: { st: ReturnType<typeof stats>; dayOpen: (d: number) => { open: boolean; why: string }; onLevel: (l: number) => void; onBack: () => void }) {
    return (
        <section>
            <Back onBack={onBack} />
            <h2 className="lg-h2">خريطة المغامرات</h2>
            <p className="lg-sub">عشرة مستويات، لكل مستوى يومان. أكمل المستوى لتحصل على الشارة والمفتاح الذهبي.</p>
            <ol className="lg-map">
                {LEVELS.map((l, i) => {
                    const done = st.levelDone[i];
                    const open = dayOpen(2 * i).open || st.dayDone[2 * i] || st.dayCount[2 * i] > 0;
                    const cnt = st.dayCount[2 * i] + st.dayCount[2 * i + 1];
                    const cur = !done && Math.floor(st.curDay / 2) === i;
                    return (
                        <li key={l.id} className={'lg-node' + (i % 2 ? ' is-r' : '')}>
                            <button type="button" className={'lg-nodecard' + (done ? ' is-done' : '') + (cur ? ' is-cur' : '') + (!open ? ' is-locked' : '')} onClick={() => onLevel(l.id)}>
                                <div className="lg-nodeart"><Scene level={l.id} h={92} />{!open && <span className="lg-lockov"><Lock size={34} /></span>}</div>
                                <div className="lg-nodetxt">
                                    <span className="lg-nodenum">المستوى {ar(l.id)}</span>
                                    <strong>{l.name}</strong>
                                    <small>{l.lesson}</small>
                                    <div className="lg-mini"><span style={{ width: (cnt / 12) * 100 + '%' }} /></div>
                                    <span className="lg-nodemeta">{done ? <>مكتمل <Key size={18} /></> : open ? `${ar(cnt)} من ${ar(12)} تحديًا` : 'مغلق'}</span>
                                </div>
                                {done && <MainBadge level={l.id} size={44} />}
                            </button>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}

function LevelScreen({ l, s, st, dayOpen, onDay, onBack }: { l: number; s: Student; st: ReturnType<typeof stats>; dayOpen: (d: number) => { open: boolean; why: string }; onDay: (d: number) => void; onBack: () => void }) {
    const L = LEVELS[l - 1];
    return (
        <section>
            <Back onBack={onBack} label="الخريطة" />
            <div className="lg-levelhead"><Scene level={l} h={150} /><div className="lg-levelover"><span>المستوى {ar(l)}</span><h2>{L.name}</h2></div></div>
            <p className="lg-sub">{L.lesson}</p>
            <div className="lg-guide"><Owl size={70} /><div className="lg-bubble">{L.story}</div></div>
            <p className="lg-sub">المهارات: {L.focus}</p>
            <div className="lg-days">
                {[0, 1].map((k) => {
                    const d = (l - 1) * 2 + k;
                    const o = dayOpen(d);
                    const done = st.dayDone[d];
                    return (
                        <div key={d} className={'lg-day' + (done ? ' is-done' : '') + (!o.open ? ' is-locked' : '')}>
                            <DayBadge day={d + 1} off={!done} size={56} />
                            <div className="lg-daytxt"><strong>اليوم {ar(d + 1)}</strong><span>{DAY_TITLES[d]}</span>
                                <div className="lg-dots">{DAYS[d].map((_, i) => <i key={i} className={bit(s.solved, dayStart(d) + i) ? 'on' : ''} />)}</div>
                            </div>
                            {o.open ? <button type="button" className="lg-btn lg-btn-go" onClick={() => onDay(d)}>{done ? 'راجع' : st.dayCount[d] > 0 ? 'أكمل' : 'ابدأ'}</button> : <span className="lg-lockmsg"><Lock size={26} /><small>{o.why}</small></span>}
                        </div>
                    );
                })}
            </div>
            <div className="lg-rewards">
                <div><MainBadge level={l} off={!st.levelDone[l - 1]} size={60} /><small>شارة المستوى</small></div>
                <div><Key size={50} off={!st.levelDone[l - 1]} /><small>المفتاح الذهبي</small></div>
                <div><Chest size={56} open={bit(s.chests, l - 1)} /><small>صندوق الكنز</small></div>
            </div>
        </section>
    );
}

function Play({ day, ci, setCi, s, st, msg, setMsg, onSolved, onNext, celebrating, onBack }: { day: number; ci: number; setCi: (i: number) => void; s: Student; st: ReturnType<typeof stats>; msg: { t: string; mood: 'happy' | 'think' | 'cheer' }; setMsg: (t: string, m: 'happy' | 'think' | 'cheer') => void; onSolved: (clean: boolean) => void; onNext: () => void; celebrating: boolean; onBack: () => void }) {
    const ch = DAYS[day][ci];
    const id = `d${day}c${ci}`;
    const solved = bit(s.solved, dayStart(day) + ci);
    const L = LEVELS[Math.floor(day / 2)];
    return (
        <section>
            <div className="lg-playhead"><Back onBack={onBack} label="المستوى" /><span className="lg-pill"><span>اليوم {ar(day + 1)}</span><span>، التحدي {ar(ci + 1)} من {ar(6)}</span></span></div>
            <div className="lg-miniscene"><Scene level={L.id} h={70} /><span>{L.name}</span></div>
            <div className="lg-steps">{DAYS[day].map((_, i) => <button type="button" key={i} className={'lg-step' + (i === ci ? ' is-cur' : '') + (bit(s.solved, dayStart(day) + i) ? ' is-ok' : '')} onClick={() => setCi(i)} aria-label={`التحدي ${i + 1}`}>{ar(i + 1)}</button>)}</div>
            <div className="lg-card">
                <div className="lg-toolrow">
                    {canSpeak() && <button type="button" className="lg-btn lg-btn-ghost" onClick={() => speak(instruction(ch))}>استمع إلى السؤال</button>}
                    {solved && <span className="lg-pill is-soft">تم إنجازه — لا تتكرر المكافأة</span>}
                </div>
                <Challenge key={id} ch={ch} id={id} alreadySolved={solved} onSolved={onSolved} onSay={setMsg} />
            </div>
            <div className="lg-guide"><Owl mood={msg.mood} size={76} /><div className="lg-bubble">{ar(msg.t)}</div></div>
            {solved && <button type="button" className="lg-btn lg-btn-go lg-wide" onClick={onNext}>{celebrating ? 'احتفل بإنجازك' : 'التحدي التالي'}</button>}
        </section>
    );
}

function DayDone({ s, cel, st, onMap, onCert }: { s: Student; cel: { day: number; levelDone: boolean }; st: ReturnType<typeof stats>; onMap: () => void; onCert: () => void }) {
    useEffect(() => { sfx(cel.levelDone ? 'key' : 'win'); }, []);
    const l = Math.floor(cel.day / 2) + 1;
    return (
        <section className="lg-card lg-celebrate">
            <div className="lg-confetti" aria-hidden="true">{Array.from({ length: 16 }).map((_, i) => <i key={i} style={{ insetInlineStart: (i * 6.2) % 100 + '%', animationDelay: (i % 5) * 0.2 + 's', background: ['#ffc928', '#ff7a8a', '#2fc4e8', '#8bd450'][i % 4] }} />)}</div>
            <Owl mood="cheer" size={110} />
            <h2 className="lg-h2">أحسنت يا {s.name}! أنهيت اليوم {ar(cel.day + 1)}</h2>
            <div className="lg-rewards">
                <div><DayBadge day={cel.day + 1} size={78} /><small>شارة اليوم</small></div>
                <div><Star size={52} /><small>{ar(3)} نجوم إضافية</small></div>
            </div>
            {cel.levelDone && (
                <div className="lg-levelwin">
                    <h3>أنهيت المستوى {ar(l)}: {LEVELS[l - 1].name}</h3>
                    <div className="lg-rewards">
                        <div><MainBadge level={l} size={80} /><small>الشارة الرئيسية</small></div>
                        <div className="lg-pop"><Key size={64} /><small>المفتاح الذهبي</small></div>
                        <div><Chest size={72} open /><small>صندوق الكنز: {ar(5)} نجوم</small></div>
                    </div>
                </div>
            )}
            {st.all ? <><Trophy size={120} /><p className="lg-lead">جمعت المفاتيح العشرة وفتحت القاعة الكبرى. الكأس الذهبي لك!</p><button type="button" className="lg-btn lg-btn-go lg-wide" onClick={onCert}>احصل على شهادتك</button></> : <><p className="lg-lead">لقد اقتربت من الكأس! عد غدًا لتواصل رحلتك.</p><button type="button" className="lg-btn lg-btn-go lg-wide" onClick={onMap}>متابعة</button></>}
        </section>
    );
}

function Ach({ s, st, onBack, onCert }: { s: Student; st: ReturnType<typeof stats>; onBack: () => void; onCert: () => void }) {
    return (
        <section>
            <Back onBack={onBack} />
            <h2 className="lg-h2">خزانة إنجازاتي</h2>
            <div className="lg-counters">
                <Counter label="النجوم" value={ar(st.stars)} />
                <Counter label="الجواهر" value={ar(st.clean)} />
                <Counter label="المفاتيح" value={`${ar(st.levelsDone)} من ${ar(10)}`} />
                <Counter label="الشارات اليومية" value={`${ar(st.daysDone)} من ${ar(20)}`} />
            </div>
            <p className="lg-sub">الجواهر تُمنح عند الإجابة الصحيحة من المحاولة الأولى.</p>
            <h3 className="lg-h3">الشارات اليومية</h3>
            <div className="lg-grid">{Array.from({ length: 20 }).map((_, i) => <div key={i} className={'lg-ach' + (st.dayDone[i] ? '' : ' is-off')}><DayBadge day={i + 1} off={!st.dayDone[i]} size={60} /><small>اليوم {ar(i + 1)}</small></div>)}</div>
            <h3 className="lg-h3">الشارات الرئيسية</h3>
            <div className="lg-grid">{LEVELS.map((l, i) => <div key={i} className={'lg-ach' + (st.levelDone[i] ? '' : ' is-off')}><MainBadge level={l.id} off={!st.levelDone[i]} size={66} /><small>{l.name}</small></div>)}</div>
            <h3 className="lg-h3">المفاتيح الذهبية وصناديق الكنز</h3>
            <div className="lg-grid">{LEVELS.map((l, i) => <div key={i} className={'lg-ach' + (st.levelDone[i] ? '' : ' is-off')}><Key size={46} off={!st.levelDone[i]} /><Chest size={44} open={bit(s.chests, i)} /><small>المستوى {ar(i + 1)}</small></div>)}</div>
            <h3 className="lg-h3">الكأس الذهبي</h3>
            <div className={'lg-ach lg-trophybox' + (st.all ? '' : ' is-off')}><Trophy size={110} /><small>{st.all ? 'مبروك! الكأس لك' : 'يُفتح بعد المفاتيح العشرة'}</small>{st.all && <button type="button" className="lg-btn lg-btn-go" onClick={onCert}>شهادة الإنجاز</button>}</div>
        </section>
    );
}

function Cert({ s, st, onBack }: { s: Student; st: ReturnType<typeof stats>; onBack: () => void }) {
    return (
        <section>
            <Back onBack={onBack} />
            {!st.all ? <div className="lg-card"><p className="lg-lead">تُفتح الشهادة عند إكمال المستويات العشرة.</p></div> : (
                <div className="lg-cert">
                    <img className="lg-certlogo" src={logo} alt="شعار مدرسة البشرى الخاصة" />
                    <p className="lg-school">مدرسة البشرى الخاصة – سلطنة عُمان</p>
                    <h2 className="lg-certh">شهادة إنجاز</h2>
                    <p>تشهد مدرسة البشرى الخاصة بأن الطالب/ـة</p>
                    <p className="lg-certname">{s.name}</p>
                    <p>قد أكمل/ت بنجاح مغامرة أبطال اللغة العربية (أحب لغتي – الفصل الدراسي الأول) للصف الرابع الأساسي،<br />وأتم/ت {ar(20)} يومًا و{ar(10)} مستويات وجمع/ت {ar(st.stars)} نجمة،<br />ويستحق/تستحق لقب «بطل اللغة العربية» والتكريم في بداية الفصل الدراسي الثاني.</p>
                    <Trophy size={96} />
                    <div className="lg-certfoot"><span>المشرفة<br /><strong>الأستاذة أميرة خرفوش</strong></span><span>معلمة المادة<br /><strong>الأستاذة مروة محمود</strong></span><span>التاريخ<br /><strong>{dateAr(todayStr())}</strong></span></div>
                    <p className="lg-sub">يمكنك التقاط صورة للشاشة لحفظ الشهادة.</p>
                </div>
            )}
        </section>
    );
}

function Help({ onBack }: { onBack: () => void }) {
    const items = ['كل يوم فيه ستة تحديات من دروس كتاب أحب لغتي، الجزء الأول والجزء الثاني.', 'اقرأ السؤال، أو اضغط «استمع إلى السؤال» ليُقرأ لك.', 'إذا أخطأت لا بأس! لن تخسر نجومك، حاول مرة أخرى أو اضغط «تلميح».', 'في التحديات التي تحتاج ترتيبًا أو توصيلًا أو تصنيفًا، المس العنصر ثم المس مكانه.', 'تحصل على نجمة عن كل تحدٍّ تنجزه لأول مرة، وجوهرة إذا أجبت من المحاولة الأولى.', 'بعد إتمام اليوم تفتح شارة اليوم، وبعد يومين تفتح شارة المستوى والمفتاح الذهبي وصندوق الكنز.', 'لا يُفتح اليوم التالي إلا بعد إتمام اليوم السابق وحلول موعده.', 'يُحفظ تقدمك تلقائيًا. زمن اللعب المناسب من ١٠ إلى ١٥ دقيقة يوميًا.'];
    return <section><Back onBack={onBack} /><h2 className="lg-h2">التعليمات</h2><ol className="lg-steplist">{items.map((t, i) => <li key={i}>{ar(t)}</li>)}</ol></section>;
}

function About({ onBack }: { onBack: () => void }) {
    return (
        <section>
            <Back onBack={onBack} />
            <div className="lg-card lg-about">
                <img className="lg-biglogo" src={logo} alt="شعار مدرسة البشرى الخاصة" />
                <h2 className="lg-h2">مدرسة البشرى الخاصة – سلطنة عُمان</h2>
                <p className="lg-lead">مغامرة أبطال اللغة العربية</p>
                <Credits />
                <p>المحتوى مبني على كتابَي «أحب لغتي» للصف الرابع، الفصل الدراسي الأول، الجزء الأول (في ربوع وطني) والجزء الثاني (قصص وعبر)، من منهج سلطنة عُمان.</p>
                <p className="lg-sub">{ar('٢٠')} يومًا · {ar('١٠')} مستويات · {ar(TOTAL)} تحديًا</p>
            </div>
        </section>
    );
}

function Code({ g, s, onBack, onImport }: { g: G; s: Student | null; onBack: () => void; onImport: (s: Student) => void }) {
    const [txt, setTxt] = useState('');
    const [err, setErr] = useState('');
    const code = s ? ['LG1', toHex(s.solved), toHex(s.clean), s.chests, s.avatar, encodeURIComponent(s.name)].join('.') : '';
    const imp = () => {
        try {
            const p = txt.trim().split('.');
            if (p[0] !== 'LG1' || p.length < 6) throw new Error('x');
            const st: Student = { id: 's' + Date.now().toString(36), name: decodeURIComponent(p[5]).slice(0, 24), avatar: Math.max(0, Math.min(5, Number(p[4]) || 0)), solved: fromHex(p[1], TOTAL), clean: fromHex(p[2], TOTAL), chests: (p[3] + ZERO(10)).slice(0, 10).replace(/[^01]/g, '0'), made: todayStr() };
            onImport(st);
        } catch { setErr('هذا الرمز غير صحيح. تأكد من نسخه كاملًا.'); }
    };
    return (
        <section>
            <Back onBack={onBack} />
            <h2 className="lg-h2">حفظ التقدم برمز</h2>
            <p className="lg-sub">يُحفظ التقدم تلقائيًا على هذا الجهاز. لنقل التقدم إلى جهاز آخر، انسخ الرمز ثم الصقه هناك.</p>
            {s && <div className="lg-card"><p className="lg-label">رمز تقدم {s.name}</p><div className="lg-code" dir="ltr">{code}</div><CopyButton text={code} label="نسخ الرمز" /></div>}
            <div className="lg-card"><p className="lg-label">استرجاع تقدم من رمز</p><input className="lg-input" dir="ltr" value={txt} placeholder="LG1...." onChange={(e) => { setTxt(e.target.value); setErr(''); }} />{err && <p className="lg-err" role="alert">{err}</p>}<button type="button" className="lg-btn lg-btn-go" disabled={!txt.trim()} onClick={imp}>استرجاع</button></div>
        </section>
    );
}

function Dash({ g, update, teacher, setTeacher, onBack, onPick }: { g: G; update: (fn: (g: G) => G) => void; teacher: boolean; setTeacher: (b: boolean) => void; onBack: () => void; onPick: (id: string) => void }) {
    const [pin, setPin] = useState('');
    const [bad, setBad] = useState(false);
    const [confirm, setConfirm] = useState('');
    const [newPin, setNewPin] = useState('');
    if (!teacher) {
        return (
            <section>
                <Back onBack={onBack} />
                <h2 className="lg-h2">لوحة المعلم</h2>
                <div className="lg-card"><label className="lg-label" htmlFor="lg-pin">الرمز السري للمعلم</label><input id="lg-pin" className="lg-input" type="password" inputMode="numeric" value={pin} onChange={(e) => { setPin(e.target.value); setBad(false); }} onKeyDown={(e) => { if (e.key === 'Enter') { if (pin === g.pin) setTeacher(true); else setBad(true); } }} />
                    {bad && <p className="lg-err" role="alert">الرمز غير صحيح.</p>}
                    <button type="button" className="lg-btn lg-btn-go" onClick={() => { if (pin === g.pin) setTeacher(true); else setBad(true); }}>دخول</button>
                    <p className="lg-sub">الرمز الافتراضي ١٢٣٤، ويمكن للمعلم تغييره بعد الدخول.</p></div>
            </section>
        );
    }
    return (
        <section>
            <Back onBack={onBack} />
            <h2 className="lg-h2">لوحة المعلم</h2>
            <p className="lg-sub">تُحفظ بيانات الطلاب على هذا الجهاز والمتصفح فقط.</p>
            <div className="lg-card">
                <h3 className="lg-h3">إعدادات المسابقة</h3>
                <label className="lg-label" htmlFor="lg-start">تاريخ بدء اليوم الأول</label>
                <input id="lg-start" className="lg-input" type="date" dir="ltr" value={g.startDate} onChange={(e) => update((x) => ({ ...x, startDate: e.target.value }))} />
                {g.startDate && <p className="lg-sub">يبدأ اليوم الأول في {dateAr(g.startDate)}، ويُفتح كل يوم تالٍ بعد إتمام اليوم السابق.</p>}
                <button type="button" className={'lg-btn ' + (g.unlockAll ? 'lg-btn-go' : 'lg-btn-ghost')} aria-pressed={g.unlockAll} onClick={() => update((x) => ({ ...x, unlockAll: !x.unlockAll }))}>وضع المعاينة (فتح كل الأيام): {g.unlockAll ? 'مفعّل' : 'متوقف'}</button>
                <label className="lg-label" htmlFor="lg-newpin">تغيير الرمز السري</label>
                <div className="lg-inline"><input id="lg-newpin" className="lg-input" value={newPin} maxLength={8} onChange={(e) => setNewPin(e.target.value)} /><button type="button" className="lg-btn lg-btn-ghost" disabled={newPin.length < 3} onClick={() => { update((x) => ({ ...x, pin: newPin })); setNewPin(''); }}>حفظ</button></div>
            </div>
            <h3 className="lg-h3">الطلاب ({ar(g.students.length)})</h3>
            {g.students.length === 0 && <p className="lg-sub">لم يبدأ أي طالب بعد.</p>}
            {g.students.map((s) => {
                const st = stats(s);
                const acc = st.solved ? Math.round((st.clean / st.solved) * 100) : 0;
                return (
                    <div key={s.id} className="lg-card lg-stu">
                        <div className="lg-stuhead"><Avatar id={s.avatar} size={48} /><div><strong>{s.name}</strong><small>اليوم الحالي {ar(st.curDay + 1)} · المستوى {ar(Math.floor(st.curDay / 2) + 1)}</small></div></div>
                        <div className="lg-counters">
                            <Counter label="الأيام" value={`${ar(st.daysDone)} من ${ar(20)}`} />
                            <Counter label="المستويات" value={`${ar(st.levelsDone)} من ${ar(10)}`} />
                            <Counter label="النجوم" value={ar(st.stars)} />
                            <Counter label="الإنجاز" value={ar(st.pct) + '٪'} />
                            <Counter label="من المحاولة الأولى" value={ar(acc) + '٪'} />
                            <Counter label="المفاتيح" value={ar(st.levelsDone)} />
                        </div>
                        <div className="lg-daygrid" aria-label="تقدم الأيام">{st.dayCount.map((c, d) => <span key={d} className={'lg-dg' + (st.dayDone[d] ? ' is-done' : c > 0 ? ' is-part' : '')} title={`اليوم ${d + 1}`}>{ar(d + 1)}</span>)}</div>
                        <div className="lg-inline">
                            <button type="button" className="lg-btn lg-btn-ghost" onClick={() => onPick(s.id)}>فتح كطالب</button>
                            <button type="button" className="lg-btn lg-btn-ghost" onClick={() => { if (confirm === 'r' + s.id) { update((x) => ({ ...x, students: x.students.map((y) => (y.id === s.id ? { ...y, solved: ZERO(TOTAL), clean: ZERO(TOTAL), chests: ZERO(10) } : y)) })); setConfirm(''); } else setConfirm('r' + s.id); }}>{confirm === 'r' + s.id ? 'اضغط للتأكيد: تصفير التقدم' : 'تصفير التقدم'}</button>
                            <button type="button" className="lg-btn lg-btn-ghost" onClick={() => { if (confirm === 'd' + s.id) { update((x) => ({ ...x, students: x.students.filter((y) => y.id !== s.id), active: x.active === s.id ? '' : x.active })); setConfirm(''); } else setConfirm('d' + s.id); }}>{confirm === 'd' + s.id ? 'اضغط للتأكيد: حذف الطالب' : 'حذف الطالب'}</button>
                        </div>
                    </div>
                );
            })}
            <h3 className="lg-h3">محتوى الأيام</h3>
            <div className="lg-card"><ol className="lg-contents">{LEVELS.map((l, i) => <li key={l.id}><strong>المستوى {ar(l.id)}: {l.name}</strong> <small>({l.lesson})</small><br /><span>اليوم {ar(2 * i + 1)}: {DAY_TITLES[2 * i]} · اليوم {ar(2 * i + 2)}: {DAY_TITLES[2 * i + 1]}</span></li>)}</ol></div>
            <button type="button" className="lg-btn lg-btn-ghost" onClick={() => setTeacher(false)}>خروج من لوحة المعلم</button>
        </section>
    );
}
