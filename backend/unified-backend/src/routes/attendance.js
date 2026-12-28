const router = require("express").Router();
const PDF = require("pdfkit");
const db = require("../config/database");

// The demonstration has one synthetic day. Day two exercises the empty state.
router.get("/attendance/:format/:day", async (req, res) => {
  const { format, day } = req.params;
  const { buildingId } = req.query;
  if (
    !["1", "2"].includes(day) ||
    !["csv", "pdf", "json"].includes(format) ||
    (buildingId !== undefined &&
      (typeof buildingId !== "string" ||
        !/^B([1-9]|[12]\d|3[0-4])$/.test(buildingId)))
  )
    return res
      .status(400)
      .json({ error: "Choose a valid format, day and building." });
  const { rows } = await db.query(
    `
    SELECT b.building_id AS building, b.building_name AS name,
      to_char(l.entry_time,'YYYY-MM-DD') AS day,
      count(*)::int AS visits, count(distinct visitor_id)::int AS unique_visitors,
      count(*) filter(where exit_time is null)::int AS active,
      count(exit_time)::int AS departures
    FROM entry_exit_log l JOIN buildings b USING(building_id)
    WHERE entry_time::date = current_date + ($1::int - 1)
      AND ($2::text IS NULL OR b.building_id=$2)
    GROUP BY b.building_id,day ORDER BY substring(b.building_id from 2)::int`,
    [day, buildingId],
  );
  res.set("Cache-Control", "no-store");
  if (format === "json") return res.json(rows);
  if (!rows.length) return res.status(204).end();
  res.attachment(`attendance-${buildingId || "campus"}-day-${day}.${format}`);
  if (format === "csv") {
    const csv = require("csv-writer").createObjectCsvStringifier({
      header: Object.keys(rows[0]).map((id) => ({ id, title: id })),
    });
    return res
      .type("text/csv")
      .send(csv.getHeaderString() + csv.stringifyRecords(rows));
  }
  const doc = new PDF({ size: "A4", margin: 42 });
  doc.on("error", () => res.destroy());
  res.type("application/pdf");
  doc.pipe(res);
  rows.forEach((r, i) => {
    if (i % 20 === 0) {
      if (i) doc.addPage();
      doc.fillColor("#193d78").fontSize(21).text("PeraVerse  /  Attendance");
      doc
        .fontSize(11)
        .text("Synthetic exhibition   |   " + r.day + "   |   Noon snapshot")
        .moveDown();
    }
    doc
      .fontSize(10)
      .fillColor("#15294b")
      .text(r.building + "   " + r.name);
    doc
      .fillColor("#405975")
      .text(
        `Visits ${r.visits}     Unique ${r.unique_visitors}     Active ${r.active}     Departures ${r.departures}`,
      )
      .moveDown(0.65);
  });
  doc.end();
});
module.exports = router;
