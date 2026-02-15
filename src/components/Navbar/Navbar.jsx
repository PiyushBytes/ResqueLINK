import React, { useState } from "react";
import { Menu, X, ShieldAlert, LogIn } from "lucide-react";
import { Link } from "react-router-dom";
import EmergencyPulse from "../EmergencyPulse/EmergencyPulse";

const Navbar = ({ onSOSClick, emergencies = [] }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const hasActiveEmergencies = emergencies.length > 0;
  const criticalCount = emergencies.filter(e => e.intensity === "Critical").length;

  return (
    <nav className="fixed top-0 w-full z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-700 shadow-lg">
      
      {/* Alert Banner */}
      <div className="bg-red-600/90 text-white text-xs font-bold py-1 px-4 text-center tracking-wider uppercase animate-pulse">
        Live Emergency Response System Active
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <Link to="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
            <ShieldAlert className="h-8 w-8 text-red-500" />
            <span className="text-2xl font-bold tracking-tight text-white">
              RESQUE<span className="text-red-500">LINK</span>
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-slate-300 hover:text-white font-medium transition-colors">Map View</Link>
            <a href="#" className="text-slate-300 hover:text-white font-medium transition-colors">Resources</a>
            <a href="#" className="text-slate-300 hover:text-white font-medium transition-colors">Volunteers</a>

            {/* Active Status Pill */}
             {hasActiveEmergencies && (
              <div className="flex items-center bg-red-500/10 border border-red-500/30 rounded-full px-3 py-1 gap-2">
                 <EmergencyPulse
                  isActive={hasActiveEmergencies}
                  size="small"
                  intensity={criticalCount > 0 ? "critical" : "high"}
                />
                <span className="text-red-400 text-xs font-bold uppercase tracking-wider">
                  {emergencies.length} Active Incidents
                </span>
              </div>
            )}

             <Link 
              to="/login"
              className="flex items-center gap-2 text-slate-300 hover:text-white font-medium transition-colors"
            >
              <LogIn className="w-4 h-4" />
              Login
            </Link>

            <button 
              onClick={onSOSClick}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-bold shadow-[0_0_15px_rgba(220,38,38,0.5)] hover:shadow-[0_0_25px_rgba(220,38,38,0.7)] transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              SOS HELP
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-slate-300 hover:text-white p-2"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-slate-900 border-t border-slate-700">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link to="/" className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800">Map View</Link>
            <a href="#" className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800">Resources</a>
            <Link to="/login" className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800">Login</Link>
            <button 
              onClick={onSOSClick}
              className="w-full text-left block px-3 py-2 text-base font-bold text-red-500 bg-red-500/10 rounded-md mt-4"
            >
              TRIGGER SOS
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;