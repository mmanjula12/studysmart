/**
 * The pluggable interface between the chat screen and whatever answers questions.
 * The website never holds an API key or calls an AI service directly: in "on" mode
 * it talks only to the school district's own backend (see README, "Study helper").
 */

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/** The task the student picked, so answers can fit it. No personal details. */
export interface HelperTask {
  subject: string;
  text: string;
  minutes: number;
}

export interface HelperRequest {
  /** The conversation so far (most recent last), trimmed to the last few turns. */
  messages: ChatMessage[];
  task: HelperTask | null;
}

export interface SendOptions {
  signal?: AbortSignal;
  /** Called with the reply so far, for backends that stream. */
  onText?: (textSoFar: string) => void;
}

export interface StudyHelperBackend {
  send(request: HelperRequest, options?: SendOptions): Promise<string>;
}

export type HelperErrorCode = 'rate_limited' | 'unavailable' | 'network';

export class HelperError extends Error {
  constructor(public code: HelperErrorCode, message: string = code) {
    super(message);
    this.name = 'HelperError';
  }
}

/** How many recent messages are sent with each question. */
export const MAX_SENT_MESSAGES = 12;
export const MAX_QUESTION_LENGTH = 500;

/**
 * Talks to the district backend: POST {messages, task} as JSON, and expects either
 * JSON {"reply": "..."} or a streamed text/plain body. The backend adds the system
 * prompt, filters content and keeps nothing.
 */
export class HttpBackend implements StudyHelperBackend {
  constructor(private url: string) {}

  async send(request: HelperRequest, { signal, onText }: SendOptions = {}): Promise<string> {
    let res: Response;
    try {
      res = await fetch(this.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        cache: 'no-store',
      });
    } catch (e) {
      if (signal?.aborted) throw e;
      throw new HelperError('network');
    }
    if (res.status === 429) throw new HelperError('rate_limited');
    if (!res.ok) throw new HelperError('unavailable', `HTTP ${res.status}`);

    if ((res.headers.get('content-type') ?? '').includes('text/plain') && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        onText?.(text);
      }
      return text;
    }
    const data = (await res.json()) as { reply?: unknown };
    if (typeof data.reply !== 'string') throw new HelperError('unavailable', 'Bad reply');
    onText?.(data.reply);
    return data.reply;
  }
}
