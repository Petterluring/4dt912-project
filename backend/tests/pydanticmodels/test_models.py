"""Tests for Pydantic models in app.pydanticmodels.models."""

import pytest
from pydantic import ValidationError

from app.pydanticmodels.models import AttributeTypesModel


class TestAttributeTypesModel:
    """Tests for the AttributeTypesModel class."""

    def test_create_empty_model(self) -> None:
        """Test that an empty AttributeTypesModel can be created with default values."""
        model = AttributeTypesModel()

        assert model.binary == []
        assert model.nominal == []
        assert model.numerical == []
        assert model.ordinal == []

    def test_create_model_with_binary_attributes(self) -> None:
        """Test creating a model with only binary attributes."""
        model = AttributeTypesModel(binary=["is_active", "is_verified"])

        assert model.binary == ["is_active", "is_verified"]
        assert model.nominal == []
        assert model.numerical == []
        assert model.ordinal == []

    def test_create_model_with_nominal_attributes(self) -> None:
        """Test creating a model with only nominal attributes."""
        model = AttributeTypesModel(nominal=["color", "country"])

        assert model.binary == []
        assert model.nominal == ["color", "country"]
        assert model.numerical == []
        assert model.ordinal == []

    def test_create_model_with_numerical_attributes(self) -> None:
        """Test creating a model with only numerical attributes."""
        model = AttributeTypesModel(numerical=["age", "income"])

        assert model.binary == []
        assert model.nominal == []
        assert model.numerical == ["age", "income"]
        assert model.ordinal == []

    def test_create_model_with_ordinal_attributes(self) -> None:
        """Test creating a model with only ordinal attributes."""
        model = AttributeTypesModel(ordinal=["education_level", "satisfaction"])

        assert model.binary == []
        assert model.nominal == []
        assert model.numerical == []
        assert model.ordinal == ["education_level", "satisfaction"]

    def test_create_model_with_all_attribute_types(self) -> None:
        """Test creating a model with all attribute types populated."""
        model = AttributeTypesModel(
            binary=["is_active"],
            nominal=["color"],
            numerical=["age"],
            ordinal=["satisfaction"],
        )

        assert model.binary == ["is_active"]
        assert model.nominal == ["color"]
        assert model.numerical == ["age"]
        assert model.ordinal == ["satisfaction"]

    def test_create_model_with_duplicate_attributes(self) -> None:
        """Test that the model removes duplicate attributes within each type."""
        model = AttributeTypesModel(
            binary=["is_active", "is_active"],
            nominal=["color", "color"],
            numerical=["age", "age"],
            ordinal=["satisfaction", "satisfaction"],
        )

        assert model.binary == ["is_active"]
        assert model.nominal == ["color"]
        assert model.numerical == ["age"]
        assert model.ordinal == ["satisfaction"]

    def test_all_attributes_property_empty_model(self) -> None:
        """Test that all_attributes returns empty list for an empty model."""
        model = AttributeTypesModel()

        assert model.all_attributes == []

    def test_all_attributes_property_single_type(self) -> None:
        """Test that all_attributes returns all attributes for single attribute type."""
        model = AttributeTypesModel(binary=["a", "b", "c"])

        assert model.all_attributes == ["a", "b", "c"]

    def test_all_attributes_property_multiple_types(self) -> None:
        """Test that all_attributes returns concatenated list of all attribute types."""
        model = AttributeTypesModel(
            binary=["bin1", "bin2"],
            nominal=["nom1"],
            numerical=["num1", "num2", "num3"],
            ordinal=["ord1"],
        )

        expected = ["bin1", "bin2", "nom1", "num1", "num2", "num3", "ord1"]
        assert model.all_attributes == expected


    def test_categorical_attributes_property_excludes_numerical(self) -> None:
        """Test that categorical_attributes includes binary, nominal, ordinal but not numerical."""
        model = AttributeTypesModel(
            binary=["bin1"],
            nominal=["nom1"],
            numerical=["num1"],
            ordinal=["ord1"],
        )

        expected = ["bin1", "nom1", "ord1"]
        assert model.categorical_attributes == expected

    def test_categorical_attributes_property_with_only_numerical(self) -> None:
        """Test that categorical_attributes returns empty list when only numerical attributes."""
        model = AttributeTypesModel(numerical=["age", "income", "height"])

        assert model.categorical_attributes == []


    def test_model_accepts_dict_initialization(self) -> None:
        """Test that the model can be initialized from a dictionary."""
        data = {
            "binary": ["b1", "b2"],
            "nominal": ["no1", "no2"],
            "numerical": ["n1"],
            "ordinal": ["o1", "o2"],
        }

        model = AttributeTypesModel(**data)

        assert model.binary == ["b1", "b2"]
        assert model.nominal == ["no1", "no2"]
        assert model.numerical == ["n1"]
        assert model.ordinal == ["o1", "o2"]

    def test_model_rejects_invalid_type_for_binary(self) -> None:
        """Test that the model rejects non-list values for binary attribute."""
        with pytest.raises(ValidationError):
            AttributeTypesModel(binary="not_a_list") # type: ignore[arg-type]

    def test_model_rejects_invalid_type_for_nominal(self) -> None:
        """Test that the model rejects non-list values for nominal attribute."""
        with pytest.raises(ValidationError):
            AttributeTypesModel(nominal=42) # type: ignore[arg-type]

    def test_model_rejects_invalid_type_for_numerical(self) -> None:
        """Test that the model rejects non-list values for numerical attribute."""
        with pytest.raises(ValidationError):
            AttributeTypesModel(numerical={"key": "value"}) # type: ignore[arg-type]

    def test_model_rejects_invalid_type_for_ordinal(self) -> None:
        """Test that the model rejects non-list values for ordinal attribute."""
        with pytest.raises(ValidationError):
            AttributeTypesModel(ordinal=None) # type: ignore[arg-type]

    def test_model_rejects_duplicate_attributes_across_types(self) -> None:
        """Test that the model rejects duplicate attribute names across different types."""
        with pytest.raises(ValidationError):
            AttributeTypesModel(
                binary=["age"],
                nominal=["age"],
                numerical=["age"],
                ordinal=["age"],
            )
