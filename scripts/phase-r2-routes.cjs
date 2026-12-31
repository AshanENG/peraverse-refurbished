// Local transport checks against an unmodified seed, including every assigned destination.
const assert=require('node:assert/strict');
const {io}=require('socket.io-client');
const graph=require('../backend/navigation/seed.json');
const coords=[7.252310,80.592530];
async function run(){
  const socket=io('http://127.0.0.1:3036',{transports:['websocket'],reconnection:false});
  const send=payload=>socket.timeout(10000).emitWithAck('position-update',{coords,...payload});
  try {
    const response=await fetch('http://127.0.0.1:3036/api/venues');
    assert.equal(response.status,200);
    const venues=await response.json();
    assert.equal(venues.length,graph.venues.length);
    for(const v of graph.venues){
      const publicRow=venues.find(r=>r.id===v.id);
      assert.equal(publicRow.svg,v.svg);
      assert.equal(publicRow.routable,v.node!==null);
      assert(!('node' in publicRow));
      const {route,error}=await send({venue:v.id});
      if(v.node===null){
        assert.equal(route,null);
        assert.match(error,/No verified route/);
      } else {
        const n=graph.nodes.find(n=>n.id===v.node);
        assert.equal(route.path.at(-1),n.id);
        assert.deepEqual(route.routeCoords.at(-1),[n.lat,n.lng]);
        assert(route.routeCoords.every(pair=>pair.every(Number.isFinite)));
        for(let i=2;i<route.path.length;i++){
          const a=route.path[i-1],b=route.path[i];
          assert(graph.edges.some(e=>e.from===a&&e.to===b||e.to===a&&e.from===b));
        }
      }
      console.log('PASS',v.id,v.node??'unassigned');
    }
    for(const node of [89,90,91]){
      const r=await send({node});
      assert.equal(r.route,null);
      assert.match(r.error,/No connected route/);
      console.log('PASS isolated',node);
    }
  }finally{socket.disconnect()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
