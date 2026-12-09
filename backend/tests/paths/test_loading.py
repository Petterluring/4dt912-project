"""Tests for the load_csv_file and load_yaml_file functions in app.paths.loading."""
from pathlib import Path

import pandas as pd
import pytest

from app.paths.loading import load_csv_file, load_yaml_file


class TestLoadCsvFile:
    """Tests for the load_csv_file function."""

    def test_load_csv_file_reads_csv_from_path(self, tmp_path: Path) -> None:
        """Test that load_csv_file correctly reads a CSV file from a given path."""
        csv_path = tmp_path / "data.csv"
        csv_path.write_text("name,value\nAda,42\nGrace,7\n", encoding="utf-8")

        result = load_csv_file(csv_path)

        expected = pd.DataFrame({"name": ["Ada", "Grace"], "value": [42, 7]})
        pd.testing.assert_frame_equal(result, expected)

    def test_load_csv_file_accepts_string_path(self, tmp_path: Path) -> None:
        """Test that load_csv_file correctly reads a CSV file when given a string path."""
        csv_path = tmp_path / "data.csv"
        csv_path.write_text("value\n1\n2\n", encoding="utf-8")

        result = load_csv_file(str(csv_path))

        pd.testing.assert_frame_equal(result, pd.DataFrame({"value": [1, 2]}))

    def test_load_csv_file_raises_for_missing_path(self, tmp_path: Path) -> None:
        """Test that load_csv_file raises a FileNotFoundError for a missing path."""
        csv_path = tmp_path / "missing.csv"

        with pytest.raises(FileNotFoundError, match="Path does not exist"):
            load_csv_file(csv_path)

    def test_load_csv_file_raises_for_directory(self, tmp_path: Path) -> None:
        """Test that load_csv_file raises a ValueError when given a directory path."""
        with pytest.raises(ValueError, match="Expected a file"):
            load_csv_file(tmp_path)


class TestLoadYamlFile:
    """Tests for the load_yaml_file function."""

    def test_load_yaml_file_reads_simple_dict(self, tmp_path: Path) -> None:
        """Test that load_yaml_file correctly reads a simple YAML dictionary."""
        yaml_path = tmp_path / "config.yaml"
        yaml_path.write_text("name: test\nvalue: 42\n", encoding="utf-8")

        result = load_yaml_file(yaml_path)

        assert result == {"name": "test", "value": 42}

    def test_load_yaml_file_reads_nested_dict(self, tmp_path: Path) -> None:
        """Test that load_yaml_file correctly reads nested YAML dictionaries."""
        yaml_path = tmp_path / "config.yaml"
        yaml_path.write_text("database:\n  host: localhost\n  port: 5432\n", encoding="utf-8")

        result = load_yaml_file(yaml_path)

        assert result == {"database": {"host": "localhost", "port": 5432}}

    def test_load_yaml_file_reads_list_values(self, tmp_path: Path) -> None:
        """Test that load_yaml_file correctly reads YAML with list values."""
        yaml_path = tmp_path / "config.yaml"
        yaml_path.write_text("items:\n  - apple\n  - banana\n  - cherry\n", encoding="utf-8")

        result = load_yaml_file(yaml_path)

        assert result == {"items": ["apple", "banana", "cherry"]}

    def test_load_yaml_file_reads_complex_dict(self, tmp_path: Path) -> None:
        """Test that load_yaml_file correctly reads a complex YAML structure."""
        yaml_path = tmp_path / "config.yaml"
        yaml_content = """
users:
  - name: Alice
    age: 30
  - name: Bob
    age: 25
settings:
  debug: true
  timeout: 10
"""
        yaml_path.write_text(yaml_content, encoding="utf-8")

        result = load_yaml_file(yaml_path)

        expected = {
            "users": [
                {"name": "Alice", "age": 30},
                {"name": "Bob", "age": 25},
            ],
            "settings": {"debug": True, "timeout": 10},
        }
        assert result == expected

    def test_load_yaml_file_accepts_string_path(self, tmp_path: Path) -> None:
        """Test that load_yaml_file correctly reads a YAML file when given a string path."""
        yaml_path = tmp_path / "config.yaml"
        yaml_path.write_text("key: value\n", encoding="utf-8")

        result = load_yaml_file(str(yaml_path))

        assert result == {"key": "value"}

    def test_load_yaml_file_raises_for_missing_path(self, tmp_path: Path) -> None:
        """Test that load_yaml_file raises a FileNotFoundError for a missing path."""
        yaml_path = tmp_path / "missing.yaml"

        with pytest.raises(FileNotFoundError, match="Path does not exist"):
            load_yaml_file(yaml_path)

    def test_load_yaml_file_raises_for_directory(self, tmp_path: Path) -> None:
        """Test that load_yaml_file raises a ValueError when given a directory path."""
        with pytest.raises(ValueError, match="Expected a file"):
            load_yaml_file(tmp_path)

    def test_load_yaml_file_raises_for_non_dict_yaml(self, tmp_path: Path) -> None:
        """Test that load_yaml_file raises a ValueError when YAML content is not a dictionary."""
        yaml_path = tmp_path / "list.yaml"
        yaml_path.write_text("- item1\n- item2\n- item3\n", encoding="utf-8")

        with pytest.raises(ValueError, match="YAML file does not contain a dictionary"):
            load_yaml_file(yaml_path)

    def test_load_yaml_file_raises_for_scalar_yaml(self, tmp_path: Path) -> None:
        """Test that load_yaml_file raises a ValueError when YAML content is a scalar."""
        yaml_path = tmp_path / "scalar.yaml"
        yaml_path.write_text("just a string\n", encoding="utf-8")

        with pytest.raises(ValueError, match="YAML file does not contain a dictionary"):
            load_yaml_file(yaml_path)

    def test_load_yaml_file_raises_for_empty_yaml(self, tmp_path: Path) -> None:
        """Test that load_yaml_file raises a ValueError when YAML file is empty (None)."""
        yaml_path = tmp_path / "empty.yaml"
        yaml_path.write_text("", encoding="utf-8")

        with pytest.raises(ValueError, match="YAML file does not contain a dictionary"):
            load_yaml_file(yaml_path)
