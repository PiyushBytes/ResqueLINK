import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'; 
import 'leaflet/dist/leaflet.css';
import './MapSection.css';

const MapSection = ({ emergencies }) => {
  return (
    <div className="map-section">
      <div className="map-container-header">
        <h2>Live <span className="logo-red">Emergency</span> Map</h2>
        <p>Verified SOS requests and resource locations in your area.</p>
      </div>

      <div className="map-wrapper">
        <MapContainer center={[22.5726, 88.3639]} zoom={12} scrollWheelZoom={false}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {emergencies.map((item) => (
            <Marker key={item.id} position={item.position}>
              <Popup>
                <strong>{item.type} Alert</strong> <br />
                Status: {item.intensity}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

export default MapSection;