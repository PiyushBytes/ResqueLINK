from sqlalchemy import Column, Integer, String, Float, DateTime, BigInteger
from sqlalchemy.orm import declarative_base
from geoalchemy2 import Geometry
from datetime import datetime

Base = declarative_base()

class Emergency(Base):
    __tablename__ = "emergencies"

    id = Column(BigInteger, primary_key=True, index=True)
    name = Column(String)              # Added to match frontend
    message = Column(String)           # Added to match frontend
    type = Column(String, index=True)  # e.g., 'Flood', 'Fire', 'Medical'
    intensity = Column(String)         # e.g., 'High', 'Medium', 'Low'
    status = Column(String, default="active") # 'active', 'resolved', 'responding'
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    # Store location as a Geometry (Point)
    # SRID 4326 represents WGS 84 (standard lat/lng)
    location = Column(Geometry("POINT", srid=4326))

    # Helper method to get lat/lng from geometry
    # Note: Implementing this might require more complex logic depending on how we query
    # For simplicity in Pydantic models, we'll handle conversion there.
