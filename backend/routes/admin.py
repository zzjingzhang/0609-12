from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Route, User

admin_bp = Blueprint('admin', __name__)


def admin_required():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user or user.role != 'admin':
        return False
    return user


@admin_bp.route('/admin/routes/pending', methods=['GET'])
@jwt_required()
def get_pending_routes():
    user = admin_required()
    if not user:
        return jsonify(msg='Admin access required'), 403

    routes = Route.query.filter_by(status='pending').order_by(Route.created_at.desc()).all()
    return jsonify(routes=[r.to_dict(include_items=True) for r in routes])


@admin_bp.route('/admin/routes/<int:route_id>/review', methods=['PUT'])
@jwt_required()
def review_route(route_id):
    user = admin_required()
    if not user:
        return jsonify(msg='Admin access required'), 403

    route = Route.query.get(route_id)
    if not route:
        return jsonify(msg='Route not found'), 404

    data = request.get_json()
    status = data.get('status')
    if status not in ('approved', 'rejected'):
        return jsonify(msg='Status must be approved or rejected'), 400

    route.status = status
    db.session.commit()
    return jsonify(msg=f'Route {status}', route=route.to_dict())


@admin_bp.route('/admin/users', methods=['GET'])
@jwt_required()
def get_users():
    user = admin_required()
    if not user:
        return jsonify(msg='Admin access required'), 403

    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify(users=[u.to_dict() for u in users])


@admin_bp.route('/admin/users/<int:user_id>', methods=['PUT'])
@jwt_required()
def update_user(user_id):
    user = admin_required()
    if not user:
        return jsonify(msg='Admin access required'), 403

    target = User.query.get(user_id)
    if not target:
        return jsonify(msg='User not found'), 404

    data = request.get_json()
    if 'role' in data:
        if data['role'] not in ('user', 'admin'):
            return jsonify(msg='Invalid role'), 400
        target.role = data['role']
    if 'email' in data:
        target.email = data['email']
    if 'avatar' in data:
        target.avatar = data['avatar']

    db.session.commit()
    return jsonify(msg='User updated', user=target.to_dict())


@admin_bp.route('/admin/users/<int:user_id>', methods=['DELETE'])
@jwt_required()
def delete_user(user_id):
    user = admin_required()
    if not user:
        return jsonify(msg='Admin access required'), 403

    target = User.query.get(user_id)
    if not target:
        return jsonify(msg='User not found'), 404
    if target.id == user.id:
        return jsonify(msg='Cannot delete yourself'), 400

    db.session.delete(target)
    db.session.commit()
    return jsonify(msg='User deleted')
