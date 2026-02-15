import React from "react";
import { CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { toast } from 'sonner';

const AlertFeed = ({ emergencies, onResolve }) => {
  const sortedAlerts = [...emergencies].reverse();

  const handleResolve = (id) => {
    onResolve(id);
    toast.success("Incident Resolved", {
      description: "The emergency has been marked as resolved."
    });
  };

  return (
    <div className="bg-slate-900 border-t border-slate-800 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Live <span className="text-red-500">Activity</span> Feed
            </h2>
            <p className="text-slate-400">Real-time updates from the field</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <span className="text-sm font-medium text-red-400 uppercase tracking-wider">Live Updates</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedAlerts.length === 0 ? (
            <div className="col-span-full py-12 text-center border-2 border-dashed border-slate-700 rounded-xl">
              <p className="text-slate-500 text-lg">No active alerts at this time.</p>
            </div>
          ) : (
            sortedAlerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg hover:shadow-xl transition-all hover:border-slate-600 group relative overflow-hidden"
              >
                {/* Intensity Indicator Line */}
                <div className={`absolute top-0 left-0 w-1 h-full ${
                  alert.type === 'Fire' ? 'bg-orange-500' : 
                  alert.type === 'Medical' ? 'bg-rose-500' :
                  alert.type === 'Flood' ? 'bg-blue-500' : 'bg-red-500'
                }`}></div>

                <div className="mb-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium uppercase tracking-wide border ${
                       alert.type === 'Fire' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 
                       alert.type === 'Medical' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                       alert.type === 'Flood' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}>
                      {alert.type} Alert
                    </span>
                    <span className="text-slate-500 text-xs flex items-center gap-1">
                      <Clock size={12} />
                      {new Date(alert.id).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-bold text-white mb-1 line-clamp-1">{alert.name || "UNVERIFIED USER"}</h3>
                  <p className="text-slate-400 text-sm line-clamp-2 min-h-[40px]">
                    "{alert.message || "No additional details provided."}"
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                  <span className="text-xs font-bold text-red-500 flex items-center gap-1">
                    <AlertCircle size={14} />
                    CRITICAL
                  </span>

                  <button
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600/10 hover:bg-green-600/20 text-green-500 rounded-lg text-xs font-bold border border-green-600/20 hover:border-green-600/50 transition-all uppercase tracking-wider"
                    onClick={() => handleResolve(alert.id)}
                  >
                    <CheckCircle2 size={14} />
                    Resolve
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AlertFeed;
