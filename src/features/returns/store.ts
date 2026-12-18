
import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../../api';

export const STATUSES = [
  'Issued',
  'In Use',
  'Returned',
  'Sanitized',
  'Ready for Reuse',
] as const;

export type Status = (typeof STATUSES)[number];

export type Container = {
  id: string;
  status: Status;
  pointId?: string;
  updatedAt: string;
};

export type Point = {
  id: string;
  name: string;
  active: boolean;
};

export type LogEntry = {
  containerId: string;
  status: Status;
  at: string;
  pointId?: string;
};

export type Data = {
  containers: Container[];
  points: Point[];
  log: LogEntry[];
};

export const NEXT: Record<Status, Status[]> = {
  'Ready for Reuse': ['Issued'],
  Issued: ['In Use', 'Returned'],
  'In Use': ['Returned'],
  Returned: ['Sanitized'],
  Sanitized: ['Ready for Reuse'],
};

type BackendContainer = {
  container_code: string;
  status: Status;
  point_id: number | null;
};

type BackendPoint = {
  id: number;
  name: string;
  active: boolean;
};

type BackendTransaction = {
  container_code: string;
  action: Status;
  timestamp: string;
  point_id: number | null;
};

export function useReturns() {
  const [data, setData] = useState<Data>({
    containers: [],
    points: [],
    log: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      setError('');

      const [containers, points, transactions] = await Promise.all([
        apiRequest('/containers'),
        apiRequest('/collection-points'),
        apiRequest('/transactions'),
      ]);

      const nextData: Data = {
        containers: (containers as BackendContainer[]).map(c => ({
          id: c.container_code,
          status: c.status,
          pointId: c.point_id != null ? String(c.point_id) : undefined,
          updatedAt: '',
        })),

        points: (points as BackendPoint[]).map(p => ({
          id: String(p.id),
          name: p.name,
          active: p.active,
        })),

        log: (transactions as BackendTransaction[]).map(t => ({
          containerId: t.container_code,
          status: t.action,
          at: t.timestamp,
          pointId: t.point_id != null ? String(t.point_id) : undefined,
        })),
      };

      setData(nextData);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not load admin data';

      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh().catch(() => {});
  }, [refresh]);

  const move = async (
    id: string,
    status: Status,
    pointId?: string,
  ): Promise<string | null> => {
    const box = data.containers.find(c => c.id === id);

    if (!box) return `${id} is not a registered container.`;

    if (!NEXT[box.status].includes(status)) {
      return `${id} is "${box.status}", so it can't be marked "${status}".`;
    }

    // Student issuance must happen through the student/order flow.
    if (status === 'Issued') {
      return 'Containers must be issued through the student order flow.';
    }

    if (status === 'Returned' && !pointId) {
      return 'Choose an open collection point first.';
    }

    try {
      await apiRequest(`/containers/${encodeURIComponent(id)}/status`, {
        method: 'PUT',
        body: JSON.stringify({
          status,
          ...(status === 'Returned' ? { point_id: Number(pointId) } : {}),
        }),
      });

      await refresh();
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : 'Could not update container status.';
    }
  };

  const addContainer = async (raw: string): Promise<string | null> => {
    const id = raw.trim().toUpperCase();

    if (!id) return 'Enter a container ID.';

    if (data.containers.some(c => c.id === id)) {
      return `${id} is already registered.`;
    }

    try {
      await apiRequest('/containers/register', {
        method: 'POST',
        body: JSON.stringify({
          container_code: id,
        }),
      });

      await refresh();
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : 'Could not register container.';
    }
  };

  const addPoint = async (raw: string): Promise<string | null> => {
    const name = raw.trim();

    if (!name) return 'Enter a name for the collection point.';

    if (data.points.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      return `${name} already exists.`;
    }

    try {
      await apiRequest('/collection-points', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });

      await refresh();
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : 'Could not add collection point.';
    }
  };

  const togglePoint = async (id: string): Promise<string | null> => {
    const point = data.points.find(p => p.id === id);

    if (!point) return 'Collection point not found.';

    try {
      await apiRequest(`/collection-points/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          active: !point.active,
        }),
      });

      await refresh();
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : 'Could not update collection point.';
    }
  };

  return {
    data,
    loading,
    error,
    refresh,
    move,
    addContainer,
    addPoint,
    togglePoint,
  };
}
