import model from '../backend/navigation/model.js';
import {resolveVenue} from '../src/pages/Maps/resolveVenue.js';
import {readFileSync} from 'node:fs';
const seed=JSON.parse(readFileSync(new URL('../backend/navigation/seed.json',import.meta.url),'utf8'));
const out=console.log;
const {edit,validate}=model;
function check(ok,title) {
  if(!ok) throw Error(title);
  out('PASS '+title);
}
function reject(fn,title) {
  try { fn() } catch(e) {
    if(e.status===422 || /^(Invalid|Repeated|Ambiguous|No matching)/.test(e.message)) return check(true,title);
    throw e;
  }
  throw Error(title);
}
const original=JSON.stringify(seed);
const {connected,isolated}=validate(seed);
check(seed.nodes.length===98 && seed.edges.length===105 && connected===95 && isolated.join()==='89,90,91','G01 graph integrity');
const venues=seed.venues;
check(venues.filter(v=>v.node!==null).length===23,'G02 connected assignments');
for(const [id,node] of [['B10',95],['B2',38],['B16',81],['B20',92]]) {
  check(venues.find(v=>v.id===id)?.node===node,'G03 '+id);
}
function resolve(fields) {
  const getAll=k=>fields[k]===undefined?[]:[].concat(fields[k]);
  return resolveVenue(venues,{getAll,get:k=>getAll(k)[0]??null});
}
check(resolve({venue:'b20',event:'1'}).svg==='b20','V01 stable ID');
check(resolve({location:' Computer - Engineering! '}).id==='B20','V02 normalized alias');
check(resolve({})===null && resolve({venue:'B17'}).node===null,'V03 missing and unmapped');
for(const [i,q] of [{venue:'B99'},{venue:['B20','B2']},{event:'1'},{location:'!'},{venue:'B20',location:'Workshop'},{venue:'B20',event:'0'}].entries())
  reject(()=>resolve(q),'V04 invalid '+i);
const conflict=venues.map(v=>({...v,label:'Hall'}));
reject(()=>resolveVenue(conflict,{getAll:()=>[],get:k=>k==='location'?'Hall':null}),'V05 ambiguous');
const g=edit(seed,{type:'add',from:0,lat:7.253123,lng:80.591111});
check(g.nodes.length===99 && g.edges.length===106,'N01 add');
let h=edit(g,{type:'move',id:98,lat:7.253124,lng:80.591112});
check(h.edges.at(-1).coords.at(-1)[0]===7.253124,'N02 move updates geometry');
const edge={from:98,to:1};
h=edit(h,{...edge,type:'link'});
h=edit(h,{...edge,type:'bend',via:[[7.253,80.591]]});
check(h.edges.at(-1).coords.length===3,'N03 link and bend');
reject(()=>edit(h,{type:'remove',id:98}),'N04 dependent node');
h=edit(h,{...edge,type:'unlink'});
reject(()=>edit(h,{type:'unlink',from:0,to:98}),'N05 disconnect');
check(JSON.stringify(edit(h,{type:'remove',id:98}))===original,'N06 unlink and remove');
for(const [i,op] of [{type:'remove',id:92},{type:'move',id:92,lat:0,lng:0},{type:'link',from:0,to:0},{type:'link',from:0,to:999},{...seed.edges[0],type:'link'}].entries())
  reject(()=>edit(seed,op),'N07 invalid '+i);
const assign=node=>({type:'venue',node,id:'B20',label:'Test',zone:1});
const changed=edit(seed,assign(93));
check(changed.venues.find(v=>v.id==='B20').node===93,'B01 reassign');
check(edit(changed,assign(null)).venues.find(v=>v.id==='B20').node===null,'B02 unassign');
for(const n of [38,89,999]) reject(()=>edit(seed,assign(n)),'B03 reject '+n);
check(original===JSON.stringify(seed),'B04 fixture intact');
