from fastapi import APIRouter, Depends, HTTPException
from typing import List
from auth import get_current_user
from database import supabase
from schemas import MemberCreate

router = APIRouter(prefix="/api/members", tags=["Members"])

@router.get("/")
def get_members(user_id: str = Depends(get_current_user)):
    response = supabase.table("members").select("*").eq("user_id", user_id).execute()
    return response.data

@router.post("/")
def create_member(member: MemberCreate, user_id: str = Depends(get_current_user)):
    data = member.model_dump()
    # Pydantic date/time needs string conversion for Supabase
    data["birth_date"] = data["birth_date"].isoformat()
    if data["birth_time"]:
        data["birth_time"] = data["birth_time"].isoformat()
        
    data["user_id"] = user_id
    response = supabase.table("members").insert(data).execute()
    
    if not response.data:
        raise HTTPException(status_code=400, detail="Failed to create member")
    return response.data[0]

@router.delete("/{member_id}")
def delete_member(member_id: str, user_id: str = Depends(get_current_user)):
    # RLS policies ensure users can only delete their own members, but we also enforce it here
    response = supabase.table("members").delete().eq("id", member_id).eq("user_id", user_id).execute()
    return {"status": "success", "deleted_id": member_id}
