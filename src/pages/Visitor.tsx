import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../demo";

export default function Visitor({
  mode,
}: {
  mode: "auth" | "profile" | "logout" | "feedback";
}) {
  const [register, toggle] = useState(false);
  const [status, setStatus] = useState("");
  const [user, setUser] = useState<{ name: string; preferences: string[] }>();
  const { eventId } = useParams();
  const navigate = useNavigate();
  useEffect(() => {
    if (mode === "logout") {
      sessionStorage.removeItem("visitorToken");
      sessionStorage.removeItem("visitorName");
      navigate("/", { replace: true });
    }
    if (mode === "profile")
      api("account", "GET", undefined, true)
        .then(setUser)
        .catch((e) => setStatus(e.message));
  }, [mode, navigate]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const data = Object.fromEntries(fields);
    try {
      if (mode === "auth") {
        if (register) await api("account/register", "POST", data, true);
        const result = await api("account/login", "POST", data, true);
        sessionStorage.setItem("visitorToken", result.token);
        sessionStorage.setItem("visitorName", result.name);
        navigate("/profile");
      } else if (mode === "profile") {
        await api(
          "account",
          "PUT",
          { name: data.name, preferences: fields.getAll("preferences") },
          true,
        );
        sessionStorage.setItem("visitorName", String(data.name));
        setStatus("Preferences saved.");
      } else {
        await api(
          "account/feedback/" + eventId,
          "PUT",
          { rating: Number(data.rating), comment: data.comment },
          true,
        );
        setStatus("Feedback saved.");
      }
    } catch (e) {
      setStatus(String(e));
    }
  }
  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen py-12 px-4">
      <section className="pv-panel max-w-lg mx-auto">
        <Link to="/">PeraVerse · Exhibition</Link>
        <h2 className="mt-5">
          {mode === "auth"
            ? register
              ? "Register a visitor"
              : "Visitor login"
            : mode === "feedback"
              ? "Event feedback"
              : "Visitor profile"}
        </h2>
        <p>Local demonstration · Use fictional names and content only.</p>
        <form className="grid gap-4 my-5" onSubmit={submit}>
          {mode === "auth" && (
            <>
              {register && (
                <label>
                  Display name
                  <input name="name" required maxLength={45} />
                </label>
              )}
              <label>
                Demo email
                <input
                  type="email"
                  name="email"
                  placeholder="guest@example.invalid"
                  required
                />
              </label>
              <label>
                Demo password
                <input
                  type="password"
                  name="password"
                  minLength={8}
                  maxLength={64}
                  required
                />
              </label>
              <p>
                Use @example.invalid and a disposable password of 8–64
                characters.
              </p>
              <button>{register ? "Create visitor" : "Sign in"}</button>
              <button
                type="button"
                onClick={() => {
                  setStatus("");
                  toggle(!register);
                }}
              >
                {register ? "Back to login" : "Register"}
              </button>
            </>
          )}
          {mode === "profile" && user && (
            <>
              <label>
                Display name
                <input
                  name="name"
                  defaultValue={user.name}
                  required
                  maxLength={45}
                />
              </label>
              <strong>Interests</strong>
              {["Technology", "Design", "Engineering"].map((c) => (
                <label key={c} className="flex gap-2">
                  <input
                    type="checkbox"
                    name="preferences"
                    value={c}
                    defaultChecked={user.preferences.includes(c)}
                  />
                  {c}
                </label>
              ))}
              <button>Save preferences</button>
              <Link to="/events/recommended">Recommended Events</Link>
              <Link to="/logout">Sign out</Link>
            </>
          )}
          {mode === "feedback" && (
            <>
              <label>
                Rating
                <select name="rating">
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                Comment
                <textarea name="comment" required maxLength={500} />
              </label>
              <button>Save feedback</button>
              <Link to={"/events/" + eventId}>Back to event</Link>
            </>
          )}
        </form>
        <p role="status">{status}</p>
        {mode !== "auth" && status.includes("Error") && (
          <Link to="/auth">Visitor login</Link>
        )}
      </section>
    </div>
  );
}
