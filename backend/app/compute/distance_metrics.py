"""Module for distance metric computations."""

import numpy as np
import numpy.typing as npt
import pandas as pd
from gower import gower_matrix  # type: ignore[import-untyped]

from app.errors import ColumnNotFoundError


def build_gower_matrix(
    df: pd.DataFrame,
    numerical_columns: list[str],
    categorical_columns: list[str]
) -> npt.NDArray[np.float32]:
    """Build a Gower distance matrix for the given DataFrame using specified numerical and categorical columns."""
    columns = numerical_columns + categorical_columns
    missing_columns = [col for col in columns if col not in df.columns]
    if missing_columns:
        raise ColumnNotFoundError(missing_columns)

    df_selected = df[columns]
    df_selected[numerical_columns] = df_selected[numerical_columns].astype(np.float64)
    df_selected[categorical_columns] = df_selected[categorical_columns].astype(str)
    cat_features = df_selected.columns.isin(categorical_columns)
    return gower_matrix(df_selected, cat_features=cat_features) # type: ignore[no-any-return]
