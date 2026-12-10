
from pydantic import BaseModel, ConfigDict


class ProfileCreate(BaseModel):
    full_name: str
    role: str
    technical_skills: str = ""
    non_technical_skills: str = ""
    experience_level: str
    interests: str = ""
    availability: str = ""
    collaboration_goal: str
    portfolio_link: str = ""


class ProfileResponse(ProfileCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)
