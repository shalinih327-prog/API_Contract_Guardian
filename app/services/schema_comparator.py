
def compare_schemas(old_schema, new_schema):
    old_properties = old_schema.get("properties", {})
    new_properties = new_schema.get("properties", {})

    old_required = set(old_schema.get("required", []))
    new_required = set(new_schema.get("required", []))

    old_fields = set(old_properties.keys())
    new_fields = set(new_properties.keys())

    removed_fields = old_fields - new_fields
    added_fields = new_fields - old_fields

    type_changes = []
    breaking_changes = []
    non_breaking_changes = []

    for field in old_fields & new_fields:
        old_type = old_properties[field].get("type")
        new_type = new_properties[field].get("type")

        if old_type != new_type:
            type_changes.append({
                "field": field,
                "old_type": old_type,
                "new_type": new_type
            })

    newly_required = (new_required & old_fields) - old_required
    removed_required = old_required - new_fields
    no_longer_required = (old_required & new_fields) - new_required
    

    for field in removed_fields:
        breaking_changes.append({
            "field": field,
            "reason": "Field was removed"
        })

    for change in type_changes:
        breaking_changes.append({
            "field": change["field"],
            "reason": "Field data type was changed"
        })

    for field in newly_required:
        breaking_changes.append({
            "field": field,
            "reason": "Previously optional field is now required"
        })

    for field in added_fields:
        if field in new_required:
            breaking_changes.append({
                "field": field,
                "reason": "New field is required"
            })
        else:
            non_breaking_changes.append({
                "field": field,
                "reason": "Optional field was added"
            })

    for field in no_longer_required:
        non_breaking_changes.append({
            "field": field,
            "reason": "Previously required field is now optional"
        })

    compatibility_status = (
        "BREAKING" if breaking_changes else "COMPATIBLE"
    )

    return {
        "removed_fields": sorted(removed_fields),
        "added_fields": sorted(added_fields),
        "type_changes": type_changes,
        "newly_required": sorted(newly_required),
        "removed_required": sorted(removed_required),
        "no_longer_required": sorted(no_longer_required),
        "breaking_changes": breaking_changes,
        "non_breaking_changes": non_breaking_changes,
        "compatibility_status": compatibility_status
    }
