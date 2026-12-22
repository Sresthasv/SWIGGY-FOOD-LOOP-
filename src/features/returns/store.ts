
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
  issue_date: string | null;
};

type BackendPoint = {
  id: number;
  name: string;
  active: boolean;
};

type BackendTransaction = {
  container_code: string;
  action: string;
  timestamp: string | null;
  point_id: number | null;
};

function mapContainer(c: BackendContainer): Container {
  return {
    id: c.container_code,
    status: c.status,
    pointId: c.point_id == null ? undefined : String(c.point_id),
    updatedAt: c.issue_date || new Date().toISOString(),
  };
}

async function fetchData(): Promise<Data> {
  const [containers, points, transactions] = await Promise.all([
    apiRequest('/containers'),
    apiRequest('/collection-points'),
    apiRequest('/transactions'),
  ]);

  return {
    containers: (containers as BackendContainer[]).map(mapContainer),
    points: (points as BackendPoint[]).map(p => ({
      id: String(p.id),
      name: p.name,
      active: p.active,
    })),
    log: (transactions as BackendTransaction[])
      .filter(t => STATUSES.includes(t.action as Status))
      .map(t => ({
        containerId: t.container_code,
        status: t.action as Status,
        at: t.timestamp || new Date().toISOString(),
        pointId: t.point_id == null ? undefined : String(t.point_id),
      })),
  };
}

export function useReturns() {
  const [data, setData] = useState<Data>({
    containers: [],
    points: [],
    log: [],
  });

  const refresh = useCallback(async () => {
    const latest = await fetchData();
    setData(latest);
  }, []);

  useEffect(() => {
    refresh().catch(error => {
      console.error('Could not load FoodLoop data:', error);
    });
  }, [refresh]);

  const move = async (
    id: string,
    status: Status,
    pointId?: string,
  ): Promise<string | null> => {
    try {
      const current = data.containers.find(c => c.id === id);

      if (!current) return `${id} is not registered.`;

      if (!NEXT[current.status].includes(status)) {
        return `${id} cannot be marked "${status}" from "${current.status}".`;
      }

      if (status === 'Returned' && !pointId) {
        return 'Choose a collection point first.';
      }

      await apiRequest(`/containers/${encodeURIComponent(id)}/status`, {
        method: 'PUT',
        body: JSON.stringify({
          status,
          ...(pointId ? { point_id: Number(pointId) } : {}),
        }),
      });

      await refresh();
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : 'Could not update container.';
    }
  };

  const addContainer = async (raw: string): Promise<string | null> => {
    const id = raw.trim().toUpperCase();

    if (!id) return 'Enter a container ID.';

    try {
      await apiRequest('/containers/register', {
        method: 'POST',
        body: JSON.stringify({ container_code: id }),
      });

      await refresh();
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : 'Could not register container.';
    }
  };

  const addPoint = async (raw: string): Promise<string | null> => {
    const name = raw.trim();

    if (!name) return 'Enter a collection point name.';

    try {
      await apiRequest('/collection-points', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });

      await refresh();
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : 'Could not add collection point.';
    }
  };

  const togglePoint = async (id: string): Promise<string | null> => {
    const point = data.points.find(p => p.id === id);

    if (!point) return 'Collection point not found.';

    try {
      await apiRequest(`/collection-points/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ active: !point.active }),
      });

      await refresh();
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : 'Could not update collection point.';
    }
  };

  const verifyContainer = async (id: string): Promise<string | null> => {
    try {
      await apiRequest(`/containers/verify/${encodeURIComponent(id)}`);
      await refresh();
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : 'Container verification failed.';
    }
  };

  return { data, move, addContainer, addPoint, togglePoint, verifyContainer, refresh };
}
