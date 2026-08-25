import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { RecoilRoot, useRecoilState } from 'recoil';
import {
  VIEWPORT_PALETTES,
  WORKBENCH_BACKGROUND_DEFAULT,
  normalizeWorkbenchBackground,
  resolveViewportLook,
  workbenchBackgroundState,
} from '../workbenchStore';

const wrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(RecoilRoot, null, children);

describe('workbenchBackgroundState', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('defaults to follow-app-theme with the grid off (the pre-existing look)', () => {
    const { result } = renderHook(() => useRecoilState(workbenchBackgroundState), { wrapper });
    expect(result.current[0]).toEqual(WORKBENCH_BACKGROUND_DEFAULT);
    expect(result.current[0]).toEqual({ mode: 'theme', grid: false });
  });

  test('persists a change to localStorage', () => {
    const { result } = renderHook(() => useRecoilState(workbenchBackgroundState), { wrapper });
    act(() => {
      result.current[1]({ mode: 'grey', grid: true });
    });
    expect(result.current[0]).toEqual({ mode: 'grey', grid: true });
    expect(JSON.parse(localStorage.getItem('workbenchBackground') ?? 'null')).toEqual({
      mode: 'grey',
      grid: true,
    });
  });

  test('rehydrates a saved preference on mount', () => {
    localStorage.setItem('workbenchBackground', JSON.stringify({ mode: 'light', grid: true }));
    const { result } = renderHook(() => useRecoilState(workbenchBackgroundState), { wrapper });
    expect(result.current[0]).toEqual({ mode: 'light', grid: true });
  });
});

describe('normalizeWorkbenchBackground', () => {
  test('passes a well-formed preference through unchanged', () => {
    expect(normalizeWorkbenchBackground({ mode: 'grey', grid: true })).toEqual({
      mode: 'grey',
      grid: true,
    });
  });

  test('unknown mode falls back to theme; non-boolean grid to false', () => {
    expect(normalizeWorkbenchBackground({ mode: 'neon', grid: 'yes' })).toEqual({
      mode: 'theme',
      grid: false,
    });
    expect(normalizeWorkbenchBackground({ mode: 42, grid: 1 })).toEqual({
      mode: 'theme',
      grid: false,
    });
  });

  test('non-object garbage yields the default', () => {
    for (const bad of [null, undefined, 'dark', 7, [], true]) {
      expect(normalizeWorkbenchBackground(bad)).toEqual(WORKBENCH_BACKGROUND_DEFAULT);
    }
  });

  test('a normalized mode always indexes a palette', () => {
    for (const bad of [{ mode: 'x' }, {}, 'junk']) {
      const { mode } = normalizeWorkbenchBackground(bad);
      expect(VIEWPORT_PALETTES[resolveViewportLook(mode, true)]).toBeDefined();
    }
  });

  test('rehydrating corrupt localStorage JSON still normalizes to a safe value', () => {
    localStorage.setItem('workbenchBackground', JSON.stringify({ mode: 'neon', grid: 'yes' }));
    const { result } = renderHook(() => useRecoilState(workbenchBackgroundState), { wrapper });
    expect(normalizeWorkbenchBackground(result.current[0])).toEqual({
      mode: 'theme',
      grid: false,
    });
  });

  test('the dark palette leaves the axis lines at three.js defaults (unchanged look)', () => {
    expect(VIEWPORT_PALETTES.dark.axisLines).toBeUndefined();
    expect(VIEWPORT_PALETTES.light.axisLines).toHaveLength(3);
  });
});

describe('resolveViewportLook', () => {
  test('theme mode follows the app theme', () => {
    expect(resolveViewportLook('theme', true)).toBe('dark');
    expect(resolveViewportLook('theme', false)).toBe('light');
  });

  test('explicit modes override the app theme', () => {
    expect(resolveViewportLook('light', true)).toBe('light');
    expect(resolveViewportLook('dark', false)).toBe('dark');
    expect(resolveViewportLook('grey', true)).toBe('grey');
  });

  test('every look has a full palette and dark keeps the original clear colour', () => {
    for (const look of ['light', 'dark', 'grey'] as const) {
      const p = VIEWPORT_PALETTES[look];
      expect(typeof p.bg).toBe('number');
      expect(typeof p.hover).toBe('number');
      expect(typeof p.mention).toBe('number');
      expect(p.axisLabels).toHaveLength(3);
    }
    expect(VIEWPORT_PALETTES.dark.bg).toBe(0x14181e);
  });
});
