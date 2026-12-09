"""Tests for the request models in app.pydanticmodels.requests."""

import pytest
from pydantic import ValidationError

from app.pydanticmodels.requests import DataRequestModel


def test_defaults_are_empty_lists() -> None:
    """Default to empty columns and indices."""
    model = DataRequestModel()

    assert model.columns == []
    assert model.indices == []


def test_default_lists_are_not_shared() -> None:
    """Each instance gets its own default lists."""
    first = DataRequestModel()
    first.columns.append("a")

    assert DataRequestModel().columns == []


def test_accepts_valid_values() -> None:
    """Accept columns and non-negative indices, including zero."""
    model = DataRequestModel(columns=["a", "b"], indices=[0, 2, 5])

    assert model.columns == ["a", "b"]
    assert model.indices == [0, 2, 5]


@pytest.mark.parametrize("indices", [[-1], [0, 1, -3]])
def test_rejects_negative_indices(indices: list[int]) -> None:
    """Reject any negative index."""
    with pytest.raises(ValidationError, match="non-negative"):
        DataRequestModel(indices=indices)


def test_rejects_non_integer_indices() -> None:
    """Reject indices that cannot be parsed as integers."""
    with pytest.raises(ValidationError):
        DataRequestModel(indices=["x"]) # type: ignore[list-item]
