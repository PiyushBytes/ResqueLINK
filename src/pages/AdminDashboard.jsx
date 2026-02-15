import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { CheckCircle, XCircle, AlertOctagon, RefreshCw, LogOut, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [emergencies, setEmergencies] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchEmergencies = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/emergencies'); // Proxy setup might be needed, or full URL
             // Assuming Vite proxy is set up or using localhost:8000
            const data = await response.json();
             // fallback if proxy not set or valid
             if(!response.ok) throw new Error('Failed to fetch');
            setEmergencies(data);
        } catch (error) {
            console.error("Failed to fetch emergencies:", error);
            // Fallback to local storage or mock for demo if backend fails
            const saved = localStorage.getItem('resque_alerts');
            if(saved) setEmergencies(JSON.parse(saved));
        } finally {
            setLoading(false);
        }
    };

    // Use WebSocket for real-time updates (reusing logic from App.jsx ideally, but keeping standalone for now)
    useEffect(() => {
        // Initial fetch
        // For development without running backend, we rely on existing localStorage data if backend fetch fails
        // In real "full ready", we expect backend.
        
        // Let's try to fetch from backend, if it fails (not running), we default to localStorage sync
        const loadData = async () => {
             try {
                const res = await fetch('http://localhost:8000/emergencies');
                if(res.ok) {
                    const data = await res.json();
                    setEmergencies(data);
                } else {
                    throw new Error('Backend unreachable');
                }
             } catch(e) {
                 const saved = localStorage.getItem('resque_alerts');
                 if(saved) setEmergencies(JSON.parse(saved));
             }
             setLoading(false);
        };
        loadData();

        const ws = new WebSocket('ws://localhost:8000/ws/emergencies');
        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === 'UPDATE_STATUS') {
                    setEmergencies(prev => prev.map(e => e.id === data.id ? { ...e, status: data.status } : e));
                } else if(Array.isArray(data)){
                     // initial sync or bulk
                     // merge logic
                } else {
                    // new emergency
                    setEmergencies(prev => {
                        const exists = prev.find(e => e.id === data.id);
                        return exists ? prev : [...prev, data];
                    });
                }
            } catch (e) { console.error(e); }
        };
        return () => ws.close();
    }, []);

    const updateStatus = async (id, newStatus) => {
        // Optimistic update
        setEmergencies(prev => prev.map(e => e.id === id ? { ...e, status: newStatus } : e));
        
        try {
            await fetch(`http://localhost:8000/emergencies/${id}/status?status=${newStatus}`, {
                method: 'PUT'
            });
        } catch (error) {
            console.error("Failed to update status:", error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('userRole');
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
            {/* Navbar */}
            <nav className="bg-slate-800 border-b border-slate-700 p-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <Shield className="w-8 h-8 text-indigo-500" />
                    <h1 className="text-xl font-bold">Admin Dashboard</h1>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 px-4 py-2 rounded-lg transition-colors"
                >
                    <LogOut className="w-4 h-4" />
                    Logout
                </button>
            </nav>

            <div className="flex-1 flex flex-col lg:flex-row h-[calc(100vh-64px)] overflow-hidden">
                {/* Sidebar List */}
                <div className="w-full lg:w-1/3 bg-slate-800 border-r border-slate-700 flex flex-col">
                    <div className="p-4 border-b border-slate-700 flex justify-between items-center">
                        <h2 className="font-semibold text-lg">Active Emergencies</h2>
                        <span className="bg-rose-500 text-white text-xs px-2 py-1 rounded-full">
                            {emergencies.filter(e => e.status !== 'resolved').length} Active
                        </span>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {emergencies.length === 0 && <p className="text-slate-500 text-center mt-10">No emergencies reported.</p>}
                        {emergencies.map(emergency => (
                            <div key={emergency.id} className={`p-4 rounded-lg border ${emergency.status === 'resolved' ? 'border-slate-700 bg-slate-800/50 opacity-60' : 'border-rose-500/50 bg-rose-500/10'}`}>
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        <AlertOctagon className={`w-5 h-5 ${emergency.status === 'resolved' ? 'text-slate-500' : 'text-rose-500'}`} />
                                        <span className="font-bold text-lg">{emergency.type}</span>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded text-xs uppercase font-bold ${
                                        emergency.intensity === 'Critical' ? 'bg-rose-500 text-white' : 
                                        emergency.intensity === 'High' ? 'bg-orange-500 text-white' : 'bg-yellow-500 text-black'
                                    }`}>
                                        {emergency.intensity}
                                    </span>
                                </div>
                                <p className="text-sm text-slate-300 mb-2">{emergency.message}</p>
                                <p className="text-xs text-slate-500 mb-4">Reported by: {emergency.name}</p>
                                
                                <div className="flex gap-2">
                                    {emergency.status !== 'resolved' && (
                                        <button 
                                            onClick={() => updateStatus(emergency.id, 'resolved')}
                                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 py-2 rounded text-sm font-semibold transition-colors flex items-center justify-center gap-1"
                                        >
                                            <CheckCircle className="w-4 h-4" /> Resolve
                                        </button>
                                    )}
                                    {emergency.status === 'resolved' && (
                                        <span className="text-emerald-500 text-sm font-semibold flex items-center gap-1">
                                            <CheckCircle className="w-4 h-4" /> Resolved
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Map View */}
                <div className="flex-1 bg-slate-900 relative">
                     <MapContainer 
                        center={[22.5726, 88.3639]} 
                        zoom={13} 
                        style={{ height: '100%', width: '100%' }}
                        className="z-0"
                    >
                        <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                         <TileLayer
                            url="https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png"
                            attribution='&copy; <a href="https://stadiamaps.com/">Stadia Maps</a>'
                        />
                        {emergencies.map((emergency) => (
                            emergency.status !== 'resolved' && (
                                <Marker key={emergency.id} position={emergency.position || [22.5726, 88.3639]}>
                                    <Popup>
                                        <div className="text-slate-900">
                                            <strong className="block text-lg">{emergency.type}</strong>
                                            <p className="m-0">{emergency.message}</p>
                                            <p className="text-xs text-slate-500 mt-1">Intensity: {emergency.intensity}</p>
                                        </div>
                                    </Popup>
                                </Marker>
                            )
                        ))}
                    </MapContainer>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
