const jwt = require("jsonwebtoken");
const db = require("../config/database");
module.exports = function session(kind = "organizer", admin = false) {
  return async (req, res, next) => {
    let claims;
    try {
      claims = jwt.verify(
        (req.get("authorization") || "").replace(/^Bearer /, ""),
        process.env.JWT_SECRET,
        { algorithms: ["HS256"] },
      );
      if (claims.kind !== kind) throw Error();
    } catch {
      return res.status(401).json({ error: "Sign in again." });
    }
    const sql =
      kind === "organizer"
        ? "SELECT organizer_id AS id, organizer_name AS name, is_admin FROM organizer WHERE organizer_id=$1 AND status='approved' AND session_id=$2"
        : "SELECT visitor_id AS id, visitor_name AS name, email, preferences FROM visitors WHERE visitor_id=$1 AND visitor_id=$2";
    const {
      rows: [user],
    } = await db.query(sql, [claims.id, claims.session]);
    if (!user)
      return res.status(401).json({ error: "Session no longer active." });
    if (admin && !user.is_admin)
      return res.status(403).json({ error: "Administrator access required." });
    req.account = user;
    next();
  };
};
