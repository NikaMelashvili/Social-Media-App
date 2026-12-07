/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AUTH_URL?: string;
  readonly VITE_MEDIA_URL?: string;
  readonly VITE_COMMENT_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
