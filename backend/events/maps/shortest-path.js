function buildAdjacency(nodes, edges) {
  const adj = Array.from({length:nodes.length}, ()=>[]);
  edges.forEach(e => {
    adj[e.from].push({to:e.to, weight:e.lengthM});
    adj[e.to].push({to:e.from, weight:e.lengthM});
  });
  return adj;
}

function dijkstra(adj, start, goal) {
  const n = adj.length;
  const dist = new Array(n).fill(Infinity);
  const prev = new Array(n).fill(null);
  const visited = new Array(n).fill(false);

  dist[start] = 0;
  for (let count=0; count<n; count++) {
    let u=-1, best=Infinity;
    for (let i=0; i<n; i++) {
      if (!visited[i] && dist[i]<best) { best=dist[i]; u=i; }
    }
    if (u===-1) break;
    if (u===goal) break;
    visited[u]=true;

    for (const {to, weight} of adj[u]) {
      if (visited[to]) continue;
      const alt=dist[u]+weight;
      if (alt<dist[to]) { dist[to]=alt; prev[to]=u; }
    }
  }

  const path=[];
  let cur=goal;
  while (cur!==null) { path.unshift(cur); cur=prev[cur]; }
  return (path[0]===start)? path : [];
}
module.exports={buildAdjacency,dijkstra};
