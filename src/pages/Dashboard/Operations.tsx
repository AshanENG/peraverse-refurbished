import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../../demo";

type View =
  | "events"
  | "organizers"
  | "buildings"
  | "feedback"
  | "notifications"
  | "memories"
  | "estimates";
type RecordRow = {
  id: number;
  category: string;
  score: number;
  title: string;
  message: string;
  building_id: string;
  building_name: string;
  building_capacity: number;
  organizer_id: number;
  organizer_name: string;
  is_admin: boolean;
  status: string;
  email: string;
  event_id: number;
  event_name: string;
  starts: string;
  ends: string;
  event_categories: string[];
  description: string;
  participants: number;
  interested_count: number;
  location: string;
  rating: number;
  comment: string;
  rating_id: string;
  samples: number[];
  current: number;
  estimate: number;
};
const titles = {
  events: "Event management",
  organizers: "Organizer access",
  buildings: "Campus buildings",
  feedback: "Visitor feedback",
  notifications: "Notifications",
  memories: "Memories",
  estimates: "Crowd analysis",
};
export default function Operations({
  view,
  publicView = false,
}: {
  view: View;
  publicView?: boolean;
}) {
  const [rows, setRows] = useState<RecordRow[]>([]);
  const [sites, setSites] = useState<RecordRow[]>([]);
  const [editing, edit] = useState<RecordRow | null>(null);
  const [query, search] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [version, reload] = useState(0);
  const admin = !publicView && sessionStorage.getItem("role") === "Admin";
  const [category, filterCategory] = useState("");
  const contributor =
    publicView &&
    view === "memories" &&
    !!sessionStorage.getItem("visitorToken");
  const bulletin = view === "memories" || view === "notifications";
  useEffect(() => {
    let live = true;
    setBusy(true);
    Promise.all([
      api(admin && view === "memories" ? "moderation" : view),
      view === "events" ? api("buildings") : [],
    ])
      .then(([data, buildings]) => {
        if (live) {
          setRows(data);
          setSites(buildings);
        }
      })
      .catch((e) => {
        if (live) setMessage(e.message);
      })
      .finally(() => {
        if (live) setBusy(false);
      });
    return () => {
      live = false;
    };
  }, [view, version]);
  async function save(path: string, method: string, body: object = {}) {
    if (
      method === "DELETE" &&
      !confirm("Delete this demo record and any linked feedback or interests?")
    )
      return;
    setBusy(true);
    try {
      await api(path, method, body, contributor);
      edit(null);
      setMessage(
        contributor && method === "POST"
          ? "Submitted for organizer review."
          : method === "DELETE"
            ? "Deleted."
            : "Saved.",
      );
      reload((v) => v + 1);
      return true;
    } catch (e) {
      setMessage(String(e));
      setBusy(false);
    }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (
      await save(
        contributor
          ? "account/memories"
          : editing
            ? view + "/" + editing.event_id
            : view,
        editing ? "PUT" : "POST",
        data,
      )
    )
      form.reset();
  }
  const visible = rows
    .filter((r) => !category || r.category === category)
    .filter((r) =>
      [
        r.building_name,
        r.event_name,
        r.location,
        r.title,
        r.message,
        r.organizer_name,
        r.building_id,
        r.email,
        r.comment,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
    );
  return (
    <section className="pv-panel">
      <h2>{titles[view]}</h2>
      {view === "estimates" && (
        <p>
          Simulated noon occupancy and experimental 12:15 EMA estimates. The
          bars show sampled attendance from 09:00 to noon. Forecast accuracy is
          unknown.
        </p>
      )}
      {view === "buildings" && (
        <p>
          Fixed map locations · Capacity cannot be lower than current occupancy.
        </p>
      )}
      {view === "organizers" && (
        <p>
          Approved organizers may view analytics and download reports. Only the
          demo administrator can make changes.
        </p>
      )}
      {bulletin && <p>Simulated exhibition board · No external delivery</p>}
      {publicView && view === "memories" && !contributor && (
        <Link to="/auth">Sign in to share or vote</Link>
      )}
      {(contributor || (admin && (view === "events" || bulletin))) && (
        <form
          key={editing?.event_id || 0}
          className="pv-actions"
          onSubmit={submit}
        >
          {bulletin ? (
            <>
              <label>
                Title
                <input name="title" maxLength={100} required />
              </label>
              {view === "notifications" && (
                <label>
                  Category
                  <select name="category">
                    <option>General</option>
                    <option>Technology</option>
                    <option>Design</option>
                    <option>Engineering</option>
                  </select>
                </label>
              )}
              <label>
                Message
                <input name="message" maxLength={500} required />
              </label>
            </>
          ) : (
            <>
              <label>
                Event name
                <input
                  name="event_name"
                  defaultValue={editing?.event_name}
                  maxLength={90}
                  required
                />
              </label>
              <label>
                Location
                <select
                  name="building_id"
                  defaultValue={editing?.building_id || "B13"}
                  required
                >
                  {sites.map((b) => (
                    <option value={b.building_id} key={b.building_id}>
                      {b.building_name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Start
                <input
                  type="time"
                  name="starts"
                  defaultValue={editing?.starts || "11:00"}
                  required
                />
              </label>
              <label>
                End
                <input
                  type="time"
                  name="ends"
                  defaultValue={editing?.ends || "12:00"}
                  required
                />
              </label>
              <label>
                Category
                <select
                  name="category"
                  defaultValue={editing?.event_categories[0]}
                >
                  <option>Technology</option>
                  <option>Design</option>
                  <option>Engineering</option>
                </select>
              </label>
              <label>
                Description
                <input
                  name="description"
                  defaultValue={editing?.description}
                  maxLength={600}
                  required
                />
              </label>
            </>
          )}
          <button disabled={busy}>
            {contributor
              ? "Submit for review"
              : editing
                ? "Save event"
                : bulletin
                  ? "Post locally"
                  : "Create event"}
          </button>
          {editing && (
            <button type="button" onClick={() => edit(null)}>
              Cancel
            </button>
          )}
        </form>
      )}
      <div className="pv-actions">
        {view === "notifications" && (
          <select
            aria-label="Filter category"
            value={category}
            onChange={(e) => filterCategory(e.target.value)}
          >
            <option value="">All categories</option>
            <option>General</option>
            <option>Technology</option>
            <option>Design</option>
            <option>Engineering</option>
          </select>
        )}
        <input
          aria-label="Filter records"
          placeholder="Filter records"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <button
          disabled={busy}
          onClick={() => {
            reload(version + 1);
            setMessage("");
          }}
        >
          Refresh
        </button>
      </div>
      <p role="status">
        {busy
          ? "Loading…"
          : message || (!visible.length ? "No matching records." : "")}
      </p>
      {visible.map((r) => (
        <article
          key={
            r.id || r.organizer_id || r.rating_id || r.event_id || r.building_id
          }
        >
          {view === "events" && (
            <>
              <strong>{r.event_name}</strong>
              <p>
                {r.starts} – {r.ends} · {r.location} · {r.interested_count}{" "}
                interested · {r.participants} attending
              </p>
              {admin && (
                <div className="pv-actions">
                  <button
                    onClick={() => {
                      edit(r);
                      document.querySelector(".pv-panel")?.scrollIntoView();
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="danger"
                    onClick={() => save(view + "/" + r.event_id, "DELETE")}
                  >
                    Delete
                  </button>
                </div>
              )}
            </>
          )}
          {view === "organizers" && (
            <>
              <strong>
                {r.organizer_name} · {r.is_admin ? "Admin" : r.status}
              </strong>
              <p>{r.email}</p>
              {!r.is_admin && admin && (
                <form
                  className="pv-actions"
                  onSubmit={(e) => {
                    e.preventDefault();
                    save(
                      view + "/" + r.organizer_id,
                      "PUT",
                      Object.fromEntries(new FormData(e.currentTarget)),
                    );
                  }}
                >
                  <label>
                    Name
                    <input
                      name="organizer_name"
                      defaultValue={r.organizer_name}
                      required
                    />
                  </label>
                  <label>
                    Access
                    <select name="status" defaultValue={r.status}>
                      <option>pending</option>
                      <option>approved</option>
                      <option>rejected</option>
                    </select>
                  </label>
                  <button>Save access</button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => save(view + "/" + r.organizer_id, "DELETE")}
                  >
                    Delete
                  </button>
                </form>
              )}
            </>
          )}
          {view === "buildings" && (
            <>
              <strong>
                {r.building_id} · {r.building_name}
              </strong>
              {admin ? (
                <form
                  className="pv-actions"
                  onSubmit={(e) => {
                    e.preventDefault();
                    save(view + "/" + r.building_id, "PUT", {
                      building_capacity: Number(
                        new FormData(e.currentTarget).get("capacity"),
                      ),
                    });
                  }}
                >
                  <label>
                    Capacity
                    <input
                      type="number"
                      min="1"
                      max="1000"
                      name="capacity"
                      defaultValue={r.building_capacity}
                      required
                    />
                  </label>
                  <button>Save capacity</button>
                </form>
              ) : (
                <p>Capacity {r.building_capacity}</p>
              )}
            </>
          )}
          {view === "estimates" && (
            <>
              <strong>
                {r.building_id} · {r.building_name}
              </strong>
              <p>
                Current {r.current} / {r.building_capacity} · EMA estimate{" "}
                {r.estimate}
              </p>
              <div className="flex h-12 items-end gap-1 mb-3">
                {r.samples.map((n, i) => (
                  <span
                    key={i}
                    className="bg-teal-600 flex-1 rounded-t"
                    title={String(n)}
                    style={{
                      height:
                        Math.max(2, (n * 100) / r.building_capacity) + "%",
                    }}
                  />
                ))}
              </div>
            </>
          )}
          {["estimates", "buildings"].includes(view) && (
            <Link to={"/dashboard/export?buildingId=" + r.building_id}>
              Attendance details
            </Link>
          )}
          {view === "feedback" && (
            <>
              <strong>
                {r.event_name} · {r.rating}/5
              </strong>
              <p>{r.comment}</p>
            </>
          )}
          {bulletin && (
            <>
              <strong>{r.title}</strong>
              <p>{r.message}</p>
              {view === "notifications" && <p>{r.category}</p>}
              {view === "memories" && admin && (
                <div className="pv-actions">
                  <strong>{r.status}</strong>
                  {["approved", "rejected"].map((status) => (
                    <button
                      disabled={status === r.status}
                      key={status}
                      onClick={() =>
                        save("moderation/" + r.id, "PUT", { status })
                      }
                    >
                      {status === "approved" ? "Approve" : "Reject"}
                    </button>
                  ))}
                </div>
              )}
              {view === "memories" && !admin && (
                <div className="pv-actions">
                  <strong>Score {r.score}</strong>
                  {contributor &&
                    [1, -1].map((vote) => (
                      <button
                        key={vote}
                        onClick={() =>
                          save("account/memories/" + r.id + "/vote", "PUT", {
                            vote,
                          })
                        }
                      >
                        {vote === 1 ? "Upvote" : "Downvote"}
                      </button>
                    ))}
                </div>
              )}
              {admin && (
                <button
                  className="danger"
                  onClick={() => save(view + "/" + r.id, "DELETE")}
                >
                  Delete
                </button>
              )}
            </>
          )}
        </article>
      ))}
    </section>
  );
}
