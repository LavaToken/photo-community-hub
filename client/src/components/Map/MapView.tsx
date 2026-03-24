import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { LocationMarker } from './LocationMarker';
import type { Location, LatLng } from '../../types';
import styles from './MapView.module.css';

// Fix Leaflet's broken default icon paths when bundled with Vite
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface Props {
  locations: Location[];
  center?: LatLng;
  zoom?: number;
  onLocationSelect?: (location: Location) => void;
  selectedLocationId?: string;
  userPosition?: LatLng | null;
}

function RecenterControl({ center }: { center: LatLng }) {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom(), { animate: true });
  }, [center, map]);
  return null;
}

export function MapView({
  locations,
  center = { lat: 40.7128, lng: -74.006 },
  zoom = 13,
  onLocationSelect,
  selectedLocationId,
  userPosition,
}: Props) {
  const mapRef = useRef<L.Map | null>(null);

  return (
    <div className={styles.mapWrapper}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        className={styles.map}
        ref={mapRef}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {locations.map((loc) => (
          <LocationMarker
            key={loc.id}
            location={loc}
            isSelected={loc.id === selectedLocationId}
            onSelect={onLocationSelect}
          />
        ))}

        {userPosition && (
          <RecenterControl center={userPosition} />
        )}
      </MapContainer>
    </div>
  );
}
