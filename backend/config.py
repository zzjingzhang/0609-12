class Config:
    SQLALCHEMY_DATABASE_URI = 'sqlite:///travel.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET_KEY = 'travel-route-planner-secret-key-2026'
    JSON_SORT_KEYS = False
