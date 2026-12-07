import enum
from datetime import datetime
from sqlalchemy.orm import *

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, text

from models.alchemy.datebase import Base


class Overall_Assessment(enum.Enum): # Общая оценка сдал/не сдал
    passed = 'passed'
    failed = 'failed'
    none = 'none'

class QuestionORM(Base):
    __tablename__ = 'questions'

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    question: Mapped[str] = mapped_column(String(500))
    answer: Mapped[str] = mapped_column(String(500))

class UserORM(Base):
    __tablename__ = 'users_candidates'

    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(nullable=True)
    rang: Mapped[int] = mapped_column(nullable=True)
    fraction: Mapped[str] = mapped_column(nullable=True)
    lvl: Mapped[int] = mapped_column(nullable=True)
    data_time: Mapped[datetime]= mapped_column(server_default=text("TIMEZONE('utc', now())"))
    overall_Assessment : Mapped[Overall_Assessment] = mapped_column(nullable=True)
    score: Mapped[float] = mapped_column(nullable=True)


