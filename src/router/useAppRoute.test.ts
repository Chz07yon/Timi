import { describe, expect, it } from 'vitest';
import { parseAppRoute } from './useAppRoute';

describe('useAppRoute', () => {
  it('routes / and /display to display, and /settings to settings', () => {
    expect(parseAppRoute('/')).toBe('display');
    expect(parseAppRoute('/display')).toBe('display');
    expect(parseAppRoute('/display/')).toBe('display');
    expect(parseAppRoute('/settings')).toBe('settings');
    expect(parseAppRoute('/settings/')).toBe('settings');
  });
});
