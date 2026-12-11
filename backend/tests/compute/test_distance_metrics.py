"""Tests for Gower distance input types."""

import numpy as np
import pandas as pd
import pytest

from app.compute import distance_metrics


@pytest.mark.parametrize(
    "values",
    [[1, 10, 100, 1], ["one", "ten", "hundred", "one"]],
    ids=["integer-categories", "string-categories"],
)
def test_categorical_encodings(values: list[int] | list[str]) -> None:
    """Treat integer and string encodings as categories rather than numeric values."""
    df = pd.DataFrame({"category": values})

    result = distance_metrics.build_gower_matrix(df, [], ["category"])

    assert result.shape == (4, 4)
    assert np.isfinite(result).all()
    assert result[0, 3] == 0
    assert result[0, 1] == result[0, 2] == 1


@pytest.mark.parametrize("numerical_dtype", ["int64", "float64"])
@pytest.mark.parametrize(
    "categories",
    [[1, 10, 1], ["one", "ten", "one"]],
    ids=["integer-categories", "string-categories"],
)
def test_mixed_numerical_and_categorical_types(numerical_dtype: str, categories: list[int] | list[str]) -> None:
    """Handle every combination of numeric and categorical input types."""
    df = pd.DataFrame(
        {"number": pd.Series([1, 2, 4], dtype=numerical_dtype), "category": categories}
    )
    reference = pd.DataFrame({"number": [1.0, 2.0, 4.0], "category": ["a", "b", "a"]})

    result = distance_metrics.build_gower_matrix(df, ["number"], ["category"])
    expected = distance_metrics.build_gower_matrix(reference, ["number"], ["category"])

    assert result.shape == (3, 3)
    assert np.isfinite(result).all()
    np.testing.assert_allclose(result, expected)
