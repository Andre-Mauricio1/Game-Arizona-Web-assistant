import asyncio

import fastapi
from fastapi import Form
from starlette import status
from starlette.responses import FileResponse
import uvicorn
from pathlib import Path
import candidates
from models.basemodel import ScoreData, Users_Post
from models.alchemy.datebase import session_factory
from fastapi.staticfiles import StaticFiles

from models.alchemy.models import UserORM

app = fastapi.FastAPI()
app.mount("/static", StaticFiles(directory="static"), name="static")


async def File_Response1(data_path: str) -> FileResponse:
    """1. Проверка файла, при его отсутствии возращает ошибку 404 (File not found), если этот файл есть,
    то мы возращаем FileResponse, в котором находится расположенный файл (будущая ссылка)"""
    path = Path(data_path)
    if not path.exists():
        raise FileNotFoundError(f"Файл {path} не найден")
    return FileResponse(path=str(path))



@app.get("/")
async def responce_file():
    """Возращает главное окно приложение"""
    return await File_Response1(r"static/index.html")

@app.get('/admins')
async def admins():
    """Возращает главное окно приложение"""
    return await responce_file()

@app.get('/onlines')
async def onlines():
    """В будущем принаджелит удалению из-за бесполезности этой функции"""
    return {'Online': "players" } # Заполнить FileResponce

# /interview


@app.get('/interview')
async def interview() -> FileResponse:
    """2. Возращаем функцию, но туда вставляем ссылку """
    return await File_Response1(r'static/sobes_index.html')



@app.post('/add_sobes/score', status_code=status.HTTP_201_CREATED)
async def scores1( data: ScoreData):
    from Qustion_scores import Add_scores, scores_add
    payload = Add_scores(scores=data.score, lvl=1)
    result = await scores_add(payload)
    print('Result ', result)
    return result
    ...
    # score = await Qustion_scores.score
    # print(f'Score: {score}, max_score: max_score')
    # return await Qustion_scores.main_score()
    #     #Qustion_scores.scores_add()




@app.post('/add_sobes', status_code=status.HTTP_201_CREATED)
async def add_sobes(username: str = Form(...),rang: int = Form(...),fraction: str = Form(...),time: str = Form(...)):
    """Обработка post запроса, работает вместе с функцией users_post и с классом Users_Post в файле candidates.py,
    создаем переменную, туда мы закидываем из класса поля присваивая параметры функции,
     потом мы создаем новую переменную и присваиваем асинхронную функцию, после этого возращаем эту переменную"""

    return await File_Response1(r'static/sobes_index2.html')

@app.post('/add_sobes/users', status_code=status.HTTP_201_CREATED)
async def add_sobes(username: str = Form(...)):
    """добавление участника в таблицу"""
    with session_factory() as session:
        new_user =  UserORM(username=username, fraction='Organ', overall_Assessment='none', rang=2, lvl=0)
        session.add(new_user)
        session.commit()
    return new_user


@app.patch('/add_sobes/users/{user_id}')
async def user_patch(payload: candidates.Users_Patch, user_id:str):
    """Изменение ника,планируется еще добавить изменение ранга, фракции"""
    return await candidates.users_patch(payload,user_id=user_id)

@app.delete('/add_sobes/users/{task_id}', status_code=status.HTTP_204_NO_CONTENT)
async def user_delete(task_id:str):
    """Удаление кандидата из таблицы"""
    return await candidates.users_delete(task_id=task_id)


@app.get('/add_sobes')
async def users():
    """возращаем юзеров"""
    from candidates import users
    print('Users ', users)
    return users

@app.get('/inactives')
async def inactives():
    return {'Online22': "players" } # Заполнить FileResponce

@app.get('/shop')
async def shop():
    return {'Online33': "players" } # Заполнить FileResponce


if __name__ == "__main__":
    asyncio.run(candidates.create_tables())
    print('ЗАПУСК')
    uvicorn.run(app, host="127.0.0.1", port=8000)