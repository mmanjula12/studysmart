import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';

/**
 * Adds a strict Content-Security-Policy to the built site (not the dev server,
 * which needs inline scripts for hot reload). Everything must come from our own
 * site: no third-party scripts, fonts, images or network calls.
 */
function contentSecurityPolicy(helperOrigin: string | null): Plugin {
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "font-src 'self' data:",
    "img-src 'self' data:",
    // Only the district's study-helper backend, and only when that feature is turned on.
    `connect-src 'self'${helperOrigin ? ' ' + helperOrigin : ''}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  return {
    name: 'studysmart-csp',
    apply: 'build',
    transformIndexHtml: (html) =>
      html.replace('<!-- csp -->', `<meta http-equiv="Content-Security-Policy" content="${policy}" />`),
  };
}

/** The study helper backend's origin, if the helper is turned on with a URL. */
function helperOrigin(mode: string): string | null {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const flag = (process.env.VITE_STUDY_HELPER ?? env.VITE_STUDY_HELPER ?? '').toLowerCase();
  const url = process.env.VITE_STUDY_HELPER_URL ?? env.VITE_STUDY_HELPER_URL ?? '';
  if (flag !== 'on' || !url) return null;
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost') {
    throw new Error('VITE_STUDY_HELPER_URL must use https://');
  }
  return parsed.origin;
}

export default defineConfig(({ mode }) => ({
  // Relative paths, so the built site works at any address: GitHub Pages
  // (/repo-name/), Netlify, or a folder on the school's web server.
  base: './',
  plugins: [react(), contentSecurityPolicy(helperOrigin(mode))],
  test: {
    include: ['src/**/*.test.ts'],
  },
}));
