from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.supabase_client import supabase_admin

router = APIRouter()

class ProfileUpdate(BaseModel):
    user_id: str
    cycle_length: int
    period_length: int
    last_period_date: str

@router.get("/{user_id}")
async def get_profile(user_id: str):
    if not supabase_admin:
        raise HTTPException(status_code=500, detail="Supabase client not initialized")
    
    try:
        # Get from user_metadata in Auth using Service Role Key
        response = supabase_admin.auth.admin.get_user_by_id(user_id)
        # Auth Admin returns a User object
        user = response.user
        metadata = user.user_metadata or {}
        
        return {
            "user_id": user_id,
            "cycle_length": metadata.get("cycle_length", 28),
            "period_length": metadata.get("period_length", 5),
            "last_period_date": metadata.get("last_period_date", "")
        }
    except Exception as e:
        print(f"Error fetching profile metadata: {str(e)}")
        # Default fallback
        return {
            "user_id": user_id,
            "cycle_length": 28,
            "period_length": 5,
            "last_period_date": ""
        }

@router.post("/")
async def update_profile(profile: ProfileUpdate):
    if not supabase_admin:
        raise HTTPException(status_code=500, detail="Supabase client not initialized")
    
    try:
        data = {
            "cycle_length": profile.cycle_length,
            "period_length": profile.period_length,
            "last_period_date": profile.last_period_date
        }
        # Save cycle settings into the user_metadata field
        response = supabase_admin.auth.admin.update_user_by_id(
            profile.user_id,
            {"user_metadata": data}
        )
        return {"message": "Profile updated in metadata", "data": profile.dict()}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
