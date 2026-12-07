from uuid import uuid4
from fastapi import Depends
from datetime import datetime
from typing import List
from sqlalchemy.orm import Session
from sqlalchemy import select
from models.basemodel import User,Users_Post, add_candidates_post, Users_Patch
from models.alchemy.datebase import Base, engine
from models.alchemy.models import UserORM

users: List[User] = []



async def create_tables() -> None:
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)


async def window(db: Session = Depends(create_tables)):
    """Возращение списка users(SELECT * FROM users)"""
    users_db = db.scalars(select(UserORM)).all()
    print('UsersDB ', users_db)
    return users, users_db

# async def users_post(payload: Users_Post) -> User:
#     """Добавление пользователей через main Form"""
#     new_user = User(username=payload.username, rang=payload.rang, lvl=0, fraction=payload.fraction, data_time=payload.time)
#     return new_user


async def users_add(payload: add_candidates_post) -> User:
    """Добавление в табоицу кандидатов"""
    new_user = User(id=str(uuid4()),username=payload.username,rang=0,lvl=0,fraction="Не указано",data_time=datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
    users.append(new_user)
    return new_user

async def users_patch(payload: Users_Patch, user_id: str):
    """Изменение ника, ранга, фракции, можно выбирать один из этих"""
    for user in users:
        if user.id == str(user_id):
            if payload.username is not None:
                user.username = payload.username
            if payload.rang is not None:
                user.rang = payload.rang
            if payload.fraction is not None:
                user.fraction = payload.fraction
            return user
    return None


async def users_delete(task_id: str):
    for task in users:
        if task.id == task_id:
            users.remove(task)
        return task
    return None