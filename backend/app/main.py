from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import init_db
from .routers import ai_router, auth_router, discover_router, panel_router, portfolio_router, public_users_router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="Portfolio Builder API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ai_router.router)
app.include_router(auth_router.router)
app.include_router(panel_router.router)
app.include_router(portfolio_router.router)
app.include_router(discover_router.router)
app.include_router(public_users_router.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
