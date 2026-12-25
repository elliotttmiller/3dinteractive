import { getFloor, modeForFloor, modes, TOTAL_FLOORS, type Mode } from '../domain/building';
import { useViewer, type Route, type Screen } from './store';

const screens: Screen[] = ['building', 'plan', 'destination', 'room'];

/** `#/residences/58/plan` or `#/penthouse/92/room/pool` */
export function formatRoute({ mode, screen, floor, roomId }: Route): string {
  const key = getFloor(floor).rooms.find((r) => r.id === roomId)?.key;
  const shown = screen === 'zone' ? 'plan' : screen;
  return `#/${mode}/${floor}/${shown}${key ? `/${key}` : ''}`;
}

export function parseRoute(hash: string): Route | null {
  const [mode, floorText, screen, key] = hash.replace(/^#\/?/, '').split('/');
  const floor = Number(floorText);
  if (!mode || !(mode in modes) || !Number.isInteger(floor) || floor < 1 || floor > TOTAL_FLOORS) return null;
  if (!screens.includes(screen as Screen)) return null;
  const roomId = getFloor(floor).rooms.find((r) => r.key === key)?.id ?? null;
  // Arrival and penthouse only describe their own floors.
  const own = modeForFloor(floor);
  return { mode: mode === own ? (mode as Mode) : own, floor, screen: screen as Screen, roomId };
}

/** Keeps the address bar and browser history in step with the viewer. */
export function connectUrl(): () => void {
  let applying = false;
  const apply = () => {
    const route = parseRoute(window.location.hash);
    applying = true;
    useViewer.getState().restore(route ?? { mode: 'residences', floor: modes.residences.floor, screen: 'building', roomId: null });
    applying = false;
  };
  if (window.location.hash) apply();
  window.addEventListener('popstate', apply);
  const unsubscribe = useViewer.subscribe((state, previous) => {
    if (applying) return;
    const next = formatRoute(state);
    if (next === formatRoute(previous)) return;
    // Browsing on the tower replaces the entry; opening a view adds one, so Back closes it.
    const browsing = state.screen === 'building' && previous.screen === 'building' && state.mode === previous.mode;
    window.history[browsing ? 'replaceState' : 'pushState'](null, '', next);
  });
  return () => { window.removeEventListener('popstate', apply); unsubscribe(); };
}
