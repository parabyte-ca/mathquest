import { useEffect, useState } from 'preact/hooks';
import { api } from '../api';
import type { Me } from '../api';
import type { Text } from '../../../shared/items/types';
import { T2 } from '../MathText';
import { Scratchpad } from '../Scratchpad';
import { Lazy } from '../lazy';
import { t } from '../i18n';
import type { StudentSettings } from '../learnTypes';

const loadLesson = () => import('./LessonById').then((m) => m.LessonById);

interface Opened { code: string; count: number; marked: { answered: number; correct: number; total: number } | null }
interface Hint { level: number; text: Text; lessonId: string | null }

/** Working from a printed sheet: the questions stay on the paper, and the app gives a scratchpad and hints for the question number picked. */
export function SheetHelper({ me, settings, go }: { me: Extract<Me, { kind: 'student' }>; settings: StudentSettings; go: (to: string) => void }) {
  const fromLink = new URLSearchParams(location.search).get('c') ?? '';
  const [typed, setTyped] = useState(fromLink);
  const [sheet, setSheet] = useState<Opened | null>(null);
  const [problem, setProblem] = useState('');
  const [waiting, setWaiting] = useState<{ code: string; count: number }[]>([]);
  const [n, setN] = useState<number | null>(null);
  const [hints, setHints] = useState<Record<number, Text[]>>({});
  const [lesson, setLesson] = useState<string | null>(null);
  const [lessonFor, setLessonFor] = useState<Record<number, string | null>>({});

  const openCode = async (code: string) => {
    setProblem('');
    const r = await api<Opened>('POST', '/learn/sheets/open', { code });
    if (!r.ok) { setProblem(r.status === 429 ? t('sheet.slow') : t('sheet.notFound')); return; }
    setSheet(r.data); setN(null); setHints({}); setLessonFor({});
  };
  useEffect(() => { if (fromLink) void openCode(fromLink); }, []);
  useEffect(() => { void api<{ sheets: { code: string; count: number }[] }>('GET', '/learn/sheets').then((r) => { if (r.ok) setWaiting(r.data.sheets); }); }, []);

  const askHint = async () => {
    if (!sheet || n === null) return;
    const r = await api<Hint>('POST', `/learn/sheets/${sheet.code}/help`, { n });
    if (!r.ok) { if (r.status === 409) setSheet({ ...sheet, marked: sheet.marked ?? { answered: 0, correct: 0, total: sheet.count } }); return; }
    setHints((h) => ({ ...h, [n]: [...(h[n] ?? []).slice(0, r.data.level - 1), r.data.text] }));
    setLessonFor((l) => ({ ...l, [n]: r.data.lessonId }));
  };

  if (!sheet) {
    return (
      <section class="card stack">
        <h1>{t('sheet.title')}</h1>
        <p>{t('sheet.intro')}</p>
        <form class="stack" onSubmit={(e) => { e.preventDefault(); void openCode(typed); }}>
          <label for="sheet-code">{t('sheet.codeLabel')}</label>
          <input id="sheet-code" value={typed} autoComplete="off" autoCapitalize="characters" spellcheck={false} onInput={(e) => setTyped((e.target as HTMLInputElement).value)} />
          <button type="submit" disabled={!typed.trim()}>{t('sheet.open')}</button>
        </form>
        {problem && <p class="note bad" role="alert">{problem}</p>}
        {waiting.length > 0 && (
          <>
            <h2>{t('sheet.waiting')}</h2>
            <ul class="plain">
              {waiting.map((w) => <li key={w.code}><button type="button" class="secondary" onClick={() => void openCode(w.code)}>{w.code} · {t('sheet.questions', { n: w.count })}</button></li>)}
            </ul>
          </>
        )}
        <button type="button" class="link" onClick={() => go('/app/learn')}>{t('sheet.back')}</button>
      </section>
    );
  }

  const nums = Array.from({ length: sheet.count }, (_, i) => i + 1);
  const used = n !== null ? hints[n] ?? [] : [];
  return (
    <>
      <section class="card stack">
        <h1>{t('sheet.heading', { code: sheet.code })}</h1>
        <p>{t('sheet.paper')}</p>
        {sheet.marked ? (
          <p class="note ok" role="status">{sheet.marked.answered > 0 ? t('sheet.marked', { correct: sheet.marked.correct, total: sheet.marked.total }) : t('sheet.markedNoScore')}</p>
        ) : (
          <>
            <div class="numgrid" role="group" aria-label={t('sheet.pick')}>
              {nums.map((k) => <button key={k} type="button" class="secondary num" aria-pressed={n === k} aria-label={t('sheet.question', { n: k })} onClick={() => setN(k)}>{k}</button>)}
            </div>
            {n === null && <p class="muted">{t('sheet.pick')}</p>}
          </>
        )}
        <button type="button" class="link" onClick={() => { setSheet(null); go('/app/learn/sheet'); }}>{t('sheet.another')}</button>
      </section>
      {!sheet.marked && n !== null && (
        <section class="card stack" aria-labelledby="sheet-q">
          <h2 id="sheet-q">{t('sheet.question', { n })}</h2>
          <Scratchpad resetKey={`${sheet.code}:${n}`} />
          <div class="helpers">
            {used.length < 3 && <button type="button" class="secondary" onClick={() => void askHint()}>💡 {t('play.hintBtn')}{used.length ? ` (${used.length}/3)` : ''}</button>}
            {lessonFor[n] && <button type="button" class="link" onClick={() => setLesson(lessonFor[n]!)}>{t('play.showHow')}</button>}
          </div>
          <div role="status" aria-live="polite">
            {used.map((h, i) => <p class="hint" key={i}><strong>{t('play.hint')} {i + 1}:</strong> <T2 x={h} /></p>)}
            {used.length > 0 && <p class="muted small">{t('sheet.hintNote')}</p>}
          </div>
        </section>
      )}
      {lesson && <div class="overlay"><Lazy load={loadLesson} props={{ lessonId: lesson, settings, doneLabel: t('sheet.backToQuestion'), onDone: () => setLesson(null) }} /></div>}
    </>
  );
}
