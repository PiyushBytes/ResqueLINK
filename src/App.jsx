import React, { useState, useEffect } from 'react'
import Navbar from './components/Navbar/Navbar'
import Hero from './components/Hero/Hero'
import MapSection from './components/Map/MapSection'
import ReportForm from './components/ReportForm/ReportForm'
import AlertFeed from './components/AlertFeed/AlertFeed'

const App = () => {
  const [emergencies, setEmergencies] = useState(() => {
    const saved = localStorage.getItem('resque_alerts');
    return saved ? JSON.parse(saved) : [
      { id: 1, position: [22.5726, 88.3639], type: "Earthquake", name: "System", message: "Initial Sync Test", intensity: "High" }
    ];
  });

  useEffect(() => {
    localStorage.setItem('resque_alerts', JSON.stringify(emergencies));
  }, [emergencies]);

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
          intensity: "Critical"
        };
        setEmergencies([...emergencies, newEntry]);
      }, (error) => {
        alert("GPS Error. Using default coordinates.");
        const fallbackEntry = {
          id: Date.now(),
          position: [22.5726, 88.3639],
          ...newReport,
          intensity: "Critical"
        };
        setEmergencies([...emergencies, fallbackEntry]);
      });
    }
  };

  const resolveSOS = (id) => {
    setEmergencies(emergencies.filter(alert => alert.id !== id));
  };
  const scrollToSOS = () => {
  const formElement = document.getElementById('sos-form');
  if (formElement) {
    formElement.scrollIntoView({ behavior: 'smooth' });
  }
};

  return (
    <div>
      <Navbar onSOSClick={scrollToSOS} />
      <Hero onSOSClick={scrollToSOS} />
      <MapSection emergencies={emergencies} />
      <ReportForm onReport={addSOS} />
      <AlertFeed emergencies={emergencies} onResolve={resolveSOS} />
    </div>
  )
}

export default App