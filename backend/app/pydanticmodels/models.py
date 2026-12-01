"""Module for general purpose Pydantic models."""

from pydantic import BaseModel, Field, field_validator, model_validator


class AttributeTypesModel(BaseModel):
    """Model for storing dataset attributes, organized by type."""
    binary: list[str] = Field(default_factory=list, description="List of binary attribute names.")
    nominal: list[str] = Field(default_factory=list, description="List of nominal attribute names.")
    numerical: list[str] = Field(default_factory=list, description="List of numerical attribute names.")
    ordinal: list[str] = Field(default_factory=list, description="List of ordinal attribute names.")

    @field_validator("*", mode="before")
    def remove_duplicate_features(cls, v: str) -> str:
        """Remove duplicate features from lists before validation."""
        if isinstance(v, list):
            return list(dict.fromkeys(v))
        return v

    @model_validator(mode="after")
    def check_unique_strings(self) -> "AttributeTypesModel":
        """Ensure attribute names are unique within each attribute type."""
        all_attributes = self.all_attributes
        if len(all_attributes) != len(set(all_attributes)):
            raise ValueError("All attribute names must be unique across all types.")
        return self

    @property
    def all_attributes(self) -> list[str]:
        """Get a list of all attribute names across all types."""
        return self.binary + self.nominal + self.numerical + self.ordinal

    @property
    def categorical_attributes(self) -> list[str]:
        """Get a list of all categorical attribute names."""
        return self.binary + self.nominal + self.ordinal
