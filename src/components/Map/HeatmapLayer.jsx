import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';

const HeatmapLayer = ({ points }) => {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length === 0) return;

    // Convert points to the format expected by leaflet.heat: [lat, lng, intensity]
    // Assuming points are objects with { position: [lat, lng], intensity: number }
    // Adjust based on actual data structure if needed.
    const heatPoints = points.map(p => [p.position[0], p.position[1], p.intensity || 0.5]); 
    
    const heat = L.heatLayer(heatPoints, { radius: 25, blur: 15, maxZoom: 17 });
    heat.addTo(map);

    return () => {
      map.removeLayer(heat);
    };
  }, [map, points]);

  return null;
};

export default HeatmapLayer;
