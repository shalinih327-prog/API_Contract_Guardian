from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime

from app.database import Base


class ComparisonHistory(Base):
    __tablename__ = "comparison_history"

    id = Column(Integer, primary_key=True, index=True)
    old_version = Column(String(50))
    new_version = Column(String(50))
    compatibility_status = Column(String(50))
    comparison_result = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)