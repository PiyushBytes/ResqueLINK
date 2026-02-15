import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'; 
import 'leaflet/dist/leaflet.css';
import { divIcon } from 'leaflet';
import HeatmapLayer from './HeatmapLayer';
import RoutingMachine from './RoutingMachine';
import OfflineMapControl from './OfflineMapControl';
import { MapPin, Navigation, ShieldAlert, Thermometer, Flame, Droplets, Utensils } from 'lucide-react';

const createCustomIcon = (type) => {
  // Simplified HTML string construction to avoid react-dom/server issues
  let colorClass = "bg-red-600";
  let iconSvg = ""; // We'll rely on CSS classes or raw SVG strings if needed, 
                   // but for stability let's use a simpler approach or a robust SVG string.
  
  // Minimal SVG strings
  const shieldSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>`;
  const dropletSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-2-3-2-3-5-3-5-8 0-5-5-8-5-8 0 0-2 1-2 3a7 7 0 0 0 7 7z"/></svg>`;
  const flameSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-2.146-5.357 2-6C13.5 8.333 19 8.333 19 19c0 4-4 8-8 8-4.418 0-8-3.582-8-8 0-4.418 3.582-8 3.582-8l.5.5z"/></svg>`;
  const thermometerSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/></svg>`;
  const utensilsSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`;
  
  let svg = shieldSvg;

  switch (type) {
    case 'Flood':
      svg = dropletSvg;
      colorClass = "bg-blue-600";
      break;
    case 'Fire':
      svg = flameSvg;
      colorClass = "bg-orange-600";
      break;
    case 'Medical':
      svg = thermometerSvg;
      colorClass = "bg-rose-600";
      break;
    case 'Food':
      svg = utensilsSvg;
      colorClass = "bg-emerald-600";
      break;
    default:
      svg = shieldSvg;
      colorClass = "bg-red-600";
  }

  const html = `
    <div class="relative flex items-center justify-center w-10 h-10 rounded-full shadow-lg border-2 border-white ${colorClass}">
      ${svg}
      <div class="absolute -bottom-1 w-3 h-3 rotate-45 ${colorClass}"></div>
    </div>
  `;

  return divIcon({
    html: html,
    className: 'custom-leaflet-icon',
    iconSize: [40, 40],
    iconAnchor: [20, 45],
    popupAnchor: [0, -45]
  });
};

const MapSection = ({ emergencies: initialEmergencies }) => {
  const [emergencies, setEmergencies] = React.useState(initialEmergencies);
  const [showHeatmap, setShowHeatmap] = React.useState(true);
  const [routingDestination, setRoutingDestination] = React.useState(null);

  React.useEffect(() => {
    setEmergencies(initialEmergencies);
  }, [initialEmergencies]);

  return (
    <div className="relative h-[600px] w-full z-10">
      
      {/* Map Header / Controls Overlay */}
      <div className="absolute top-4 left-4 right-4 z-[400] bg-slate-900/90 backdrop-blur-md p-4 rounded-xl border border-slate-700 shadow-xl flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <MapPin className="text-red-500" />
            Live Emergency Map
          </h2>
          <p className="text-slate-400 text-sm">Real-time resource and incident tracking</p>
        </div>
        
        <div className="flex items-center gap-3 bg-slate-800/50 p-2 rounded-lg">
          <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-200 select-none">
            <input 
              type="checkbox" 
              checked={showHeatmap} 
              onChange={(e) => setShowHeatmap(e.target.checked)}
              className="w-4 h-4 text-red-600 rounded focus:ring-red-500 bg-slate-700 border-slate-600"
            />
            Show Heatmap Layer
          </label>
        </div>
      </div>

      <div className="h-full w-full rounded-none md:rounded-b-none shadow-2xl overflow-hidden border-y border-slate-700">
        <MapContainer center={[22.5726, 88.3639]} zoom={12} scrollWheelZoom={false} className="h-full w-full bg-slate-900">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            className="map-tiles-dark" // We can try a filter here via CSS or just stick to standard
          />
          
          <OfflineMapControl />
          
          {showHeatmap && <HeatmapLayer points={emergencies} />}
          
          {routingDestination && <RoutingMachine destination={routingDestination} />}

          {emergencies.map((item) => (
            <Marker 
              key={item.id} 
              position={item.position}
              icon={createCustomIcon(item.type)}
              eventHandlers={{
                click: () => setRoutingDestination(item.position),
              }}
            >
              <Popup className="custom-popup">
                <div className="p-1 min-w-[200px]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-900 text-base">{item.type} Alert</span>
                    <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold uppercase">{item.intensity}</span>
                  </div>
                  <p className="text-slate-600 text-sm mb-3">Location Verified</p>
                  <button 
                    onClick={() => setRoutingDestination(item.position)}
                    className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white py-2 rounded-md text-sm font-bold hover:bg-slate-800 transition-colors"
                  >
                    <Navigation size={14} />
                    Get Directions
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

export default MapSection;