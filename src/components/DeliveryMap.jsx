import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icons for Vite/React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const driverIcon = L.divIcon({
  html: `<div style="
    background: #f97316;
    width: 36px; height: 36px;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
    border: 3px solid white;
    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    display: flex; align-items: center; justify-content: center;
  "><span style="transform: rotate(45deg); font-size: 16px; display: block; margin-top: 2px; margin-left: 2px;">🛵</span></div>`,
  className: "",
  iconSize: [36, 36],
  iconAnchor: [18, 36],
});

const destinationIcon = L.divIcon({
  html: `<div style="
    background: #22c55e;
    width: 32px; height: 32px;
    border-radius: 50%;
    border: 3px solid white;
    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    display: flex; align-items: center; justify-content: center;
    font-size: 14px;
  ">🏠</div>`,
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const restaurantIcon = L.divIcon({
  html: `<div style="
    background: #3b82f6;
    width: 32px; height: 32px;
    border-radius: 50%;
    border: 3px solid white;
    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    display: flex; align-items: center; justify-content: center;
    font-size: 14px;
  ">🍽️</div>`,
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, []);
  return null;
}

export default function DeliveryMap({ driverPos, restaurantPos, destinationPos }) {
  const center = driverPos || restaurantPos || [40.7128, -74.006];
  const routePoints = [restaurantPos, driverPos, destinationPos].filter(Boolean);

  return (
    <div className="w-full h-72 rounded-xl overflow-hidden border border-border shadow-sm">
      <MapContainer
        center={center}
        zoom={14}
        style={{ width: "100%", height: "100%" }}
        zoomControl={true}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds positions={routePoints} />

        {restaurantPos && (
          <Marker position={restaurantPos} icon={restaurantIcon}>
            <Popup>🍽️ Restaurant</Popup>
          </Marker>
        )}
        {destinationPos && (
          <Marker position={destinationPos} icon={destinationIcon}>
            <Popup>🏠 Your location</Popup>
          </Marker>
        )}
        {driverPos && (
          <Marker position={driverPos} icon={driverIcon}>
            <Popup>🛵 Your driver is on the way!</Popup>
          </Marker>
        )}
        {routePoints.length >= 2 && (
          <Polyline
            positions={[restaurantPos, destinationPos].filter(Boolean)}
            color="#f97316"
            weight={3}
            dashArray="8 6"
            opacity={0.5}
          />
        )}
      </MapContainer>
    </div>
  );
}