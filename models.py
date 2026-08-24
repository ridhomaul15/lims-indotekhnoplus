from sqlalchemy import Column, String, Float, DateTime
from sqlalchemy.sql import func
from database import Base

class UUT(Base):
    __tablename__ = "uuts"

    uut_id = Column(String, primary_key=True, index=True)
    customer_name = Column(String)
    equipment_name = Column(String)
    manufacturer = Column(String)
    serial_number = Column(String)
    assigned_procedure = Column(String)
    status = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())