import type { RuntimeStatus } from '../../shared/runtime';

declare global {
  interface Window {
    paperplot: {
      getRuntimeStatus: () => Promise<RuntimeStatus>;
    };
  }
}

export {};

