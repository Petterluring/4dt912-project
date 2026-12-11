"""Dataset computations route for the FastAPI application."""
from typing import Any

from fastapi import APIRouter

from app.compute.distance_metrics import build_gower_matrix
from app.dependencies.deps import AttributesByTypeDependency, DatasetDependency, UMAPDependency
from app.pydanticmodels.models import AttributeBaseModel

router = APIRouter(prefix="/api/dataset/compute", tags=["dataset"])

@router.post("/dimensionality_reduction")
def dimensionality_reduction(
    request: AttributeBaseModel,
    attribute_types: AttributesByTypeDependency,
    dataset: DatasetDependency,
    umap_dep: UMAPDependency,
) -> dict[str, Any]:
    """Endpoint for performing dimensionality reduction on the dataset."""
    missing_columns = [col for col in request.attributes if col not in attribute_types.all_attributes]
    numerical_columns = [col for col in request.attributes if col in attribute_types.numerical]
    categorical_columns = [col for col in request.attributes if col in attribute_types.categorical]

    gower = build_gower_matrix(
        dataset,
        numerical_columns=numerical_columns,
        categorical_columns=categorical_columns + missing_columns # We add the missing columns and let
                                                                  # build_gower_matrix handle the validation
    )

    umap_embedding = umap_dep.fit_transform(gower)  # type: ignore[no-untyped-call]
    print(umap_embedding)

    return {"message": "Dimensionality reduction not implemented yet."}
