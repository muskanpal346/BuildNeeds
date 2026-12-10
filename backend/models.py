
from sqlalchemy import Column, Integer, String, Text
from database import Base


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)

    # Basic information
    full_name = Column(String(100), nullable=False)
    role = Column(String(100), nullable=False)

    # Skills and experience
    technical_skills = Column(Text, default="")
    non_technical_skills = Column(Text, default="")
    experience_level = Column(String(50), nullable=False)

    # Interests and collaboration
    interests = Column(Text, default="")
    availability = Column(String(100), default="")
    collaboration_goal = Column(String(50), nullable=False)

    # Optional portfolio
    portfolio_link = Column(String(255), default="")
