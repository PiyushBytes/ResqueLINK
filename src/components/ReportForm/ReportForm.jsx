import React, { useState } from 'react'
import './ReportForm.css'

function ReportForm({ onReport }) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'Flood',
    message: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
  e.preventDefault();
  onReport(formData);
  alert("SOS Request Sent! Watch the map update.");
  
  // Reset 
  setFormData({ name: '', type: 'Flood', message: '' }); 
  e.target.reset(); 
};

  return (
    <div id="sos-form" className="report-form-section">
       <div className="report-form-section">
      <div className="form-container">
        <h2>Send <span className="logo-red">SOS</span> Signal</h2>
        <p>Fill out the details below to alert nearby rescue teams.</p>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Your Name"
              onChange={handleChange}
              required />
          </div>

          <div className="input-group">
            <label>Emergency Type</label>
            <select name="type" onChange={handleChange}>
              <option value="Flood">Flood</option>
              <option value="Medical">Medical Emergency</option>
              <option value="Fire">Fire Alert</option>
              <option value="Food">Food/Water Supply</option>
            </select>
          </div>

          <div className="input-group">
            <label>Description</label>
            <textarea
              name="message"
              placeholder="Briefly describe the situation..."
              onChange={handleChange}
              required
            ></textarea>
          </div>

          <button type="submit" className="submit-sos-btn">
            SUBMIT SOS SIGNAL
          </button>
          
        </form>
      </div>
    </div>
    </div>
   
  );
}

export default ReportForm