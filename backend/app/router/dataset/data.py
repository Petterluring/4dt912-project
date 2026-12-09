"""Module for data related operations."""

from fastapi import APIRouter

from app.compute.df_helper import fetch_rows as fetch_rows_helper
from app.dependencies import DatasetDependency
from app.pydanticmodels.requests import DataRequestModel
from app.pydanticmodels.responses import DataResponseModel

router = APIRouter(prefix="/api/dataset", tags=["dataset"])

@router.post("/fetch-rows")
def fetch_rows(
    request: DataRequestModel,
    data_dep: DatasetDependency
) -> DataResponseModel:
    """Fetch rows from the dataset based on the request model."""
    result_df = fetch_rows_helper(data_dep, request.attributes, request.indices)
    return DataResponseModel(
        message="Fetching rows",
        data=result_df.to_dict(orient="records")
    )
