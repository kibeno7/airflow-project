from sqlalchemy import Column, Integer, String, DateTime, BigInteger
from database import Base
from datetime import datetime

class JobRequest(Base):
    __tablename__ = "network_jobs"

    id = Column(Integer, primary_key=True, index=True)
    device = Column(String)
    vlan_id = Column(Integer)
    status = Column(String, default="PENDING")
    created_at = Column(DateTime, default=datetime.utcnow)

class InterfaceMetrics(Base):
    __tablename__ = "interface_metrics"

    id = Column(Integer, primary_key=True, index=True)
    device = Column(String)
    interface = Column(String)
    rx_bytes = Column(BigInteger)
    tx_bytes = Column(BigInteger)
    timestamp = Column(DateTime, default=datetime.utcnow)