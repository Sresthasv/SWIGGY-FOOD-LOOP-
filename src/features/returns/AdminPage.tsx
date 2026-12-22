import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { NEXT, STATUSES, type Status, useReturns } from './store';

const TABS = ['Dashboard', 'Scan returns', 'Containers', 'Collection points', 'Impact'] as const;
type Tab = (typeof TABS)[number];
type Api = ReturnType<typeof useReturns>;

const card = 'rounded-2xl border border-[#f0dfe3] bg-white/90 p-5 shadow-sm backdrop-blur-sm';
const btn = 'rounded-xl bg-[#70263f] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#4d192d] disabled:cursor-not-allowed disabled:opacity-50';
const input = 'w-full min-w-0 rounded-xl border border-[#f0dfe3] bg-white px-3 py-2.5 text-sm text-[#38242b] outline-none focus:border-[#c85c70] focus:ring-2 focus:ring-[#f8e7eb]';

export default function AdminPage() {
  const api = useReturns();
  const [tab, setTab] = useState<Tab>('Dashboard');

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f8eff2] via-[#fffaf8] to-[#f3dce5] px-4 py-8 text-[#38242b]">
      <div className="mx-auto max-w-5xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#aa4463]">
              FoodLoop · Staff portal
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#4d192d]">
              Returns management
            </h1>
          </div>
          <Link to="/" className="text-sm font-bold text-[#70263f]">Back to FoodLoop</Link>
        </header>

        <nav className="flex flex-wrap gap-2" aria-label="Admin sections">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              aria-current={tab === t ? 'page' : undefined}
              className={tab === t ? btn : 'rounded-xl border border-[#f0dfe3] bg-white/70 px-4 py-2.5 text-sm font-bold text-[#70263f] hover:bg-white'}
            >
              {t}
            </button>
          ))}
        </nav>

        {tab === 'Dashboard' && <Dashboard {...api} />}
        {tab === 'Scan returns' && <Scanner {...api} />}
        {tab === 'Containers' && <Containers {...api} />}
        {tab === 'Collection points' && <Points {...api} />}
        {tab === 'Impact' && <Impact {...api} />}

        <p className="text-xs">Live data from the FoodLoop backend.</p>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className={card}>
      <p className="text-sm">{label}</p>
      <strong className="mt-2 block text-3xl text-[#4d192d]">{value}</strong>
    </div>
  );
}

function Dashboard({ data }: Api) {
  const count = (s: Status) => data.containers.filter(c => c.status === s).length;
  const events = (s: Status) => data.log.filter(l => l.status === s).length;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total issues" value={events('Issued')} />
        <Stat label="Total returns" value={events('Returned')} />
        <Stat label="Pending return" value={count('Issued') + count('In Use')} />
        <Stat label="Ready for reuse" value={count('Ready for Reuse')} />
      </div>

      <section className={card}>
        <h2 className="mb-3 text-lg font-bold">Where containers are now</h2>
        {STATUSES.map(s => (
          <Bar key={s} label={s} value={count(s)} max={data.containers.length} />
        ))}
      </section>

      <section className={card}>
        <h2 className="mb-3 text-lg font-bold">Recent activity</h2>
        {data.log.length === 0 && <p className="text-sm">No activity yet.</p>}
        {data.log.slice(0, 8).map((l, i) => (
          <p key={`${l.containerId}-${l.at}-${i}`} className="border-t border-[#f0dfe3] py-2 text-sm text-[#604b53]">
            {l.containerId} marked {l.status}, {new Date(l.at).toLocaleString()}
          </p>
        ))}
      </section>
    </div>
  );
}

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div className="mb-2 flex items-center gap-3 text-sm">
      <span className="w-40 shrink-0">{label}</span>
      <div className="h-2 flex-1 rounded-full bg-[#f8e7eb]">
        <div className="h-2 rounded-full bg-[#c85c70]" style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
      </div>
      <span className="w-8 text-right">{value}</span>
    </div>
  );
}

function Scanner({ data, move, verifyContainer }: Api) {
  const scanner = useRef<Html5Qrcode | null>(null);
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState('');
  const [verified, setVerified] = useState('');
  const [pointId, setPointId] = useState('');
  const [message, setMessage] = useState('');

  const box = data.containers.find(c => c.id === verified);
  const returnable = !!box && NEXT[box.status].includes('Returned');

  const verify = async (raw: string) => {
    const id = raw.trim().toUpperCase();
    if (!id) return;
    setCode(id);
    setVerified('');
    setPointId('');
    setLoading(true);
    setMessage('Verifying container...');
    try {
      const error = await verifyContainer(id);
      if (error) {
        setMessage(error);
        return;
      }
      setVerified(id);
      setMessage('Container verified successfully.');
    } finally {
      setLoading(false);
    }
  };

  const stop = async () => {
    const active = scanner.current;
    scanner.current = null;
    setScanning(false);
    if (!active) return;
    try {
      await active.stop();
      active.clear();
    } catch {
      // Camera may not have finished starting.
    }
  };

  const start = async () => {
    const next = new Html5Qrcode('fl-staff-qr');
    scanner.current = next;
    setScanning(true);
    setVerified('');
    setMessage('');
    try {
      await next.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 220 },
        text => {
          if (scanner.current !== next) return;
          void stop();
          void verify(text);
        },
        () => {},
      );
      if (scanner.current !== next) await next.stop();
    } catch {
      scanner.current = null;
      setScanning(false);
      setMessage('Camera unavailable. Allow camera access or type the container ID.');
    }
  };

  useEffect(() => () => void stop(), []);

  const confirm = async () => {
    setLoading(true);
    const error = await move(verified, 'Returned', pointId);
    setMessage(error ?? `${verified} return confirmed.`);
    if (!error) {
      setVerified('');
      setCode('');
      setPointId('');
    }
    setLoading(false);
  };

  return (
    <section className={`${card} mx-auto max-w-md space-y-3`}>
      <div id="fl-staff-qr" />
      <button className={`${btn} w-full`} onClick={scanning ? stop : start}>
        {scanning ? 'Stop camera' : 'Scan container QR'}
      </button>
      <form
        className="flex gap-2"
        onSubmit={async e => {
          e.preventDefault();
          await verify(code);
        }}
      >
        <input
          className={input}
          value={code}
          onChange={e => setCode(e.target.value)}
          placeholder="Enter container ID"
          aria-label="Container ID"
        />
        <button className={btn} disabled={loading}>Verify</button>
      </form>
      {verified && (
        <div className="rounded-xl bg-[#fff1f3] p-4 text-sm">
          <strong>{verified}</strong>
          <p>
            {!box
              ? 'Container details could not be loaded.'
              : returnable
                ? `Verified. Current status: ${box.status}.`
                : `Cannot be returned. Current status: ${box.status}.`}
          </p>
        </div>
      )}
      {returnable && (
        <>
          <select
            className={input}
            value={pointId}
            onChange={e => setPointId(e.target.value)}
            aria-label="Collection point"
          >
            <option value="">Choose collection point</option>
            {data.points.filter(p => p.active).map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button className={`${btn} w-full`} onClick={confirm} disabled={!pointId || loading}>
            {loading ? 'Processing...' : 'Confirm return'}
          </button>
        </>
      )}
      {message && <p role="status" className="text-sm font-bold">{message}</p>}
    </section>
  );
}

function AddForm({
  label,
  onAdd,
}: {
  label: string;
  onAdd: (value: string) => Promise<string | null>;
}) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await onAdd(value);
      setError(result ?? '');
      if (!result) setValue('');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="mb-4">
      <div className="flex gap-2">
        <input
          className={input}
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder={label}
          aria-label={label}
        />
        <button className={btn} disabled={loading}>
          {loading ? 'Saving...' : 'Add'}
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm">{error}</p>}
    </form>
  );
}

function Containers({ data, move, addContainer }: Api) {
  const [filter, setFilter] = useState('All');
  const [message, setMessage] = useState('');
  const [loadingId, setLoadingId] = useState('');

  const rows = data.containers.filter(c => filter === 'All' || c.status === filter);

  const updateStatus = async (id: string, status: Status) => {
    setLoadingId(id);
    const error = await move(id, status);
    setMessage(error ?? `${id} updated to ${status}.`);
    setLoadingId('');
  };

  return (
    <section className={card}>
      <AddForm label="New container ID" onAdd={addContainer} />
      <select
        className={`${input} mb-3`}
        value={filter}
        onChange={e => setFilter(e.target.value)}
        aria-label="Filter by status"
      >
        <option>All</option>
        {STATUSES.map(s => <option key={s}>{s}</option>)}
      </select>
      {rows.length === 0 && <p className="text-sm">No containers with this status.</p>}
      {rows.map(c => (
        <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f0dfe3] py-3 text-sm">
          <span><strong>{c.id}</strong>: {c.status}</span>
          <div className="flex flex-wrap gap-2">
            {NEXT[c.status]
              .filter(s => s !== 'Returned' && s !== 'Issued')
              .map(s => (
                <button
                  key={s}
                  className={btn}
                  disabled={loadingId === c.id}
                  onClick={() => updateStatus(c.id, s)}
                >
                  {loadingId === c.id ? 'Updating...' : `Mark ${s}`}
                </button>
              ))}
          </div>
        </div>
      ))}
      {message && <p role="status" className="mt-3 text-sm font-bold">{message}</p>}
    </section>
  );
}

function Points({ data, addPoint, togglePoint }: Api) {
  const [message, setMessage] = useState('');

  const updatePoint = async (id: string) => {
    const error = await togglePoint(id);
    setMessage(error ?? 'Collection point updated successfully.');
  };

  return (
    <section className={card}>
      <AddForm label="New collection point" onAdd={addPoint} />
      {data.points.map(p => (
        <div key={p.id} className="flex items-center justify-between gap-2 border-t border-[#f0dfe3] py-3 text-sm">
          <span>
            <strong>{p.name}</strong>:{' '}
            {data.log.filter(l => l.status === 'Returned' && l.pointId === p.id).length} returns
            {!p.active && ' (closed)'}
          </span>
          <button className={btn} onClick={() => updatePoint(p.id)}>
            {p.active ? 'Close' : 'Reopen'}
          </button>
        </div>
      ))}
      {message && <p role="status" className="mt-3 text-sm font-bold">{message}</p>}
    </section>
  );
}

function Impact({ data }: Api) {
  const [grams, setGrams] = useState(30);
  const returns = data.log.filter(l => l.status === 'Returned');
  const issues = data.log.filter(l => l.status === 'Issued').length;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Disposable boxes avoided (estimate)" value={returns.length} />
        <Stat label="Packaging waste avoided (estimate)" value={`${((returns.length * grams) / 1000).toFixed(2)} kg`} />
        <Stat label="Return rate" value={issues ? `${Math.min(100, Math.round((returns.length / issues) * 100))}%` : 'No data'} />
      </div>
      <section className={card}>
        <label className="text-sm">
          Assumed weight of one disposable box (grams)
          <input
            type="number"
            min="0"
            className={`${input} mt-1`}
            value={grams}
            onChange={e => setGrams(Math.max(0, Number(e.target.value)))}
          />
        </label>
        <p className="mb-4 mt-2 text-xs">
          Assumes each return replaced one disposable box. Washing water and energy are not counted.
        </p>
        <h2 className="mb-3 text-lg font-bold">Returns by collection point</h2>
        {data.points.map(p => (
          <Bar key={p.id} label={p.name} value={returns.filter(l => l.pointId === p.id).length} max={returns.length} />
        ))}
      </section>
    </div>
  );
}