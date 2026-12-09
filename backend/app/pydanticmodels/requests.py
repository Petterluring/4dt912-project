"""Module for HTTP request models using Pydantic."""

from pydantic import Field, field_validator

from .models import AttributeBaseModel


class DataRequestModel(AttributeBaseModel):
    """Data request model for dataset-related requests.

    Requests may include
    - fetching all data or filtered
    - dimensionality reduction

    """
    indices: list[int] = Field(default_factory=list, description="List of indices for the data request.")

    @field_validator("indices")
    def validate_indices(cls, value: list[int]) -> list[int]:
        """Validate that all indices are non-negative."""
        if not all(i >= 0 for i in value):
            raise ValueError("All indices must be non-negative.")
        return value
