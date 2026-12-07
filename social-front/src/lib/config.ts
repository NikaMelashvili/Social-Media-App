// Service base URLs. Override at build time with VITE_* env vars.
export const AUTH_URL = import.meta.env.VITE_AUTH_URL ?? 'http://localhost:3000';
export const MEDIA_URL = import.meta.env.VITE_MEDIA_URL ?? 'http://localhost:5001';
export const COMMENT_URL =
  import.meta.env.VITE_COMMENT_URL ?? 'http://localhost:8080';
