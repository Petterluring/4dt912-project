"""Dataset route for the FastAPI application."""

from fastapi import APIRouter

from app.dependencies import AttributesByTypeDependency
from app.pydanticmodels.models import AttributeTypesModel

router = APIRouter(prefix="/api/dataset", tags=["dataset"])

@router.get("/attributes-by-type")
def dataset_attributes_by_type(
    attributes: AttributesByTypeDependency
) -> AttributeTypesModel:
    """Endpoint for retrieving dataset attributes categorized by their types."""
    return attributes

@router.get("/attributes")
def dataset_attributes(
    attributes: AttributesByTypeDependency
) -> list[str]:
    """Endpoint for retrieving dataset attributes."""
    return attributes.all_attributes
