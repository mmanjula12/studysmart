import { afterEach, describe, expect, it, vi } from 'vitest';
import { HelperError, HttpBackend } from './backend';
import { MockBackend } from './mockBackend';

const req = { messages: [{ role: 'user' as const, content: 'Quiz me' }], task: { subject: 'Science', text: 'Ch. 4 vocab', minutes: 15 } };

describe('HttpBackend', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('posts the conversation and task, with no cookies, and reads a JSON reply', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ reply: 'Hi!' }), { headers: { 'content-type': 'application/json' } }));
    vi.stubGlobal('fetch', fetchMock);
    const onText = vi.fn();
    expect(await new HttpBackend('https://helper.example.org/chat').send(req, { onText })).toBe('Hi!');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://helper.example.org/chat');
    expect(init).toMatchObject({ method: 'POST', credentials: 'omit' });
    expect(JSON.parse(init.body)).toEqual(req);
    expect(onText).toHaveBeenCalledWith('Hi!');
  });

  it('turns HTTP problems into friendly error codes', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 429 })));
    await expect(new HttpBackend('x').send(req)).rejects.toMatchObject({ code: 'rate_limited' });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 500 })));
    await expect(new HttpBackend('x').send(req)).rejects.toMatchObject({ code: 'unavailable' });
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await expect(new HttpBackend('x').send(req)).rejects.toBeInstanceOf(HelperError);
  });

  it('streams a text/plain reply', async () => {
    const body = new ReadableStream({
      start(c) {
        c.enqueue(new TextEncoder().encode('Hel'));
        c.enqueue(new TextEncoder().encode('lo'));
        c.close();
      },
    });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body, { headers: { 'content-type': 'text/plain' } })));
    const seen: string[] = [];
    expect(await new HttpBackend('x').send(req, { onText: (t) => seen.push(t) })).toBe('Hello');
    expect(seen).toEqual(['Hel', 'Hello']);
  });
});

describe('MockBackend', () => {
  it('is clearly labelled as a demo and fits the question', async () => {
    const text = await new MockBackend(0).send(req);
    expect(text).toMatch(/^\(Demo reply/);
    expect(text).toContain('Question 1');
  });
});
