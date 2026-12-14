import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';

/**
 * Adds a strict Content-Security-Policy to the built site (not the dev server,
 * which needs inline scripts for hot reload). Everything must come from our own
 * site: no third-party scripts, fonts, images or network calls.
 */
function contentSecurityPolicy(): Plugin {
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "font-src 'self' data:",
    "img-src 'self' data:",
    "connect-src 'self'",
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

export default defineConfig({
  // Relative paths, so the built site works at any address: GitHub Pages
  // (/repo-name/), Netlify, or a folder on the school's web server.
  base: './',
  plugins: [react(), contentSecurityPolicy()],
  test: {
    include: ['src/**/*.test.ts'],
  },
});
