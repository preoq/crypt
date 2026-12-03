import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUTOSAVE_MS, createAutosave } from './useMyNote';

describe('createAutosave (the "My note" box)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('saves once typing pauses, with the latest text only', () => {
    const save = vi.fn();
    const autosave = createAutosave(save);
    autosave.change('L');
    vi.advanceTimersByTime(AUTOSAVE_MS - 1);
    autosave.change('Le');
    autosave.change('Lee');
    vi.advanceTimersByTime(AUTOSAVE_MS - 1);
    expect(save).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(save).toHaveBeenCalledExactlyOnceWith('Lee');
  });

  it('saves pending text at once on flush (blur, leaving the page), and only once', () => {
    const save = vi.fn();
    const autosave = createAutosave(save);
    autosave.change('Lee seems');
    autosave.flush();
    expect(save).toHaveBeenCalledExactlyOnceWith('Lee seems');
    vi.advanceTimersByTime(AUTOSAVE_MS);
    autosave.flush();
    expect(save).toHaveBeenCalledOnce();
  });

  it('saves nothing on flush when nothing was typed', () => {
    const save = vi.fn();
    createAutosave(save).flush();
    expect(save).not.toHaveBeenCalled();
  });
});
