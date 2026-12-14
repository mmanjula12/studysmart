export type TabId = 'today' | 'week' | 'focus' | 'calm' | 'learn';

export interface TabDef {
  id: TabId;
  label: string;
  /** SVG path data for a 24×24 icon. */
  icon: string;
}

export const TABS: readonly TabDef[] = [
  { id: 'today', label: 'Today', icon: '<path d="M4 6h16M4 12h16M4 18h10"/>' },
  { id: 'week', label: 'Week', icon: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>' },
  { id: 'focus', label: 'Focus', icon: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>' },
  { id: 'calm', label: 'Calm', icon: '<path d="M12 21c-5-3-8-6.5-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 11c0 3.5-3 7-8 10z"/>' },
  { id: 'learn', label: 'Learn', icon: '<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M7 9v5c0 1.5 2.5 3 5 3s5-1.5 5-3V9"/>' },
];

export const isTabId = (s: string): s is TabId => TABS.some((t) => t.id === s);

/** The tab named in the address (#week), so refresh and the Back button work. */
export function tabFromHash(hash: string): TabId {
  const id = hash.replace(/^#/, '');
  return isTabId(id) ? id : 'today';
}
