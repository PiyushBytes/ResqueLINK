import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, MapPin, CheckCircle, Navigation, LogOut } from 'lucide-react';

const ResponderDashboard = () => {
    const navigate = useNavigate();
    const [emergencies, setEmergencies] = useState([]);

    useEffect(() => {
        const loadData = async () => {
             try {
                const res = await fetch('http://localhost:8000/emergencies');
                if(res.ok) {
                    const data = await res.json();
                    setEmergencies(data);
                } else {
                     const saved = localStorage.getItem('resque_alerts');
                     if(saved) setEmergencies(JSON.parse(saved));
                }
             } catch(e) {
                 const saved = localStorage.getItem('resque_alerts');
                 if(saved) setEmergencies(JSON.parse(saved));
             }
        };
        loadData();

        const ws = new WebSocket('ws://localhost:8000/ws/emergencies');
        ws.onmessage = (event) => {
             try {
                const data = JSON.parse(event.data);
                if (data.type === 'UPDATE_STATUS') {
                    setEmergencies(prev => prev.map(e => e.id === data.id ? { ...e, status: data.status } : e));
                } else if (!Array.isArray(data)) {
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
        setEmergencies(prev => prev.map(e => e.id === id ? { ...e, status: newStatus } : e));
         try {
            await fetch(`http://localhost:8000/emergencies/${id}/status?status=${newStatus}`, {
                method: 'PUT'
            });
        } catch (error) {
            console.error("Failed to update status:", error);
        }
    };

    const activeEmergencies = emergencies.filter(e => e.status !== 'resolved');

    return (
        <div className="min-h-screen bg-slate-900 text-white">
            <nav className="bg-slate-800 border-b border-slate-700 p-4 sticky top-0 z-50 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <Truck className="w-8 h-8 text-emerald-500" />
                    <h1 className="text-xl font-bold">Responder Console</h1>
                </div>
                <button
                    onClick={() => { localStorage.removeItem('userRole'); navigate('/login'); }}
                    className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
                >
                    <LogOut className="w-5 h-5" />
                </button>
            </nav>

            <div className="p-4 max-w-4xl mx-auto">
                <h2 className="text-2xl font-bold mb-6">Nearby Active Incidents</h2>
                
                <div className="space-y-4">
                    {activeEmergencies.length === 0 && (
                        <div className="bg-slate-800 p-8 rounded-xl text-center text-slate-400">
                            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-emerald-500/50" />
                            <p className="text-xl">All clear! No active incidents nearby.</p>
                        </div>
                    )}

                    {activeEmergencies.map((emergency) => (
                        <div key={emergency.id} className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:border-emerald-500/50 transition-all shadow-lg">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded uppercase">{emergency.type}</span>
                                        <span className="text-slate-400 text-sm">{new Date(emergency.timestamp || Date.now()).toLocaleTimeString()}</span>
                                    </div>
                                    <h3 className="text-xl font-bold">{emergency.message}</h3>
                                    <p className="text-slate-400 flex items-center gap-1 mt-1">
                                        <MapPin className="w-4 h-4" /> 
                                        {emergency.location ? `Lat: ${emergency.position[0].toFixed(4)}, Lng: ${emergency.position[1].toFixed(4)}` : 'Location Unknown'}
                                    </p>
                                </div>
                                <div className={`text-center px-3 py-1 rounded-lg ${
                                    emergency.intensity === 'Critical' ? 'bg-rose-900/50 text-rose-200 border border-rose-800' : 'bg-orange-900/50 text-orange-200 border border-orange-800'
                                }`}>
                                    <span className="block text-xs uppercase opacity-70">Intensity</span>
                                    <span className="font-bold">{emergency.intensity}</span>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                {emergency.status === 'active' ? (
                                    <button 
                                        onClick={() => updateStatus(emergency.id, 'responding')}
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all transform active:scale-95"
                                    >
                                        <Navigation className="w-5 h-5" /> Respond Now
                                    </button>
                                ) : (
                                    <button 
                                        onClick={() => updateStatus(emergency.id, 'resolved')}
                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all transform active:scale-95"
                                    >
                                        <CheckCircle className="w-5 h-5" /> Mark Resolved
                                    </button>
                                )}
                                <button className="px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg text-white font-semibold transition-colors">
                                    Details
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ResponderDashboard;
