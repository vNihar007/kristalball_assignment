import { useEffect, useState } from "react";
import api from "@/api/client";
import Card from "@/components/Card";

/** helper: build query string from params */
function toQuery(params: Record<string, string>) {
  const usp = new URLSearchParams(params);
  return usp.toString();
}

type Kpi = {
  openingBalance: number;
  closingBalance: number;
  netMovement: number;
  assigned: number;
  expended: number;
};

export default function Dashboard() {
  const [kpi, setKpi] = useState<Kpi | null>(null);
  const [baseId, setBaseId] = useState<string>("");
  const [equipmentType, setEquipmentType] = useState<string>("");
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");

  const [loading, setLoading] = useState(false);

  // Net-movement (for hover)
  const [nm, setNm] = useState<{
    purchases: number;
    transferIn: number;
    transferOut: number;
    net: number;
  } | null>(null);
  const [nmLoading, setNmLoading] = useState(false);
  const [nmOpen, setNmOpen] = useState(false); // control hover panel visibility

  function buildParams() {
    const params: Record<string, string> = {};
    if (baseId) params.baseId = baseId;
    if (equipmentType) params.equipmentType = equipmentType;
    if (from) params.from = from;
    if (to) params.to = to;
    return params;
  }

  async function fetchKpi() {
    try {
      setLoading(true);
      const { data } = await api.get("/dashboard", { params: buildParams() });
      setKpi(data);
    } finally {
      setLoading(false);
    }
  }

  async function loadNetMovement() {
    try {
      setNmLoading(true);
      const { data } = await api.get("/dashboard/net-movement", {
        params: buildParams(),
      });
      setNm(data);
    } finally {
      setNmLoading(false);
    }
  }

  /** export helpers */
  function exportLedger(format: "csv" | "json") {
    const params = buildParams();
    params.format = format;
    const url = `${import.meta.env.VITE_API_URL}/ledger/export?${toQuery(params)}`;
    window.open(url, "_blank");
  }

  useEffect(() => {
    fetchKpi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page">
      <h1 className="title">Dashboard</h1>

      {/* Filters */}
      <div className="filters">
        <input
          className="input"
          placeholder="Base UUID (optional)"
          value={baseId}
          onChange={(e) => setBaseId(e.target.value)}
        />
        <select
          className="select"
          value={equipmentType}
          onChange={(e) => setEquipmentType(e.target.value)}
        >
          <option value="">All types</option>
          <option value="weapon">weapon</option>
          <option value="vehicle">vehicle</option>
          <option value="ammo">ammo</option>
        </select>
        <input
          type="datetime-local"
          className="input"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
        <input
          type="datetime-local"
          className="input"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
        <button className="btn" onClick={fetchKpi} disabled={loading}>
          {loading ? "Loading..." : "Apply Filters"}
        </button>
      </div>

      {/* Export toolbar */}
      <div className="toolbar">
        <span className="muted">Audit Export:</span>
        <button className="btn" onClick={() => exportLedger("csv")}>
          Download CSV
        </button>
        <button className="btn" onClick={() => exportLedger("json")}>
          Download JSON
        </button>
      </div>

      {/* KPI Cards */}
      <div className="kpiGrid">
        <Card title="Opening" value={kpi?.openingBalance ?? 0} />
        <Card title="Closing" value={kpi?.closingBalance ?? 0} />

        {/* Hoverable Net Movement card */}
        <div
          className="hoverCard"
          onMouseEnter={() => {
            setNmOpen(true);
            // fetch breakdown on first hover or whenever filters changed
            loadNetMovement();
          }}
          onMouseLeave={() => setNmOpen(false)}
        >
          <Card title="Net Movement" value={kpi?.netMovement ?? 0} />
          <div className={`hoverPanel ${nmOpen ? "open" : ""}`}>
            <div className="panel" style={{ margin: 0 }}>
              <div className="subtitle" style={{ marginBottom: 8 }}>
                Net Movement Breakdown
              </div>
              {nmLoading ? (
                <div>Loading...</div>
              ) : (
                <table className="table">
                  <tbody>
                    <tr>
                      <td>Purchases</td>
                      <td style={{ textAlign: "right" }}>{nm?.purchases ?? 0}</td>
                    </tr>
                    <tr>
                      <td>Transfer In</td>
                      <td style={{ textAlign: "right" }}>{nm?.transferIn ?? 0}</td>
                    </tr>
                    <tr>
                      <td>Transfer Out</td>
                      <td style={{ textAlign: "right" }}>{nm?.transferOut ?? 0}</td>
                    </tr>
                    <tr>
                      <td><b>Net</b></td>
                      <td style={{ textAlign: "right" }}>
                        <b>{nm?.net ?? 0}</b>
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        <Card title="Assigned" value={kpi?.assigned ?? 0} />
        <Card title="Expended" value={kpi?.expended ?? 0} />
      </div>
    </div>
  );
}
