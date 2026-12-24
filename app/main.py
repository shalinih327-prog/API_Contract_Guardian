from fastapi.responses import FileResponse
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from app.compare import router as compare_router
from app.database import engine, Base
from app import models

app = FastAPI(
    title="API Contract Guardian",
    description="An API schema drift and breaking-change detection platform.",
    version="1.0.0"
)

app.mount(
    "/static",
    StaticFiles(directory="app/static"),
    name="static"
)

Base.metadata.create_all(bind=engine)

app.include_router(compare_router)


@app.get("/")
def home():
    return FileResponse("app/static/index.html")