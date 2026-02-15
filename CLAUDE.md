# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ResqueLINK is a disaster management and rescue coordination platform. It consists of a React frontend with Vite and a Python FastAPI backend, connected via WebSockets for real-time emergency alerts and SOS requests.

## Development Commands

### Frontend (React + Vite)
```bash
# Install dependencies
npm install

# Start development server (default: http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

### Backend (FastAPI)
```bash
# Navigate to backend directory
cd backend

# Install Python dependencies (use virtual environment)
pip install -r requirements.txt

# Start FastAPI server (runs on http://localhost:8000)
uvicorn main:app --reload

# Start with custom host/port
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## Architecture

### Frontend Architecture
- **State Management**: Local state + WebSocket-synced emergencies stored in localStorage (`resque_alerts` key)
- **Main Data Flow**: App.jsx manages global emergency state → propagates to MapSection, AlertFeed, and ReportForm
- **WebSocket Connection**: App.jsx establishes WebSocket to `ws://localhost:8000/ws/emergencies` on mount
  - Receives real-time emergency updates from backend
  - Broadcasts new SOS reports to all connected clients
  - Auto-deduplicates emergencies by ID

### Backend Architecture
- **Framework**: FastAPI with async/await
- **Database**: PostgreSQL with PostGIS extension for geospatial queries
  - Uses SQLAlchemy async with `geoalchemy2` for spatial data
  - Emergency locations stored as `POINT` geometry (SRID 4326 - WGS 84)
  - Connection configured via `DATABASE_URL` environment variable (defaults to local postgres)
- **WebSocket Manager**: `ConnectionManager` class handles active WebSocket connections
  - Broadcasts emergency updates to all connected clients
  - Currently database persistence is commented out but structure exists

### Key Components

**Map Features** (MapSection.jsx):
- Leaflet-based interactive map centered on Kolkata [22.5726, 88.3639]
- HeatmapLayer: Shows density of emergencies
- RoutingMachine: Provides directions to emergency locations (click marker → "Get Directions")
- OfflineMapControl: Caches OpenStreetMap tiles for offline use

**Emergency Submission** (ReportForm.jsx):
- Uses browser geolocation API to get user coordinates
- Submits to App.jsx which broadcasts via WebSocket
- Emergency types: Flood, Medical, Fire, Food/Water Supply

**Data Models**:
- Frontend emergency object: `{ id, position: [lat, lng], type, name, message, intensity }`
- Backend Emergency model: SQLAlchemy model with `location` as PostGIS POINT geometry

## PWA Configuration

The app is configured as a Progressive Web App (vite-plugin-pwa):
- Auto-updates on new service worker versions
- Caches OpenStreetMap tiles (up to 1000 tiles, 1 year expiration)
- Offline-first strategy for map tiles using CacheFirst handler

## Important Notes

- **WebSocket URL**: Frontend connects to `ws://localhost:8000/ws/emergencies` - update this if backend host changes
- **Default Coordinates**: Kolkata, India (22.5726, 88.3639) used as fallback when geolocation fails
- **PostGIS Required**: Backend database needs PostGIS extension enabled
- **LocalStorage**: Emergency data persists in browser localStorage under `resque_alerts` key

## Database Setup

To use the backend with database persistence:
1. Install PostgreSQL with PostGIS extension
2. Create database: `disaster_platform`
3. Set environment variable: `DATABASE_URL=postgresql+asyncpg://user:password@localhost/disaster_platform`
4. Backend will auto-create tables and enable PostGIS on startup

## Tech Stack Summary

**Frontend**: React 19, Vite, Tailwind CSS, Leaflet (maps), react-hook-form, Zod (validation), lucide-react (icons)

**Backend**: FastAPI, SQLAlchemy (async), GeoAlchemy2, AsyncPG, Uvicorn

**Map Libraries**: leaflet, react-leaflet, leaflet.heat, leaflet-routing-machine, leaflet.offline
