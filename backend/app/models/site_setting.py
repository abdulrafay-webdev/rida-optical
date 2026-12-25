from typing import Optional
from sqlmodel import SQLModel, Field
from sqlalchemy import Column, Text


class SiteSetting(SQLModel, table=True):
    __tablename__ = "site_settings"

    key: str = Field(primary_key=True, max_length=100, index=True)
    value_json: str = Field(sa_column=Column(Text, nullable=False))
