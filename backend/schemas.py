from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import date, time

class MemberCreate(BaseModel):
    name: str
    gender: str
    birth_date: date
    birth_time: Optional[time] = None
    calendar_type: str
    relation: Optional[str] = "me"

class WalletCharge(BaseModel):
    amount: int
    payment_key: str
    order_id: str

class ReportCreate(BaseModel):
    title: str
    report_type: str
    content: Dict[str, Any]
