"""Tests for the fetch_rows function in app.compute.df_helper."""

import pandas as pd
import pytest

from app.compute.df_helper import fetch_rows
from app.errors import ColumnNotFoundError, IndexOutOfRangeError


@pytest.fixture
def df() -> pd.DataFrame:
    """Create a small DataFrame for testing."""
    return pd.DataFrame({"a": [1, 2, 3, 4], "b": ["w", "x", "y", "z"], "c": [0.1, 0.2, 0.3, 0.4]})


def test_returns_everything_without_columns_or_indices(df: pd.DataFrame) -> None:
    """Return the full DataFrame when no filters are given."""
    pd.testing.assert_frame_equal(fetch_rows(df), df)


def test_selects_columns(df: pd.DataFrame) -> None:
    """Return only the requested columns, in the requested order."""
    result = fetch_rows(df, ["c", "a"], [])

    assert list(result.columns) == ["c", "a"]
    assert len(result) == 4


def test_selects_indices(df: pd.DataFrame) -> None:
    """Return only the requested rows, in the requested order."""
    result = fetch_rows(df, [], [3, 0])

    assert result["a"].tolist() == [4, 1]
    assert result["b"].tolist() == ["z", "w"]


def test_selects_columns_and_indices(df: pd.DataFrame) -> None:
    """Apply both column and row selection."""
    result = fetch_rows(df, ["b"], [1, 2])

    assert list(result.columns) == ["b"]
    assert result["b"].tolist() == ["x", "y"]


def test_missing_columns_raise(df: pd.DataFrame) -> None:
    """Raise ColumnNotFoundError listing all missing columns."""
    with pytest.raises(ColumnNotFoundError) as exc_info:
        fetch_rows(df, ["a", "nope", "also_nope"], [])

    assert exc_info.value.columns == ["nope", "also_nope"]


@pytest.mark.parametrize("indices", [[4], [-1], [0, 10, -2]])
def test_out_of_range_indices_raise(df: pd.DataFrame, indices: list[int]) -> None:
    """Raise IndexOutOfRangeError for indices outside the DataFrame."""
    with pytest.raises(IndexOutOfRangeError) as exc_info:
        fetch_rows(df, [], indices)

    assert exc_info.value.indices == [i for i in indices if i > 3 or i < 0]


def test_does_not_modify_input(df: pd.DataFrame) -> None:
    """Leave the original DataFrame untouched."""
    original = df.copy()

    fetch_rows(df, ["a"], [0])

    pd.testing.assert_frame_equal(df, original)
