import { atom } from 'recoil';
import { atomWithLocalStorage } from '~/store/utils';

/**
 * Whether the Spatial Workbench occupies the wide conversation split
 * (the same resizable panel artifacts render in). Toggled by the
 * header button; deliberately conversation-global for the spike -
 * per-conversation scene state is the workbench service's job, not
 * the client's.
 */
export const workbenchVisibleState = atom<boolean>({
  key: 'workbenchVisible',
  default: false,
});

/**
 * Viewport background preference. `theme` (the default) follows the app's
 * light/dark theme; the other three are explicit overrides. `grid` draws a
 * ground grid under the model. Persisted in localStorage like the other
 * user-preference atoms (`~/store/settings`), so it survives reloads.
 */
export type WorkbenchBackgroundMode = 'theme' | 'light' | 'dark' | 'grey';
export type WorkbenchBackground = { mode: WorkbenchBackgroundMode; grid: boolean };
export const WORKBENCH_BACKGROUND_DEFAULT: WorkbenchBackground = { mode: 'theme', grid: false };
export const workbenchBackgroundState = atomWithLocalStorage<WorkbenchBackground>(
  'workbenchBackground',
  WORKBENCH_BACKGROUND_DEFAULT,
);

const BACKGROUND_MODES: ReadonlySet<string> = new Set(['theme', 'light', 'dark', 'grey']);

/**
 * Shape-check a rehydrated (or otherwise untrusted) preference. localStorage
 * is user-writable and the atom effect parses any JSON: an unknown mode
 * would index VIEWPORT_PALETTES to undefined and throw inside the glTF
 * parse callback. Unknown mode -> 'theme'; non-boolean grid -> false.
 */
export function normalizeWorkbenchBackground(v: unknown): WorkbenchBackground {
  const o = (typeof v === 'object' && v !== null ? v : {}) as Record<string, unknown>;
  const mode = typeof o.mode === 'string' && BACKGROUND_MODES.has(o.mode) ? o.mode : 'theme';
  return { mode: mode as WorkbenchBackgroundMode, grid: o.grid === true };
}

/** The concrete viewport look after resolving `theme` against the app theme. */
export type ViewportLook = 'light' | 'dark' | 'grey';
export function resolveViewportLook(
  mode: WorkbenchBackgroundMode,
  appIsDark: boolean,
): ViewportLook {
  if (mode === 'theme') {
    return appIsDark ? 'dark' : 'light';
  }
  return mode;
}

/**
 * Per-look colours for everything the viewer draws that is NOT part
 * geometry (part colours come from the glTF's extras.system_color). `dark`
 * is the pre-existing look (0x14181e clear colour, sky-400 hover, amber
 * mentions); `light`/`grey` darken the overlay colours so outlines stay
 * legible on a pale clear colour.
 */
export type ViewportPalette = {
  bg: number;
  grid: number;
  gridCenter: number;
  hover: number;
  mention: number;
  axisLabels: [string, string, string];
  /** AxesHelper line colours; omitted = three's defaults (the dark look is
   * byte-identical to the pre-preference viewer) */
  axisLines?: [string, string, string];
};
export const VIEWPORT_PALETTES: Record<ViewportLook, ViewportPalette> = {
  dark: {
    bg: 0x14181e,
    grid: 0x3a4452,
    gridCenter: 0x5b6774,
    hover: 0x38bdf8, // sky-400
    mention: 0xd99a2b,
    axisLabels: ['#ff6b6b', '#51cf66', '#5c9dff'],
  },
  light: {
    bg: 0xf2f4f7,
    grid: 0xc9cfd8,
    gridCenter: 0x9aa3ae,
    hover: 0x0369a1, // sky-700
    mention: 0xb45309, // amber-700
    axisLabels: ['#c92a2a', '#2b8a3e', '#1c64d1'],
    axisLines: ['#c92a2a', '#2b8a3e', '#1c64d1'],
  },
  grey: {
    bg: 0x8d9198,
    grid: 0x767b83,
    gridCenter: 0x5d626a,
    hover: 0x0c4a6e, // sky-900
    mention: 0x78350f, // amber-900
    axisLabels: ['#7f1d1d', '#14532d', '#1e3a8a'],
    axisLines: ['#7f1d1d', '#14532d', '#1e3a8a'],
  },
};
