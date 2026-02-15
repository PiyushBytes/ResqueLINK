import React, { useState, useEffect } from 'react'
import Navbar from '../components/Navbar/Navbar'
import Hero from '../components/Hero/Hero'
import MapSection from '../components/Map/MapSection'
import ReportForm from '../components/ReportForm/ReportForm'
import AlertFeed from '../components/AlertFeed/AlertFeed'
import { Toaster } from 'sonner';

const Home = () => {
  const [emergencies, setEmergencies] = useState(() => {
    const saved = localStorage.getItem('resque_alerts');
    return saved ? JSON.parse(saved) : [
      { id: 1, position: [22.5726, 88.3639], type: "Earthquake", name: "System", message: "Initial Sync Test", intensity: "High", status: "active" }
    ];
  });

  const [socket, setSocket] = useState(null);

  useEffect(() => {
    localStorage.setItem('resque_alerts', JSON.stringify(emergencies));
  }, [emergencies]);

  // WebSocket connection
  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8000/ws/emergencies');

    ws.onopen = () => {
      console.log('Connected to WebSocket');
      setSocket(ws);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.type === 'UPDATE_STATUS') {
             setEmergencies(prev => prev.map(e => e.id === data.id ? { ...e, status: data.status } : e));
        } else if (Array.isArray(data)) {
            setEmergencies(prev => {
                const combined = [...prev, ...data];
                // Simple dedup by ID
                const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
                return unique;
            });
        } else {
            setEmergencies(prev => {
                const exists = prev.find(e => e.id === data.id);
                return exists ? prev : [...prev, data];
            });
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onclose = () => {
      console.log('Disconnected from WebSocket');
      setSocket(null);
    };

    return () => {
      ws.close();
    };
  }, []);

  const addSOS = (newReport) => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        const newEntry = {
          id: Date.now(),
          position: [latitude, longitude],
          name: newReport.name,
          type: newReport.type,
          message: newReport.message,
          intensity: "Critical",
          status: "active"
        };
        setEmergencies(prev => [...prev, newEntry]);
        
        // Broadcast to other clients
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify(newEntry));
        }

      }, (error) => {
        alert("GPS Error. Using default coordinates.");
        const fallbackEntry = {
          id: Date.now(),
          position: [22.5726, 88.3639],
          ...newReport,
          intensity: "Critical",
          status: "active"
        };
        setEmergencies(prev => [...prev, fallbackEntry]);
        
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify(fallbackEntry));
        }
      });
    }
  };

  const resolveSOS = (id) => {
    // For Home, "resolve" might mean hiding it, or triggering an update if authorized. 
    // Usually only Admin/Responder resolves. 
    // But keeping original logic behavior of removing from view or resolving.
    setEmergencies(emergencies.filter(alert => alert.id !== id));
  };
  const scrollToSOS = () => {
  const formElement = document.getElementById('sos-form');
  if (formElement) {
    formElement.scrollIntoView({ behavior: 'smooth' });
  }
};

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar onSOSClick={scrollToSOS} emergencies={emergencies} />
      <main className="pt-0">
        <Hero onSOSClick={scrollToSOS} />
        <MapSection emergencies={emergencies} />
        <ReportForm onReport={addSOS} />
        <AlertFeed emergencies={emergencies} onResolve={resolveSOS} />
      </main>
      <Toaster position="top-right" theme="dark" closeButton />
    </div>
  )
}

export default Home
