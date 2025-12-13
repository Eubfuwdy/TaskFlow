import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or '7299e78114aa85771555658f460db403cd98fdd8814e4a3092367dc8014cd464'

    SQLALCHEMY_DATABASE_URI = 'sqlite:///' + os.path.join(BASE_DIR, 'data', 'projetos.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False