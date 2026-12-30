// Shared by the API, CLI and tests. Numeric keys never depend on array order.
function check(ok, message) {
  if (!ok) throw Object.assign(new Error(message), {status: 422});
}
function point(p) {
  return Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)
    && p[0] >= 7.252 && p[0] <= 7.2555 && p[1] >= 80.590249 && p[1] <= 80.593809;
}
const pair = (a,b) => [Math.min(a,b), Math.max(a,b)].join('_');
const at = n => [n.lat,n.lng];
const same = (a,b) => a[0] === b[0] && a[1] === b[1];
function validate({nodes,edges,venues}) {
  const positions = new Set(), adj = new Map(), index = new Map(), links = new Set();
  for (const n of nodes) {
    check(Number.isInteger(n.id) && n.id >= 0 && n.id < 10000 && !adj.has(n.id), 'Invalid or duplicate node ID');
    check(point(at(n)) && !positions.has(String(at(n))), 'Choose distinct coordinates within the campus map');
    positions.add(String(at(n)));
    index.set(n.id,n);
    adj.set(n.id,[]);
  }
  for (const {from,to,coords} of edges) {
    const key = pair(from,to);
    check(adj.has(from) && adj.has(to) && from !== to && !links.has(key), 'Missing endpoint, self-link or duplicate edge');
    check(Array.isArray(coords) && coords.length >= 2 && coords.every(point) &&
      same(coords[0],at(index.get(from))) && same(coords.at(-1),at(index.get(to))), 'Edge geometry does not match nodes');
    links.add(key);
    adj.get(from).push(to);
    adj.get(to).push(from);
  }
  const connected = new Set([0]);
  check(adj.has(0),'Keep the campus anchor');
  for (const id of connected) for (const next of adj.get(id)) connected.add(next);
  for (const [id,neighbors] of adj) {
    check(connected.has(id) || ([89,90,91].includes(id) && !neighbors.length), 'This change disconnects the graph');
  }
  const assigned = new Set();
  check(venues.length === 34 && new Set(venues.map(v=>v.id)).size === 34,'Expected 34 different venues');
  for (const v of venues) {
    check(/^B([1-9]|[12]\d|3[0-4])$/.test(v.id) && v.svg === v.id.toLowerCase(), 'Invalid venue key');
    check(v.zone === null || (Number.isInteger(v.zone) && v.zone>=1 && v.zone<=7),'Choose a map zone from 1 to 7');
    if (v.node !== null) {
      check(connected.has(v.node) && !assigned.has(v.node),'Choose a connected node without another assignment');
      assigned.add(v.node);
    }
  }
  return {connected: connected.size, isolated: nodes.filter(n=>!connected.has(n.id)).map(n=>n.id)};
}
function edit(original, op) {
  const g = JSON.parse(JSON.stringify(original));
  const lookup = id => {
    const n = g.nodes.find(n=>n.id===id);
    check(n,'Unknown node');
    return n;
  };
  function link(a,b) {
    g.edges.push({from:a,to:b,coords:[at(lookup(a)),at(lookup(b))]});
  }
  switch (op.type) {
    case 'add': {
      const id = Math.max(...g.nodes.map(n=>n.id))+1;
      lookup(op.from);
      g.nodes.push({id,lat:op.lat,lng:op.lng});
      link(op.from,id);
      break;
    }
    case 'move': {
      const n=lookup(op.id);
      Object.assign(n,{lat:op.lat,lng:op.lng});
      for (const e of g.edges) {
        if (e.from===n.id) e.coords[0]=at(n);
        if (e.to===n.id) e.coords[e.coords.length-1]=at(n);
      }
      break;
    }
    case 'remove': {
      lookup(op.id);
      check(!g.venues.some(v=>v.node===op.id),'Unassign the venue first');
      check(g.edges.filter(e=>[e.from,e.to].includes(op.id)).length<=1,'Remove dependent edges first');
      g.nodes=g.nodes.filter(n=>n.id!==op.id);
      g.edges=g.edges.filter(e=>e.from!==op.id && e.to!==op.id);
      break;
    }
    case 'link': link(op.from,op.to); break;
    case 'bend':
    case 'unlink': {
      const i=g.edges.findIndex(e=>e.from===op.from && e.to===op.to);
      check(i>=0,'Select an existing edge');
      if (op.type==='unlink') g.edges.splice(i,1);
      else {
        const e=g.edges[i];
        check(Array.isArray(op.via) && op.via.length<=30 && op.via.every(point),'Invalid intermediate points');
        e.coords=[e.coords[0],...op.via,e.coords.at(-1)];
      }
      break;
    }
    case 'venue': {
      const v=g.venues.find(v=>v.id===op.id);
      check(v,'Unknown venue');
      check(typeof op.label==='string' && op.label.length<=100 && !/[<>\x00-\x1f]/.test(op.label),'Use a short plain-text map label');
      Object.assign(v,{node:op.node,zone:op.zone,label:op.label.trim()});
      break;
    }
    default: check(false,'Unknown edit');
  }
  validate(g);
  return g;
}
module.exports={validate,edit};
