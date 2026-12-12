import { useState, useRef } from 'react';
import { MapPin, Navigation, Flag } from 'lucide-react';
import { suggest, getCoords } from '../../lib/places.js';

export default function TripForm({ onSubmit, loading, initialValues }) {
  const [pickup, setPickup] = useState(initialValues?.pickup||'');
  const [drop,   setDrop]   = useState(initialValues?.drop||'');
  const [pErr,   setPErr]   = useState('');
  const [dErr,   setDErr]   = useState('');
  const [geoMsg, setGeoMsg] = useState('');
  const [pSug,   setPSug]   = useState([]);
  const [dSug,   setDSug]   = useState([]);
  const geoTimer = useRef(null);

  function handlePickupChange(v) { setPickup(v); setPErr(''); setPSug(suggest(v)); }
  function handleDropChange(v)   { setDrop(v);   setDErr(''); setDSug(suggest(v)); }

  function handleGeo() {
    if (!navigator.geolocation) return setGeoMsg('Geolocation not supported.');
    setGeoMsg('Requesting location…');
    geoTimer.current = setTimeout(() => setGeoMsg('Location timed out. Please type your pickup.'), 10000);
    navigator.geolocation.getCurrentPosition(
      pos => { clearTimeout(geoTimer.current); setPickup(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}, Bengaluru`); setGeoMsg(''); },
      ()  => { clearTimeout(geoTimer.current); setGeoMsg('Location denied. Please type your pickup.'); },
      { timeout:10000 }
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    let valid = true;
    if (!pickup.trim()) { setPErr('Pickup is required'); valid=false; }
    if (!drop.trim())   { setDErr('Drop is required');   valid=false; }
    if (!valid) return;
    const pc = getCoords(pickup), dc = getCoords(drop);
    onSubmit({ pickupAddress:pickup, dropAddress:drop, pickupLat:pc.lat, pickupLng:pc.lng, dropLat:dc.lat, dropLng:dc.lng });
  }

  const InputGroup = ({ icon: Icon, label, value, onChange, suggestions, error, id, children }) => (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">{label}</label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><Icon size={16}/></div>
          <input id={id} className="input-field pl-9" value={value} onChange={e=>onChange(e.target.value)}
            placeholder={`Enter ${label.toLowerCase()} location`} list={`${id}-list`} autoComplete="off"
            aria-invalid={!!error} aria-describedby={error?`${id}-err`:undefined} />
          <datalist id={`${id}-list`}>{suggestions.map(s=><option key={s} value={s}/>)}</datalist>
        </div>
        {children}
      </div>
      {error && <p id={`${id}-err`} className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <InputGroup icon={MapPin} label="Pickup" value={pickup} onChange={handlePickupChange} suggestions={pSug} error={pErr} id="pickup">
        <button type="button" onClick={handleGeo} className="btn-secondary px-3 min-w-[44px] flex-shrink-0" aria-label="Use my location" title="Use my location">
          <Navigation size={16}/>
        </button>
      </InputGroup>
      {geoMsg && <p className="text-xs text-gray-500 dark:text-gray-400 -mt-2">{geoMsg}</p>}

      <InputGroup icon={Flag} label="Drop" value={drop} onChange={handleDropChange} suggestions={dSug} error={dErr} id="drop"/>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? 'Comparing…' : 'Compare Rides'}
      </button>
    </form>
  );
}
