import { useEffect, useState } from "react";
import api from "@/api/client";

type Base = { id: string; name: string };
type Eq = { id: string; code: string; name: string; equipmentType: string; isConsumable: number };
type Person = { id: string; name: string; serviceNo: string };

type LedgerRow = {
  id: string;
  ts: string;
  kind: "ASSIGN" | "RETURN" | "EXPEND";
  qty: number;
  baseId: string;
  baseName: string | null;
  equipmentId: string;
  equipmentCode: string | null;
  equipmentName: string | null;
  actorEmail: string | null;
  status: string | null;
  relatedTxId: string | null;
  meta: any;
};

export default function Assignments() {
  const [bases, setBases] = useState<Base[]>([]);
  const [eqs, setEqs] = useState<Eq[]>([]);
  const [people, setPeople] = useState<Person[]>([]);

  // Assign form
  const [assignForm, setAssignForm] = useState({
    baseId: "",
    personnelId: "",
    equipmentId: "",
    qty: 1,
    ts: new Date().toISOString().slice(0, 16),
  });
  const [assignErr, setAssignErr] = useState<string | null>(null);
  const [savingAssign, setSavingAssign] = useState(false);

  // Return form
  const [returnForm, setReturnForm] = useState({
    assignmentId: "",
    ts: new Date().toISOString().slice(0, 16),
  });
  const [returnErr, setReturnErr] = useState<string | null>(null);
  const [savingReturn, setSavingReturn] = useState(false);

  // Expend form
  const [expendForm, setExpendForm] = useState({
    baseId: "",
    equipmentId: "",
    qty: 1,
    ts: new Date().toISOString().slice(0, 16),
    note: "",
    personnelId: "",
  });
  const [expendErr, setExpendErr] = useState<string | null>(null);
  const [savingExpend, setSavingExpend] = useState(false);

  // Recent activity
  const [rows, setRows] = useState<LedgerRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  async function loadSources() {
    const [b, e, p] = await Promise.all([
      api.get("/bases"),
      api.get("/equipment"),
      api.get("/personnel"),
    ]);
    setBases(b.data.data ?? b.data);
    setEqs(e.data.data ?? e.data);
    setPeople(p.data.data ?? p.data);
  }

  async function loadRecent() {
    setLoading(true);
    try {
      const paramsBase: any = { format: "json" };
      if (from) paramsBase.from = new Date(from).toISOString();
      if (to) paramsBase.to = new Date(to).toISOString();

      const [a, r, x] = await Promise.all([
        api.get("/ledger/export", { params: { ...paramsBase, kind: "ASSIGN" } }),
        api.get("/ledger/export", { params: { ...paramsBase, kind: "RETURN" } }),
        api.get("/ledger/export", { params: { ...paramsBase, kind: "EXPEND" } }),
      ]);
      const A: LedgerRow[] = a.data.data ?? a.data;
      const R: LedgerRow[] = r.data.data ?? r.data;
      const X: LedgerRow[] = x.data.data ?? x.data;

      setRows([...A, ...R, ...X].sort((u, v) => new Date(v.ts).getTime() - new Date(u.ts).getTime()));
    } finally {
      setLoading(false);
    }
  }

  async function submitAssign() {
    setAssignErr(null);
    setSavingAssign(true);
    try {
      const payload = {
        ...assignForm,
        qty: Number(assignForm.qty),
        ts: new Date(assignForm.ts).toISOString(),
      };
      await api.post("/assignments/assign", payload);
      await loadRecent();
      setAssignForm({ ...assignForm, qty: 1 });
    } catch (e: any) {
      setAssignErr(e?.response?.data?.error ?? "Failed to assign");
    } finally {
      setSavingAssign(false);
    }
  }

  async function submitReturn() {
    setReturnErr(null);
    setSavingReturn(true);
    try {
      const payload = { ...returnForm, ts: new Date(returnForm.ts).toISOString() };
      await api.post("/assignments/return", payload);
      await loadRecent();
      setReturnForm({ ...returnForm, assignmentId: "" });
    } catch (e: any) {
      setReturnErr(e?.response?.data?.error ?? "Failed to return");
    } finally {
      setSavingReturn(false);
    }
  }

  async function submitExpend() {
    setExpendErr(null);
    setSavingExpend(true);
    try {
      const payload = {
        ...expendForm,
        qty: Number(expendForm.qty),
        ts: new Date(expendForm.ts).toISOString(),
        note: expendForm.note || undefined,
        personnelId: expendForm.personnelId || undefined,
      };
      await api.post("/assignments/expend", payload);
      await loadRecent();
      setExpendForm({ ...expendForm, qty: 1, note: "" });
    } catch (e: any) {
      setExpendErr(e?.response?.data?.error ?? "Failed to expend");
    } finally {
      setSavingExpend(false);
    }
  }

  useEffect(() => {
    loadSources();
  }, []);
  useEffect(() => {
    loadRecent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to]);

  return (
    <div className="page">
      <h1 className="title">Assignments & Expenditures</h1>

      <div className="panel" style={{ marginBottom: 12 }}>
        <div className="form-grid">
          {/* Assign */}
          <div>
            <h2 className="subtitle">Assign</h2>
            {assignErr && <div className="error">{assignErr}</div>}
            <div className="form-grid">
              <select className="select" value={assignForm.baseId} onChange={(e)=>setAssignForm({...assignForm, baseId: e.target.value})}>
                <option value="">Base</option>
                {bases.map(b=> <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <select className="select" value={assignForm.personnelId} onChange={(e)=>setAssignForm({...assignForm, personnelId: e.target.value})}>
                <option value="">Personnel</option>
                {people.map(p=> <option key={p.id} value={p.id}>{p.serviceNo} — {p.name}</option>)}
              </select>
              <select className="select" value={assignForm.equipmentId} onChange={(e)=>setAssignForm({...assignForm, equipmentId: e.target.value})}>
                <option value="">Equipment</option>
                {eqs.map(e=> <option key={e.id} value={e.id}>{e.code} — {e.name}</option>)}
              </select>
              <input className="input" type="number" min={1} value={assignForm.qty} onChange={(e)=>setAssignForm({...assignForm, qty: Number(e.target.value)})}/>
              <input className="input" type="datetime-local" value={assignForm.ts} onChange={(e)=>setAssignForm({...assignForm, ts: e.target.value})}/>
            </div>
            <button className="btn" onClick={submitAssign} disabled={savingAssign}>
              {savingAssign ? "Saving..." : "Assign"}
            </button>
          </div>

          {/* Return */}
          <div>
            <h2 className="subtitle">Return</h2>
            {returnErr && <div className="error">{returnErr}</div>}
            <div className="form-grid">
              <input className="input" placeholder="Assignment ID" value={returnForm.assignmentId} onChange={(e)=>setReturnForm({...returnForm, assignmentId: e.target.value})}/>
              <input className="input" type="datetime-local" value={returnForm.ts} onChange={(e)=>setReturnForm({...returnForm, ts: e.target.value})}/>
            </div>
            <button className="btn" onClick={submitReturn} disabled={savingReturn}>
              {savingReturn ? "Saving..." : "Return"}
            </button>
          </div>

          {/* Expend */}
          <div>
            <h2 className="subtitle">Expend</h2>
            {expendErr && <div className="error">{expendErr}</div>}
            <div className="form-grid">
              <select className="select" value={expendForm.baseId} onChange={(e)=>setExpendForm({...expendForm, baseId: e.target.value})}>
                <option value="">Base</option>
                {bases.map(b=> <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <select className="select" value={expendForm.equipmentId} onChange={(e)=>setExpendForm({...expendForm, equipmentId: e.target.value})}>
                <option value="">Consumable equipment</option>
                {eqs.filter(e=>Number(e.isConsumable)).map(e=> <option key={e.id} value={e.id}>{e.code} — {e.name}</option>)}
              </select>
              <input className="input" type="number" min={1} value={expendForm.qty} onChange={(e)=>setExpendForm({...expendForm, qty: Number(e.target.value)})}/>
              <input className="input" type="datetime-local" value={expendForm.ts} onChange={(e)=>setExpendForm({...expendForm, ts: e.target.value})}/>
              <input className="input" placeholder="Note (optional)" value={expendForm.note} onChange={(e)=>setExpendForm({...expendForm, note: e.target.value})}/>
              <select className="select" value={expendForm.personnelId} onChange={(e)=>setExpendForm({...expendForm, personnelId: e.target.value})}>
                <option value="">(optional) Personnel</option>
                {people.map(p=> <option key={p.id} value={p.id}>{p.serviceNo} — {p.name}</option>)}
              </select>
            </div>
            <button className="btn" onClick={submitExpend} disabled={savingExpend}>
              {savingExpend ? "Saving..." : "Expend"}
            </button>
          </div>
        </div>
      </div>

      <div className="panel">
        <h2 className="subtitle">Recent Activity</h2>
        <div className="form-grid" style={{ marginBottom: 8 }}>
          <input className="input" type="datetime-local" value={from} onChange={(e)=>setFrom(e.target.value)}/>
          <input className="input" type="datetime-local" value={to} onChange={(e)=>setTo(e.target.value)}/>
        </div>

        {loading ? (
          <div>Loading...</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>TS</th>
                <th>Kind</th>
                <th>Base</th>
                <th>Equipment</th>
                <th>Qty</th>
                <th>Actor</th>
                <th>Meta</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{new Date(r.ts).toLocaleString()}</td>
                  <td>{r.kind}</td>
                  <td>{r.baseName ?? r.baseId}</td>
                  <td>{r.equipmentCode ?? r.equipmentId}</td>
                  <td>{r.qty}</td>
                  <td>{r.actorEmail ?? "-"}</td>
                  <td style={{ maxWidth: 240, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {r.meta ? JSON.stringify(r.meta) : "-"}
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={7} className="empty">No activity.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
