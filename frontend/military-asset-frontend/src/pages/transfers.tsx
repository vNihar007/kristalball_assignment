import { useEffect, useState } from "react";
import api from "@/api/client";

type Base = { id: string; name: string };
type Eq = { id: string; code: string; name: string; equipmentType: string };

type LedgerRow = {
  id: string;
  ts: string;
  kind: "TRANSFER_OUT" | "TRANSFER_IN";
  qty: number;
  baseId: string;
  baseName: string | null;
  equipmentId: string;
  equipmentCode: string | null;
  equipmentName: string | null;
  actorEmail: string | null;
  status: "IN_TRANSIT" | "DELIVERED" | null;
  relatedTxId: string | null;
  meta: any;
};

export default function Transfers() {
  const [bases, setBases] = useState<Base[]>([]);
  const [eqs, setEqs] = useState<Eq[]>([]);

  // OUT form
  const [outForm, setOutForm] = useState({
    fromBaseId: "",
    toBaseId: "",
    equipmentId: "",
    qty: 1,
    ts: new Date().toISOString().slice(0, 16),
  });
  const [savingOut, setSavingOut] = useState(false);
  const [outErr, setOutErr] = useState<string | null>(null);

  // IN form
  const [inForm, setInForm] = useState({
    outTxId: "",
    toBaseId: "",
    ts: new Date().toISOString().slice(0, 16),
  });
  const [savingIn, setSavingIn] = useState(false);
  const [inErr, setInErr] = useState<string | null>(null);

  // History filters
  const [fBaseId, setFBaseId] = useState("");
  const [fEquipmentId, setFEquipmentId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [rows, setRows] = useState<LedgerRow[]>([]);
  const [loading, setLoading] = useState(false);

  

  async function loadSources() {
    const [b, e] = await Promise.all([api.get("/bases"), api.get("/equipment")]);
    setBases(b.data.data ?? b.data);
    setEqs(e.data.data ?? e.data);
  }

  async function loadHistory() {
    setLoading(true);
    try {
      const params: Record<string, string> = { format: "json" };
      // load both kinds, then merge client-side
      const common = { ...params };
      if (fBaseId) (common as any).baseId = fBaseId;
      if (fEquipmentId) (common as any).equipmentId = fEquipmentId;
      if (from) (common as any).from = new Date(from).toISOString();
      if (to) (common as any).to = new Date(to).toISOString();

      const [outRes, inRes] = await Promise.all([
        api.get("/ledger/export", { params: { ...common, kind: "TRANSFER_OUT" } }),
        api.get("/ledger/export", { params: { ...common, kind: "TRANSFER_IN" } }),
      ]);

      const outRows: LedgerRow[] = outRes.data.data ?? outRes.data;
      const inRows: LedgerRow[] = inRes.data.data ?? inRes.data;

      const all = [...outRows, ...inRows].sort(
        (a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime()
      );
      setRows(all);
    } finally {
      setLoading(false);
    }
  }

  async function submitOut() {
    setOutErr(null);
    setSavingOut(true);
    try {
      const payload = {
        ...outForm,
        qty: Number(outForm.qty),
        ts: new Date(outForm.ts).toISOString(),
      };
      await api.post("/tx/transfers/out", payload);
      await loadHistory();
      setOutForm({ ...outForm, qty: 1 });
    } catch (e: any) {
      setOutErr(e?.response?.data?.error ?? "Failed to create transfer OUT");
    } finally {
      setSavingOut(false);
    }
  }

  async function submitIn() {
    setInErr(null);
    setSavingIn(true);
    try {
      const payload = {
        ...inForm,
        ts: new Date(inForm.ts).toISOString(),
      };
      await api.post("/tx/transfers/in", payload);
      await loadHistory();
      setInForm({ ...inForm, outTxId: "" });
    } catch (e: any) {
      setInErr(e?.response?.data?.error ?? "Failed to receive IN");
    } finally {
      setSavingIn(false);
    }
  }

  useEffect(() => {
    loadSources();
  }, []);
  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fBaseId, fEquipmentId, from, to]);

  return (
    <div className="page">
      <h1 className="title">Transfers</h1>

      <div className="panel" style={{ marginBottom: 12 }}>
        <div className="form-grid">
          <div>
            <h2 className="subtitle">Transfer Out</h2>
            {outErr && <div className="error">{outErr}</div>}
            <div className="form-grid">
              <select
                className="select"
                value={outForm.fromBaseId}
                onChange={(e) =>
                  setOutForm({ ...outForm, fromBaseId: e.target.value })
                }
              >
                <option value="">From Base</option>
                {bases.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>

              <select
                className="select"
                value={outForm.toBaseId}
                onChange={(e) =>
                  setOutForm({ ...outForm, toBaseId: e.target.value })
                }
              >
                <option value="">To Base</option>
                {bases.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>

              <select
                className="select"
                value={outForm.equipmentId}
                onChange={(e) =>
                  setOutForm({ ...outForm, equipmentId: e.target.value })
                }
              >
                <option value="">Equipment</option>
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
                value={outForm.qty}
                onChange={(e) =>
                  setOutForm({ ...outForm, qty: Number(e.target.value) })
                }
                placeholder="Qty"
              />
              <input
                className="input"
                type="datetime-local"
                value={outForm.ts}
                onChange={(e) => setOutForm({ ...outForm, ts: e.target.value })}
              />
            </div>

            <button className="btn" onClick={submitOut} disabled={savingOut}>
              {savingOut ? "Saving..." : "Create OUT"}
            </button>
          </div>

          <div>
            <h2 className="subtitle">Receive In</h2>
            {inErr && <div className="error">{inErr}</div>}
            <div className="form-grid">
              <input
                className="input"
                placeholder="OUT Transaction ID"
                value={inForm.outTxId}
                onChange={(e) =>
                  setInForm({ ...inForm, outTxId: e.target.value })
                }
              />
              <select
                className="select"
                value={inForm.toBaseId}
                onChange={(e) =>
                  setInForm({ ...inForm, toBaseId: e.target.value })
                }
              >
                <option value="">Receiving Base</option>
                {bases.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <input
                className="input"
                type="datetime-local"
                value={inForm.ts}
                onChange={(e) => setInForm({ ...inForm, ts: e.target.value })}
              />
            </div>

            <button className="btn" onClick={submitIn} disabled={savingIn}>
              {savingIn ? "Saving..." : "Confirm IN"}
            </button>
          </div>
        </div>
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
                <th>Kind</th>
                <th>Base</th>
                <th>Equipment</th>
                <th>Qty</th>
                <th>Status</th>
                <th>Related OUT</th>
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
                  <td>{r.status ?? "-"}</td>
                  <td>{r.relatedTxId ?? "-"}</td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={7} className="empty">No transfers in range.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
