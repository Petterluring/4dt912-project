"""Dependencies for accessing dependencies within the FastAPI application."""

from typing import Annotated, cast

from fastapi import Depends, Request
from pandas import DataFrame

from app.pydanticmodels import AttributeTypesModel


def get_data(request: Request) -> DataFrame:
    """Retrieve the data stored in the FastAPI application's state."""
    return cast(DataFrame, request.app.state.dataset)

DatasetDependency = Annotated[DataFrame, Depends(get_data)]

def get_attributes_by_type(request: Request) -> AttributeTypesModel:
    """Retrieve the attributes categorized by their types from the FastAPI application's state."""
    return cast(AttributeTypesModel, request.app.state.attribute_types)

AttributesByTypeDependency = Annotated[AttributeTypesModel, Depends(get_attributes_by_type)]
