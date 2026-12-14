import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  HelperError,
  HttpBackend,
  MAX_QUESTION_LENGTH,
  MAX_SENT_MESSAGES,
  type ChatMessage,
  type StudyHelperBackend,
} from '../../helper/backend';
import { suggestionChips } from '../../helper/chips';
import { HELPER_MODE, HELPER_URL } from '../../helper/config';
import { MockBackend } from '../../helper/mockBackend';
import { CRISIS_MESSAGE, needsCrisisSupport, personalInfoReason } from '../../helper/safety';
import { useStore, useToday } from '../../state/store';
import styles from './Helper.module.css';

const GREETING =
  'Hi! Pick a task above and tap a suggestion, or ask me anything about it. I can make practice problems, flashcards, quizzes or a study plan.';

function makeBackend(): StudyHelperBackend {
  return HELPER_MODE === 'on' ? new HttpBackend(HELPER_URL) : new MockBackend();
}

function errorText(e: unknown): string {
  if (e instanceof HelperError && e.code === 'rate_limited') return 'Lots of questions right now. Try again in a minute.';
  if (e instanceof HelperError && e.code === 'network') return 'Can’t reach the study helper. Check your internet and try again.';
  return 'Something went wrong. Please try again.';
}

interface Bubble extends ChatMessage {
  /** Shown to the student but never sent to the backend (greeting, safety messages, errors). */
  local?: boolean;
}

/**
 * The "Ask" button and the study helper chat. Only built into the site when the
 * VITE_STUDY_HELPER flag is set. Conversations live in memory only: they are never
 * saved, and disappear when the page is closed.
 */
export default function StudyHelper({ focusTaskId }: { focusTaskId: string | null }) {
  const { data } = useStore();
  const today = useToday();
  const backend = useMemo(makeBackend, []);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const controller = useRef<AbortController | null>(null);

  const open = data.tasks.filter((t) => !t.done).sort((a, b) => a.date.localeCompare(b.date));
  const [taskId, setTaskId] = useState('');
  const task = open.find((t) => t.id === taskId) ?? null;

  const [bubbles, setBubbles] = useState<Bubble[]>([{ role: 'assistant', content: GREETING, local: true }]);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const show = () => {
    // Default to the task picked for Focus, else the first one due today or later.
    const preferred = open.find((t) => t.id === focusTaskId) ?? open.find((t) => t.date >= today) ?? open[0];
    if (!task && preferred) setTaskId(preferred.id);
    dialog.current?.showModal();
    input.current?.focus();
  };
  const hide = () => dialog.current?.close();

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [bubbles]);

  const stop = () => {
    controller.current?.abort();
    controller.current = null;
    setBusy(false);
    setBubbles((b) => {
      const last = b[b.length - 1];
      const kept = last.content === 'Thinking…' ? '' : `${last.content}\n`;
      return [...b.slice(0, -1), { role: 'assistant', content: `${kept}(Stopped.)`, local: true }];
    });
  };

  const reset = () => {
    controller.current?.abort();
    controller.current = null;
    setBubbles([{ role: 'assistant', content: GREETING, local: true }]);
    setBusy(false);
    setNotice('');
    input.current?.focus();
  };

  const ask = async (raw: string) => {
    const q = raw.trim().slice(0, MAX_QUESTION_LENGTH);
    if (!q || busy) return;

    const personal = personalInfoReason(q);
    if (personal) {
      setNotice(`It looks like that has ${personal}. Please leave out personal details, then try again.`);
      return;
    }
    setNotice('');
    setQuestion('');

    if (needsCrisisSupport(q)) {
      // Help right away, from us, without waiting on (or sending to) the backend.
      setBubbles((b) => [...b, { role: 'user', content: q, local: true }, { role: 'assistant', content: CRISIS_MESSAGE, local: true }]);
      return;
    }

    const history = [...bubbles.filter((b) => !b.local), { role: 'user' as const, content: q }].slice(-MAX_SENT_MESSAGES);
    setBubbles((b) => [...b, { role: 'user', content: q }, { role: 'assistant', content: 'Thinking…', local: true }]);
    setBusy(true);
    const ac = new AbortController();
    controller.current = ac;
    // Once stopped (or a new chat started), late replies are ignored.
    const setLast = (content: string, local = false) => {
      if (!ac.signal.aborted) setBubbles((b) => [...b.slice(0, -1), { role: 'assistant', content, local }]);
    };

    try {
      const text = await backend.send(
        { messages: history.map(({ role, content }) => ({ role, content })), task: task && { subject: task.subject, text: task.text, minutes: task.minutes } },
        { signal: ac.signal, onText: (t) => setLast(t.replace(/\*\*/g, ''), true) },
      );
      const clean = text.replace(/\*\*/g, '').trim();
      setLast(clean || 'Sorry, I didn’t catch that. Try asking another way.', !clean);
    } catch (e) {
      setLast(errorText(e), true);
    } finally {
      if (controller.current === ac) {
        controller.current = null;
        setBusy(false);
      }
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void ask(question);
  };

  return (
    <>
      <button type="button" className={`btn ${styles.askBtn}`} onClick={show} aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
        </svg>
        Ask
      </button>

      <dialog ref={dialog} className={styles.chat} aria-labelledby="helper-title">
        <div className={styles.inner}>
          <header className={styles.head}>
            <h2 id="helper-title">Study helper</h2>
            <button type="button" className={`btn secondary ${styles.small}`} onClick={reset}>
              New chat
            </button>
            <button type="button" className="icon-btn ghost" onClick={hide} aria-label="Close study helper">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </header>

          {HELPER_MODE === 'mock' && <p className={styles.demo}>Demo mode: replies are examples, not a real helper.</p>}

          <label className={`field ${styles.ctx}`}>
            Helping with
            <select value={task?.id ?? ''} onChange={(e) => setTaskId(e.target.value)}>
              <option value="">Nothing specific</option>
              {open.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.subject}: {t.text}
                </option>
              ))}
            </select>
          </label>

          <div className={styles.msgs} ref={list} role="log" aria-live="polite" aria-label="Conversation" tabIndex={0}>
            {bubbles.map((b, i) => (
              <p key={i} className={b.role === 'user' ? styles.user : styles.bot}>
                <span className="visually-hidden">{b.role === 'user' ? 'You: ' : 'Helper: '}</span>
                {b.content}
              </p>
            ))}
          </div>

          <div className={styles.chips} role="group" aria-label="Suggestions">
            {suggestionChips(task?.text ?? null).map((c) => (
              <button key={c} type="button" onClick={() => void ask(c)} disabled={busy}>
                {c}
              </button>
            ))}
          </div>

          {notice && (
            <p className={`nudge ${styles.notice}`} role="alert">
              {notice}
            </p>
          )}

          <form className={styles.form} onSubmit={submit}>
            <input
              ref={input}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about your task…"
              aria-label="Your question"
              maxLength={MAX_QUESTION_LENGTH}
              autoComplete="off"
            />
            {busy ? (
              <button type="button" className="btn secondary" onClick={stop}>
                Stop
              </button>
            ) : (
              <button className="btn">Send</button>
            )}
          </form>
          <p className={styles.fine}>
            The helper gives hints and practice, not homework answers. Don’t share your name or personal details.
            Chats aren’t saved.
          </p>
        </div>
      </dialog>
    </>
  );
}
