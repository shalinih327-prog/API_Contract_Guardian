
import json

from fastapi import APIRouter, HTTPException, UploadFile, File, Depends, Form
from jsonschema import Draft202012Validator
from app.services.schema_comparator import compare_schemas
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import ComparisonHistory

router = APIRouter()

def validate_schema(schema):
    try:
        Draft202012Validator.check_schema(schema)
        return True
    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid JSON Schema: {error.message}"
        )


@router.post("/compare")
def compare_api_schemas(
    old_schema: dict,
    new_schema: dict,
    db: Session = Depends(get_db)
):
    validate_schema(old_schema)
    validate_schema(new_schema)

    result = compare_schemas(old_schema, new_schema)

    history = ComparisonHistory(
        old_version=old_schema.get("version", "unknown"),
        new_version=new_schema.get("version", "unknown"),
        compatibility_status=result["compatibility_status"],
        comparison_result=json.dumps(result)
    )

    db.add(history)
    db.commit()
    db.refresh(history)

    return {
        "message": "Schema comparison completed successfully",
        "history_id": history.id,
        "comparison": result
    }

@router.post("/upload-schemas")
async def upload_schemas(
    old_file: UploadFile = File(...),
    new_file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    try:
        old_content = await old_file.read()
        new_content = await new_file.read()

        old_schema = json.loads(old_content)
        new_schema = json.loads(new_content)

        validate_schema(old_schema)
        validate_schema(new_schema)

        result = compare_schemas(old_schema, new_schema)

        history = ComparisonHistory(
            old_version=old_schema.get("version", "unknown"),
            new_version=new_schema.get("version", "unknown"),
            compatibility_status=result["compatibility_status"],
            comparison_result=json.dumps(result)
        )

        db.add(history)
        db.commit()
        db.refresh(history)

        return {
            "message": "Schema files uploaded, compared, and saved successfully",
            "history_id": history.id,
            "comparison": result
        }

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file contains invalid JSON"
        )

@router.get("/history")
def get_comparison_history(db: Session = Depends(get_db)):
    history = db.query(ComparisonHistory).order_by(
        ComparisonHistory.created_at.desc()
    ).all()

    return [
        {
            "id": record.id,
            "old_version": record.old_version,
            "new_version": record.new_version,
            "compatibility_status": record.compatibility_status,
            "comparison_result": json.loads(record.comparison_result),
            "created_at": record.created_at
        }
        for record in history
    ]

@router.get("/history/{history_id}")
def get_comparison_by_id(
    history_id: int,
    db: Session = Depends(get_db)
):
    record = db.query(ComparisonHistory).filter(
        ComparisonHistory.id == history_id
    ).first()

    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Comparison history not found"
        )

    return {
        "id": record.id,
        "old_version": record.old_version,
        "new_version": record.new_version,
        "compatibility_status": record.compatibility_status,
        "comparison_result": json.loads(record.comparison_result),
        "created_at": record.created_at
    }

@router.post("/validate-response")
def validate_api_response(
    schema: dict,
    response_data: dict
):
    validator = Draft202012Validator(schema)

    errors = list(validator.iter_errors(response_data))

    formatted_errors = []

    for error in errors:
        field = ".".join(str(part) for part in error.path)

        if error.validator == "required":
            missing_field = error.message.split("'")[1]

            if field:
                field = f"{field}.{missing_field}"
            else:
                field = missing_field

        formatted_errors.append({
            "field": field,
            "message": error.message
        })

    if formatted_errors:
        return {
            "valid": False,
            "message": "API response validation failed",
            "errors": formatted_errors
        }

    return {
        "valid": True,
        "message": "API response matches the schema",
        "errors": []
    }

@router.post("/validate-uploaded-schema")
async def validate_uploaded_schema(
    schema_file: UploadFile = File(...),
    response_data: str = Form(...)
):
    try:
        schema_content = await schema_file.read()
        schema = json.loads(schema_content)
        response = json.loads(response_data)

        validate_schema(schema)

        validator = Draft202012Validator(schema)
        errors = list(validator.iter_errors(response))

        formatted_errors = []

        for error in errors:
            field = ".".join(str(part) for part in error.path)

            if error.validator == "required":
                missing_field = error.message.split("'")[1]

                if field:
                    field = f"{field}.{missing_field}"
                else:
                    field = missing_field

            formatted_errors.append({
                "field": field,
                "message": error.message
            })

        if formatted_errors:
            return {
                "valid": False,
                "message": "API response validation failed",
                "errors": formatted_errors
            }

        return {
            "valid": True,
            "message": "API response matches the uploaded schema",
            "errors": []
        }

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=400,
            detail="Invalid JSON in uploaded schema or response data"
        )

@router.get("/dashboard-data")
def get_dashboard_data(db: Session = Depends(get_db)):
    records = db.query(ComparisonHistory).order_by(
        ComparisonHistory.created_at.desc()
    ).all()

    total_comparisons = len(records)

    breaking_comparisons = sum(
        1 for record in records
        if record.compatibility_status == "BREAKING"
    )

    compatible_comparisons = sum(
        1 for record in records
        if record.compatibility_status == "COMPATIBLE"
    )

    recent_history = [
        {
            "id": record.id,
            "old_version": record.old_version,
            "new_version": record.new_version,
            "compatibility_status": record.compatibility_status,
            "created_at": record.created_at
        }
        for record in records[:10]
    ]

    return {
        "total_comparisons": total_comparisons,
        "breaking_comparisons": breaking_comparisons,
        "compatible_comparisons": compatible_comparisons,
        "recent_history": recent_history
    }