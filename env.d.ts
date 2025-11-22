// Vite environment variables typing for TypeScript
// Add keys here for any VITE_* variables your app uses.
interface ImportMetaEnv {
  readonly VITE_API_BASE?: string;
  // more env vars can be added here
  readonly [key: string]: string | undefined;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
