import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../../../demo";
type Building = { building_id: string; building_name: string };
type Row = {
  building: string;
  name: string;
  day: string;
  visits: number;
  unique_visitors: number;
  active: number;
  departures: number;
};
export default function ExportWidget() {
  const [params] = useSearchParams();
  const [building, setBuilding] = useState(params.get("buildingId") || "");
  const [day, setDay] = useState("1");
  const [choices, setChoices] = useState<Building[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [status, setStatus] = useState("");
  const [retry, refresh] = useState(0);
  const path = (format: string) =>
    "export/attendance/" +
    format +
    "/" +
    day +
    (building ? "?buildingId=" + encodeURIComponent(building) : "");
  useEffect(() => {
    let active = true;
    setRows([]);
    setStatus("Loading attendance…");
    Promise.all([api("buildings"), api(path("json"))])
      .then(([list, result]) => {
        if (active) {
          setChoices(list);
          setRows(result);
          setStatus(result.length ? "" : "No visits for these filters.");
        }
      })
      .catch((e) => {
        if (active) setStatus(e.message);
      });
    return () => {
      active = false;
    };
  }, [day, building, retry]);
  async function download(format: string) {
    try {
      const blob = await api(path(format));
      if (!blob) {
        setStatus("No visits for these filters.");
        return;
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `attendance-${building || "campus"}-day-${day}.${format}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      setStatus("Download started · " + a.download);
    } catch (e) {
      setStatus(String(e));
    }
  }
  return (
    <section className="pv-panel">
      <h2>Attendance & usage</h2>
      <p>
        Synthetic exhibition · Noon snapshot · Repeat visits count separately.
      </p>
      <div className="pv-actions">
        <select
          aria-label="Day"
          value={day}
          onChange={(e) => setDay(e.target.value)}
        >
          <option value="1">Day 1</option>
          <option value="2">Day 2 · No activity</option>
        </select>
        <select
          aria-label="Building"
          value={building}
          onChange={(e) => setBuilding(e.target.value)}
        >
          <option value="">All buildings</option>
          {choices.map((b) => (
            <option key={b.building_id} value={b.building_id}>
              {b.building_name}
            </option>
          ))}
        </select>
        <button onClick={() => refresh(retry + 1)}>Refresh</button>
        {["csv", "pdf"].map((f) => (
          <button key={f} disabled={!rows.length} onClick={() => download(f)}>
            Download {f.toUpperCase()}
          </button>
        ))}
      </div>
      <p role="status">{status}</p>
      {rows.map((r) => (
        <article key={r.building}>
          <strong>
            {r.building} · {r.name}
          </strong>
          <p>{r.day}</p>
          <div className="flex gap-5 flex-wrap text-blue-800">
            <span>{r.visits} visits</span>
            <span>{r.unique_visitors} unique</span>
            <span>{r.active} active</span>
            <span>{r.departures} departures</span>
          </div>
        </article>
      ))}
    </section>
  );
}
