/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Study helper chat: "off" (default), "mock" (canned demo replies) or "on" (needs VITE_STUDY_HELPER_URL). */
  readonly VITE_STUDY_HELPER?: string;
  /** The district-approved backend's address, e.g. https://helper.example.org/api/chat */
  readonly VITE_STUDY_HELPER_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
