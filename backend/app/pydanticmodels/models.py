"""Module for general purpose Pydantic models."""

from pydantic import BaseModel, Field


class AttributeTypesModel(BaseModel):
    """Model for storing dataset attributes, organized by type."""
    binary: list[str] = Field(default_factory=list, description="List of binary attribute names.")
    nominal: list[str] = Field(default_factory=list, description="List of nominal attribute names.")
    numerical: list[str] = Field(default_factory=list, description="List of numerical attribute names.")
    ordinal: list[str] = Field(default_factory=list, description="List of ordinal attribute names.")

    @property
    def all_attributes(self) -> list[str]:
        """Get a list of all attribute names across all types."""
        return self.binary + self.nominal + self.numerical + self.ordinal

    @property
    def categorical_attributes(self) -> list[str]:
        """Get a list of all categorical attribute names."""
        return self.binary + self.nominal + self.ordinal
