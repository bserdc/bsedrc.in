import React, { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../services/api';

interface ScholarshipStudent {
  id: string;
  registration_no: string;
  name: string;
  father_name?: string | null;
  mobile?: string | null;
  scholarship_session: string;
  payment_status: string;
  payment_method?: string | null;
  payment_order_id?: string | null;
  payment_id?: string | null;
  payment_reference?: string | null;
  receipt_no?: string | null;
  fee_amount_paise?: number | null;
  application_status: string;
  created_at: string;
  paid_at?: string | null;
  schools?: { name?: string | null } | null;
  blocks?: { name?: string | null } | null;
}

const authHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('bsedrc.authToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const ScholarshipStudents: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [rows, setRows] = useState<ScholarshipStudent[]>([]);
  const [fee, setFee] = useState('0');
  const [feeMessage, setFeeMessage] = useState('');
  const [feeError, setFeeError] = useState('');
  const [query, setQuery] = useState('');
  const [block, setBlock] = useState('');
  const [school, setSchool] = useState('');
  const [payment, setPayment] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingPaymentId, setSavingPaymentId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [studentsResponse, configResponse] = await Promise.all([
        apiFetch('/api/admin-dashboard/scholarship-students', { headers: authHeaders() }),
        apiFetch('/api/admin-dashboard/scholarship-config', { headers: authHeaders() }),
      ]);
      const [studentsResult, configResult] = await Promise.all([
        studentsResponse.json() as Promise<{ success?: boolean; message?: string; data?: ScholarshipStudent[] }>,
        configResponse.json() as Promise<{ success?: boolean; message?: string; data?: { fee_amount_rupees?: number } }>,
      ]);
      if (!studentsResponse.ok || !studentsResult.success) {
        throw new Error(studentsResult.message || 'Scholarship students could not be loaded.');
      }
      if (!configResponse.ok || !configResult.success) {
        throw new Error(configResult.message || 'Scholarship fee could not be loaded.');
      }
      setRows(studentsResult.data || []);
      setFee(String(configResult.data?.fee_amount_rupees ?? 0));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Scholarship data could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const saveFee = async () => {
    setFeeMessage('');
    setFeeError('');
    const amount = Number(fee);
    if (!Number.isFinite(amount) || amount < 0) {
      setFeeError('Enter a valid fee amount.');
      return;
    }
    try {
      const response = await apiFetch('/api/admin-dashboard/scholarship-config', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ fee_amount_rupees: amount }),
      });
      const result = await response.json() as { success?: boolean; message?: string; data?: { fee_amount_rupees?: number } };
      if (!response.ok || !result.success) throw new Error(result.message || 'Fee update failed.');
      setFee(String(result.data?.fee_amount_rupees ?? amount));
      setFeeMessage('Fee updated successfully.');
    } catch (reason) {
      setFeeError(reason instanceof Error ? reason.message : 'Fee update failed.');
    }
  };

  const approveCashPayment = async (student: ScholarshipStudent) => {
    const amount = Number(student.fee_amount_paise || 0) / 100;
    const onlineOrderNotice = student.payment_order_id
      ? ' Any pending online order will be invalidated.'
      : '';
    if (!window.confirm(`Confirm that ₹${amount.toLocaleString('en-IN')} was received in cash from ${student.name}?${onlineOrderNotice} Check that no online payment was already completed. A paid receipt will be generated.`)) return;
    setSavingPaymentId(student.id);
    setError('');
    setNotice('');
    try {
      const response = await apiFetch(`/api/admin-dashboard/scholarship-students/${encodeURIComponent(student.id)}/approve-cash`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({}),
      });
      const result = await response.json() as { success?: boolean; message?: string; data?: Partial<ScholarshipStudent> };
      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || 'Cash payment could not be recorded.');
      }
      setRows(current => current.map(row => row.id === student.id ? { ...row, ...result.data } : row));
      setNotice(`Cash payment recorded for ${student.registration_no}. Receipt: ${result.data.receipt_no || 'generated'}.`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Cash payment could not be recorded.');
    } finally {
      setSavingPaymentId(null);
    }
  };

  const remove = async (student: ScholarshipStudent) => {
    if (!window.confirm(`Delete scholarship application for ${student.name}?`)) return;
    setError('');
    try {
      const response = await apiFetch(`/api/admin-dashboard/scholarship-students/${encodeURIComponent(student.id)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const result = await response.json() as { success?: boolean; message?: string };
      if (!response.ok || !result.success) throw new Error(result.message || 'Application could not be deleted.');
      setRows(current => current.filter(row => row.id !== student.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Application could not be deleted.');
    }
  };

  const blocks = useMemo(
    () => [...new Set(rows.map(row => row.blocks?.name).filter((name): name is string => Boolean(name)))],
    [rows],
  );
  const schools = useMemo(
    () => [...new Set(rows.map(row => row.schools?.name).filter((name): name is string => Boolean(name)))],
    [rows],
  );
  const filtered = useMemo(() => rows.filter(row =>
    (!query || `${row.registration_no} ${row.name} ${row.mobile || ''}`.toLowerCase().includes(query.toLowerCase()))
    && (!block || row.blocks?.name === block)
    && (!school || row.schools?.name === school)
    && (!payment || row.payment_status === payment),
  ), [rows, query, block, school, payment]);
  const amountCollected = rows
    .filter(row => row.payment_status === 'PAID')
    .reduce((total, row) => total + Number(row.fee_amount_paise || 0), 0) / 100;

  return (
    <section className="space-y-5">
      <button onClick={onBack} className="rounded-xl border bg-white px-4 py-2 font-bold">← Back</button>
      <div className="rounded-2xl bg-slate-950 p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-widest text-violet-300">Student navigation</p>
        <h1 className="mt-2 text-3xl font-black">Scholarship Students</h1>
      </div>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}

      <div className="rounded-2xl border bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="font-bold">
            Scholarship Fee (₹)
            <input value={fee} onChange={event => setFee(event.target.value)} type="number" min="0" className="ml-3 w-32 rounded-xl border p-2" />
          </label>
          <button onClick={() => void saveFee()} className="rounded-xl bg-violet-700 px-4 py-2 font-bold text-white">Save Fee</button>
          {feeMessage && <span role="status" className="text-sm font-bold text-emerald-700">{feeMessage}</span>}
          {feeError && <span role="alert" className="text-sm font-bold text-red-700">{feeError}</span>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-violet-600 p-5 text-white"><p>Total amount collected</p><b className="mt-2 block text-3xl">₹{amountCollected.toLocaleString('en-IN')}</b></div>
        <div className="rounded-2xl bg-blue-600 p-5 text-white"><p>Students applied</p><b className="mt-2 block text-3xl">{rows.length}</b></div>
        <div className="rounded-2xl bg-emerald-600 p-5 text-white"><p>Schools covered</p><b className="mt-2 block text-3xl">{schools.length}</b></div>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border bg-white p-4">
        <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search registration, student or mobile" className="min-w-[260px] flex-1 rounded-xl border p-3" />
        <select value={block} onChange={event => setBlock(event.target.value)} className="rounded-xl border p-3">
          <option value="">All Blocks</option>{blocks.map(name => <option key={name}>{name}</option>)}
        </select>
        <select value={school} onChange={event => setSchool(event.target.value)} className="rounded-xl border p-3">
          <option value="">All Schools</option>{schools.map(name => <option key={name}>{name}</option>)}
        </select>
        <select value={payment} onChange={event => setPayment(event.target.value)} className="rounded-xl border p-3">
          <option value="">All Payments</option>
          <option value="PAID">PAID</option>
          <option value="PENDING">PENDING</option>
          <option value="CASH_PENDING">CASH_PENDING</option>
          <option value="FAILED">FAILED</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full min-w-[1120px] text-left text-sm">
          <thead className="bg-slate-50">
            <tr>{['Registration No.','Student','Father','Mobile','School','Block','Session','Payment','Application Status','Date','Actions'].map(label => <th className="p-3" key={label}>{label}</th>)}</tr>
          </thead>
          <tbody>
            {filtered.map(student => {
              const cashEligible = ['PENDING', 'CASH_PENDING', 'FAILED'].includes(student.payment_status)
                && student.application_status !== 'REJECTED';
              return (
                <tr className="border-t" key={student.id}>
                  <td className="p-3 font-mono font-bold">{student.registration_no}</td>
                  <td className="p-3">{student.name}</td>
                  <td className="p-3">{student.father_name || '-'}</td>
                  <td className="p-3">{student.mobile || '-'}</td>
                  <td className="p-3">{student.schools?.name || '-'}</td>
                  <td className="p-3">{student.blocks?.name || '-'}</td>
                  <td className="p-3">{student.scholarship_session}</td>
                  <td className="p-3 font-bold">
                    {student.payment_status || '-'}
                    {student.payment_method === 'CASH' && student.receipt_no && <span className="mt-1 block text-xs font-normal text-slate-500">{student.receipt_no}</span>}
                  </td>
                  <td className="p-3">{student.application_status}</td>
                  <td className="p-3">{new Date(student.created_at).toLocaleDateString('en-IN')}</td>
                  <td className="space-y-2 p-3">
                    {cashEligible ? (
                      <button
                        type="button"
                        onClick={() => void approveCashPayment(student)}
                        disabled={savingPaymentId === student.id}
                        className="block whitespace-nowrap rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                      >
                        {savingPaymentId === student.id ? 'Saving…' : 'Mark Cash Paid'}
                      </button>
                    ) : null}
                    <button type="button" onClick={() => void remove(student)} className="block font-bold text-red-600">Delete</button>
                  </td>
                </tr>
              );
            })}
            {!loading && filtered.length === 0 && <tr><td colSpan={11} className="p-6 text-center text-slate-500">No scholarship applications found.</td></tr>}
            {loading && <tr><td colSpan={11} className="p-6 text-center text-slate-500">Loading scholarship applications…</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
};
