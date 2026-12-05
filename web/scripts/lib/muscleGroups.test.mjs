import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { MUSCLE_GROUPS } from './muscleGroups.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const muscles = JSON.parse(readFileSync(resolve(here, '../../../backend/data/muscles.json'), 'utf8'));

describe('MUSCLE_GROUPS', () => {
  const ids = new Set(muscles.map((m) => m.id));
  const mapped = new Set(Object.values(MUSCLE_GROUPS));

  it('maps every structure to a muscle the backend serves', () => {
    expect([...mapped].filter((id) => !ids.has(id))).toEqual([]);
  });

  it('covers every backend muscle except abs, which synthesize.mjs generates', () => {
    // Lats are generated too, but teres major also maps to them.
    const missing = [...ids].filter((id) => !mapped.has(id));
    expect(missing).toEqual(['abs']);
  });
});
