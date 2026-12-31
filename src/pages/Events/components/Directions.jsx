import {Link} from 'react-router-dom';

export default function Directions({event}) {
  const id=event.building_id;
  const location=event.location?.trim();
  if (!id && !location) return <span>Venue unavailable</span>;
  const query=id ? {venue:id,event:String(event.event_id)} : {location};
  return <Link to={'/map?'+new URLSearchParams(query)}
    className="inline-flex items-center px-3 py-2 mt-2 rounded-lg bg-blue-700 text-white font-semibold"
    aria-label={'Navigate to '+(location||id)} onClick={e=>e.stopPropagation()}>
    Navigate
  </Link>;
}
