"""Application-wide exception handlers."""

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse

from app.errors import ColumnNotFoundError, IndexOutOfRangeError


async def dataset_selection_error_handler(request: Request, exc: Exception) -> JSONResponse:
    """Return a client error for an invalid dataset selection."""
    return JSONResponse(status_code=status.HTTP_422_UNPROCESSABLE_CONTENT, content={"detail": str(exc)})


def register_exception_handlers(app: FastAPI) -> None:
    """Register handlers for dataset selection errors."""
    app.add_exception_handler(ColumnNotFoundError, dataset_selection_error_handler)
    app.add_exception_handler(IndexOutOfRangeError, dataset_selection_error_handler)
