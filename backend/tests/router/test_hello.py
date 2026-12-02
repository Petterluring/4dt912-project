"""Tests for the router.hello module."""

from collections.abc import Iterator

import pandas as pd
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.dependencies.deps import get_data
from app.router.hello import router


@pytest.fixture
def client() -> Iterator[TestClient]:
    """Create an isolated app with a mocked dataset dependency."""
    def mock_get_data() -> pd.DataFrame:
        dataset = pd.DataFrame(
            {"student_id": [101, 102, 103, 104], "score": [75, 80, 85, 90]}
        )
        dataset.attrs["dataset_name"] = "sample.csv"
        return dataset

    app = FastAPI()
    app.include_router(router)
    app.dependency_overrides[get_data] = mock_get_data
    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


def test_hello(client: TestClient) -> None:
    """Return the greeting from the hello endpoint."""
    response = client.get("/api/hello/")

    assert response.status_code == 200
    assert response.json() == {"message": "Hello from FastAPI"}


def test_hello_dataset(client: TestClient) -> None:
    """Return metadata for the dataset provided by the dependency."""
    response = client.get("/api/hello/dataset")

    assert response.status_code == 200
    assert response.json() == {
        "message": "Hello from the dataset",
        "metadata": {
            "dataset_name": "sample.csv",
            "dataset_size": 4,
            "columns_count": 2,
            "columns": ["student_id", "score"],
        },
    }
