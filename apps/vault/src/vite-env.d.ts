/// <reference types="vite/client" />

interface Window {
  FinanceWriteAuth?: {
    canWrite: () => Promise<boolean>;
    signIn: () => Promise<void>;
  };
}
