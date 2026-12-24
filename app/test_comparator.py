import json
from pathlib import Path

from app.services.schema_comparator import compare_schemas
from app.compare import validate_schema
from fastapi import HTTPException


BASE_DIR = Path(__file__).parent
SCHEMA_DIR = BASE_DIR / "schemas"


def test_compare_user_schemas():
    with open(SCHEMA_DIR / "user_v1.json", encoding="utf-8") as file:
        old_schema = json.load(file)

    with open(SCHEMA_DIR / "user_v2.json", encoding="utf-8") as file:
        new_schema = json.load(file)

    result = compare_schemas(old_schema, new_schema)

    assert result["removed_fields"] == ["email", "name"]
    assert result["added_fields"] == ["age", "full_name"]
    assert result["type_changes"] == []
    assert result["newly_required"] == []


def test_detect_type_changes():
    old_schema = {
        "type": "object",
        "properties": {
            "id": {"type": "integer"},
            "name": {"type": "string"}
        },
        "required": ["id", "name"]
    }

    new_schema = {
        "type": "object",
        "properties": {
            "id": {"type": "string"},
            "name": {"type": "string"}
        },
        "required": ["id", "name"]
    }

    result = compare_schemas(old_schema, new_schema)

    assert result["type_changes"] == [
        {
            "field": "id",
            "old_type": "integer",
            "new_type": "string"
        }
    ]


def test_detect_newly_required_fields():
    old_schema = {
        "type": "object",
        "properties": {
            "id": {"type": "integer"},
            "name": {"type": "string"}
        },
        "required": ["id"]
    }

    new_schema = {
        "type": "object",
        "properties": {
            "id": {"type": "integer"},
            "name": {"type": "string"}
        },
        "required": ["id", "name"]
    }

    result = compare_schemas(old_schema, new_schema)

    assert result["newly_required"] == ["name"]


def test_detect_removed_required_fields():
    old_schema = {
        "type": "object",
        "properties": {
            "id": {"type": "integer"},
            "email": {"type": "string"}
        },
        "required": ["id", "email"]
    }

    new_schema = {
        "type": "object",
        "properties": {
            "id": {"type": "integer"}
        },
        "required": ["id"]
    }

    result = compare_schemas(old_schema, new_schema)

    assert result["removed_required"] == ["email"]


def test_detect_no_longer_required_fields():
    old_schema = {
        "type": "object",
        "properties": {
            "id": {"type": "integer"},
            "email": {"type": "string"}
        },
        "required": ["id", "email"]
    }

    new_schema = {
        "type": "object",
        "properties": {
            "id": {"type": "integer"},
            "email": {"type": "string"}
        },
        "required": ["id"]
    }

    result = compare_schemas(old_schema, new_schema)

    assert result["no_longer_required"] == ["email"]

def test_compatibility_status():
    old_schema = {
        "type": "object",
        "properties": {
            "id": {"type": "integer"}
        },
        "required": ["id"]
    }

    new_schema = {
        "type": "object",
        "properties": {
            "id": {"type": "integer"},
            "name": {"type": "string"}
        },
        "required": ["id"]
    }

    result = compare_schemas(old_schema, new_schema)

    assert result["compatibility_status"] == "COMPATIBLE"

def test_classify_breaking_changes():
    old_schema = {
        "type": "object",
        "properties": {
            "id": {"type": "integer"},
            "name": {"type": "string"}
        },
        "required": ["id"]
    }

    new_schema = {
        "type": "object",
        "properties": {
            "id": {"type": "string"},
            "name": {"type": "string"},
            "age": {"type": "integer"}
        },
        "required": ["id", "name"]
    }

    result = compare_schemas(old_schema, new_schema)

    assert len(result["breaking_changes"]) == 2
    assert len(result["non_breaking_changes"]) == 1

def test_breaking_compatibility_status():
    old_schema = {
        "type": "object",
        "properties": {
            "id": {"type": "integer"},
            "name": {"type": "string"}
        },
        "required": ["id", "name"]
    }

    new_schema = {
        "type": "object",
        "properties": {
            "id": {"type": "integer"}
        },
        "required": ["id"]
    }

    result = compare_schemas(old_schema, new_schema)

    assert result["compatibility_status"] == "BREAKING"

import pytest
from jsonschema.exceptions import SchemaError


def test_invalid_schema():
    invalid_schema = {
        "type": "invalid_type"
    }

    with pytest.raises(HTTPException) as error:
        validate_schema(invalid_schema)

    assert error.value.status_code == 400