import React from 'react'
import './Hero.css';

const Hero = ({ onSOSClick }) => {
  return (
    <div className='hero-section'>
      <div className='hero-container'>

   <h1 className='logo-title'>

          Disaster Help <span className="logo-red">Coordination</span>
    </h1>
        <p className="hero-subtitle">

          In times of crisis, every second counts. Connect with the nearby rescue teams, 
          find available shelters, or request emergency supplies instantly.
    </p>
        <div className="button-group">

      <button className="hero-sos-btn" onClick={onSOSClick}>I NEED HELP (SOS)</button>

          <button className="hero-btn btn-green">I WANT TO HELP</button>
        </div>
     </div>
    </div>
  )
}

export default Hero