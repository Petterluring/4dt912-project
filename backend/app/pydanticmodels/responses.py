"""Pydantic response models."""

from typing import Any, Hashable

from pydantic import BaseModel


class DataResponseModel(BaseModel):
    """Response model for data requests."""
    message: str | None = None
    data: list[dict[str, Any]] | list[dict[Hashable, Any]] = []

