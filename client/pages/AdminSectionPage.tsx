import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, ImagePlus, Pencil, Plus, Trash2, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

type AdminSection = 'employees' | 'gallery';

type Employee = {
  id: string;
  employeeCode: string;
  name: string;
  designation: string;
  district?: string | null;
  block?: string | null;
};

type GalleryImage = {
  id: string;
  title: string;
  category?: string | null;
  image_url: string;
};

type EmployeeForm = {
  employeeCode: string;
  name: string;
  designation: string;
  district: string;
  block: string;
  email: string;
};

function EmployeeDetail({ employee, onBack }: { employee: Employee; onBack: () => void }) {
  const [data, setData] = useState<any>(null); const [password, setPassword] = useState(''); const [email, setEmail] = useState(''); const [blocked, setBlocked] = useState(false); const [joiningDate, setJoiningDate] = useState(''); const [salary, setSalary] = useState(''); const [forms, setForms] = useState('0'); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { api.getStaffDetails(employee.id).then((d) => { setData(d); setEmail(d.account?.email || ''); setBlocked(Boolean(d.employee.is_blocked || d.account?.blocked)); setJoiningDate(d.employee.joining_date || ''); setSalary(d.employee.salary ?? ''); setForms(String(d.employee.forms_submitted ?? 0)); }).catch((e) => setMessage(e.message)); }, [employee.id]);
  const save = async (e: FormEvent) => { e.preventDefault(); setBusy(true); try { await api.updateStaffAccount(employee.id, { email, password, blocked, joining_date: joiningDate, salary, forms_submitted: forms }); setPassword(''); setMessage('Employee account updated'); const fresh = await api.getStaffDetails(employee.id); setData(fresh); } catch (e: any) { setMessage(e.message); } finally { setBusy(false); } };
  return <section className="space-y-5"><button onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500"><ArrowLeft className="h-4 w-4" /> Back to Employees</button><div className="rounded-3xl bg-slate-950 p-6 text-white"><p className="text-xs font-bold uppercase tracking-widest text-blue-300">Admin only · Employee profile</p><h1 className="mt-2 text-3xl font-black">{employee.name}</h1><p className="mt-1 text-slate-300">{employee.designation} · {employee.employeeCode}</p></div><div className="grid gap-5 lg:grid-cols-2"><div className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-black">Employee information</h2><div className="grid grid-cols-2 gap-4 text-sm"><div><span className="text-slate-500">District</span><p className="font-bold">{employee.district || '-'}</p></div><div><span className="text-slate-500">Block</span><p className="font-bold">{employee.block || '-'}</p></div><div><span className="text-slate-500">Joining date</span><p className="font-bold">{data?.employee?.joining_date || '-'}</p></div><div><span className="text-slate-500">Salary</span><p className="font-bold">{data?.employee?.salary ? `₹${data.employee.salary}` : '-'}</p></div><div><span className="text-slate-500">Forms submitted</span><p className="font-bold">{data?.employee?.forms_submitted ?? 0}</p></div><div><span className="text-slate-500">Account</span><p className={blocked ? 'font-bold text-red-600' : 'font-bold text-emerald-600'}>{blocked ? 'Blocked' : 'Active'}</p></div></div></div><form onSubmit={save} className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="mb-4 flex items-center gap-2 text-lg font-black"><ShieldCheck className="h-5 w-5 text-blue-600" /> Login controls</h2><label className="mb-1 block text-xs font-bold text-slate-600">Login email / user ID</label><input type="email" placeholder="employee@example.com" value={email} onChange={e => setEmail(e.target.value)} className="mb-3 w-full rounded-xl border p-3" /><label className="mb-1 block text-xs font-bold text-slate-600">New password</label><input type="password" placeholder="Leave blank to keep current password" value={password} onChange={e => setPassword(e.target.value)} className="mb-3 w-full rounded-xl border p-3" /><div className="grid grid-cols-2 gap-3"><label className="text-xs font-bold text-slate-600">Joining date<input type="date" value={joiningDate} onChange={e => setJoiningDate(e.target.value)} className="mt-1 w-full rounded-xl border p-3 text-sm font-normal" /></label><label className="text-xs font-bold text-slate-600">Monthly salary (₹)<input type="number" min="0" placeholder="e.g. 25000" value={salary} onChange={e => setSalary(e.target.value)} className="mt-1 w-full rounded-xl border p-3 text-sm font-normal" /></label><label className="text-xs font-bold text-slate-600">Forms submitted<input type="number" min="0" placeholder="e.g. 3" value={forms} onChange={e => setForms(e.target.value)} className="mt-1 w-full rounded-xl border p-3 text-sm font-normal" /></label><label className="mt-5 flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={blocked} onChange={e => setBlocked(e.target.checked)} /> Block user</label></div><button disabled={busy} className="mt-4 w-full rounded-xl bg-blue-600 p-3 font-bold text-white">{busy ? 'Saving...' : 'Save account controls'}</button>{message && <p className="mt-3 text-sm font-semibold text-blue-700">{message}</p>}</form></div><div className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-black">Attendance</h2>{data?.attendance?.length ? <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b text-slate-500"><th className="p-2">Date</th><th className="p-2">Status</th><th className="p-2">In</th><th className="p-2">Out</th></tr></thead><tbody>{data.attendance.map((a: any) => <tr key={a.id} className="border-b"><td className="p-2">{a.attendance_date}</td><td className="p-2">{a.status}</td><td className="p-2">{a.in_time || '-'}</td><td className="p-2">{a.out_time || '-'}</td></tr>)}</tbody></table></div> : <p className="text-sm text-slate-500">No attendance records found.</p>}</div></section>;
}

const emptyEmployeeForm: EmployeeForm = {
  employeeCode: '',
  name: '',
  designation: '',
  district: '',
  block: '',
  email: '',
};

export function AdminSectionPage({
  section,
  onBack,
}: {
  section: AdminSection;
  onBack: () => void;
}) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [employeeForm, setEmployeeForm] = useState<EmployeeForm>(emptyEmployeeForm);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryCategory, setGalleryCategory] = useState('General');
  const [galleryFile, setGalleryFile] = useState<File | null>(null);
  const [showGalleryForm, setShowGalleryForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const loadSection = async () => {
    setLoading(true);
    setError('');
    try {
      if (section === 'employees') {
        const data = await api.getAdminStaff();
        if (!Array.isArray(data)) throw new Error('Invalid employee list response');
        setEmployees(data);
      } else {
        const data = await api.getAdminGallery();
        if (!Array.isArray(data)) throw new Error('Invalid gallery response');
        setGallery(data);
      }
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load this section');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSection();
  }, [section]);

  if (section === 'employees' && selectedEmployee) return <EmployeeDetail employee={selectedEmployee} onBack={() => setSelectedEmployee(null)} />;

  const saveEmployee = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      if (editingEmployee) {
        await api.updateStaff(editingEmployee.id, employeeForm);
      } else {
        await api.addStaff(employeeForm);
      }
      setShowEmployeeForm(false);
      setEditingEmployee(null);
      setEmployeeForm(emptyEmployeeForm);
      setMessage('Employee saved');
      await loadSection();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save employee');
    } finally {
      setSaving(false);
    }
  };

  const deleteEmployee = async (employee: Employee) => {
    if (!window.confirm(`Delete ${employee.name}?`)) return;
    setError('');
    setMessage('');
    try {
      await api.deleteStaff(employee.id);
      await loadSection();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to delete employee');
    }
  };

  const saveGalleryImage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!galleryFile) {
      setError('Select a photo before uploading.');
      return;
    }
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const imageUrl = await api.uploadGalleryPhoto(galleryFile);
      await api.addGalleryImage({
        title: galleryTitle,
        category: galleryCategory,
        image_url: imageUrl,
      });
      setGalleryTitle('');
      setGalleryCategory('General');
      setGalleryFile(null);
      setShowGalleryForm(false);
      setMessage('Gallery photo added');
      await loadSection();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to add gallery photo');
    } finally {
      setSaving(false);
    }
  };

  const deleteGalleryImage = async (image: GalleryImage) => {
    if (!window.confirm(`Delete ${image.title}?`)) return;
    setError('');
    setMessage('');
    try {
      await api.deleteGalleryImage(image.id);
      await loadSection();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to delete gallery photo');
    }
  };

  return (
    <section className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to dashboard
      </button>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black text-slate-950">
            {section === 'employees' ? 'Employees' : 'Gallery'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {section === 'employees' ? 'Manage the employee directory.' : 'Manage gallery photos.'}
          </p>
        </div>
        {section === 'employees' ? (
          <button
            type="button"
            onClick={() => {
              setEditingEmployee(null);
              setEmployeeForm(emptyEmployeeForm);
              setShowEmployeeForm(true);
            }}
            className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white"
          >
            <Plus className="mr-2 inline h-4 w-4" />
            Add Employee
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowGalleryForm(true)}
            className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white"
          >
            <ImagePlus className="mr-2 inline h-4 w-4" />
            Add Gallery Photo
          </button>
        )}
      </div>

      {message && <p role="status" className="text-sm font-semibold text-emerald-700">{message}</p>}
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {section === 'employees' && showEmployeeForm && (
        <form onSubmit={saveEmployee} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
          <input required placeholder="Employee code" value={employeeForm.employeeCode} onChange={(event) => setEmployeeForm({ ...employeeForm, employeeCode: event.target.value })} className="rounded-xl border p-3" />
          <input required placeholder="Name" value={employeeForm.name} onChange={(event) => setEmployeeForm({ ...employeeForm, name: event.target.value })} className="rounded-xl border p-3" />
          <input required placeholder="Designation" value={employeeForm.designation} onChange={(event) => setEmployeeForm({ ...employeeForm, designation: event.target.value })} className="rounded-xl border p-3" />
          <input placeholder="District" value={employeeForm.district} onChange={(event) => setEmployeeForm({ ...employeeForm, district: event.target.value })} className="rounded-xl border p-3" />
          <input placeholder="Block" value={employeeForm.block} onChange={(event) => setEmployeeForm({ ...employeeForm, block: event.target.value })} className="rounded-xl border p-3" />
          <input type="email" placeholder="Login email (optional)" value={employeeForm.email} onChange={(event) => setEmployeeForm({ ...employeeForm, email: event.target.value })} className="rounded-xl border p-3" />
          <button disabled={saving} className="rounded-xl bg-slate-950 p-3 font-bold text-white disabled:opacity-60 sm:col-span-2">
            {saving ? 'Saving…' : editingEmployee ? 'Update Employee' : 'Save Employee'}
          </button>
        </form>
      )}

      {section === 'gallery' && showGalleryForm && (
        <form onSubmit={saveGalleryImage} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
          <input required placeholder="Photo title" value={galleryTitle} onChange={(event) => setGalleryTitle(event.target.value)} className="rounded-xl border p-3" />
          <input placeholder="Category" value={galleryCategory} onChange={(event) => setGalleryCategory(event.target.value)} className="rounded-xl border p-3" />
          <input required type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setGalleryFile(event.target.files?.[0] ?? null)} className="rounded-xl border p-3 sm:col-span-2" />
          <button disabled={saving} className="rounded-xl bg-slate-950 p-3 font-bold text-white disabled:opacity-60 sm:col-span-2">
            {saving ? 'Uploading…' : 'Upload Photo'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading…</p>
      ) : section === 'employees' ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-4">Code</th><th className="p-4">Name</th><th className="p-4">Designation</th><th className="p-4">District</th><th className="p-4">Block</th><th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map((employee) => (
                <tr key={employee.id}>
                  <td className="p-4 font-mono">{employee.employeeCode || '-'}</td>
                  <td className="p-4 font-semibold"><button type="button" onClick={() => setSelectedEmployee(employee)} className="text-left text-blue-700 hover:underline">{employee.name || '-'}</button></td>
                  <td className="p-4">{employee.designation || '-'}</td>
                  <td className="p-4">{employee.district || '-'}</td>
                  <td className="p-4">{employee.block || '-'}</td>
                  <td className="p-4 whitespace-nowrap">
                    <button
                      type="button"
                      aria-label={`Edit ${employee.name}`}
                      onClick={() => {
                        setEditingEmployee(employee);
                        setEmployeeForm({
                          employeeCode: employee.employeeCode || '',
                          name: employee.name || '',
                          designation: employee.designation || '',
                          district: employee.district || '',
                          block: employee.block || '',
                          email: (employee as any).email || '',
                        });
                        setShowEmployeeForm(true);
                      }}
                      className="mr-3 text-blue-600"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label={`Delete ${employee.name}`} onClick={() => void deleteEmployee(employee)} className="text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {employees.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-slate-500">No employees found.</td></tr>}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {gallery.map((image) => (
            <article key={image.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <img src={image.image_url} alt={image.title} className="h-40 w-full object-cover" />
              <div className="flex items-center justify-between gap-2 p-3">
                <div className="min-w-0">
                  <h2 className="truncate font-semibold">{image.title}</h2>
                  <p className="text-xs text-slate-500">{image.category || 'General'}</p>
                </div>
                <button type="button" aria-label={`Delete ${image.title}`} onClick={() => void deleteGalleryImage(image)} className="shrink-0 text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
          {gallery.length === 0 && <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 sm:col-span-2 lg:col-span-4">No gallery photos found.</p>}
        </div>
      )}
    </section>
  );
}
