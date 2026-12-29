import React, { useEffect, useState } from 'react';
import { api, apiFetch } from '../services/api';

interface BackupRecord {
  id: string;
  created_at: string;
  row_count: number;
}

export function AdminDataRecovery({ onBack }: { onBack: () => void }) {
  const [bin, setBin] = useState<any[]>([]);
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [filter, setFilter] = useState('all');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const [recycleBin, backupList] = await Promise.all([
      api.admin('/recycle-bin'),
      api.admin('/backups'),
    ]);
    setBin(recycleBin.data || []);
    setBackups(backupList.data || []);
  };

  useEffect(() => {
    void load().catch((error: unknown) => {
      setMessage(error instanceof Error ? error.message : 'Data load नहीं हो सका।');
    });
  }, []);

  const create = async () => {
    setBusy(true);
    setMessage('');
    try {
      await api.admin('/backups/create', { method: 'POST' });
      await load();
      setMessage('Backup R2 में save हो गया। अब Download बटन से इसे डाउनलोड करें।');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Backup नहीं बन सका।');
    } finally {
      setBusy(false);
    }
  };

  const download = async (backup: BackupRecord) => {
    setBusy(true);
    setMessage('');
    try {
      const response = await apiFetch(`/api/admin-dashboard/backups/${encodeURIComponent(backup.id)}/download`);
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || 'Backup download नहीं हो सका।');
      }
      const blobUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `bsedrc-backup-${backup.id}.aj`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      setMessage('Backup download शुरू हो गया।');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Backup download नहीं हो सका।');
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    if (!file) return;
    setBusy(true);
    setMessage('');
    try {
      const form = new FormData();
      form.append('backup', file);
      await api.admin('/backups/restore', { method: 'POST', body: form });
      setMessage('Backup restore हो गया।');
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Backup restore नहीं हो सका।');
    } finally {
      setBusy(false);
    }
  };

  const visibleBin = filter === 'all' ? bin : bin.filter(item => item.table_name === filter);

  return (
    <section className="space-y-5">
      <button onClick={onBack} className="text-sm font-semibold text-slate-500">← Back</button>
      <h1 className="text-3xl font-black">Recycle Bin & Data Backup</h1>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border bg-white p-5">
          <h2 className="text-lg font-black">Monthly Backup</h2>
          <p className="mt-1 text-sm text-slate-500">सभी data का backup `.aj` file के रूप में R2 में save करें।</p>
          <button
            onClick={() => void create()}
            disabled={busy}
            className="mt-4 rounded-xl bg-blue-600 px-4 py-3 font-bold text-white disabled:opacity-40"
          >
            Create Backup Now
          </button>
          <div className="mt-4 space-y-2 text-sm">
            {backups.map(backup => (
              <div key={backup.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-3">
                <span>{new Date(backup.created_at).toLocaleString()} · {backup.row_count} records · .aj</span>
                <button
                  type="button"
                  onClick={() => void download(backup)}
                  disabled={busy}
                  className="rounded-lg bg-slate-900 px-3 py-2 font-bold text-white hover:bg-slate-700 disabled:opacity-40"
                >
                  Download
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border bg-white p-5">
          <h2 className="text-lg font-black">Restore Data</h2>
          <p className="mt-1 text-sm text-slate-500">`.aj` backup upload करके records recover करें।</p>
          <input
            className="mt-4 block w-full rounded-xl border p-3"
            type="file"
            accept=".aj,application/octet-stream"
            onChange={event => setFile(event.target.files?.[0] || null)}
          />
          <button
            onClick={() => void restore()}
            disabled={!file || busy}
            className="mt-3 rounded-xl bg-emerald-600 px-4 py-3 font-bold text-white disabled:opacity-40"
          >
            Upload & Restore
          </button>
        </div>
      </div>
      {message && <p role="status" className="font-semibold text-slate-700">{message}</p>}
      <div className="rounded-2xl border bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-black">Recycle Bin ({visibleBin.length})</h2>
          <select value={filter} onChange={event => setFilter(event.target.value)} className="rounded-lg border p-2 text-sm">
            <option value="all">All Data</option>
            <option value="students">Students</option>
            <option value="gallery">Gallery Photos</option>
            <option value="schools">Schools</option>
            <option value="public_notices">Notices</option>
            <option value="exams">Exams</option>
            <option value="employees">Employees</option>
          </select>
        </div>
        <p className="mt-2 text-sm text-slate-500">Filter लगाकर एक-एक record restore करें।</p>
        <div className="mt-4 space-y-2">
          {visibleBin.map(item => (
            <div key={item.id} className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm">
              <span>{item.table_name} · {item.record?.name || item.record?.title || item.record_id} · {new Date(item.deleted_at).toLocaleString()}</span>
              <button
                onClick={async () => {
                  try {
                    await api.admin(`/recycle-bin/${item.id}/restore`, { method: 'POST' });
                    await load();
                  } catch (error) {
                    setMessage(error instanceof Error ? error.message : 'Record restore नहीं हो सका।');
                  }
                }}
                className="font-bold text-blue-700"
              >
                Restore
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
