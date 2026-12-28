const router = require("express").Router();
const db = require("../config/database");
const session = require("./session");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const admin = session("organizer", true);
const visitor = session("visitor");
const invalid = (res) =>
  res
    .status(400)
    .json({
      error: "Check the fields. Use synthetic data and @example.invalid.",
    });
const valid = (s, n) =>
  typeof s === "string" && s.trim().length > 0 && s.length <= n;
const address = (s) =>
  valid(s, 90) && /^[a-z0-9._+-]+@example\.invalid$/.test(s);
const categories = ["Technology", "Design", "Engineering"];
async function changed(res, sql, values) {
  const { rows } = await db.query(sql, values);
  if (!rows.length)
    return res.status(404).json({ error: "Record unavailable or protected." });
  res.json(rows[0]);
}
router.post("/auth/register", async (req, res) => {
  const { fname, lname, email, password } = req.body;
  if (
    !valid(fname, 40) ||
    !valid(lname, 40) ||
    !address(email) ||
    !valid(password, 64) ||
    password.length < 8
  )
    return invalid(res);
  await db.query(
    "INSERT INTO organizer(organizer_name,fname,lname,email,password_hash) VALUES($1,$2,$3,$4,$5)",
    [fname + " " + lname, fname, lname, email, await bcrypt.hash(password, 10)],
  );
  res.status(201).json({ pending: true });
});
router.get("/organizers", admin, async (req, res) =>
  res.json(
    (
      await db.query(
        "SELECT organizer_id,organizer_name,email,status,is_admin FROM organizer ORDER BY organizer_id",
      )
    ).rows,
  ),
);
router.put("/organizers/:id", admin, async (req, res) => {
  const { status, organizer_name } = req.body;
  if (
    !["approved", "rejected", "pending"].includes(status) ||
    !valid(organizer_name, 80)
  )
    return invalid(res);
  await changed(
    res,
    "UPDATE organizer SET status=$1,organizer_name=$2,session_id=gen_random_uuid() WHERE organizer_id=$3 AND NOT is_admin RETURNING organizer_id",
    [status, organizer_name, req.params.id],
  );
});
router.delete("/organizers/:id", admin, async (req, res) =>
  changed(
    res,
    "DELETE FROM organizer WHERE organizer_id=$1 AND NOT is_admin RETURNING organizer_id",
    [req.params.id],
  ),
);
router.put("/buildings/:id", admin, async (req, res) => {
  const n = req.body.building_capacity;
  if (!Number.isInteger(n) || n < 1 || n > 1000) return invalid(res);
  await changed(
    res,
    `UPDATE buildings SET building_capacity=$1 WHERE building_id=$2
 AND $1 >= (SELECT current_crowd FROM current_status WHERE building_id=$2) RETURNING *`,
    [n, req.params.id],
  );
});
router.get("/events", session(), async (req, res) =>
  res.json(
    (
      await db.query(
        `SELECT *, (SELECT count(*)::int FROM demo_participation p WHERE p.event_id=events.event_id) AS participants,to_char(start_time,'HH24:MI') AS starts,to_char(end_time,'HH24:MI') AS ends FROM events ORDER BY start_time`,
      )
    ).rows,
  ),
);
async function saveEvent(req, res) {
  const { event_name, building_id, starts, ends, description, category } =
    req.body;
  const time = (s) =>
    typeof s === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
  if (
    !valid(event_name, 90) ||
    !valid(description, 600) ||
    !categories.includes(category) ||
    !time(starts) ||
    !time(ends) ||
    starts >= ends
  )
    return invalid(res);
  const args = [event_name, building_id, starts, ends, description, category];
  const fields =
    "event_name,building_id,location,start_time,end_time,description,event_categories";
  const values = `SELECT $1,b.building_id,b.building_name,current_date+$3::time,current_date+$4::time,$5,ARRAY[$6::text] FROM buildings b WHERE b.building_id=$2`;
  if (req.method === "POST")
    return changed(
      res,
      `INSERT INTO events(${fields}) ${values} RETURNING *`,
      args,
    );
  await changed(
    res,
    `UPDATE events SET (${fields})=(${values}) WHERE event_id=$7 AND EXISTS(SELECT 1 FROM buildings WHERE building_id=$2) RETURNING *`,
    [...args, req.params.id],
  );
}
router.post("/events", admin, saveEvent);
router.put("/events/:id", admin, saveEvent);
router.delete("/events/:id", admin, async (req, res) =>
  changed(res, "DELETE FROM events WHERE event_id=$1 RETURNING event_id", [
    req.params.id,
  ]),
);
router.post("/account/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (
    !valid(name, 45) ||
    !address(email) ||
    !valid(password, 64) ||
    password.length < 8
  )
    return invalid(res);
  await db.query(
    "INSERT INTO visitors(visitor_id,visitor_name,email,password_hash) VALUES(gen_random_uuid(),$1,$2,$3)",
    [name, email, await bcrypt.hash(password, 10)],
  );
  res.status(201).json({ registered: true });
});
router.post("/account/login", async (req, res) => {
  const { email, password } = req.body;
  if (!address(email) || !valid(password, 64)) return invalid(res);
  const {
    rows: [user],
  } = await db.query("SELECT * FROM visitors WHERE email=$1", [email]);
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return res.status(401).json({ error: "Invalid sign-in." });
  const id = user.visitor_id;
  res.json({
    name: user.visitor_name,
    token: jwt.sign(
      { id, session: id, kind: "visitor" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    ),
  });
});
router.get("/account", visitor, (req, res) => res.json(req.account));
router.put("/account", visitor, async (req, res) => {
  const { name, preferences } = req.body;
  if (
    !valid(name, 45) ||
    !Array.isArray(preferences) ||
    preferences.length > 3 ||
    !preferences.every((c) => categories.includes(c))
  )
    return invalid(res);
  await changed(
    res,
    "UPDATE visitors SET visitor_name=$1,preferences=$2 WHERE visitor_id=$3 RETURNING preferences",
    [name, preferences, req.account.id],
  );
});
router.get("/account/interests", visitor, async (req, res) =>
  res.json(
    (
      await db.query(
        "SELECT event_id FROM interested_events WHERE user_id=$1",
        [req.account.id],
      )
    ).rows.map((r) => r.event_id),
  ),
);
router.put("/account/interests/:id", visitor, async (req, res) => {
  const { interested } = req.body;
  if (typeof interested !== "boolean") return invalid(res);
  await db.query(
    interested
      ? "INSERT INTO interested_events(user_id,event_id) VALUES($1,$2) ON CONFLICT DO NOTHING"
      : "DELETE FROM interested_events WHERE user_id=$1 AND event_id=$2",
    [req.account.id, req.params.id],
  );
  await changed(res, "SELECT interested_count FROM events WHERE event_id=$1", [
    req.params.id,
  ]);
});
router.put("/account/feedback/:id", visitor, async (req, res) => {
  const { rating, comment } = req.body;
  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    !valid(comment, 500)
  )
    return invalid(res);
  await changed(
    res,
    `INSERT INTO ratings(event_id,visitor_id,rating,comment) VALUES($1,$2,$3,$4)
 ON CONFLICT(event_id,visitor_id) DO UPDATE SET rating=$3,comment=$4 RETURNING rating`,
    [req.params.id, req.account.id, rating, comment],
  );
});
router.get("/feedback", session(), async (req, res) =>
  res.json(
    (
      await db.query(
        "SELECT rating_id,rating,comment,event_name FROM ratings JOIN events USING(event_id) ORDER BY created_at DESC",
      )
    ).rows,
  ),
);
for (const kind of ["memories", "notifications"]) {
  router.get("/" + kind, async (req, res) =>
    res.json(
      (
        await db.query(
          "SELECT * FROM bulletin WHERE kind=$1 ORDER BY id DESC",
          [kind],
        )
      ).rows,
    ),
  );
  router.post("/" + kind, admin, async (req, res) => {
    const { title, message } = req.body;
    if (!valid(title, 100) || !valid(message, 500)) return invalid(res);
    await changed(
      res,
      "INSERT INTO bulletin(kind,title,message) VALUES($1,$2,$3) RETURNING id",
      [kind, title, message],
    );
  });
  router.delete("/" + kind + "/:id", admin, async (req, res) =>
    changed(res, "DELETE FROM bulletin WHERE kind=$1 AND id=$2 RETURNING id", [
      kind,
      req.params.id,
    ]),
  );
}
module.exports = router;
