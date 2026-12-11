"""Module for dimensionality reduction computations."""
from typing import Any

from umap.umap_ import UMAP


def UMAP_builder(n_components: int = 2, kwargs: dict[str, Any] = {}) -> UMAP:
    """Build a UMAP instance from a precomputed distance matrix."""
    return UMAP(
        n_components=n_components,
        metric="precomputed",
        **kwargs
    ) # type: ignore[no-untyped-call]
