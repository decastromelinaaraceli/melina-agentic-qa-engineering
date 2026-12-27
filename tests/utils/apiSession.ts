import type { PlaywrightApiState } from '@data/types';

import { createHash, randomUUID } from 'node:crypto';
import { readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { config } from '@variables';

function identity(): string {
  return createHash('sha256').update(config.testUser.email.trim().toLowerCase()).digest('hex');
}

export function saveApiState(token: string, expiresAt: string): void {
  const path = config.auth.playwrightApiStatePath;
  const temporary = `${path}.${randomUUID()}.tmp`;
  const state: PlaywrightApiState = { identity: identity(), token, expiresAt };

  try {
    writeFileSync(temporary, JSON.stringify(state), { mode: 0o600 });
    renameSync(temporary, path);
  }
  finally {
    rmSync(temporary, { force: true });
  }
}

export function readValidApiState(): PlaywrightApiState | null {
  try {
    const state = JSON.parse(readFileSync(config.auth.playwrightApiStatePath, 'utf8')) as PlaywrightApiState;
    const expiresAt = Date.parse(state.expiresAt);
    if (state.identity === identity() && state.token && Number.isFinite(expiresAt) && expiresAt > Date.now() + 60_000) {
      return state;
    }
  }
  catch {
    // A missing or malformed cache is handled by the auth setup.
  }

  return null;
}
