const express = require("express"); // Express framework
require("dotenv").config();  // Load environment variables from .env file
require('../demoGuard');
if(process.env.EVENT_API_BASE_URL && !/^http:\/\/(localhost|127\.0\.0\.1):[0-9]+$/.test(process.env.EVENT_API_BASE_URL)) throw Error('Use local organizer');
const pool = require("./db");  // PostgreSQL connection pool
// Start periodic event sync
// require("./fetchAndSyncEvents");
const cors = require("cors"); // Middleware to enable CORS (Cross-Origin Resource Sharing)

// routes
const eventRoutes = require("./routes/events.routes");
const eventListRoutes = require("./routes/eventlist.routes");

// set the main port
const app = express();
const PORT = process.env.PORT;
console.log('PORT from env:', PORT);

// Browsers block requests between different origins (ports, domains) by default. This enables your frontend to communicate with your backend.
const allowedOrigin = process.env.FRONTEND_ORIGIN;
console.log('FRONTEND_ORIGIN from env:', allowedOrigin);
app.use(
    cors({
        origin: allowedOrigin, //only take reguest from this origin
        credentials: true, // allow session cookies from browser to pass through
    })
);

app.use(express.json());  //put json data into req.body

// ------------------- TEST ROUTE -------------------
app.get("/", async (req, res) => {
    try {
        // Query your local Events table
        const result = await pool.query(`
            SELECT 
                event_id,
                event_name,
                start_time,
                end_time,
                location,
                description,
                event_categories
            FROM Events 
            ORDER BY start_time DESC
            LIMIT 8
        `);
        
        res.send({ 
            message: "Connected to local PostgreSQL",
            sampleRows: result.rows,
            totalEvents: result.rows.length
        });
    } catch (err) {
        console.error("❌ PostgreSQL error:", err.message);
        res.status(500).send({
            error: "Connection failed!",
            details: err.message
        });
    }
});

// Public visitor service remains read-only. Do not mount legacy write paths.
app.use((req,res,next)=>req.method==='GET'?next():res.sendStatus(405));
app.use('/api/events',eventListRoutes);
app.use('/api', (req,res,next)=>req.path.startsWith('/events/')?eventRoutes(req,res,next):next());

// ------------------- START SERVER -------------------
app.use('/heatmap', require('./heatmap/heatmap'));
// app.use('/api', require('./routes/sample_buildings'));  // Demo building data
app.get('/heatmap/health', (req, res) => res.json({ msg: "Hello from backend!" }));            // Home route
// ===============================
// SERVER STARTUP
// ===============================
// const PORT = process.env.PORT || process.env.BACKEND_HEATMAP_SERVICE_PORT || 3897;
// app.listen(PORT, () => console.log(`API running on port ${PORT}`));


//maps backend--------------------------------------------------------------------------------------------------------------------------------------------
// const express = require("express");
const http = require('http');
const {Server} = require('socket.io');
// const cors = require("cors");
const bodyParser = require("body-parser");
const graphStore=require('../navigation/store');
app.get('/api/venues', async(req,res)=>{
  const {rows}=await pool.query(`
    SELECT v.id,v.svg,v.label,v.aliases,v.zone,b.building_name,b.building_id,
      v.node IS NOT NULL AS routable,
      ARRAY(SELECT exhibit_name FROM exhibits x WHERE x.building_id=b.building_id) AS exhibits
    FROM pv_navigation.venues v JOIN buildings b ON b.building_id=v.id ORDER BY v.id`);
  res.set('Cache-Control','no-store').json(rows);
});
const routeFromArbitraryPoint = require("./maps/routing")
const { searchDatabase } = require('./maps/search');
const fs = require('fs/promises');


const server = http.createServer(app);
const io = new Server(server, {
  cors: {origin: allowedOrigin}
});


app.use(bodyParser.json()); // parse JSON payloads

const HTTP_PORT = process.env.PORT || process.env.BACKEND_MAPS_SERVICE_PORT || 3036;

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // The original raw node contract remains for the existing smoke check.
  // Visitor deep links always use a current server-side venue assignment.
  socket.on("position-update", async (data, ack) => {
    const reply=(route,error)=>typeof ack==='function'
      ? ack({route,error}) : socket.emit('route-update',route);
    try {
      const {coords,venue,eventId}=data||{};
      if (!Array.isArray(coords) || coords.length!==2 || !coords.every(Number.isFinite))
        return reply(null,'Invalid starting point');
      const graph=await graphStore.read(pool);
      let node=data.node;
      if (venue!==undefined) {
        node=graph.venues.find(v=>v.id===venue)?.node;
        if(eventId!=null){
          const {rows}=await pool.query('SELECT building_id FROM events WHERE event_id=$1',[eventId]);
          if (rows[0]?.building_id!==venue) return reply(null,'Schedule changed. Reopen the event to confirm the venue.');
        }
      }
      if (!Number.isInteger(node)) return reply(null,'No verified route for this building');
      const route=routeFromArbitraryPoint(coords,node,graph);
      reply(route,route?null:'No connected route to this destination');
    } catch {
      reply(null,'Navigation unavailable. Check the local database and retry.');
    }
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// The archived GeoJSON stubs referenced absent variables. Read the shared
// canonical keys and current crowd used by the SVG instead.
const siteQuery = `SELECT building_id,building_name,building_capacity,current_crowd AS traffic
 FROM buildings JOIN current_status USING(building_id)`;
app.get('/api/buildings',async(req,res)=>res.json((await pool.query(siteQuery)).rows));
app.get('/api/building/:id',async(req,res)=>{
 const {rows}=await pool.query(siteQuery+' WHERE building_id=$1',[req.params.id.toUpperCase()]);
 if(!rows.length)return res.status(404).json({error:'Unknown building'});
 res.json(rows[0]);
});

app.get('/map', async (req, res) => {
  try {
    const svgContent = await fs.readFile('./maps/map.svg', 'utf8');
    res.set('Content-Type', 'text/plain'); // Send as plain text
    res.send(svgContent);
    console.log('requested /map: map file served')
  } catch (error) {
    console.error('Error reading SVG file:', error.message);
    res.status(500).json({ error: 'Failed to read SVG file' });
  }
});

app.get("/api/search", async (req, res) => {
  const { query, category, zone, subzone } = req.query;

  if (typeof query !== 'string' || !query.trim() || query.length>150) {
    return res.status(400).json({ error: "Query parameter 'q' is required" });
  }

  const results = await searchDatabase(query, { category, zone, subzone });
  res.json({ results });
});


server.listen(HTTP_PORT, '127.0.0.1', () => {
  console.log(`Server running on http://localhost:${HTTP_PORT}`);
});

app.get('/maps/health', (req, res) => res.json({ msg: "Hello from maps backend!" }));            // Home route

