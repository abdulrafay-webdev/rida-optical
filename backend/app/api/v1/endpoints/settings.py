import json
from typing import Any, Dict
from fastapi import APIRouter, Depends, Body
from sqlmodel import Session
from app.api.deps import get_current_admin
from app.core.database import engine, get_session
from app.models.site_setting import SiteSetting
from app.models.user import User

router = APIRouter()

HOMEPAGE_KEY = "homepage"


def _ensure_table() -> None:
    SiteSetting.__table__.create(bind=engine, checkfirst=True)


@router.get("/homepage", summary="Get homepage settings (carousel, promo, about, FAQs)")
def get_homepage_settings(session: Session = Depends(get_session)) -> Dict[str, Any]:
    _ensure_table()
    row = session.get(SiteSetting, HOMEPAGE_KEY)
    if not row or not row.value_json:
        return {}
    try:
        return json.loads(row.value_json)
    except Exception:
        return {}


@router.put("/homepage", summary="Admin: Save homepage settings to database")
def save_homepage_settings(
    payload: Dict[str, Any] = Body(...),
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin),
) -> Dict[str, Any]:
    _ensure_table()
    serialized = json.dumps(payload)
    row = session.get(SiteSetting, HOMEPAGE_KEY)
    if row:
        row.value_json = serialized
        session.add(row)
    else:
        row = SiteSetting(key=HOMEPAGE_KEY, value_json=serialized)
        session.add(row)
    session.commit()
    session.refresh(row)
    return json.loads(row.value_json)
