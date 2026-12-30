// Only exact canonical keys or unambiguous normalized names are accepted.
function normalize(value) {
  return String(value ?? '').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,'');
}
export function resolveVenue(venues, params) {
  for (const key of ['venue','location','event']) {
    if (params.getAll(key).length>1) throw Error('Repeated destination parameter.');
  }
  const raw=params.get('venue');
  const name=params.get('location');
  const event=params.get('event');
  if (event!==null && (!/^[1-9]\d{0,8}$/.test(event) || !raw)) throw Error('Invalid event link.');
  if (name!==null && (!normalize(name) || name.length>200 || /[\u0000-\u001f\ufffd]/.test(name)))
    throw Error('Invalid location.');
  if (raw!==null && !/^b[1-9]\d?$/i.test(raw)) throw Error('Invalid venue ID.');
  if (raw===null && name===null) return null;
  const matches=venues.filter(v=> (raw===null || v.id===raw.toUpperCase()) &&
    (name===null || [v.building_name,v.label,...v.aliases].some(n=>normalize(n)===normalize(name))));
  if (matches.length!==1) throw Error(matches.length?'Ambiguous location. Choose a building ID.':'No matching venue. Check the event location.');
  return matches[0];
}
