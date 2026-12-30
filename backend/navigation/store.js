// Separate lifecycle from pv_synthetic. One statement reads a coherent revision.
const {validate,edit}=require('./model');
const seed=require('./seed.json');
const ddl=`
 CREATE SCHEMA IF NOT EXISTS pv_navigation;
 CREATE TABLE IF NOT EXISTS pv_navigation.revisions(
   id serial PRIMARY KEY, saved_at timestamptz NOT NULL DEFAULT now(), snapshot jsonb NOT NULL);
 CREATE TABLE IF NOT EXISTS pv_navigation.nodes(
   id integer PRIMARY KEY, lat double precision NOT NULL, lng double precision NOT NULL);
 CREATE TABLE IF NOT EXISTS pv_navigation.edges(
   a integer REFERENCES pv_navigation.nodes, b integer REFERENCES pv_navigation.nodes,
   coords jsonb NOT NULL, PRIMARY KEY(a,b), CHECK(a<>b));
 CREATE TABLE IF NOT EXISTS pv_navigation.venues(
   id text PRIMARY KEY, svg text UNIQUE NOT NULL, node integer UNIQUE REFERENCES pv_navigation.nodes,
   zone integer, aliases jsonb NOT NULL, label text NOT NULL);
`;
async function read(db) {
  const {rows:[r]}=await db.query(`SELECT
   (SELECT max(id) FROM pv_navigation.revisions) AS version,
   (SELECT json_agg(n ORDER BY n.id) FROM pv_navigation.nodes n) AS nodes,
   (SELECT json_agg(json_build_object('from',a,'to',b,'coords',coords) ORDER BY a,b)
      FROM pv_navigation.edges) AS edges,
   (SELECT json_agg(v ORDER BY v.id) FROM pv_navigation.venues v) AS venues`);
  if (!r.version) throw Error('Run node demo/run.cjs graph-init');
  validate(r);
  return r;
}
// Call inside a transaction. An advisory lock serializes writers including CLI restores.
async function change(db, op, cli=false) {
  await db.query('SELECT pg_advisory_xact_lock(227,3036)');
  if (cli) await db.query(ddl);
  const {rows:[last]}=await db.query('SELECT max(id) AS version FROM pv_navigation.revisions');
  let graph;
  if (cli && op.type==='graph-init' && last.version) return read(db);
  if (cli && ['graph-init','graph-reset'].includes(op.type)) graph=seed;
  else if (cli && op.type==='graph-restore') {
    const {rows:[row]}=await db.query('SELECT snapshot FROM pv_navigation.revisions WHERE id=$1',[op.revision]);
    if (!row) throw Error('Unknown backup revision');
    graph=row.snapshot;
  } else {
    if (!last.version || last.version!==op.version)
      throw Object.assign(Error('The graph changed. Reload before editing.'),{status:409});
    graph=edit(await read(db),op);
  }
  validate(graph);
  await db.query('DELETE FROM pv_navigation.venues; DELETE FROM pv_navigation.edges; DELETE FROM pv_navigation.nodes');
  await db.query(`INSERT INTO pv_navigation.nodes
    SELECT * FROM jsonb_to_recordset($1) AS n(id int,lat float8,lng float8)`,[JSON.stringify(graph.nodes)]);
  await db.query(`INSERT INTO pv_navigation.edges
    SELECT "from","to",coords FROM jsonb_to_recordset($1) AS e("from" int,"to" int,coords jsonb)`,[JSON.stringify(graph.edges)]);
  await db.query(`INSERT INTO pv_navigation.venues
    SELECT id,svg,node,zone,aliases,coalesce(label,'') FROM jsonb_to_recordset($1)
    AS v(id text,svg text,node int,zone int,aliases jsonb,label text)`,[JSON.stringify(graph.venues)]);
  const {nodes,edges,venues}=graph;
  await db.query('INSERT INTO pv_navigation.revisions(snapshot) VALUES($1)',[JSON.stringify({nodes,edges,venues})]);
  return read(db);
}
module.exports={read,change};
