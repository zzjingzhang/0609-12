from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import db, User

auth_bp = Blueprint('auth', __name__)


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '')

    if not username or not email or not password:
        return jsonify(msg='Username, email and password are required'), 400

    if User.query.filter_by(username=username).first():
        return jsonify(msg='Username already exists'), 409

    if User.query.filter_by(email=email).first():
        return jsonify(msg='Email already exists'), 409

    user = User(username=username, email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    token = create_access_token(identity=str(user.id))
    return jsonify(msg='Registration successful', token=token, user=user.to_dict()), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username', '')
    password = data.get('password', '')

    user = User.query.filter_by(username=username).first()
    if not user or not user.check_password(password):
        return jsonify(msg='Invalid username or password'), 401

    token = create_access_token(identity=str(user.id))
    return jsonify(msg='Login successful', token=token, user=user.to_dict())


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify(msg='User not found'), 404
    return jsonify(user=user.to_dict())
