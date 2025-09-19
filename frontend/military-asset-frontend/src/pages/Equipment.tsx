import { useEffect, useState } from "react";
import api from "@/api/client";

type Eq = {
  id: string;
  code: string;
  name: string;
  equipmentType: string;
  isConsumable: number;
  serialTracked: number;
};

export default function Equipment() {
  const [items, setItems] = useState<Eq[]>([]);
  const [form, setForm] = useState({
    code: "",
    name: "",
    equipmentType: "weapon",
    isConsumable: false,
    serialTracked: false,
  });
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    const { data } = await api.get("/equipment");
    setItems(data.data ?? data);
  }

  async function create() {
    try {
      setErr(null);
      await api.post("/equipment", form);
      setForm({
        code: "",
        name: "",
        equipmentType: "weapon",
        isConsumable: false,
        serialTracked: false,
      });
      await load();
    } catch (e: any) {
      setErr(e?.response?.data?.error ?? "Failed");
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="page">
      <h1 className="title">Equipment</h1>

      <div className="panel">
        <h2 className="subtitle">Create</h2>
        {err && <div className="error">{err}</div>}

        <div className="form-grid">
          <input
            className="input"
            placeholder="Code"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
          />
          <input
            className="input"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <select
            className="select"
            value={form.equipmentType}
            onChange={(e) =>
              setForm({ ...form, equipmentType: e.target.value })
            }
          >
            <option value="weapon">weapon</option>
            <option value="vehicle">vehicle</option>
            <option value="ammo">ammo</option>
          </select>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={form.isConsumable}
              onChange={(e) =>
                setForm({ ...form, isConsumable: e.target.checked })
              }
            />{" "}
            Consumable
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={form.serialTracked}
              onChange={(e) =>
                setForm({ ...form, serialTracked: e.target.checked })
              }
            />{" "}
            Serial-tracked
          </label>
        </div>

        <button onClick={create} className="btn">
          Create
        </button>
      </div>

      <div className="panel">
        <table className="table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Type</th>
              <th>Consumable</th>
              <th>Serial</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td>{i.code}</td>
                <td>{i.name}</td>
                <td>{i.equipmentType}</td>
                <td>{Number(i.isConsumable) ? "Yes" : "No"}</td>
                <td>{Number(i.serialTracked) ? "Yes" : "No"}</td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td colSpan={5} className="empty">
                  No equipment yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
