import {useEffect,useRef,useState} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {io} from 'socket.io-client';
import {eventsBase} from '../../services';
import {api} from '../../demo';
import './Navigation.css';

const origin=[7.252310,80.592530];
const bounds=[[7.252000,80.590249],[7.255500,80.593809]];
const locationOf=n=>[n.lat,n.lng];
const round=p=>({lat:+p.lat.toFixed(6),lng:+p.lng.toFixed(6)});

function Campus({graph,selected,choose,point,setPoint,visible,line,edge,chooseEdge}){
  const host=useRef(null), map=useRef(null), marker=useRef(null);
  const [problem,warn]=useState('');
  useEffect(()=>{
    const m=L.map(host.current,{zoomSnap:.25,maxZoom:22,minZoom:16}).fitBounds(bounds);
    map.current=m;
    const observer=new ResizeObserver(()=>m.invalidateSize());
    observer.observe(host.current);
    const abort=new AbortController();
    fetch(eventsBase+'/map',{signal:abort.signal}).then(response=>{
      if(!response.ok) throw Error();
      return response.text();
    }).then(source=>{
      if(abort.signal.aborted)return;
      const svg=new DOMParser().parseFromString(source,'image/svg+xml').documentElement;
      if(svg.localName!=='svg')throw Error();
      const background=m.createPane('campus-background');
      background.style.zIndex='350';
      background.style.pointerEvents='none';
      L.svgOverlay(svg,bounds,{opacity:.72,pane:'campus-background'}).addTo(m);
    }).catch(()=>{if(!abort.signal.aborted)warn('Campus overlay unavailable. Check 3036 and reload.')});
    m.on('click',e=>setPoint(round(e.latlng)));
    const pin=L.marker(origin,{draggable:true,title:'Inspection point',icon:L.divIcon({
      html:'<span style="display:block;background:#7c3aed;border:3px solid white;border-radius:50%;width:18px;height:18px;box-shadow:0 0 0 2px #5b21b6"></span>',
      iconSize:[18,18],className:'coordinate-pin'
    })}).addTo(m);
    marker.current=pin;
    pin.on('dragend',()=>setPoint(round(pin.getLatLng())));
    return ()=>{abort.abort();observer.disconnect();m.remove()};
  },[setPoint]);
  useEffect(()=>{if([point.lat,point.lng].every(Number.isFinite))marker.current.setLatLng(locationOf(point))},[point]);
  useEffect(()=>{
    const layer=L.layerGroup().addTo(map.current);
    const connected=new Set();
    graph.edges.forEach(e=>{
      connected.add(e.from);connected.add(e.to);
      const active=e===edge;
      if(visible.edges)L.polyline(e.coords,{color:active?'#e45309':'#2563eb',weight:active?6:3,bubblingMouseEvents:false})
       .bindTooltip(e.from+' ↔ '+e.to).on('click',()=>chooseEdge(e)).addTo(layer);
    });
    if(line)L.polyline(line,{color:'#be185d',weight:7,interactive:false}).addTo(layer);
    if(visible.nodes)for(const n of graph.nodes){
      const color=selected===n.id?'#f97316':connected.has(n.id)?'#047857':'#be123c';
      L.circleMarker(locationOf(n),{color:'white',weight:1,radius:selected===n.id?8:5,fillColor:color,fillOpacity:1,bubblingMouseEvents:false})
       .bindTooltip(String(n.id),{permanent:visible.ids,direction:'top',offset:[0,-4],className:'graph-number'})
       .on('click',()=>choose(n)).addTo(layer);
    }
    return ()=>layer.remove();
  },[graph,selected,visible,line,edge,choose,chooseEdge]);
  useEffect(()=>{if(line)map.current.fitBounds(line,{padding:[30,30],maxZoom:20})},[line]);
  return <div>{problem&&<p role="alert">{problem}</p>}<div ref={host} className="campus-graph" aria-label="Campus navigation graph"/></div>;
}

export default function Navigation(){
  const [graph,setGraph]=useState(null),[buildings,setBuildings]=useState([]);
  const [message,say]=useState('Loading navigation…'),[busy,setBusy]=useState(false);
  const [selected,setSelected]=useState(0),[target,setTarget]=useState(1);
  const [point,setPoint]=useState({lat:origin[0],lng:origin[1]});
  const [visible,show]=useState({nodes:true,edges:true,ids:false});
  const [venue,selectVenue]=useState('B20'),[tab,mode]=useState('nodes');
  const [line,route]=useState(null),[via,setVia]=useState('[]');
  const socket=useRef(null);
  async function reload(){
    setBusy(true);route(null);
    try{
      const [g,b]=await Promise.all([api('navigation'),api('buildings')]);
      setGraph(g);setBuildings(b);say('Loaded saved revision '+g.version);
    }catch(e){setGraph(null);say(e.message)}
    finally{setBusy(false)}
  }
  useEffect(()=>{reload();return ()=>socket.current?.disconnect()},[]);
  const node=graph?.nodes.find(n=>n.id===selected);
  const edge=graph?.edges.find(e=>e.from===selected&&e.to===target);
  const site=graph?.venues.find(v=>v.id===venue);
  useEffect(()=>{setVia(JSON.stringify(edge?.coords.slice(1,-1)||[]))},[edge]);
  function choose(n){
    setSelected(n.id); setPoint(round(n));route(null);
  }
  function chooseEdge(e){setSelected(e.from);setTarget(e.to);mode('edges');route(null)}
  async function save(op,confirmText){
    if(busy || (confirmText&&!confirm(confirmText)))return;
    setBusy(true);route(null);
    try{
      const g=await api('navigation','PUT',{...op,version:graph.version});
      setGraph(g);say('Saved revision '+g.version);
      if(op.type==='add')choose(g.nodes.at(-1));
      if(op.type==='remove')choose(g.nodes[0]);
    }catch(e){
      say(e.message);
      if(e.message.includes('Sign in')||e.message.includes('Session'))setGraph(null);
    }finally{setBusy(false)}
  }
  function test(){
    route(null);setBusy(true);
    const client=io(eventsBase,{forceNew:true,reconnection:false});
    socket.current=client;
    client.timeout(10000).emit('position-update',{venue,coords:origin},(error,result)=>{
      client.disconnect();setBusy(false);
      if(error||!result?.route)return say(result?.error||'No route response. Check the events service.');
      route(result.route.routeCoords);
      say('Simulated route to '+venue+' · node '+result.route.path.at(-1));
    });
  }
  function nudge(e){
    const moves={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowDown:[-1,0],ArrowUp:[1,0]};
    if(!moves[e.key])return;
    e.preventDefault();
    const [lat,lng]=moves[e.key];
    setPoint(p=>round({lat:p.lat+lat/1e6,lng:p.lng+lng/1e6}));
  }
  const name=id=>buildings.find(b=>b.building_id===id)?.building_name;
  const options=graph?.nodes.map(n=><option key={n.id} value={n.id}>{n.id}</option>);
  return <section className="pv-panel navigation-panel">
    <h2>Navigation management</h2>
    <p>Private demo · Simulated origin · Saved changes affect visitor routes</p>
    <div className="pv-actions">
      <button disabled={busy} onClick={reload}>Reload graph</button>
      {graph&&<strong>Revision {graph.version} · {graph.nodes.length} nodes · {graph.edges.length} edges</strong>}
      <span role="status">{message}</span>
    </div>
    {graph&&<div className="navigation-layout">
      <div>
        <Campus {...{graph,selected,choose,point,setPoint,visible,line,edge,chooseEdge}}/>
        <div className="pv-actions">{Object.keys(visible).map(key=><label key={key} className="flex gap-2">
          <input type="checkbox" checked={visible[key]} onChange={()=>show({...visible,[key]:!visible[key]})}/>{key==='ids'?'IDs':key}
        </label>)}</div>
        <p>Green connected · Red isolated · Orange selected · Purple inspection point</p>
        <button onKeyDown={nudge} type="button">Focus here and use arrow keys to move the point</button>
      </div>
      <fieldset disabled={busy}>
        <div className="pv-actions">{['nodes','edges','buildings'].map(k=><button key={k} aria-pressed={tab===k} onClick={()=>mode(k)}>{k==='buildings'?'Building editor':k==='edges'?'Edges':'Nodes'}</button>)}</div>
        {tab!=='buildings'&&<>
          <label>Selected node<select value={selected} onChange={e=>choose(graph.nodes.find(n=>n.id===Number(e.target.value)))}>{options}</select></label>
          <p>{node?.lat}, {node?.lng} · Connections {graph.edges.filter(e=>e.from===selected||e.to===selected).map(e=>e.from===selected?e.to:e.from).join(', ')||'none'}</p>
          <p>Assigned to {graph.venues.find(v=>v.node===selected)?.id||'no venue'}</p>
        </>}
        {tab==='nodes'&&<>
          <p>Drag the purple marker or click the map to inspect coordinates.</p>
          {['lat','lng'].map(k=><label key={k}>{k==='lat'?'Latitude':'Longitude'}<input type="number" step="0.000001" value={point[k]} onChange={e=>setPoint({...point,[k]:e.target.value===''?'':Number(e.target.value)})}/></label>)}
          <div className="pv-actions">
            <button onClick={()=>save({type:'add',from:selected,...point})}>Add connected node</button>
            <button onClick={()=>save({type:'move',id:selected,...point},'Move node and update attached geometry?')}>Move selected</button>
            <button className="danger" onClick={()=>save({type:'remove',id:selected},'Delete node and its remaining link?')}>Delete node</button>
          </div>
        </>}
        {tab==='edges'&&<>
          <label>Second node<select value={target} onChange={e=>setTarget(Number(e.target.value))}>{options}</select></label>
          <p>Click an existing line to load its stored direction and geometry.</p>
          {edge?<><label>Intermediate points [lat, lng]<textarea value={via} onChange={e=>setVia(e.target.value)}/></label>
            <div className="pv-actions"><button onClick={()=>{try{save({type:'bend',from:selected,to:target,via:JSON.parse(via)},'Replace intermediate points?')}catch{say('Enter a JSON array of coordinate pairs.')}}}>Save geometry</button>
            <button className="danger" onClick={()=>save({type:'unlink',from:selected,to:target},'Remove this connection?')}>Delete edge</button></div></>
            :<button onClick={()=>save({type:'link',from:selected,to:target})}>Connect nodes</button>}
        </>}
        {tab==='buildings'&&site&&<>
          <label>Venue<select value={venue} onChange={e=>{selectVenue(e.target.value);route(null)}}>{graph.venues.map(v=><option key={v.id} value={v.id}>{v.id} · {name(v.id)}</option>)}</select></label>
          <p>{site.id} → {site.svg} → {site.node??'unassigned'}</p>
          <form key={venue+'-'+graph.version} onSubmit={e=>{
            e.preventDefault();
            const values=Object.fromEntries(new FormData(e.currentTarget));
            save({type:'venue',id:venue,node:values.node===''?null:Number(values.node),label:values.label,zone:values.zone===''?null:Number(values.zone)},'Save this building mapping for visitors?');
          }}>
            <label>Destination node<select name="node" defaultValue={site.node??''}><option value="">Unassigned</option>{options}</select></label>
            <label>Map label<input name="label" defaultValue={site.label||''} maxLength={100}/></label>
            <label>Map zone<input name="zone" type="number" min="1" max="7" defaultValue={site.zone??''}/></label>
            <div className="pv-actions"><button>Save assignment</button></div>
          </form>
          <button disabled={site.node===null} onClick={test}>Test saved route</button>
          <p><a href={'/map?venue='+venue}>View visitor destination</a></p>
        </>}
      </fieldset>
    </div>}
  </section>
}
