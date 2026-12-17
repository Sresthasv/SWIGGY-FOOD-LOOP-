import { useEffect, useState } from 'react';

export const STATUSES = ['Issued', 'In Use', 'Returned', 'Sanitized', 'Ready for Reuse'] as const;
export type Status = (typeof STATUSES)[number];

export type Container = { id: string; status: Status; pointId?: string; updatedAt: string };
export type Point = { id: string; name: string; active: boolean };
export type LogEntry = { containerId: string; status: Status; at: string; pointId?: string };
export type Data = { containers: Container[]; points: Point[]; log: LogEntry[] };

/** Allowed moves. An issued box may come back before anyone marks it "In Use". */
export const NEXT: Record<Status, Status[]> = {
  'Ready for Reuse': ['Issued'],
  Issued: ['In Use', 'Returned'],
  'In Use': ['Returned'],
  Returned: ['Sanitized'],
  Sanitized: ['Ready for Reuse'],
};

const KEY = 'foodloop_returns_v1';

function seed(): Data {
  const at = new Date().toISOString();
  return {
    containers: Array.from({ length: 10 }, (_, i) => ({
      id: `FL-CON-${String(i + 1).padStart(3, '0')}`,
      status: 'Ready for Reuse' as Status,
      updatedAt: at,
    })),
    points: ['Main Gate', 'Central Food Court', 'Library Block', 'Student Activity Centre'].map(
      (name, i) => ({ id: `cp-${i + 1}`, name, active: true }),
    ),
    log: [],
  };
}

// Swap load/save for API calls when the team adds a backend.
function load(): Data {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
   if (
  saved &&
  Array.isArray(saved.containers) &&
  Array.isArray(saved.points) &&
  Array.isArray(saved.log)
) {
  return saved as Data;
}
  } catch {
    /* unreadable data: start fresh */
  }
  return seed();
}

function save(data: Data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Could not save container data', error);
  }
}

export function useReturns() {
  const [data, setData] = useState<Data>(load);

  useEffect(() => {
    const sync = () => setData(load());
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const commit = (next: Data) => {
    save(next);
    setData(next);
  };

  /** Returns an error message, or null on success. */
  const move = (id: string, status: Status, pointId?: string): string | null => {
    const current = load();
    const box = current.containers.find(c => c.id === id);
    if (!box) return `${id} is not a registered container.`;
    if (!NEXT[box.status].includes(status)) {
      return `${id} is "${box.status}", so it can't be marked "${status}".`;
    }
    if (status === 'Returned' && !current.points.some(p => p.id === pointId && p.active)) {
      return 'Choose an open collection point first.';
    }
    const at = new Date().toISOString();
    const point = pointId ?? box.pointId;
    commit({
      ...current,
      containers: current.containers.map(c =>
        c.id === id ? { ...c, status, pointId: point, updatedAt: at } : c,
      ),
      log: [{ containerId: id, status, at, pointId: point }, ...current.log],
    });
    return null;
  };

  const addContainer = (raw: string): string | null => {
    const id = raw.trim().toUpperCase();
    const current = load();
    if (!id) return 'Enter a container ID.';
    if (current.containers.some(c => c.id === id)) return `${id} is already registered.`;
    commit({
      ...current,
      containers: [
        ...current.containers,
        { id, status: 'Ready for Reuse', updatedAt: new Date().toISOString() },
      ],
    });
    return null;
  };

  const addPoint = (raw: string): string | null => {
    const name = raw.trim();
    const current = load();
    if (!name) return 'Enter a name for the collection point.';
    if (current.points.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      return `${name} already exists.`;
    }
    commit({ ...current, points: [...current.points, { id: `cp-${Date.now()}`, name, active: true }] });
    return null;
  };

  const togglePoint = (id: string) => {
    const current = load();
    commit({
      ...current,
      points: current.points.map(p => (p.id === id ? { ...p, active: !p.active } : p)),
    });
  };

  return { data, move, addContainer, addPoint, togglePoint };
}
