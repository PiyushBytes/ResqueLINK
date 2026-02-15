import React, { useState } from 'react';
import { Send, User, MessageSquare, AlertTriangle, MapPin } from 'lucide-react';
import { toast } from 'sonner';

function ReportForm({ onReport }) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'Flood',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
            const newEmergency = {
                id: Date.now(),
                name: formData.name,
                message: formData.message,
                type: formData.type,
                intensity: 'High', 
                position: [position.coords.latitude, position.coords.longitude],
                timestamp: new Date().toISOString()
            };
            onReport(newEmergency);
            
            toast.success("SOS Signal Broadcasted!", {
              description: "Rescue teams have been notified of your location."
            });

            setFormData({ name: '', type: 'Flood', message: '' }); 
            e.target.reset(); 
            setIsSubmitting(false);
        }, (error) => {
            console.error("Error getting location: ", error);
            toast.error("Location Access Denied", {
              description: "We need your location to send help. Please enable GPS."
            });
            setIsSubmitting(false);
        });
    } else {
        toast.error("Geolocation Unsupported", {
          description: "Your browser does not support GPS location."
        });
        setIsSubmitting(false);
    }
  };

  return (
    <div id="sos-form" className="py-16 px-4 bg-slate-900 border-t border-slate-800 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      
      <div className="max-w-xl mx-auto relative z-10">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-white mb-3 flex items-center justify-center gap-3">
            <span className="bg-red-600/20 p-2 rounded-lg"><AlertTriangle className="text-red-500" /></span>
            Send <span className="text-red-500">SOS</span> Signal
          </h2>
          <p className="text-slate-400">Fill out the details below to alert nearby rescue teams immediately.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 bg-slate-800/50 p-8 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-sm">
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <User size={16} /> Full Name
            </label>
            <input
              type="text"
              name="name"
              placeholder="Your Name"
              onChange={handleChange}
              required
              className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <AlertTriangle size={16} /> Emergency Type
            </label>
            <div className="relative">
              <select 
                name="type" 
                onChange={handleChange}
                className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-white appearance-none focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
              >
                <option value="Flood">Flood</option>
                <option value="Medical">Medical Emergency</option>
                <option value="Fire">Fire Alert</option>
                <option value="Food">Food/Water Supply</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <MessageSquare size={16} /> Description
            </label>
            <textarea
              name="message"
              rows="3"
              placeholder="Briefly describe the situation..."
              onChange={handleChange}
              required
              className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all resize-none"
            ></textarea>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className={`w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-red-900/20 transform transition-all hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-2 ${isSubmitting ? 'opacity-70 cursor-wait' : ''}`}
          >
            {isSubmitting ? (
              <>Broadcasting...</>
            ) : (
              <>
                <Send size={20} />
                SUBMIT SOS SIGNAL
              </>
            )}
          </button>
          
          <p className="text-xs text-center text-slate-500 flex items-center justify-center gap-1">
            <MapPin size={12} />
            Your precise location will be shared with responders.
          </p>

        </form>
      </div>
    </div>
   
  );
}

export default ReportForm