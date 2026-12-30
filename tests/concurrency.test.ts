import { describe, expect, it } from 'vitest';
import { mapLimited } from '../lib/concurrency';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('mapLimited', () => {
  it('keeps the input order when later items finish first', async () => {
    const result = await mapLimited([15, 1, 5, 1], 2, async (ms) => {
      await delay(ms);
      return ms * 2;
    });
    expect(result).toEqual([30, 2, 10, 2]);
  });

  it('never runs more tasks at once than allowed', async () => {
    let running = 0;
    let peak = 0;
    await mapLimited([1, 2, 3, 4, 5], 2, async () => {
      peak = Math.max(peak, ++running);
      await delay(1);
      running--;
    });
    expect(peak).toBe(2);
  });

  it('handles fewer items than the limit', async () => {
    expect(await mapLimited([], 2, String)).toEqual([]);
    expect(await mapLimited([1], 2, String)).toEqual(['1']);
  });

  it('rejects when a task fails', async () => {
    const failing = mapLimited([1, 2, 3], 2, async (value) => {
      if (value === 2) throw new Error('broken');
      return value;
    });
    await expect(failing).rejects.toThrow('broken');
  });
});
