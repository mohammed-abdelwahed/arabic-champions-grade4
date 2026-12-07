import React, { useCallback, useEffect, useRef, useState } from 'react';
export function FileCard({ children }: { children: React.ReactNode; lang?: string; dir?: string }) { return <div className="lg-shell">{children}</div>; }
export function useLocalState<T>(key: string, initial: T): [T, (v: T) => void, { ready: boolean; message: string }] {
    const [v, setV] = useState<T>(initial);
    const [msg, setMsg] = useState('');
    useEffect(() => { try { const s = window.localStorage.getItem(key); if (s) setV(JSON.parse(s)); } catch { setMsg('تعذر قراءة التقدم المحفوظ في هذا المتصفح.'); } }, []);
    const set = useCallback((n: T) => { setV(n); try { window.localStorage.setItem(key, JSON.stringify(n)); setMsg(''); } catch { setMsg('تعذر حفظ التقدم في هذا المتصفح. استخدم رمز التقدم لحفظه.'); } }, [key]);
    return [v, set, { ready: true, message: msg }];
}
export function CopyButton({ text, label = 'نسخ' }: { text: string; label?: string }) {
    const [s, setS] = useState('');
    const t = useRef<any>(null);
    return <button type="button" className="lg-btn" onClick={() => { const done = () => { setS('تم النسخ'); clearTimeout(t.current); t.current = setTimeout(() => setS(''), 2000); }; try { navigator.clipboard.writeText(text).then(done, () => setS('تعذر النسخ، حدد الرمز وانسخه يدويًا')); } catch { setS('تعذر النسخ، حدد الرمز وانسخه يدويًا'); } }}>{s || label}</button>;
}
