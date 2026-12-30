const seed=require('../backend/navigation/seed.json');
const {buildAdjacency,dijkstra}=require('../backend/events/maps/shortest-path');
const out=console.log;
const adj=buildAdjacency(seed.nodes,seed.edges.map(e=>({...e,lengthM:1})));
for(const v of seed.venues.filter(v=>v.node!==null)){
  const path=dijkstra(adj,0,v.node);
  if(path[0]!==0 || path.at(-1)!==v.node || !path.slice(1).every((x,i)=>adj[path[i]].some(e=>e.to===x))) throw Error(v.id);
  out(v.id+' '+path.join('>'));
}
for(const id of [89,90,91]) {
  if(dijkstra(adj,0,id).length)throw Error('Unexpected path');
  out(id+' unreachable');
}
