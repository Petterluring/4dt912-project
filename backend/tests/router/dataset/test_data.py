"""Tests for the router.dataset.data module."""

from collections.abc import Iterator
from typing import Any

import pandas as pd
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.dependencies.deps import get_data
from app.exception_handlers import register_exception_handlers
from app.router.dataset.data import router


@pytest.fixture
def client() -> Iterator[TestClient]:
    """Create an isolated app with a controlled dataset."""
    def mock_get_data() -> pd.DataFrame:
        return pd.DataFrame(
            {"student_id": [101, 102, 103], "score": [75, 80, 85], "passed": [True, True, False]},
            index=[10, 20, 30],
        )

    app = FastAPI()
    register_exception_handlers(app)
    app.include_router(router)
    app.dependency_overrides[get_data] = mock_get_data
    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


@pytest.mark.parametrize(
    ("payload", "expected"),
    [
        (
            {},
            [
                {"student_id": 101, "score": 75, "passed": True},
                {"student_id": 102, "score": 80, "passed": True},
                {"student_id": 103, "score": 85, "passed": False},
            ],
        ),
        (
            {"attributes": ["score"]},
            [{"score": 75}, {"score": 80}, {"score": 85}],
        ),
        (
            {"indices": [2, 0]},
            [
                {"student_id": 103, "score": 85, "passed": False},
                {"student_id": 101, "score": 75, "passed": True},
            ],
        ),
        (
            {"attributes": ["passed", "student_id"], "indices": [1, 0, 1]},
            [
                {"passed": True, "student_id": 102},
                {"passed": True, "student_id": 101},
                {"passed": True, "student_id": 102},
            ],
        ),
    ],
)
def test_fetch_rows(client: TestClient, payload: dict[str, Any], expected: list[dict[str, Any]]) -> None:
    """Return records selected by the request."""
    response = client.post("/api/dataset/fetch-rows", json=payload)

    assert response.status_code == 200
    assert response.json() == {"message": "Fetching rows", "data": expected}


@pytest.mark.parametrize(
    ("payload", "field"),
    [
        ({"indices": [-1]}, "indices"),
        ({"indices": ["not-an-index"]}, "indices"),
        ({"indices": "not-a-list"}, "indices"),
        ({"attributes": [123]}, "attributes"),
        ({"attributes": "not-a-list"}, "attributes"),
    ],
)
def test_fetch_rows_rejects_invalid_request(
    client: TestClient, payload: dict[str, Any], field: str
) -> None:
    """Reject invalid request fields during validation."""
    response = client.post("/api/dataset/fetch-rows", json=payload)

    assert response.status_code == 422
    assert any(error["loc"][:2] == ["body", field] for error in response.json()["detail"])


def test_fetch_rows_requires_body(client: TestClient) -> None:
    """Reject requests without a body."""
    response = client.post("/api/dataset/fetch-rows")

    assert response.status_code == 422


def test_fetch_rows_missing_attributes(client: TestClient) -> None:
    """Return a client error for unknown attributes."""
    response = client.post("/api/dataset/fetch-rows", json={"attributes": ["score", "missing"]})

    assert response.status_code == 422
    assert response.json() == {"detail": "Columns not found in DataFrame: ['missing']"}


def test_fetch_rows_out_of_range_indices(client: TestClient) -> None:
    """Return a client error for out-of-range row positions."""
    response = client.post("/api/dataset/fetch-rows", json={"indices": [0, 3, 10]})

    assert response.status_code == 422
    assert response.json() == {"detail": "Indices out of range in DataFrame: [3, 10]"}

