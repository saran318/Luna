from fastapi import APIRouter
from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional

router = APIRouter()

class CycleData(BaseModel):
    last_period: str
    cycle_length: int = 28
    period_length: int = 5

class NotificationResponse(BaseModel):
    messages: List[str]

@router.post("/evaluate", response_model=NotificationResponse)
async def evaluate_notifications(data: CycleData):
    messages = []
    
    # Parse last period date
    try:
        last_period_date = datetime.strptime(data.last_period, "%Y-%m-%d")
        today = datetime.now()
        
        # Calculate difference in days
        diff = today - last_period_date
        diff_days = diff.days
        
        if diff_days < 0:
            return {"messages": []} # Cycle hasn't started
            
        # Determine day in current cycle
        day_in_cycle = diff_days % data.cycle_length
        
        # Phase logic and wellness messages
        if day_in_cycle < data.period_length:
            return {"messages": [
                "Stay warm and use a heating pad today 🌙",
                "Remember to drink plenty of water to stay hydrated! 💧",
                "Be gentle with yourself. Your body is resting."
            ]}
        elif day_in_cycle < data.period_length + 6:
            # Follicular
            return {"messages": ["Hydration helps your energy levels today! 💧"]}
        elif day_in_cycle < data.period_length + 9:
            # Ovulation
            return {"messages": ["You're glowing today! Keep up the great hydration. ✨"]}
        else:
            # Luteal
            return {"messages": [
                "Your body is winding down. Make sure to stay consistently hydrated. 🍵",
                "Craving comfort? Treat yourself, but don't forget your water! 💧"
            ]}
            
    except Exception as e:
        print(f"Error computing notifications: {e}")
        return {"messages": []}
