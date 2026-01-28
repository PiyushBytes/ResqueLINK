import React from "react";
import "./AlertFeed.css";

const AlertFeed = ({ emergencies }) => {
  // We want the latest alerts at the top, so we reverse the array
  const sortedAlerts = [...emergencies].reverse();

  return (
    <div className="alert-feed-section">
      <div className="feed-header">
        <h2>
          Live <span className="logo-red">Activity</span> Feed
        </h2>
        <p>Real-time updates from the field</p>
      </div>

      <div className="feed-container">
        {sortedAlerts.length === 0 ? (
          <p className="no-alerts">No active alerts at this time.</p>
        ) : (
          sortedAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`alert-card ${alert.type.toLowerCase()}`}
            >
              <div className="alert-info">
                <h3 className="alert-type">{alert.type} Alert</h3>
                <p className="alert-user">
                  BY: <span>{alert.name || "UNVERIFIED"}</span>
                </p>
                <p className="alert-message">
                  "{alert.message || "No additional details provided."}"
                </p>
              </div>
              <div className="alert-meta">
                <span className="priority-tag">CRITICAL</span>
                <span className="time-tag">
                  {new Date(alert.id).toLocaleTimeString()}
                </span>

                <button
                  className="resolve-btn"
                  onClick={() => onResolve(alert.id)}
                >
                  MARK AS RESOLVED
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AlertFeed;
