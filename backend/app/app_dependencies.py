"""Application-wide dependencies."""

from app.paths.constants import DATA_DIR

_processed_data_dir = DATA_DIR / "processed"

csv_file_path = _processed_data_dir / "student_dropout_dataset.csv"
attribute_types_path = _processed_data_dir / "attribute_types.yaml"
