from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Saju API Backend")

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], # Add production URLs later
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Saju FastAPI API is running."}

# Import routers
from routers import members, reports, wallet

app.include_router(members.router)
app.include_router(reports.router)
app.include_router(wallet.router)
