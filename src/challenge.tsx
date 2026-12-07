import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Ch } from './data';
import { sfx } from './audio';

export const ar = (s: string | number) => String(s).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function shuffle<T>(arr: T[], seed: string): T[] {
    const a = arr.slice();
    let h = hash(seed) || 1;
    for (let i = a.length - 1; i > 0; i--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
}
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
const GOOD = ['أحسنت!', 'رائع يا بطل!', 'أنت مبدع!', 'إجابة ممتازة!', 'عمل رائع!', 'استمر في التألق!', 'لقد اقتربت من الكأس!'];
const TRY = ['حاول مرة أخرى.', 'أنت تستطيع.', 'فكّر قليلًا.', 'لنحاول من جديد.', 'اقتربت من الإجابة الصحيحة.'];

export function instruction(c: Ch): string {
    if (c.t === 'fill') return c.q.replace('___', 'ماذا تضع هنا؟');
    return c.q;
}

interface Props { ch: Ch; id: string; alreadySolved: boolean; onSolved: (clean: boolean) => void; onSay: (m: string, mood: 'happy' | 'think' | 'cheer') => void }

export function Challenge({ ch, id, alreadySolved, onSolved, onSay }: Props) {
    const [done, setDone] = useState(alreadySolved);
    const [wrong, setWrong] = useState(0);
    const [hint, setHint] = useState(false);
    const n = useRef(0);

    const good = () => {
        sfx('ok');
        n.current += 1;
        onSay(GOOD[(hash(id) + n.current) % GOOD.length], 'cheer');
        setDone(true);
        onSolved(wrong === 0);
    };
    const bad = () => {
        sfx('no');
        n.current += 1;
        setWrong((w) => w + 1);
        onSay(TRY[(hash(id) + n.current) % TRY.length], 'think');
    };

    const body = (() => {
        if (ch.t === 'mc' || ch.t === 'fill') return <Choices key={id} ch={ch} id={id} done={done} good={good} bad={bad} />;
        if (ch.t === 'match') return <Match key={id} ch={ch} id={id} done={done} good={good} bad={bad} />;
        if (ch.t === 'order') return <Order key={id} ch={ch} id={id} done={done} good={good} bad={bad} />;
        if (ch.t === 'sort') return <Sort key={id} ch={ch} id={id} done={done} good={good} bad={bad} />;
        return <Pick key={id} ch={ch} id={id} done={done} good={good} bad={bad} />;
    })();

    return (
        <div className="lg-chal">
            {body}
            <div className="lg-hintrow">
                {!done && <button type="button" className="lg-btn lg-btn-ghost" onClick={() => { setHint(true); sfx('tap'); onSay(ch.h, 'think'); }}>تلميح</button>}
                {hint && !done && <p className="lg-hint" role="status">{ar(ch.h)}</p>}
            </div>
        </div>
    );
}

type Sub<T> = { ch: T; id: string; done: boolean; good: () => void; bad: () => void };

function Choices({ ch, id, done, good, bad }: Sub<Extract<Ch, { t: 'mc' | 'fill' }>>) {
    const opts = useMemo(() => shuffle([ch.a, ...ch.w], id), [id]);
    const [tried, setTried] = useState<string[]>([]);
    const [picked, setPicked] = useState<string | null>(null);
    const showFill = ch.t === 'fill';
    const parts = showFill ? ch.q.split('___') : [];
    return (
        <div>
            <h2 className="lg-q">
                {showFill ? <span className="lg-fillsent">{ar(parts[0])}<span className={'lg-blank' + (done || picked === ch.a ? ' is-on' : '')}>{done || picked === ch.a ? ar(ch.a) : '؟'}</span>{ar(parts[1] || '')}</span> : ar(ch.q)}
            </h2>
            <div className="lg-opts">
                {opts.map((o) => {
                    const isRight = (done && o === ch.a);
                    const isWrong = tried.includes(o);
                    return (
                        <button type="button" key={o} disabled={done || isWrong}
                            className={'lg-opt' + (isRight ? ' is-right' : '') + (isWrong ? ' is-wrong' : '')}
                            onClick={() => { if (o === ch.a) { setPicked(o); good(); } else { setTried([...tried, o]); bad(); } }}>
                            {ar(o)}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function Match({ ch, id, done, good, bad }: Sub<Extract<Ch, { t: 'match' }>>) {
    const right = useMemo(() => shuffle(ch.pairs.map((p) => p[1]), id), [id]);
    const [sel, setSel] = useState<number | null>(null);
    const [okL, setOkL] = useState<number[]>(done ? ch.pairs.map((_, i) => i) : []);
    const [okR, setOkR] = useState<string[]>(done ? ch.pairs.map((p) => p[1]) : []);
    const [flash, setFlash] = useState<string>('');
    const fin = useRef(false);
    useEffect(() => { if (!done && !fin.current && okL.length === ch.pairs.length) { fin.current = true; good(); } }, [okL]);
    const tapR = (r: string) => {
        if (sel === null) { sfx('tap'); return; }
        if (ch.pairs[sel][1] === r) {
            const nl = okL.includes(sel) ? okL : [...okL, sel]; const nr = [...okR, r];
            setOkL(nl); setOkR(nr); setSel(null); sfx('star');
        } else { setFlash(r); setTimeout(() => setFlash(''), 500); bad(); }
    };
    return (
        <div>
            <h2 className="lg-q">{ar(ch.q)}</h2>
            <p className="lg-sub">اختر من العمود الأول ثم المعنى المناسب له.</p>
            <div className="lg-match">
                <div className="lg-col">
                    {ch.pairs.map((p, i) => <button type="button" key={p[0]} disabled={okL.includes(i)} className={'lg-opt' + (sel === i ? ' is-sel' : '') + (okL.includes(i) ? ' is-right' : '')} onClick={() => { setSel(i); sfx('tap'); }}>{ar(p[0])}</button>)}
                </div>
                <div className="lg-col">
                    {right.map((r) => <button type="button" key={r} disabled={okR.includes(r)} className={'lg-opt' + (okR.includes(r) ? ' is-right' : '') + (flash === r ? ' is-wrong' : '')} onClick={() => tapR(r)}>{ar(r)}</button>)}
                </div>
            </div>
        </div>
    );
}

function Order({ ch, id, done, good, bad }: Sub<Extract<Ch, { t: 'order' }>>) {
    const start = useMemo(() => { let s = shuffle(ch.items.map((x, i) => i), id); if (same(s.map(String), ch.items.map((_, i) => String(i)))) s = s.slice(1).concat(s[0]); return s; }, [id]);
    const [pool, setPool] = useState<number[]>(done ? [] : start);
    const [ans, setAns] = useState<number[]>(done ? ch.items.map((_, i) => i) : []);
    const [bump, setBump] = useState(false);
    const add = (i: number) => { sfx('tap'); setPool(pool.filter((x) => x !== i)); setAns([...ans, i]); };
    const rem = (i: number) => { if (done) return; sfx('tap'); setAns(ans.filter((x) => x !== i)); setPool([...pool, i]); };
    const check = () => {
        if (ans.every((v, k) => v === k) && ans.length === ch.items.length) good();
        else { setBump(true); setTimeout(() => setBump(false), 500); bad(); }
    };
    return (
        <div>
            <h2 className="lg-q">{ar(ch.q)}</h2>
            <p className="lg-sub">المس العناصر بالترتيب الصحيح. المس عنصرًا في الأعلى لإرجاعه.</p>
            <ol className={'lg-slots' + (bump ? ' is-bump' : '')}>
                {ch.items.map((_, k) => <li key={k} className="lg-slot">{ans[k] !== undefined ? <button type="button" className={'lg-chip is-placed' + (done ? ' is-right' : '')} onClick={() => rem(ans[k])}>{ar(ch.items[ans[k]])}</button> : <span className="lg-slotempty">{ar(k + 1)}</span>}</li>)}
            </ol>
            <div className="lg-pool">{pool.map((i) => <button type="button" key={i} className="lg-chip" onClick={() => add(i)}>{ar(ch.items[i])}</button>)}</div>
            {!done && <button type="button" className="lg-btn lg-btn-go" disabled={ans.length !== ch.items.length} onClick={check}>تحقق من الترتيب</button>}
        </div>
    );
}

function Sort({ ch, id, done, good, bad }: Sub<Extract<Ch, { t: 'sort' }>>) {
    const order = useMemo(() => shuffle(ch.items.map((_, i) => i), id), [id]);
    const [placed, setPlaced] = useState<Record<number, boolean>>(done ? Object.fromEntries(ch.items.map((_, i) => [i, true])) : {});
    const [sel, setSel] = useState<number | null>(null);
    const [flash, setFlash] = useState(-1);
    const fin = useRef(false);
    useEffect(() => { if (!done && !fin.current && Object.keys(placed).length === ch.items.length) { fin.current = true; good(); } }, [placed]);
    const tapBucket = (b: number) => {
        if (sel === null) { sfx('tap'); return; }
        if (ch.items[sel][1] === b) {
            const np = { ...placed, [sel]: true }; setPlaced(np); setSel(null); sfx('star');
        } else { setFlash(b); setTimeout(() => setFlash(-1), 500); bad(); }
    };
    return (
        <div>
            <h2 className="lg-q">{ar(ch.q)}</h2>
            <p className="lg-sub">اختر كلمة ثم المس الصندوق الذي تنتمي إليه.</p>
            <div className="lg-pool">{order.filter((i) => !placed[i]).map((i) => <button type="button" key={i} className={'lg-chip' + (sel === i ? ' is-sel' : '')} onClick={() => { setSel(i); sfx('tap'); }}>{ar(ch.items[i][0])}</button>)}</div>
            <div className="lg-buckets">
                {ch.buckets.map((b, bi) => (
                    <button type="button" key={b} className={'lg-bucket' + (flash === bi ? ' is-wrong' : '') + (sel !== null ? ' is-ready' : '')} onClick={() => tapBucket(bi)}>
                        <strong>{ar(b)}</strong>
                        <span className="lg-bucketitems">{ch.items.map((it, i) => placed[i] && it[1] === bi ? <em key={i}>{ar(it[0])}</em> : null)}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

function Pick({ ch, id, done, good, bad }: Sub<Extract<Ch, { t: 'pick' }>>) {
    const okIdx = useMemo(() => ch.words.map((w, i) => (ch.ok.includes(w) ? i : -1)).filter((i) => i >= 0), [id]);
    const [sel, setSel] = useState<number[]>(done ? okIdx : []);
    const toggle = (i: number) => { if (done) return; sfx('tap'); setSel(sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i]); };
    const check = () => { const a = [...sel].sort().join(','); if (a === okIdx.join(',')) good(); else { bad(); setSel([]); } };
    return (
        <div>
            <h2 className="lg-q">{ar(ch.q)}</h2>
            <p className="lg-sub">المس الكلمة أو الكلمات المطلوبة ثم اضغط «تحقق».</p>
            <div className="lg-words">{ch.words.map((w, i) => <button type="button" key={i} className={'lg-word' + (sel.includes(i) ? ' is-sel' : '') + (done && okIdx.includes(i) ? ' is-right' : '')} onClick={() => toggle(i)}>{ar(w)}</button>)}</div>
            {!done && <button type="button" className="lg-btn lg-btn-go" disabled={sel.length === 0} onClick={check}>تحقق</button>}
        </div>
    );
}
