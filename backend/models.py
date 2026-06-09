from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), default='user')
    avatar = db.Column(db.String(256), default='')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    routes = db.relationship('Route', backref='author', lazy='dynamic')
    favorites = db.relationship('Favorite', backref='user', lazy='dynamic')
    comments = db.relationship('Comment', backref='user', lazy='dynamic')

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'avatar': self.avatar,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Spot(db.Model):
    __tablename__ = 'spots'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text, default='')
    location = db.Column(db.String(120), default='')
    category = db.Column(db.String(50), default='')
    image_url = db.Column(db.String(256), default='')
    rating = db.Column(db.Float, default=0)
    latitude = db.Column(db.Float, default=0)
    longitude = db.Column(db.Float, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    route_items = db.relationship('RouteItem', backref='spot', lazy='dynamic')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'location': self.location,
            'category': self.category,
            'image_url': self.image_url,
            'rating': self.rating,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Route(db.Model):
    __tablename__ = 'routes'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text, default='')
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    status = db.Column(db.String(20), default='pending')
    cover_image = db.Column(db.String(256), default='')
    duration = db.Column(db.String(50), default='')
    budget = db.Column(db.String(50), default='')
    share_code = db.Column(db.String(32), unique=True, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    items = db.relationship('RouteItem', backref='route', lazy='dynamic',
                            order_by='RouteItem.day_number, RouteItem.order_index')
    favorites = db.relationship('Favorite', backref='route', lazy='dynamic')
    comments = db.relationship('Comment', backref='route', lazy='dynamic')

    def to_dict(self, include_items=False):
        data = {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'user_id': self.user_id,
            'status': self.status,
            'cover_image': self.cover_image,
            'duration': self.duration,
            'budget': self.budget,
            'share_code': self.share_code,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'author': self.author.username if self.author else None
        }
        if include_items:
            data['items'] = [item.to_dict() for item in self.items]
        return data


class RouteItem(db.Model):
    __tablename__ = 'route_items'

    id = db.Column(db.Integer, primary_key=True)
    route_id = db.Column(db.Integer, db.ForeignKey('routes.id'), nullable=False)
    spot_id = db.Column(db.Integer, db.ForeignKey('spots.id'), nullable=False)
    day_number = db.Column(db.Integer, default=1)
    order_index = db.Column(db.Integer, default=0)
    start_time = db.Column(db.String(10), default='')
    end_time = db.Column(db.String(10), default='')
    note = db.Column(db.Text, default='')

    def to_dict(self):
        return {
            'id': self.id,
            'route_id': self.route_id,
            'spot_id': self.spot_id,
            'spot': self.spot.to_dict() if self.spot else None,
            'day_number': self.day_number,
            'order_index': self.order_index,
            'start_time': self.start_time,
            'end_time': self.end_time,
            'note': self.note
        }


class Favorite(db.Model):
    __tablename__ = 'favorites'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    route_id = db.Column(db.Integer, db.ForeignKey('routes.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'route_id': self.route_id,
            'route': self.route.to_dict(include_items=True) if self.route else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Comment(db.Model):
    __tablename__ = 'comments'

    id = db.Column(db.Integer, primary_key=True)
    route_id = db.Column(db.Integer, db.ForeignKey('routes.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'route_id': self.route_id,
            'user_id': self.user_id,
            'username': self.user.username if self.user else None,
            'content': self.content,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
