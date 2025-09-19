import { useEffect, useMemo, useState } from "react";
import api from "@/api/client";

type Base = { id: string; name: string };
type Eq = { id: string; code: string; name: string; equipmentType: string };

type LedgerRow = {
  id: string;
  ts: string;
  kind: "PURCHASE";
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

export default function Purchases() {
  // dropdown sources
  const [bases, setBases] = useState<Base[]>([]);
  const [eqs, setEqs] = useState<Eq[]>([]);

  // create form
  const [form, setForm] = useState({
    baseId: "",
    equipmentId: "",
    qty: 1,
    ts: new Date().toISOString().slice(0, 16), // yyyy-MM-ddTHH:mm
    supplier: "",
    documentNo: "",
  });
  const [creating, setCreating] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // history filters
  const [fBaseId, setFBaseId] = useState("");
  const [fEquipmentId, setFEquipmentId] = useState("");
  const [fType, setFType] = useState(""); // weapon|vehicle|ammo
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [rows, setRows] = useState<LedgerRow[]>([]);
  const [loading, setLoading] = useState(false);

  const eqById = useMemo(() => {
    const m = new Map<string, Eq>();
    eqs.forEach((e) => m.set(e.id, e));
    return m;
  }, [eqs]);

  async function loadSources() {
    const [b, e] = await Promise.all([
      api.get("/bases"),
      api.get("/equipment"),
    ]);
    setBases(b.data.data ?? b.data);
    setEqs(e.data.data ?? e.data);
  }

  async function loadHistory() {
    setLoading(true);
    try {
      const params: Record<string, string> = { format: "json", kind: "PURCHASE" };
      if (fBaseId) params.baseId = fBaseId;
      if (fEquipmentId) params.equipmentId = fEquipmentId;
      if (from) params.from = new Date(from).toISOString();
      if (to) params.to = new Date(to).toISOString();
      const { data } = await api.get("/ledger/export", { params });
      const all: LedgerRow[] = data.data ?? data;
      // client-side filter by equipmentType (using eq list)
      const filtered = fType
        ? all.filter((r) => eqById.get(r.equipmentId)?.equipmentType === fType)
        : all;
      setRows(filtered);
    } finally {
      setLoading(false);
    }
  }

  async function createPurchase() {
    setErr(null);
    setCreating(true);
    try {
      const payload = {
        baseId: form.baseId,
        equipmentId: form.equipmentId,
        qty: Number(form.qty),
        ts: new Date(form.ts).toISOString(),
        supplier: form.supplier || undefined,
        documentNo: form.documentNo || undefined,
      };
      await api.post("/tx/purchases", payload);
      await loadHistory();
      setForm({ ...form, qty: 1, supplier: "", documentNo: "" });
    } catch (e: any) {
      setErr(e?.response?.data?.error ?? "Failed to create purchase");
    } finally {
      setCreating(false);
    }
  }

  useEffect(() => {
    loadSources();
  }, []);
  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fBaseId, fEquipmentId, from, to, fType]);

  return (
    <div className="page">
      <h1 className="title">Purchases</h1>

      <div className="panel">
        <h2 className="subtitle">Create Purchase</h2>
        {err && <div className="error">{err}</div>}
        <div className="form-grid">
          <select
            className="select"
            value={form.baseId}
            onChange={(e) => setForm({ ...form, baseId: e.target.value })}
          >
            <option value="">Select Base</option>
            {bases.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={form.equipmentId}
            onChange={(e) => setForm({ ...form, equipmentId: e.target.value })}
          >
            <option value="">Select Equipment</option>
            {eqs.map((e) => (
              <option key={e.id} value={e.id}>
                {e.code} — {e.name}
              </option>
            ))}
          </select>

          <input
            className="input"
            type="number"
            min={1}
            value={form.qty}
            onChange={(e) => setForm({ ...form, qty: Number(e.target.value) })}
            placeholder="Qty"
          />

          <input
            className="input"
            type="datetime-local"
            value={form.ts}
            onChange={(e) => setForm({ ...form, ts: e.target.value })}
          />

          <input
            className="input"
            placeholder="Supplier (optional)"
            value={form.supplier}
            onChange={(e) => setForm({ ...form, supplier: e.target.value })}
          />

          <input
            className="input"
            placeholder="Document No (optional)"
            value={form.documentNo}
            onChange={(e) => setForm({ ...form, documentNo: e.target.value })}
          />
        </div>
        <button className="btn" onClick={createPurchase} disabled={creating}>
          {creating ? "Saving..." : "Create"}
        </button>
      </div>

      <div className="panel">
        <h2 className="subtitle">History</h2>
        <div className="form-grid" style={{ marginBottom: 8 }}>
          <select className="select" value={fBaseId} onChange={(e) => setFBaseId(e.target.value)}>
            <option value="">All Bases</option>
            {bases.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <select className="select" value={fEquipmentId} onChange={(e) => setFEquipmentId(e.target.value)}>
            <option value="">All Equipment</option>
            {eqs.map((e) => (
              <option key={e.id} value={e.id}>{e.code} — {e.name}</option>
            ))}
          </select>
          <select className="select" value={fType} onChange={(e) => setFType(e.target.value)}>
            <option value="">All Types</option>
            <option value="weapon">weapon</option>
            <option value="vehicle">vehicle</option>
            <option value="ammo">ammo</option>
          </select>
          <input className="input" type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} />
          <input className="input" type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>

        {loading ? (
          <div>Loading...</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>TS</th>
                <th>Base</th>
                <th>Equipment</th>
                <th>Qty</th>
                <th>Actor</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{new Date(r.ts).toLocaleString()}</td>
                  <td>{r.baseName ?? r.baseId}</td>
                  <td>{r.equipmentCode ?? r.equipmentId}</td>
                  <td>{r.qty}</td>
                  <td>{r.actorEmail ?? "-"}</td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={5} className="empty">
                    No purchases in range.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
