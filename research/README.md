# Setup

This project uses [Poetry](https://python-poetry.org/) for Python dependency and virtual environment management.

Poetry uses `pyproject.toml` to define project metadata and dependencies, while `poetry.lock` records the resolved dependency versions to ensure reproducible installations.

All commands should be executed from the project root directory (the directory containing `pyproject.toml`).

## Install Poetry

If Poetry is not already installed, follow the official [installation instructions](https://python-poetry.org/docs/#installation).

Verify the installation:

```bash
poetry --version
```

## Install dependencies

Before installation, make sure that poetry creates your environment in the project folder:
```bash
poetry config virtualenvs.in-project true --local
```

Install the project dependencies by running:

```bash
poetry install
```

Poetry will create or reuse a virtual environment and install the dependencies declared in `pyproject.toml`, using the versions specified in `poetry.lock`.

## Using the virtual environment in a notebook (vsCode)

## Using the Environment in Jupyter Notebooks

To use the Poetry environment when running a Jupyter notebook, follow these steps:

1. Open the notebook you want to run.
2. Click **Select Kernel** in the upper-right corner of the notebook editor.
3. In most cases, your newly created Poetry environment should appear in the list, as illustrated below.

   ![Selecting kernel](imgs/selecting_kernel_1.png)

4. If the environment is not listed, select **Select Another Kernel...**, followed by **Python Environments**, and locate your newly created environment.

   ![Selecting kernel](imgs/selecting_kernel_2.png)

5. Select the environment and start running your notebook.

