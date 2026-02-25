from fastapi import APIRouter, Depends, HTTPException
from auth import get_current_user
from database import supabase
from schemas import WalletCharge

router = APIRouter(prefix="/api/wallet", tags=["Wallet"])

@router.get("/")
def get_wallet(user_id: str = Depends(get_current_user)):
    response = supabase.table("wallet").select("credits").eq("user_id", user_id).execute()
    if not response.data:
        # If no wallet exists (which shouldn't happen due to trigger), return 0
        return {"credits": 0}
    return response.data[0]

@router.post("/charge")
def charge_wallet(charge_data: WalletCharge, user_id: str = Depends(get_current_user)):
    # In a real scenario, you would verify Toss Payments here using the payment_key and order_id
    # e.g., requests.post("https://api.tosspayments.com/v1/payments/confirm", ...)
    
    # For now, we simulate a successful charge
    current_wallet = get_wallet(user_id)
    new_balance = current_wallet["credits"] + charge_data.amount
    
    response = supabase.table("wallet").update({"credits": new_balance}).eq("user_id", user_id).execute()
    
    if not response.data:
        raise HTTPException(status_code=400, detail="Failed to update wallet")
        
    return {"status": "success", "new_balance": new_balance}
