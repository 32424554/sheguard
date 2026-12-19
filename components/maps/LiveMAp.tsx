'use client';

import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Coordinates } from '@/types';
import { formatCoordinates, getTimeAgo } from '@/lib/utils';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons
const createCustomIcon = (color: string) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        width: 30px;
        height: 30px;
        background: ${color};
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 10px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: 12px;
          height: 12px;
          background: white;
          border-radius: 50%;
        "></div>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
};

const userIcon = createCustomIcon('#ec4899');
const emergencyIcon = createCustomIcon('#ef4444');
const policeIcon = createCustomIcon('#3b82f6');
const hospitalIcon = createCustomIcon('#10b981');

interface LiveMapProps {
  center: [number, number];
  zoom?: number;
  userLocation?: Coordinates | null;
  emergencyLocation?: Coordinates | null;
  nearbyPlaces?: Array<{
    id: string;
    name: string;
    type: string;
    latitude: number;
    longitude: number;
  }>;
  showAccuracy?: boolean;
  className?: string;
}

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function LiveMap({
  center,
  zoom = 15,
  userLocation,
  emergencyLocation,
  nearbyPlaces = [],
  showAccuracy = true,
  className = 'h-[400px] w-full',
}: LiveMapProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <div className={`${className} bg-gray-100 rounded-2xl flex items-center justify-center`}>
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className={`${className} rounded-2xl overflow-hidden shadow-soft`}>
      <MapContainer
        center={center}
        zoom={zoom}
        className="h-full w-full"
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapUpdater center={center} />

        {/* User location marker */}
        {userLocation && (
          <>
            <Marker
              position={[userLocation.latitude, userLocation.longitude]}
              icon={userIcon}
            >
              <Popup>
                <div className="text-center">
                  <p className="font-semibold text-blush-600">Your Location</p>
                  <p className="text-xs text-gray-600">
                    {formatCoordinates(userLocation.latitude, userLocation.longitude)}
                  </p>
                </div>
              </Popup>
            </Marker>

            {/* Accuracy circle */}
            {showAccuracy && userLocation.accuracy && (
              <Circle
                center={[userLocation.latitude, userLocation.longitude]}
                radius={userLocation.accuracy}
                pathOptions={{
                  color: '#ec4899',
                  fillColor: '#ec4899',
                  fillOpacity: 0.1,
                  weight: 1,
                }}
              />
            )}
          </>
        )}

        {/* Emergency location marker */}
        {emergencyLocation && (
          <Marker
            position={[emergencyLocation.latitude, emergencyLocation.longitude]}
            icon={emergencyIcon}
          >
            <Popup>
              <div className="text-center">
                <p className="font-semibold text-red-600">Emergency Location</p>
                <p className="text-xs text-gray-600">
                  {formatCoordinates(emergencyLocation.latitude, emergencyLocation.longitude)}
                </p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Nearby places markers */}
        {nearbyPlaces.map((place) => (
          <Marker
            key={place.id}
            position={[place.latitude, place.longitude]}
            icon={place.type === 'police' ? policeIcon : hospitalIcon}
          >
            <Popup>
              <div className="text-center">
                <p className="font-semibold">{place.name}</p>
                <p className="text-xs text-gray-600 capitalize">{place.type}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
