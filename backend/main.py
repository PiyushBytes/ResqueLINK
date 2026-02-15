from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from typing import List
from .database import init_db, AsyncSessionLocal
from .models import Emergency
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from geoalchemy2.shape import to_shape
from geoalchemy2 import WKTElement
from shapely.geometry import Point
import json

app = FastAPI()

# Store connected WebSocket clients
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()

@app.on_event("startup")
async def on_startup():
    # Initialize DB (create tables, enable PostGIS)
    try:
        await init_db()
    except Exception as e:
        print(f"Database initialization failed: {e}")
        print("Continuing without DB for now (WebSockets will still work)...")

@app.get("/")
async def root():
    return {"message": "ResqueLINK Backend is Running"}

@app.websocket("/ws/emergencies")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Parse incoming JSON
            try:
                emergency_data = json.loads(data)
                
                # Check for status update vs new emergency
                if 'status' in emergency_data and 'id' in emergency_data:
                     async with AsyncSessionLocal() as session:
                        stmt = select(Emergency).where(Emergency.id == emergency_data['id'])
                        result = await session.execute(stmt)
                        emergency = result.scalar_one_or_none()
                        if emergency:
                            emergency.status = emergency_data['status']
                            await session.commit()
                            # Broadcast update
                            await manager.broadcast(json.dumps({
                                "type": "UPDATE_STATUS",
                                "id": emergency.id,
                                "status": emergency.status
                            }))
                            continue

                # Save to DB (New Emergency or Location Update)
                async with AsyncSessionLocal() as session:
                    lat = emergency_data['position'][0]
                    lng = emergency_data['position'][1]
                    
                    # Use merge to handle potential duplicates or updates
                    new_emergency = Emergency(
                        id=emergency_data['id'],
                        name=emergency_data.get('name', 'Unknown'),
                        message=emergency_data.get('message', ''),
                        type=emergency_data['type'],
                        intensity=emergency_data['intensity'],
                        status=emergency_data.get('status', 'active'),
                        location=WKTElement(f"POINT({lng} {lat})", srid=4326)
                    )
                    await session.merge(new_emergency)
                    await session.commit()
                
                # For now, just broadcast the received data to all other clients
                await manager.broadcast(data)
                
            except json.JSONDecodeError:
                pass
            except Exception as e:
                print(f"Error processing message: {e}")
                
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.get("/emergencies")
async def get_emergencies():
    async with AsyncSessionLocal() as session:
        stmt = select(Emergency)
        result = await session.execute(stmt)
        emergencies = result.scalars().all()
        return [
            {
                "id": e.id,
                "name": e.name,
                "message": e.message,
                "type": e.type,
                "intensity": e.intensity,
                "status": e.status,
                "position": [
                    to_shape(e.location).y,
                    to_shape(e.location).x
                ]
            }
            for e in emergencies
        ]

@app.put("/emergencies/{id}/status")
async def update_emergency_status(id: int, status: str):
    async with AsyncSessionLocal() as session:
        stmt = select(Emergency).where(Emergency.id == id)
        result = await session.execute(stmt)
        emergency = result.scalar_one_or_none()
        if emergency:
            emergency.status = status
            await session.commit()
            
            # Broadcast update via WebSocket
            await manager.broadcast(json.dumps({
                "type": "UPDATE_STATUS",
                "id": id,
                "status": status
            }))
            
            return {"message": "Status updated"}
        return {"error": "Emergency not found"}
