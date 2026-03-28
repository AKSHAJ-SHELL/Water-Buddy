from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.schemas import ActuationRequestIn, ActuationRequestOut
from app.data.database import get_db
from app.data.models import WateringEvent, Zone
from app.domain.actuation import can_actuate_zone, send_home_assistant_command

router = APIRouter()


@router.post("/automation/sprinkler", response_model=ActuationRequestOut)
async def sprinkler_command(payload: ActuationRequestIn, db: Session = Depends(get_db)) -> ActuationRequestOut:
    allowed, reason = can_actuate_zone(db, payload.zone_label)
    zone = db.scalar(select(Zone).where(Zone.zone_label == payload.zone_label))
    command_payload = {
        "zone_label": payload.zone_label,
        "duration_min": payload.duration_min,
        "requested_at": datetime.now(timezone.utc).isoformat(),
    }
    if not allowed:
        return ActuationRequestOut(
            status="blocked",
            reason=reason,
            zone_label=payload.zone_label,
            duration_min=payload.duration_min,
            command_payload=command_payload,
        )
    if not zone:
        return ActuationRequestOut(
            status="blocked",
            reason="Zone not found.",
            zone_label=payload.zone_label,
            duration_min=payload.duration_min,
            command_payload=command_payload,
        )
    if not zone.home_assistant_entity_id:
        return ActuationRequestOut(
            status="blocked",
            reason="Zone is missing home_assistant_entity_id mapping.",
            zone_label=payload.zone_label,
            duration_min=payload.duration_min,
            command_payload=command_payload,
        )
    command_payload["entity_id"] = zone.home_assistant_entity_id
    if payload.dry_run:
        return ActuationRequestOut(
            status="dry_run",
            reason="Safety checks passed. Dry-run mode enabled.",
            zone_label=payload.zone_label,
            duration_min=payload.duration_min,
            command_payload=command_payload,
        )

    ok, send_reason, ha_payload = await send_home_assistant_command(
        entity_id=zone.home_assistant_entity_id,
        zone_label=payload.zone_label,
        duration_min=payload.duration_min,
    )
    if not ok:
        return ActuationRequestOut(
            status="blocked",
            reason=send_reason,
            zone_label=payload.zone_label,
            duration_min=payload.duration_min,
            command_payload=ha_payload or command_payload,
        )

    db.add(
        WateringEvent(
            zone_id=zone.id,
            planned_min=payload.duration_min,
            executed_min=payload.duration_min,
            gallons_est=payload.duration_min * 2 * 0.264172,
            reason_code="home_assistant_command",
        )
    )
    db.commit()

    return ActuationRequestOut(
        status="sent",
        reason=send_reason,
        zone_label=payload.zone_label,
        duration_min=payload.duration_min,
        command_payload=ha_payload,
    )
