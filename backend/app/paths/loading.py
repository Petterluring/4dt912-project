"""Module for file loading functions."""

from pathlib import Path
from typing import Any

from pandas import DataFrame, read_csv
from yaml import safe_load

from .validation import validate_path


def load_csv_file(path: Path | str) -> DataFrame:
    """Load a CSV file into a DataFrame.

    Args:
        path (Path | str): The path to the CSV file.

    Returns:
        DataFrame: The loaded CSV data.

    Raises:
        FileNotFoundError: If the file does not exist.
        ValueError: If the path is not a file.

    """
    if isinstance(path, str):
        path = Path(path)
    validate_path(path, isFile=True)
    return read_csv(path)


def load_yaml_file(path: Path | str) -> dict[str, Any]:
    """Load a YAML file into a dictionary.

    Args:
        path (Path | str): The path to the YAML file.

    Returns:
        dict[str, Any]: The loaded YAML data.

    Raises:
        FileNotFoundError: If the file does not exist.
        ValueError: If the path is not a file.

    """
    if isinstance(path, str):
        path = Path(path)
    validate_path(path, isFile=True)
    with open(path, "r") as f:
        dct = safe_load(f)
        if not isinstance(dct, dict):
            raise ValueError(f"YAML file does not contain a dictionary: {path}")
        return dct
