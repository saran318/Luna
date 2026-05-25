from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.supabase_client import supabase

router = APIRouter()

class AuthRequest(BaseModel):
    email: str
    password: str

@router.post("/signup")
async def signup(req: AuthRequest):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase client not initialized")
    
    try:
        response = supabase.auth.sign_up({"email": req.email, "password": req.password})
        return {"message": "Signup successful", "user": response.user}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/login")
async def login(req: AuthRequest):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase client not initialized")
    
    try:
        response = supabase.auth.sign_in_with_password({"email": req.email, "password": req.password})
        return {"message": "Login successful", "session": response.session}
    except Exception as e:
        raise HTTPException(status_code=400, detail="Invalid credentials or error logging in")
