// Integration checks for running local demo services. Returns traffic to normal.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { io } = require('socket.io-client');
const { once } = require('node:events');
const events = 'http://127.0.0.1:3036';
const organizer = 'http://127.0.0.1:5000/api';

async function get(url) {
  const response = await fetch(url, {signal: AbortSignal.timeout(10000)});
  assert.equal(response.status, 200, url);
  return response.json();
}

function run(action) {
  execFileSync(process.execPath, [require.resolve('./run.cjs'), action], {stdio: 'inherit'});
}

async function verify(action) {
  run(action);
  const feed = await get(events + '/heatmap/map-data');
  assert.equal(feed.source, 'Synthetic demo');
  const crowd = await get(organizer + '/crowd');
  assert.equal(crowd.length, 34);
  assert.equal(feed.data.length, crowd.length);
  for (const row of crowd) {
    const match = feed.data.find(item => item.building_id === row.buildingId);
    assert.equal(match.current_crowd, row.currentCount);
    assert.ok(row.currentCount >= 0 && row.currentCount <= row.capacity);
  }
  const count = crowd.find(row => row.buildingId === 'B13').currentCount;
  const history = await get(organizer + '/building-history/Drawing%20Office%202');
  assert.equal(history.at(-1).current_count, count);
  const stats = await get(organizer + '/analytics/total-checkins?buildingId=B13');
  assert.equal(Number(stats.total_checkins), count);
  console.log('B13 heatmap, history, dashboard', count);
  return count;
}

async function main() {
  const list = await get(events + '/api/events');
  const event = list.find(row => row.event_title === 'Campus Robotics');
  const detail = await get(events + '/api/events/' + event.event_id);
  assert.equal(detail.event_name, event.event_title);
  const search = await get(events + '/api/search?query=robotics');
  assert.ok(search.results.some(row => row.buildingId === 'B20' && row.svgBuildingId === 'b20'));
  const socket = io(events, {reconnection: false});
  try {
    const reply = once(socket, 'route-update', {signal: AbortSignal.timeout(10000)});
    socket.emit('position-update', {coords:[7.252310,80.592530],node:92});
    const [route] = await reply;
    assert.equal(route.path.at(-1), 92);
    assert.ok(route.routeCoords.length > 1);
    console.log('B20 route coordinates', route.routeCoords.length);
  } finally {
    socket.disconnect();
  }
  const normal = await verify('normal');
  try {
    assert.ok(await verify('peak') > normal);
  } finally {
    assert.equal(await verify('normal'), normal);
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
