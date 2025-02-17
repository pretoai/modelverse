from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, Enum, Text, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
import enum

class VerificationStatus(enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"

class ModelVerificationRequest(Base):
    __tablename__ = "model_verification_requests"

    id = Column(Integer, primary_key=True, index=True)
    company_name = Column(String, index=True)
    website = Column(String)
    model_link = Column(String)
    justification = Column(Text)
    status = Column(Enum(VerificationStatus), default=VerificationStatus.PENDING)
    rejection_reason = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    verified_at = Column(DateTime, nullable=True)
    
    # Relationships
    requester_id = Column(Integer, ForeignKey("users.id"))
    reviewer_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    requester = relationship("User", foreign_keys=[requester_id])
    reviewer = relationship("User", foreign_keys=[reviewer_id])

    @property
    def is_verified(self) -> bool:
        return self.status == VerificationStatus.APPROVED

    @property
    def is_pending(self) -> bool:
        return self.status == VerificationStatus.PENDING

    def approve(self, reviewer_id: int):
        self.status = VerificationStatus.APPROVED
        self.reviewer_id = reviewer_id
        self.verified_at = datetime.utcnow()
        self.rejection_reason = None

    def reject(self, reviewer_id: int, reason: str):
        self.status = VerificationStatus.REJECTED
        self.reviewer_id = reviewer_id
        self.rejection_reason = reason
        self.verified_at = None
