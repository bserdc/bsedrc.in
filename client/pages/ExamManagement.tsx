import { useEffect,useState } from 'react'; import { ArrowLeft,Pencil,Trash2 } from 'lucide-react'; import { apiFetch,api } from '../services/api'; import type { BlockItem } from '../types';
const classes=['4th','5th','6th','7th','8th','9th','10th','11th','12th'];
type Exam={id:string;name:string;code:string;description?:string;exam_date?:string;registration_last_date?:string;district_id?:string;block_id?:string;applicable_classes?:string[]}; const blank={name:'',code:'',description:'',exam_date:'',registration_last_date:'',district_id:'',block_id:'',applicable_classes:[...classes]}; const call=async(path:string,init?:RequestInit)=>{const t=localStorage.getItem('bsedrc.authToken');const r=await apiFetch('/api/admin-dashboard'+path,{...init,headers:{'Content-Type':'application/json',Authorization:t?'Bearer '+t:''}});const j=await r.json();if(!r.ok||!j.success)throw Error(j.message);return j.data};
type AdminResult = { id: string; registration_no?: string; roll_no?: string; student_name?: string; students?: { name?: string } | null; exam_name?: string; result_status?: string; percentage?: number | string; block_name?: string; class_name?: string; school_name?: string };

function ResultUpload() {
 const [file,setFile]=useState<File|null>(null);
 const [rows,setRows]=useState<AdminResult[]>([]);
 const [filter,setFilter]=useState('');
 const [loading,setLoading]=useState(true);
 const [uploading,setUploading]=useState(false);
 const [error,setError]=useState('');
 const [message,setMessage]=useState(''); const [block,setBlock]=useState('');
 const load=async()=>{
  setLoading(true);
  setError('');
  try {
   const response=await api.admin('/results');
   setRows(response.data||[]);
  } catch (reason) {
   setError(reason instanceof Error?reason.message:'Unable to load results');
  } finally {
   setLoading(false);
  }
 };
 useEffect(()=>{void load()},[]);
 const upload=async()=>{
  if(!file)return;
  setUploading(true);
  setError('');
  setMessage('');
  try {
   const response=await apiFetch('/api/admin-dashboard/results/import',{method:'POST',headers:{'Content-Type':file.type||'text/csv'},body:file});
   const json=await response.json();
   if(!response.ok||!json.success)throw new Error(json.message||'Result upload failed');
   setMessage(`${json.data?.imported||0} result(s) uploaded successfully.`);
   setFile(null);
   await load();
  } catch (reason) {
   setError(reason instanceof Error?reason.message:'Result upload failed');
  } finally {
   setUploading(false);
  }
 };
 const deleteOne=async(id:string)=>{if(window.confirm('Delete this result?')){await apiFetch(`/api/admin-dashboard/results/${id}`,{method:'DELETE'});await load()}}; const deleteBlock=async()=>{if(block&&window.confirm(`Delete all results for ${block}?`)){await apiFetch(`/api/admin-dashboard/results/block/${encodeURIComponent(block)}`,{method:'DELETE'});setBlock('');await load()}};
 const query=filter.trim().toLocaleLowerCase();
 const visibleRows=rows.filter(row=>[row.registration_no,row.roll_no,row.students?.name,row.student_name,row.exam_name,row.result_status]
  .some(value=>String(value||'').toLocaleLowerCase().includes(query)));
 return <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
  <h2 className="font-black text-blue-950">Student Result Upload</h2>
  <p className="mt-1 text-xs text-blue-800">CSV में registration_no और roll_no देकर result upload करें।</p>
  <div className="mt-3 flex flex-wrap gap-3">
   <input type="file" accept=".csv,text/csv" onChange={event=>setFile(event.target.files?.[0]||null)} className="rounded-xl border bg-white p-3"/>
   <button disabled={!file||uploading} onClick={()=>void upload()} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{uploading?'Uploading...':'Upload Result CSV'}</button>
   <button disabled={loading} onClick={()=>void load()} className="rounded-xl border bg-white px-4 py-3 text-sm font-bold">{loading?'Loading...':'Refresh Results'}</button>
  </div>
  {message&&<p role="status" className="mt-3 rounded-xl bg-green-50 p-3 text-sm font-semibold text-green-800">{message}</p>}
  {error&&<p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
  <div className="mt-4 flex flex-wrap gap-3 rounded-xl bg-white p-3"><select value={block} onChange={event=>setBlock(event.target.value)} className="rounded-lg border p-2 text-sm"><option value="">All Blocks</option>{[...new Set(rows.map(row=>row.block_name).filter(Boolean))].map(name=><option key={name}>{name}</option>)}</select><button type="button" disabled={!block} onClick={()=>void deleteBlock()} className="rounded-lg bg-red-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-40">Delete Block Results</button>
  <div className="flex-1">
   <label className="sr-only" htmlFor="result-list-search">Search uploaded results</label>
   <input id="result-list-search" value={filter} onChange={event=>setFilter(event.target.value)} placeholder="Search registration, roll no., student or exam..." className="w-full rounded-lg border p-2 text-sm"/>
  </div></div>
  <div className="mt-3 overflow-x-auto rounded-xl bg-white">
   <table className="w-full text-left text-xs">
    <thead><tr className="border-b"><th className="p-3">Registration No.</th><th className="p-3">Roll No.</th><th className="p-3">Student</th><th className="p-3">Exam</th><th className="p-3">Block</th><th className="p-3">Class</th><th className="p-3">School</th><th className="p-3">Result</th><th className="p-3">Percentage</th><th className="p-3">Action</th></tr></thead>
    <tbody>{visibleRows.map(row=><tr key={row.id} className="border-b">
     <td className="p-3 font-mono">{row.registration_no||'-'}</td><td className="p-3 font-mono">{row.roll_no||'-'}</td>
     <td className="p-3">{row.students?.name||row.student_name||'-'}</td><td className="p-3">{row.exam_name||'-'}</td><td className="p-3">{row.block_name||'-'}</td><td className="p-3">{row.class_name||'-'}</td><td className="p-3">{row.school_name||'-'}</td>
     <td className="p-3">{row.result_status||'-'}</td><td className="p-3">{row.percentage==null?'-':`${row.percentage}%`}</td><td className="p-3"><button type="button" onClick={()=>void deleteOne(row.id)} className="font-bold text-red-600">Delete</button></td>
    </tr>)}
    {!loading&&visibleRows.length===0&&<tr><td colSpan={6} className="p-6 text-center text-slate-500">{rows.length?'No results match your search.':'No results uploaded yet.'}</td></tr>}
    {loading&&<tr><td colSpan={6} className="p-6 text-center text-slate-500">Loading results...</td></tr>}
    </tbody>
   </table>
  </div>
 </div>;
}
export function ExamManagement({onBack}:{onBack:()=>void}) {
 const [items,setItems]=useState<Exam[]>([]);
 const [blocks,setBlocks]=useState<BlockItem[]>([]);
 const [editing,setEditing]=useState<string|null>(null);
 const [form,setForm]=useState(blank);
 const [msg,setMsg]=useState('');
 const load=async()=>{try{setItems(await call('/exams'));setBlocks(await api.getBlocks())}catch(e:any){setMsg(e.message)}};
 useEffect(()=>{void load()},[]);
 const save=async(e:React.FormEvent)=>{
  e.preventDefault();
  try{
   await call(editing?'/exams/'+editing:'/exams',{method:editing?'PATCH':'POST',body:JSON.stringify({...form,is_active:true})});
   setEditing(null);
   setForm(blank);
   await load();
  }catch(e:any){setMsg(e.message)}
 };
 const remove=async(exam:Exam)=>{
  if(!window.confirm(`Delete "${exam.name}"?`))return;
  try{
   await call(`/exams/${exam.id}`,{method:'DELETE'});
   setMsg('Exam deleted successfully.');
   await load();
  }catch(e:any){setMsg(e.message)}
 };
 return <div className="space-y-6">
  <button onClick={onBack} className="rounded-xl border bg-white px-4 py-2 font-bold"><ArrowLeft className="inline h-4 w-4"/> Dashboard</button>
  <form onSubmit={save} className="grid gap-3 rounded-2xl border bg-white p-5 sm:grid-cols-2">
   <input required placeholder="Exam name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="rounded-xl border p-3"/>
   <input required placeholder="Exam code" value={form.code} onChange={e=>setForm({...form,code:e.target.value})} className="rounded-xl border p-3"/>
   <select required value={form.block_id} onChange={e=>{const b=blocks.find(x=>x.id===e.target.value);setForm({...form,block_id:e.target.value,district_id:b?.districtId||''})}} className="rounded-xl border p-3">
    <option value="">Select District / Block</option><option value="ALL_BLOCKS">All Districts / All Blocks</option>
    {blocks.filter(b=>b.id!=='ALL_BLOCKS').map(b=><option key={b.id} value={b.id}>{b.districtName} / {b.nameEn||b.nameHi}</option>)}
   </select>
   <input required type="date" value={form.exam_date} onChange={e=>setForm({...form,exam_date:e.target.value})} className="rounded-xl border p-3"/>
   <input required type="date" value={form.registration_last_date} onChange={e=>setForm({...form,registration_last_date:e.target.value})} className="rounded-xl border p-3"/>
   <fieldset className="rounded-xl border bg-blue-50 p-4 sm:col-span-2">
    <legend className="px-1 font-bold">Applicable Classes</legend>
    <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
     {classes.map(className=><label key={className} className="rounded-lg bg-white p-2 text-sm">
      <input type="checkbox" checked={form.applicable_classes.includes(className)} onChange={e=>setForm({...form,applicable_classes:e.target.checked?[...form.applicable_classes,className]:form.applicable_classes.filter(value=>value!==className)})}/> {className}
     </label>)}
    </div>
   </fieldset>
   <textarea placeholder="Description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="rounded-xl border p-3 sm:col-span-2"/>
   <button className="rounded-xl bg-blue-600 p-3 font-bold text-white sm:col-span-2">{editing?'Update exam':'Add exam'}</button>
  </form>
  {msg&&<p>{msg}</p>}
  <div className="space-y-3">
   {items.map(x=><div key={x.id} className="flex min-w-0 items-center justify-between gap-4 rounded-2xl border bg-white p-4">
    <div className="min-w-0 flex-1 break-words"><b>{x.name}</b><p>{x.code} · {x.exam_date||'-'}</p><p className="text-xs text-slate-500">{x.applicable_classes?.length?x.applicable_classes.join(', '):classes.join(', ')}</p></div>
    <div className="flex shrink-0 items-center gap-2">
     <button type="button" aria-label={`Edit ${x.name}`} onClick={()=>{setEditing(x.id);setForm({...blank,name:x.name,code:x.code,description:x.description||'',exam_date:x.exam_date||'',registration_last_date:x.registration_last_date||'',district_id:x.district_id||'',block_id:x.block_id||'ALL_BLOCKS',applicable_classes:x.applicable_classes?.length?x.applicable_classes:[...classes]})}} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-blue-700"><Pencil className="h-5 w-5"/></button>
     <button type="button" aria-label={`Delete ${x.name}`} onClick={()=>void remove(x)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-red-600"><Trash2 className="h-5 w-5"/></button>
    </div>
   </div>)}
  </div>
  <ResultUpload/>
 </div>
}
