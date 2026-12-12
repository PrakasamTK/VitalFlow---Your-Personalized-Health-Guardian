import os
import sys

import pytest

# Make `app.py` importable when pytest is run from ml-service/ or the repo root
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import app as flask_app, predictor  # noqa: E402


@pytest.fixture
def client():
    flask_app.config['TESTING'] = True
    with flask_app.test_client() as test_client:
        yield test_client


@pytest.fixture
def health_predictor():
    return predictor
