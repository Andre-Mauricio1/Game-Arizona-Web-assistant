from sqlalchemy import insert, update, select, Integer, cast, func
from datebase import Base, engine_async, session_factory



class Candidates_Async:

    @staticmethod
    async def create_table(self):
        Base.metadata.drop_all(self.engine_async)
        Base.metadata.create_all(self.engine_async)

candidate  = Candidates_Async()






