from fastapi import APIRouter, Depends, HTTPException
from typing import List
from auth import get_current_user
from database import supabase
from schemas import ReportCreate

router = APIRouter(prefix="/api/reports", tags=["Reports"])

@router.get("/")
def get_reports(user_id: str = Depends(get_current_user)):
    response = supabase.table("reports").select("id, title, report_type, created_at").eq("user_id", user_id).order("created_at", desc=True).execute()
    return response.data

@router.get("/{report_id}")
def get_report(report_id: str, user_id: str = Depends(get_current_user)):
    response = supabase.table("reports").select("*").eq("id", report_id).eq("user_id", user_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Report not found")
    return response.data[0]

@router.post("/")
def create_report(report: ReportCreate, user_id: str = Depends(get_current_user)):
    # In the future, Saju logic generation will happen here.
    # For now, it just saves the generated report.
    data = report.model_dump()
    data["user_id"] = user_id
    response = supabase.table("reports").insert(data).execute()
    
    if not response.data:
        raise HTTPException(status_code=400, detail="Failed to create report")
    return response.data[0]
