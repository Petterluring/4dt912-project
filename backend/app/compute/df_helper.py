"""Module for DataFrame helper functions.

Provides utility functions for common DataFrame operations.
"""

import pandas as pd

from app.errors import ColumnNotFoundError, IndexOutOfRangeError


def fetch_rows(df: pd.DataFrame, columns: list[str] = list(), indices: list[int] = list()) -> pd.DataFrame:
    """Fetch rows from the DataFrame based on specified columns and indices.

    Args:
        df (pd.DataFrame): The DataFrame to fetch rows from.
        columns (list[str]): List of columns to include in the result.
        indices (list[int]): List of row indices to fetch.

    Returns:
        pd.DataFrame: DataFrame containing the requested rows and columns.

    Raises:
        ColumnNotFoundError: If any of the specified columns do not exist in the DataFrame.
        IndexOutOfRangeError: If any of the specified indices are out of range.

    """
    _df = df
    if columns:
        missing_columns = [col for col in columns if col not in df.columns]
        if missing_columns:
            raise ColumnNotFoundError(missing_columns)
        _df = df[columns]
    if indices:
        max_index = len(_df) - 1
        indices_out_of_range = [i for i in indices if i > max_index or i < 0]
        if indices_out_of_range:
            raise IndexOutOfRangeError(indices_out_of_range)
        _df = _df.iloc[indices]
    return _df
