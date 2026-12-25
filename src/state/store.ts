import { create } from 'zustand';
import { collections, getCollection, getFloor, modeForFloor, modes, type CollectionId, type Mode } from '../domain/building';

export type Screen = 'building' | 'zone' | 'plan' | 'destination' | 'room';
export type Quality = 'high' | 'low';

/** The part of the state that a link can restore. */
export interface Route { mode: Mode; screen: Screen; floor: number; roomId: string | null }

export interface ViewerState extends Route {
  showFloors: boolean;
  show2d: boolean;
  contactOpen: boolean;
  /** Local time of day in the scene, 6 to 21. */
  hour: number;
  quality: Quality;
  selectMode(mode: Mode): void;
  selectFloor(floor: number): void;
  browseCollection(id: CollectionId): void;
  selectRoom(roomId: string): void;
  lookAt(roomId: string): void;
  go(screen: Screen): void;
  toBuilding(): void;
  back(): void;
  restore(route: Route): void;
  set(patch: Partial<Pick<ViewerState, 'showFloors' | 'show2d' | 'contactOpen' | 'hour' | 'quality'>>): void;
}

function initialQuality(): Quality {
  const forced = new URLSearchParams(window.location.search).get('quality');
  if (forced === 'high' || forced === 'low') return forced;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return window.matchMedia('(pointer: coarse)').matches || memory < 8 ? 'low' : 'high';
}

export const useViewer = create<ViewerState>()((set, get) => ({
  mode: 'residences',
  screen: 'building',
  floor: modes.residences.floor,
  roomId: null,
  showFloors: false,
  show2d: false,
  contactOpen: false,
  hour: 16,
  quality: initialQuality(),

  selectMode: (mode) => set({ mode, floor: modes[mode].floor, screen: 'building', roomId: null, showFloors: false }),
  selectFloor: (floor) => set({ floor, mode: modeForFloor(floor), screen: floor === 1 ? 'plan' : 'zone', roomId: null, showFloors: false }),
  // Browsing a collection moves the highlight but keeps the list open.
  browseCollection: (id) => {
    const item = collections.find((c) => c.id === id);
    if (!item || getCollection(get().floor).id === id) return;
    const floor = id === 'penthouses' ? item.max : Math.floor((item.min + item.max) / 2);
    set({ floor, mode: modeForFloor(floor), screen: 'building', roomId: null });
  },
  selectRoom: (roomId) => set({ roomId, screen: 'destination', showFloors: false }),
  lookAt: (roomId) => set({ roomId }),
  go: (screen) => set({ screen, showFloors: false }),
  toBuilding: () => set({ screen: 'building', roomId: null, showFloors: false }),
  back: () => {
    const { showFloors, screen } = get();
    if (showFloors) set({ showFloors: false });
    else if (screen === 'room') set({ screen: 'destination' });
    else if (screen === 'destination') set({ screen: 'plan', roomId: null });
    else set({ screen: 'building', roomId: null });
  },
  restore: ({ mode, screen, floor, roomId }) => {
    const exists = roomId === null || getFloor(floor).rooms.some((r) => r.id === roomId);
    const needsRoom = screen === 'room' || screen === 'destination';
    set({ mode, floor, roomId: exists ? roomId : null, screen: needsRoom && (!exists || !roomId) ? 'plan' : screen, showFloors: false });
  },
  set: (patch) => set(patch),
}));
