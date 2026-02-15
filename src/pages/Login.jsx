import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Truck, AlertTriangle } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState(null);
  const [password, setPassword] = useState('');

  const handleLogin = (selectedRole) => {
    if (selectedRole === 'admin') {
      if (password === 'admin123') {
        localStorage.setItem('userRole', 'admin');
        navigate('/admin');
      } else {
        alert('Invalid Admin Password');
      }
    } else {
      localStorage.setItem('userRole', 'responder');
      navigate('/responder');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-slate-800 p-8 rounded-xl shadow-2xl max-w-md w-full border border-slate-700">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <AlertTriangle className="w-16 h-16 text-rose-500" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">ResqueLINK</h1>
          <p className="text-slate-400">Emergency Response Platform</p>
        </div>

        {!role ? (
          <div className="space-y-4">
            <button
              onClick={() => setRole('admin')}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-lg flex items-center justify-center gap-3 transition-all"
            >
              <Shield className="w-6 h-6" />
              <span className="text-lg font-semibold">Admin Access</span>
            </button>
            <button
              onClick={() => handleLogin('responder')}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-lg flex items-center justify-center gap-3 transition-all"
            >
              <Truck className="w-6 h-6" />
              <span className="text-lg font-semibold">Responder Access</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <div className="text-center text-white mb-4">
              <Shield className="w-12 h-12 mx-auto mb-2 text-indigo-500" />
              <h2 className="text-xl font-bold">Admin Login</h2>
            </div>
            <input
              type="password"
              placeholder="Enter Admin Password"
              className="w-full bg-slate-900 border border-slate-700 text-white p-3 rounded-lg focus:outline-none focus:border-indigo-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin('admin')}
            />
            <div className="flex gap-3">
                <button
                onClick={() => setRole(null)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white p-3 rounded-lg transition-all"
                >
                Back
                </button>
                <button
                onClick={() => handleLogin('admin')}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-lg font-semibold transition-all"
                >
                Login
                </button>
            </div>
            <p className="text-center text-xs text-slate-500 mt-4">Hint: admin123</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
