"""Main entry point for the FastAPI application."""
from contextlib import asynccontextmanager
from logging import getLogger
from typing import AsyncGenerator

from fastapi import FastAPI
from pydantic_core import ValidationError

from app.app_dependencies import attribute_types_path, csv_file_path, umap_kwargs
from app.compute.dr_builder import UMAP_builder
from app.exception_handlers import register_exception_handlers
from app.paths.loading import load_csv_file, load_yaml_file
from app.pydanticmodels import AttributeTypesModel
from app.router import health, hello
from app.router.dataset import computations, data, metainfo

logger = getLogger("uvicorn.error")

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Manage the lifespan of the FastAPI application."""
    logger.info("Starting FastAPI application lifespan management.")

    try:
        df = load_csv_file(csv_file_path)
        df.attrs["dataset_name"] = csv_file_path.name
        app.state.dataset = df
        logger.info(f"CSV file loaded successfully: {csv_file_path}")
    except FileNotFoundError as e:
        logger.error(e)
        raise SystemExit(1)
    except ValueError as e:
        logger.error(e)
        raise SystemExit(1)

    try:
        attribute_types = load_yaml_file(attribute_types_path)
        app.state.attribute_types = AttributeTypesModel.model_validate(attribute_types)
        logger.info(f"Attribute types loaded and validated successfully: {attribute_types_path}")
    except FileNotFoundError as e:
        logger.error(e)
        raise SystemExit(1)
    except ValueError as e:
        logger.error(e)
        raise SystemExit(1)
    except ValidationError as e:
        logger.error(e)
        raise SystemExit(1)

    app.state.umap = UMAP_builder(
        n_components=2,
        kwargs=umap_kwargs
    )

    yield
    # Perform any shutdown actions here
    logger.info("Shutting down FastAPI application lifespan management.")

app = FastAPI(lifespan=lifespan)
register_exception_handlers(app)
app.include_router(hello.router)
app.include_router(health.router)
app.include_router(computations.router)
app.include_router(data.router)
app.include_router(metainfo.router)

@app.get("/")
def read_root() -> dict[str, str]:
    """Root endpoint returning a welcome message."""
    return {"message": "Welcome to 4DT912 Backend"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
