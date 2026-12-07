import datetime
from pydantic import BaseModel
from sqlalchemy.orm import Mapped


class ScoreData(BaseModel):
    candidate: str
    score: float
    fractions: str

class User(BaseModel):
    id: str
    username: str
    rang: int
    fraction: str
    lvl: int
    data_time: str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S") # год-месяц-день час:минута:секунда

class Users_Post(BaseModel):
    username: str
    rang: int
    fraction: str
    time: str

class Users_Patch(BaseModel):
    username: str | None = None
    rang: int | None = None
    fraction: str | None = None


class add_candidates_post(BaseModel):
    username: str
    rang: int | None = None
    fraction: str | None = None


class Question(BaseModel):
    question: str | None
    scores: float
    lvl: int
class Add_scores(BaseModel):
    scores: float
    lvl: int


class ADD_Question(BaseModel):
    Question: str
    scores: float
    lvl: int