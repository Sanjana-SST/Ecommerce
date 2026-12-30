
from fastapi import FastAPI
from sqlalchemy import text
from app.routes import products
from fastapi.middleware.cors import CORSMiddleware

from app.routes import products, orders, categories
from routers.auth import router as auth_router

from app.database import engine, Base
from app import models



app = FastAPI(title="ShopEase API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(products.router)
app.include_router(orders.router)
app.include_router(auth_router)

app.include_router(categories.router)



# Create database tables
Base.metadata.create_all(bind=engine)


@app.get("/")
def home():
    return {"message": "ShopEase Backend is running"}


@app.get("/test-db")
def test_database():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {"message": "MySQL connected successfully!"}

    except Exception as e:
        return {"error": str(e)}


