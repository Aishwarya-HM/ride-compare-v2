import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
import L from 'leaflet';

// Fix default icon path broken by bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const greenIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize:[25,41], iconAnchor:[12,41], popupAnchor:[1,-34],
});

export default function RouteMap({ pickup, drop }) {
  if (!pickup || !drop) {
    return (
      <div className="h-full w-full rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
        <p className="text-sm text-gray-400">Enter pickup and drop to see the route</p>
      </div>
    );
  }

  const center = [(pickup.lat + drop.lat)/2, (pickup.lng + drop.lng)/2];
  const positions = [[pickup.lat,pickup.lng],[drop.lat,drop.lng]];

  return (
    <MapContainer center={center} zoom={12} className="h-full w-full rounded-xl" aria-label="Route map">
      <TileLayer
        attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[pickup.lat,pickup.lng]} icon={greenIcon}><Popup>Pickup</Popup></Marker>
      <Marker position={[drop.lat,drop.lng]}><Popup>Drop</Popup></Marker>
      <Polyline positions={positions} color="#4f46e5" weight={4} opacity={0.7} dashArray="8,8"/>
    </MapContainer>
  );
}
