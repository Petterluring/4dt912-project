"""Application-wide dependencies."""

from app.paths.constants import DATA_DIR

_processed_data_dir = DATA_DIR / "processed"

csv_file_path = _processed_data_dir / "student_dropout_dataset.csv"
attribute_types_path = _processed_data_dir / "attribute_types.yaml"

_random_state = 42
umap_kwargs = {
    "n_neighbors": 15,
    "min_dist": 0.1,
    "spread": 1.0,
    "n_epochs": 500,
    "learning_rate": 1.0,
    "init": "spectral",
    "random_state": _random_state,
    "n_jobs": -1,
    "compatibility_layout": True,
}
