from fastapi import HTTPException, Security, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
from config import settings

security = HTTPBearer()

def verify_supabase_token(credentials: HTTPAuthorizationCredentials = Security(security)):
    token = credentials.credentials
    try:
        # Verify JWT using Supabase JWT Secret.
        # In production, ensure you use the exact JWT Secret from Supabase Dashboard.
        # We temporarily allow unverified decoding to extract UID for dev/test if JWT SECRET is missing,
        # but IT MUST be signed in production.
        
        jwt_secret = getattr(settings, "SUPABASE_JWT_SECRET", None)
        if not jwt_secret:
            # Fallback for dev: Unsafe decode!
            payload = jwt.decode(token, options={"verify_signature": False})
        else:
            payload = jwt.decode(token, jwt_secret, algorithms=["HS256"], audience="authenticated")
            
        return payload.get("sub") # Return the user ID (UUID)
        
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Dependency
async def get_current_user(request: Request, credentials: HTTPAuthorizationCredentials = Security(security)):
    user_id = verify_supabase_token(credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="User not found in token")
    return user_id
