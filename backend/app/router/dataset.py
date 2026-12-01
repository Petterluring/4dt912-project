"""Health route for the FastAPI application."""

from fastapi import APIRouter

from app.dependencies import DatasetDependency

router = APIRouter(prefix="/api/dataset", tags=["dataset"])

@router.get("/dataset-health")
def dataset_health(
    data: DatasetDependency
) -> dict[str, str]:
    """Endpoint for dataset health check."""
    return {"message": "Healthy"}
