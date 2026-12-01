"""Module for custom error classes."""


class ColumnNotFoundError(Exception):
    """Exception raised when a specified column is not found in a DataFrame."""

    def __init__(self, columns: list[str]):
        self.columns = columns
        super().__init__(f"Columns not found in DataFrame: {columns}")

class IndexOutOfRangeError(Exception):
    """Exception raised when a specified index is out of range in a DataFrame."""

    def __init__(self, indices: list[int]):
        self.indices = indices
        super().__init__(f"Indices out of range in DataFrame: {indices}")
