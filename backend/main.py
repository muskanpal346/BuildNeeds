
import json
import os
import logging
import time
import re

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base, get_db
import models
from schemas import ProfileCreate, ProfileResponse

from google import genai
from google.genai import types


# -----------------------------
# SKILL GAP REQUEST MODEL
# -----------------------------

class SkillGapRequest(BaseModel):
    idea: str
    current_skills: str
    experience_level: str = "Beginner"


# -----------------------------
# LOAD ENVIRONMENT VARIABLES
# -----------------------------

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
)

logger = logging.getLogger(__name__)


# -----------------------------
# FASTAPI APPLICATION
# -----------------------------

app = FastAPI(title="BuildNeeds API")

Base.metadata.create_all(bind=engine)


# -----------------------------
# FRONTEND CONNECTION
# -----------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------
# GEMINI CONFIGURATION
# -----------------------------

API_KEY = os.getenv("GEMINI_API_KEY")

MODEL_NAME = "gemini-3.1-flash-lite"
SKILL_GAP_MODEL = "gemini-3.6-flash"

client = None

if API_KEY:
    client = genai.Client(
        api_key=API_KEY,
        http_options=types.HttpOptions(
            timeout=20000,
            retry_options=types.HttpRetryOptions(
                attempts=1
            ),
        ),
    )


# -----------------------------
# COMPLETENESS SCORE
# -----------------------------

def calculate_completeness_score(idea, users, problem):
    """
    Calculates description completeness.
    This does not predict startup success.
    """

    score = 0

    # Idea: maximum 40 points
    if len(idea) >= 20:
        score += 10

    if len(idea) >= 60:
        score += 10

    if len(idea.split()) >= 15:
        score += 10

    if any(word in idea.lower() for word in (
        "build", "platform", "app", "service", "system", "tool"
    )):
        score += 10

    # Target users: maximum 30 points
    if len(users.split()) >= 2:
        score += 10

    if len(users) >= 20:
        score += 10

    if any(word in users.lower() for word in (
        "student", "business", "patient", "developer",
        "customer", "farmer", "teacher", "user"
    )):
        score += 10

    # Problem: maximum 30 points
    if len(problem) >= 20:
        score += 10

    if len(problem) >= 60:
        score += 10

    if len(problem.split()) >= 12:
        score += 10

    return score


# -----------------------------
# HOME ROUTE
# -----------------------------

@app.get("/")
def home():
    return {
        "message": "BuildNeeds backend is running!",
        "status": "ok",
        "ai_configured": client is not None,
    }


# -----------------------------
# IDEA ANALYZER
# -----------------------------

@app.post("/analyze")
def analyze_idea(data: dict):

    idea = data.get("idea", "")
    users = data.get("users", "")
    problem = data.get("problem", "")

    # Validate inputs
    if not all(
        isinstance(value, str)
        for value in (idea, users, problem)
    ):
        raise HTTPException(
            status_code=400,
            detail="Idea, target users, and problem must be text.",
        )

    idea = idea.strip()
    users = users.strip()
    problem = problem.strip()

    if not idea or not users or not problem:
        raise HTTPException(
            status_code=400,
            detail="Please provide the idea, target users, and problem.",
        )

    if client is None:
        raise HTTPException(
            status_code=500,
            detail="Gemini API key is not configured.",
        )

    # Calculate score locally
    score = calculate_completeness_score(
        idea, users, problem
    )

    prompt = f"""
You are BuildNeeds, a startup idea analysis assistant.

Analyze this startup idea constructively.

IDEA: {idea}
TARGET USERS: {users}
PROBLEM: {problem}

Return ONLY valid JSON in this format:

{{
    "strengths": [
        "specific strength",
        "specific strength"
    ],
    "risks": [
        "specific risk",
        "specific risk"
    ],
    "next_steps": [
        "actionable next step",
        "actionable next step"
    ],
    "mvp_suggestions": [
        "small MVP feature",
        "small MVP feature"
    ]
}}

Rules:
- Provide 2 to 3 items in each list.
- Be specific and practical.
- Identify untested assumptions.
- Do not invent market statistics.
- Do not claim market demand is proven.
- Do not generate a score.
"""

    start_time = time.perf_counter()

    try:
        logger.info("Starting Gemini analysis request")

        response = client.models.generate_content(
            model=SKILL_GAP_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0,
                max_output_tokens=800,
            ),
        )

        elapsed = time.perf_counter() - start_time

        logger.info(
            "Gemini response received in %.2f seconds",
            elapsed,
        )

        if not response.text:
            raise ValueError("Gemini returned an empty response.")

        result = json.loads(response.text)

        fields = (
            "strengths",
            "risks",
            "next_steps",
            "mvp_suggestions",
        )

        for field in fields:
            if (
                not isinstance(result.get(field), list)
                or not all(
                    isinstance(item, str)
                    for item in result[field]
                )
            ):
                raise ValueError(
                    f"Invalid AI result field: {field}"
                )

        logger.info("Idea analysis completed successfully")

        return {
            "message": "AI analysis completed!",
            "idea": idea,
            "users": users,
            "problem": problem,
            "score": score,
            "strengths": result["strengths"],
            "risks": result["risks"],
            "next_steps": result["next_steps"],
            "mvp_suggestions": result["mvp_suggestions"],
            "analysis_type": "gemini-ai",
            "gemini_time_seconds": round(elapsed, 2),
        }

    except Exception as e:

        elapsed = time.perf_counter() - start_time

        logger.exception(
            "Gemini analysis failed after %.2f seconds",
            elapsed,
        )

        error_name = type(e).__name__

        if error_name == "ServerError":
            detail = (
                "Gemini is temporarily overloaded. "
                "Please try again after some time."
            )

        elif error_name in (
            "TimeoutError",
            "APITimeoutError",
        ):
            detail = (
                "Gemini request timed out. "
                "Please try again."
            )

        else:
            detail = (
                f"AI analysis failed: {error_name}. "
                "Check the backend terminal."
            )

        raise HTTPException(
            status_code=502,
            detail=detail,
        )


# -----------------------------
# CREATE USER PROFILE
# -----------------------------

@app.post("/profiles", response_model=ProfileResponse)
def create_profile(
    profile: ProfileCreate,
    db: Session = Depends(get_db)
):

    new_profile = models.UserProfile(**profile.model_dump())

    db.add(new_profile)
    db.commit()
    db.refresh(new_profile)

    return new_profile


# -----------------------------
# GET ALL USER PROFILES
# -----------------------------

@app.get("/profiles", response_model=list[ProfileResponse])
def get_profiles(db: Session = Depends(get_db)):

    return db.query(models.UserProfile).all()


# -----------------------------
# GET ONE USER PROFILE
# -----------------------------

@app.get("/profiles/{profile_id}", response_model=ProfileResponse)
def get_profile(
    profile_id: int,
    db: Session = Depends(get_db)
):

    profile = db.query(models.UserProfile).filter(
        models.UserProfile.id == profile_id
    ).first()

    if profile is None:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    return profile


# -----------------------------
# CHECK USER'S EXISTING SKILLS
# -----------------------------

def user_already_knows_skill(skill_name, current_skills):

    aliases = {
        "frontend": [
            "frontend", "front end", "react", "html", "css",
            "javascript", "typescript"
        ],

        "backend": [
            "backend", "back end", "fastapi", "nodejs",
            "express", "django", "spring boot"
        ],

        "database": [
            "database", "sql", "mysql", "postgresql",
            "mongodb", "sqlite"
        ],

        "api": [
            "api", "rest api", "api integration"
        ],

        "testing": [
            "testing", "software testing", "deployment",
            "devops", "ci cd"
        ],
    }

    skill_text = re.sub(
        r"[^a-z0-9+#]+",
        " ",
        skill_name.lower()
    ).strip()

    user_text = re.sub(
        r"[^a-z0-9+#]+",
        " ",
        current_skills.lower()
    ).strip()

    for category, terms in aliases.items():

        if category in skill_text:

            return any(
                re.search(
                    rf"\b{re.escape(term)}\b",
                    user_text
                )
                for term in terms
            )

    return False


# -----------------------------
# SKILL GAP ANALYZER
# -----------------------------

@app.post("/skill-gap")
def analyze_skill_gaps(data: SkillGapRequest):

    if not data.idea.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide your startup idea."
        )

    if client is None:
        raise HTTPException(
            status_code=500,
            detail="Gemini API key is not configured."
        )

    prompt = f"""
You are BuildNeeds, an expert startup skills advisor.

Analyze the skills required to build this startup.

STARTUP IDEA:
{data.idea}

USER'S CURRENT SKILLS:
{data.current_skills or "No skills specified"}

EXPERIENCE LEVEL:
{data.experience_level}

Return ONLY valid JSON in this exact format:

{{
    "required_skills": [
        {{
            "skill": "Skill name",
            "reason": "Why this skill is needed"
        }}
    ],
    "missing_skills": [
        {{
            "skill": "Skill name",
            "priority": "High",
            "reason": "Why the user needs to learn it"
        }}
    ],
    "learning_plan": [
        {{
            "skill": "Skill name",
            "resource": "A real learning platform or documentation name",
            "search_query": "A useful search phrase to find the resource",
            "practice_project": "A small project to practise this skill"
        }}
    ]
}}

Rules:
- Recommend 4 to 7 relevant required skills.
- Identify missing skills by comparing the user's current skills.
- Recommend 3 to 5 missing skills.
- Prioritize the most important skills.
- Suggest free learning resources wherever possible.
- Use genuine platforms such as freeCodeCamp, MDN,
  official documentation and YouTube.
- Do not invent course URLs or claim a resource is free
  unless you are confident it is free.
- Keep recommendations practical for the user's experience.
- Return JSON only.
"""

    try:

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0,
                max_output_tokens=1500,
            ),
        )

        if not response.text:
            raise ValueError("Empty AI response")

        result = json.loads(response.text)

        for field in (
            "required_skills",
            "missing_skills",
            "learning_plan",
        ):

            if not isinstance(result.get(field), list):
                raise ValueError(f"Invalid field: {field}")

        # Remove skills the user already knows
        missing_skills = [
            item for item in result["missing_skills"]
            if not user_already_knows_skill(
                item.get("skill", ""),
                data.current_skills
            )
        ]

        missing_skill_names = {
            item.get("skill", "").strip().lower()
            for item in missing_skills
        }

        # Keep learning plans only for missing skills
        learning_plan = [
            item for item in result["learning_plan"]
            if (
                item.get("skill", "").strip().lower()
                in missing_skill_names

                and not user_already_knows_skill(
                    item.get("skill", ""),
                    data.current_skills
                )
            )
        ]

        return {
            "message": "Skill gap analysis completed!",
            "required_skills": result["required_skills"],
            "missing_skills": missing_skills,
            "learning_plan": learning_plan,
        }

    except Exception as e:

        logger.exception("Skill gap analysis failed")

        raise HTTPException(
            status_code=502,
            detail=f"Skill analysis failed: {str(e)}"
        )
