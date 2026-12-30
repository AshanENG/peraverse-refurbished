import { eventsBase } from "../../services";
import L from "leaflet";
import io, { Socket } from "socket.io-client";


let map, socket, routeLayer, svgReady;
export function whenReady() {return svgReady}
export function disposeMap() {
  socket?.disconnect();
  map?.remove();
  map=null;
  userMarker=null;
  prevBuildingId=null;
}
export function reveal(svg) {
  const element=map?.getContainer().querySelector('#'+svg);
  if (!element) throw Error('This venue has no matching map outline.');
  highlightSelectedBuilding(svg);
  const box=element.getBoundingClientRect();
  const rect=map.getContainer().getBoundingClientRect();
  const point=map.containerPointToLatLng([box.left+box.width/2-rect.left,box.top+box.height/2-rect.top]);
  map.setView(point,19,{animate:false});
  map.panBy([0,Math.round(map.getSize().y*.09)],{animate:false});
}
export function directions(payload,done) {
  const client=socket;
  let active=true;
  function send(){
    client.timeout(8000).emit('position-update',payload,(err,result)=>{
      if(active) clearTimeout(timer);
      if(active) done(err?{error:'Route request timed out.'}:result);
    });
  }
  const timer=setTimeout(()=>{
    if(active){active=false; client.off('connect',send); done({error:'Local routing server unavailable.'});}
  },12000);
  if(client.connected)send();
  else {client.once('connect',send);client.connect();}
  return ()=>{active=false;clearTimeout(timer);client.off('connect',send)};
}
const API = eventsBase;

let userPosition;
let userMarkerLayer;
function setUserPosition(latLng) {
  userPosition = latLng
  console.log(`user position set to: ${userPosition[0]}, ${userPosition[1]}`)
  gpsListners.forEach((listener) => listener(userPosition))
}

function getUserPosition() {
  return userPosition;
}

let prevBuildingId = null;

function buildingClick(id) {
  // Inline SVG handlers fire before Leaflet suppresses the click following a pan.
  if (map?.dragging?.moved()) return;
  console.log("Building clicked:", id);
  highlightSelectedBuilding(id);
  if (buildingClickListner.length === 0) {
    console.warn("No building click listeners registered.");
    return
  }
  buildingClickListner.forEach(fn => fn(id));
}

function highlightSelectedBuilding(bid) {
  if (prevBuildingId) {
    setBuildingAccent(prevBuildingId, "assigned");
  }
  prevBuildingId = bid;
  if (bid) setBuildingAccent(bid, "clicked");
}


window.buildingClick = buildingClick;

function initWebSocket() {
  socket?.disconnect();
  socket = io(API);
}

function initMap(map_div) {
  const southWest = L.latLng(7.252000, 80.590249);
  const northEast = L.latLng(7.255500, 80.593809);
  const bounds = L.latLngBounds(southWest, northEast);

  const MsouthWest = L.latLng(7.251000, 80.589249);
  const MnorthEast = L.latLng(7.256500, 80.594809);
  const mapB = L.latLngBounds(MsouthWest, MnorthEast);

  map = L.map(map_div, {
    maxZoom: 22,
    zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 100,
    minZoom: 17,
    maxBounds: mapB,
    maxBoundsViscosity: 1.0,
    zoomControl: false,
  }).setView([7.253750, 80.592028], 18);

  // Create custom panes
  map.createPane('routePane');
  routeLayer = L.layerGroup().addTo(map);
  map.getPane('routePane').style.zIndex = 650;

  userMarkerLayer = L.layerGroup().addTo(map);



  // Load SVG overlay
  const instance=map;
  svgReady=fetch(`${API}/map`,{signal:AbortSignal.timeout(10000)})
    .then(res => {if(!res.ok) throw Error('Map unavailable');return res.text()})
    .then(svgText => {
      if(instance!==map)return false;
      const parser = new DOMParser();
      const svgDoc = parser.parseFromString(svgText, "image/svg+xml");
      const svgElement = svgDoc.documentElement;
      if(svgElement.localName!=="svg")throw Error("Invalid map");
      L.svgOverlay(svgElement, bounds).addTo(map);
      // fitBounds can fire zoomend before the asynchronous SVG has arrived.
      function updateLabels() {
        const zoom = map.getZoom();
        for (const [group, visible] of [
          ['icons', zoom <= 18],
          ['building_name_big', zoom > 18],
          ['building_name_small', zoom > 19],
        ]) {
          const layer = svgElement.querySelector(`#_x3C_${group}_x3E_`);
          layer?.classList.toggle('st6', visible);
          layer?.classList.toggle('st5', !visible);
        }
      }
      updateLabels();
      map.on('zoomend', updateLabels);
      return true;
    
    })
    .catch(()=>false);

  map.fitBounds(mapB);

  initWebSocket();

}




function drawRoute(result) {
  routeLayer?.clearLayers();
  if (!result?.routeCoords?.length) return;
  const pane = 'routePane';
  L.circleMarker(result.snappedAt, { radius: 8, color: 'orange', pane })
    .addTo(routeLayer).bindTooltip('Snapped');
  L.polyline(result.routeCoords, { color: '#254E6A', weight: 5, pane }).addTo(routeLayer);
  L.circleMarker(result.routeCoords.at(-1), { radius: 7, color: '#254E6A', pane })
    .addTo(routeLayer).bindTooltip('end');
  map.invalidateSize();
  // The floating search field overlaps the fixed map, especially on narrow screens.
  const field = [...document.querySelectorAll('.map-search-input')].find(el=>el.getClientRects().length);
  const bottom = field?.getBoundingClientRect().bottom ?? 0;
  const top = Math.max(165, Math.ceil(bottom - map.getContainer().getBoundingClientRect().top) + 32);
  map.fitBounds(result.routeCoords,{paddingTopLeft:[32,top],paddingBottomRight:[36,88],maxZoom:20,animate:false});
}

let userMarker = null;

function drawMarker(latLng) {
  if(userMarker){
    userMarker.remove();
    userMarker = null;
  }
  if(latLng){
    const svgIcon = L.divIcon({
      html: `
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 18 32">
          <path fill="#264f6b" d="M15.85,14.46,8.9,23.14,2,14.46a8.9,8.9,0,1,1,13.9,0Z"/>
          <circle fill="#faf9f4" cx="8.9" cy="8.9" r="3.75"/>
        </svg>
      `,
      className: "custom-svg-marker",        // prevents Leaflet default styles
      iconSize: [32, 32],   // fixed size (doesn't scale with zoom)
      iconAnchor: [16, 32], // bottom center = marker tip
    });
    
    // Add marker
    userMarker = L.marker(latLng, { icon: svgIcon }).addTo(userMarkerLayer).bindTooltip('You are here');
    
  }
}

function setBuildingAccent(buildingId ,accent) {
  let cls = "";
  switch(accent) {
    case "unassigned":
      cls = "st1";
      break;
    case "assigned":
      cls = "st13";
      break;
    case "clicked":
      cls = "st0";
      break;
    default:
      console.warn(`Unknown accent type: ${accent}`);
      return;
  }
  const building = /^b[0-9]+[A-Z]?$/.test(buildingId) && document.getElementById(buildingId);
if (building) {
  building.classList.remove("st1", "st13", "st0"); // remove previous accent classes
  building.classList.add(cls);
} else {
  console.warn("Building not found:", buildingId);
}

}



let buildingClickListner = [];

// Add a listener and return a function to remove it
function addBuildingClickListner(listener) {
  buildingClickListner.push(listener);
  console.log("Added building click listener. Total:", buildingClickListner.length);

  // Return an "unsubscribe" function
  return () => {
    removeBuildingClickListner(listener);
  };
}

function removeBuildingClickListner(listener) {
  const index = buildingClickListner.indexOf(listener);
  if (index !== -1) {
    buildingClickListner.splice(index, 1);
  }
}

let gpsListners = [];
function addGpsListner(listener) {
  gpsListners.push(listener);
  return () => {
    removeGpsListner(listener);
  };
}

function removeGpsListner(listener) {
  const index=gpsListners.indexOf(listener);
  if(index!==-1)gpsListners.splice(index,1);
}

let watchId;
function startGPS() {
  if (import.meta.env.VITE_DEVICE_GPS !== 'true') {
    setUserPosition([7.252310, 80.592530]);
    return;
  }
  if (navigator.geolocation) {
    // Watch position continuously
    watchId = navigator.geolocation.watchPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        console.log(`Updated location: ${lat}, ${lng}`);
        setUserPosition([lat, lng]); // update state -> rerender
      },
      (error) => {
        console.error(error);
        // fallback
        setUserPosition([7.252310, 80.592530]);
      },
      {
        enableHighAccuracy: true,  // better accuracy
        maximumAge: 0,             // don’t use cached
        timeout: 5000              // fail after 5s
      }
    );

  }
}

function sendMessage(type, data) {
  socket.emit(type, data);
}

function addMessageListner(type, listner) {
  socket.on(type, listner);
  return () => {
    socket.off(type, listner); // cleanup on unmount
    console.log(`Removed message listener for type: ${type}`);
  };
}

function stopGps() {
  if (watchId != null) navigator.geolocation.clearWatch(watchId);
  console.log("GPS tracking stopped.");
}

function focus(latLng) {
  map.setView(latLng, map.getZoom(), { animate: true, duration: 1.0 });
  
}

export {
  map, 
  initMap, 
  setUserPosition, 
  getUserPosition, 

  drawRoute, 
  addBuildingClickListner, 
  addGpsListner, 
  startGPS, 
  stopGps, 
  drawMarker, 
  addMessageListner, 
  sendMessage,
  setBuildingAccent,
  focus,
  highlightSelectedBuilding
};





