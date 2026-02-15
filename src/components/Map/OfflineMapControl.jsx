import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.offline';

const OfflineMapControl = () => {
  const map = useMap();

  useEffect(() => {
    
    const tileLayerOffline = L.tileLayer.offline('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      subdomains: 'abc',
      minZoom: 13,
    });

    tileLayerOffline.addTo(map);

    const control = L.control.savetiles(tileLayerOffline, {
      zoomlevels: [13, 16], 
      confirm(layer, successCallback) {
        if (window.confirm(`Save ${layer._tilesforSave.length} tiles?`)) {
          successCallback();
        }
      },
      confirmRemoval(layer, successCallback) {
        if (window.confirm('Remove all the tiles?')) {
          successCallback();
        }
      },
      saveText: '<i class="fa fa-download" aria-hidden="true" title="Save tiles"></i>',
      rmText: '<i class="fa fa-trash" aria-hidden="true" title="Remove tiles"></i>',
    });

    control.addTo(map);

    return () => {
        
        map.removeLayer(tileLayerOffline);
        try {
            map.removeControl(control);
        } catch (e) {
            console.warn("Could not remove offline control", e);
        }
    };
  }, [map]);

  return null;
};

export default OfflineMapControl;
