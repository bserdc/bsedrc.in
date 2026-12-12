import { useEffect, useState } from 'react';
import { ArrowLeft, ClipboardList, IndianRupee, RefreshCw, Search } from 'lucide-react';
import { api, apiFetch } from '../services/api';

type RegistrationPayment = {
  amount: number | string;
  status: string;
  payment_method: string;
  created_at: string;
};

type RegistrationRow = {
  id: string;
  registration_no: string | null;
  name: string;
  father_name: string | null;
  registration_status: string;
  registration_year: number | null;
  school_id: string | null;
  schools: { name: string; udise_code: string | null } | null;
  payments: RegistrationPayment[] | null;
  payment_method?: string | null;
  blocks?: { name: string } | null;
  classes?: { name: string } | null;
};

function latestPayment(row: RegistrationRow) {
  return [...(row.payments ?? [])].sort(
    (first, second) => Date.parse(second.created_at) - Date.parse(first.created_at),
  )[0];
}

function paymentLabel(row: RegistrationRow) {
  return row.payment_method || latestPayment(row)?.payment_method || '-';
}

export function RegistrationDashboard({ onBack }: { onBack: () => void }) {
  const [rows, setRows] = useState<RegistrationRow[]>([]);
  const [query, setQuery] = useState('');
  const [blockFilter, setBlockFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fee, setFee] = useState('');
  const [feeMessage, setFeeMessage] = useState('');
  const [feeError, setFeeError] = useState('');
  const [savingFee, setSavingFee] = useState(false);
  const [editing, setEditing] = useState<RegistrationRow | null>(null);
  const [editName, setEditName] = useState('');
  const [editFather, setEditFather] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getAdminRegistrations();
      if (!Array.isArray(data)) throw new Error('Invalid student registration response');
      setRows(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load student registrations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();

    const loadFee = async () => {
      setFeeError('');
      try {
        const token = localStorage.getItem('bsedrc.authToken');
        const response = await apiFetch('/api/admin/payments/registration-config', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Unable to load registration fee');
        }
        if (result.data?.fee_amount_rupees != null) {
          setFee(String(result.data.fee_amount_rupees));
        }
      } catch (loadError) {
        setFeeError(loadError instanceof Error ? loadError.message : 'Unable to load registration fee');
      }
    };

    void loadFee();
  }, []);

  const saveFee = async () => {
    const amount = Number(fee);
    if (!Number.isFinite(amount) || amount <= 0) {
      setFeeError('Enter a fee greater than zero.');
      return;
    }

    setSavingFee(true);
    setFeeError('');
    setFeeMessage('');
    try {
      const token = localStorage.getItem('bsedrc.authToken');
      const response = await apiFetch('/api/admin/payments/registration-config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ fee_amount_rupees: amount }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to save registration fee');
      }
      setFeeMessage(`Fee updated to ₹${result.data.fee_amount_rupees}`);
    } catch (saveError) {
      setFeeError(saveError instanceof Error ? saveError.message : 'Unable to save registration fee');
    } finally {
      setSavingFee(false);
    }
  };
  const saveRegistration = async () => { if (!editing) return; try { await api.updateRegistration(editing.id, { name: editName, father_name: editFather }); setEditing(null); await load(); } catch (e: any) { setError(e.message); } };
  const deleteRegistration = async (row: RegistrationRow) => { if (!window.confirm(`Delete registration ${row.registration_no}?`)) return; try { await api.deleteRegistration(row.id); await load(); } catch (e: any) { setError(e.message); } };

  const blocks = [...new Set(rows.map((r) => r.blocks?.name).filter(Boolean))] as string[];
  const classes = [...new Set(rows.map((r) => r.classes?.name).filter(Boolean))] as string[];
  const filtered = rows.filter((row) => {
    const payment = paymentLabel(row).toLowerCase();
    const paymentStatus = latestPayment(row)?.status?.toLowerCase() || '';
    return JSON.stringify(row).toLowerCase().includes(query.toLowerCase()) &&
      (!blockFilter || row.blocks?.name === blockFilter) &&
      (!classFilter || row.classes?.name === classFilter) &&
      (!paymentFilter || (paymentFilter === 'online' ? payment === 'online' : paymentFilter === 'cash' ? payment === 'cash' : paymentStatus === 'paid'));
  });
  const paidCount = rows.filter((row) => latestPayment(row)?.status.toLowerCase() === 'paid').length;
  const schoolCount = new Set(rows.map((row) => row.schools?.name).filter(Boolean)).size;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </button>
          <h1 className="text-3xl font-black text-slate-950">Student Registration Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">View and search registrations received from schools.</p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white"
        >
          <RefreshCw className="mr-2 inline h-4 w-4" />
          Refresh
        </button>
      </div>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="font-black text-amber-950">Registration Fee Control</h2>
        <p className="mt-1 text-xs text-amber-800">Set the fee students pay during registration.</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-xl border border-amber-300 bg-white px-3">
            <IndianRupee className="h-4 w-4" />
            <input
              type="number"
              min="1"
              value={fee}
              onChange={(event) => setFee(event.target.value)}
              className="w-28 px-2 py-3 font-bold outline-none"
            />
          </div>
          <button
            type="button"
            disabled={savingFee}
            onClick={() => void saveFee()}
            className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
          >
            {savingFee ? 'Saving…' : 'Save Fee'}
          </button>
          {feeMessage && <span role="status" className="text-sm font-semibold text-emerald-700">{feeMessage}</span>}
        </div>
        {feeError && <p role="alert" className="mt-3 text-sm text-red-700">{feeError}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-5 text-white shadow-lg">
          <ClipboardList className="mb-3 h-6 w-6" />
          <p className="text-3xl font-black">{rows.length}</p>
          <p className="text-sm text-blue-100">Total registrations</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <IndianRupee className="mb-3 h-6 w-6 text-emerald-600" />
          <p className="text-3xl font-black text-slate-900">{paidCount}</p>
          <p className="text-sm text-slate-500">Paid registrations</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="mb-3 text-2xl font-black text-amber-600">Schools</p>
          <p className="text-3xl font-black text-slate-900">{schoolCount}</p>
          <p className="text-sm text-slate-500">Schools represented</p>
        </div>
      </div>
      {editing && <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5"><h2 className="font-black text-blue-950">Edit registration</h2><div className="mt-3 grid gap-3 sm:grid-cols-2"><input value={editName} onChange={e => setEditName(e.target.value)} placeholder="Student name" className="rounded-xl border p-3" /><input value={editFather} onChange={e => setEditFather(e.target.value)} placeholder="Father name" className="rounded-xl border p-3" /></div><div className="mt-3 flex gap-2"><button onClick={() => void saveRegistration()} className="rounded-xl bg-blue-600 px-4 py-2 font-bold text-white">Save changes</button><button onClick={() => setEditing(null)} className="rounded-xl border bg-white px-4 py-2 font-bold">Cancel</button></div></div>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search student, registration number or school..."
            className="w-full text-sm outline-none"
          />
          <select value={blockFilter} onChange={(e) => setBlockFilter(e.target.value)} className="rounded-lg border p-2 text-sm"><option value="">All Blocks</option>{blocks.map(b => <option key={b}>{b}</option>)}</select>
          <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="rounded-lg border p-2 text-sm"><option value="">All Classes</option>{classes.map(c => <option key={c}>{c}</option>)}</select>
          <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} className="rounded-lg border p-2 text-sm"><option value="">All Payments</option><option value="online">Online</option><option value="cash">Cash</option><option value="paid">Paid</option></select>
        </div>
        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading registrations...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Registration</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">School</th>
                  <th className="px-4 py-3">Block</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-blue-50/40">
                    <td className="px-4 py-3 font-semibold">{row.registration_no || '-'}</td>
                    <td className="px-4 py-3">{row.name || '-'}</td>
                    <td className="px-4 py-3">{row.schools?.name || '-'}</td>
                    <td className="px-4 py-3">{row.blocks?.name || '-'}</td>
                    <td className="px-4 py-3">{row.classes?.name || '-'}</td>
                    <td className="px-4 py-3">{row.registration_status || '-'}</td>
                    <td className="px-4 py-3 font-semibold">{paymentLabel(row)}</td>
                    <td className="whitespace-nowrap px-4 py-3"><button onClick={() => { setEditing(row); setEditName(row.name || ''); setEditFather(row.father_name || ''); }} className="mr-3 font-bold text-blue-700">Edit</button><button onClick={() => void deleteRegistration(row)} className="font-bold text-red-600">Delete</button></td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-slate-500">
                      {rows.length === 0 ? 'No registrations found.' : 'No registrations match your search.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
