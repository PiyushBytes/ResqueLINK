import React from 'react';
import { AlertCircle, HandHeart } from 'lucide-react';

const Hero = ({ onSOSClick }) => {
  return (
    <div className='relative pt-32 pb-16 overflow-hidden'>
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 -z-10" />
      <div className="absolute inset-0 opacity-20 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] -z-10" />
      
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center'>
        
        <h1 className='text-4xl md:text-6xl font-extrabold text-white tracking-tight leading-tight mb-6'>
          Disaster Help <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">Coordination</span>
        </h1>
        
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-400 mb-10 leading-relaxed">
          In times of crisis, every second counts. Connect with nearby rescue teams, 
          find available shelters, or request emergency supplies instantly.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button 
            className="group flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-red-500/30 transition-all transform hover:-translate-y-1 w-full sm:w-auto"
            onClick={onSOSClick}
          >
            <AlertCircle className="w-5 h-5 group-hover:animate-pulse" />
            I NEED HELP (SOS)
          </button>

          <button className="group flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-emerald-500/30 transition-all transform hover:-translate-y-1 w-full sm:w-auto">
            <HandHeart className="w-5 h-5" />
            I WANT TO HELP
          </button>
        </div>
      </div>
    </div>
  )
}

export default Hero