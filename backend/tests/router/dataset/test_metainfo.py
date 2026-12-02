"""Tests for the router.dataset.metainfo module."""

from collections.abc import Iterator

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.dependencies.deps import get_attributes_by_type
from app.pydanticmodels import AttributeTypesModel
from app.router.dataset.metainfo import router


@pytest.fixture
def client() -> Iterator[TestClient]:
    """Create an isolated app with a mocked attribute types dependency."""
    def mock_get_attributes_by_type() -> AttributeTypesModel:
        return AttributeTypesModel(
            binary=["passed"],
            nominal=["gender", "school"],
            numerical=["score", "age"],
            ordinal=["grade"],
        )

    app = FastAPI()
    app.include_router(router)
    app.dependency_overrides[get_attributes_by_type] = mock_get_attributes_by_type
    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


def test_dataset_attributes_by_type(client: TestClient) -> None:
    """Return the attributes grouped by their type."""
    response = client.get("/api/dataset/attributes-by-type")

    assert response.status_code == 200
    assert response.json() == {
        "binary": ["passed"],
        "nominal": ["gender", "school"],
        "numerical": ["score", "age"],
        "ordinal": ["grade"],
    }


def test_dataset_attributes(client: TestClient) -> None:
    """Return a flat list of all attributes in type order."""
    response = client.get("/api/dataset/attributes")

    assert response.status_code == 200
    assert response.json() == ["passed", "gender", "school", "score", "age", "grade"]


def test_empty_attribute_types() -> None:
    """Return empty results when no attributes are defined."""
    def mock_get_attributes_by_type() -> AttributeTypesModel:
        return AttributeTypesModel()

    app = FastAPI()
    app.include_router(router)
    app.dependency_overrides[get_attributes_by_type] = mock_get_attributes_by_type

    with TestClient(app) as client:
        by_type = client.get("/api/dataset/attributes-by-type")
        flat = client.get("/api/dataset/attributes")

    assert by_type.json() == {"binary": [], "nominal": [], "numerical": [], "ordinal": []}
    assert flat.json() == []

    app.dependency_overrides.clear()
