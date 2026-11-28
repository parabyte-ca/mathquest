import { describe, it, expect, beforeEach, vi } from 'vitest';

// A scanned sheet link is remembered across the sign-in, and nothing else ever is.
const store = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) });
const { rememberReturn, takeReturn } = await import('../web/src/returnTo.js');

beforeEach(() => { store.clear(); vi.useRealTimers(); });

describe('returning to a scanned sheet after signing in', () => {
  it('remembers a sheet link once, and forgets it when taken', () => {
    rememberReturn('/app/mark?c=K7QM4TX9');
    expect(takeReturn()).toBe('/app/mark?c=K7QM4TX9');
    expect(takeReturn()).toBeNull();
  });

  it('never remembers any other page, an address elsewhere, or a longer or odd link', () => {
    for (const bad of ['/app/admin', 'https://evil.example/app/mark?c=K7QM4TX9', '//evil.example/app/mark?c=K7QM4TX9', '/app/mark?c=K7QM4TX9&next=https://evil.example', '/app/mark?c=<script>', '/app/mark?c=SHORT', '/app/mark']) {
      rememberReturn(bad);
      expect(takeReturn(), bad).toBeNull();
    }
  });

  it('does not trust what is stored: a changed or old entry is dropped', () => {
    store.set('mq_return', JSON.stringify({ path: 'https://evil.example', at: Date.now() }));
    expect(takeReturn()).toBeNull();
    store.set('mq_return', JSON.stringify({ path: '/app/mark?c=K7QM4TX9', at: Date.now() - 31 * 60_000 }));
    expect(takeReturn()).toBeNull();
    store.set('mq_return', 'not json');
    expect(takeReturn()).toBeNull();
  });
});
