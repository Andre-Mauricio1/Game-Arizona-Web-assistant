from sqlalchemy import create_engine
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from models.alchemy.config import settings

# engine_async = create_async_engine(url=settings.DB_URL_asyncopg, echo=False)
engine = create_engine(url=settings.DB_URL_PSYCOPG, echo=False)
session_factory = sessionmaker(bind=engine)

class Base(DeclarativeBase):
    ...