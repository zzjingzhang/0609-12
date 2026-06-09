from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Comment, Route, User

comments_bp = Blueprint('comments', __name__)


@comments_bp.route('/routes/<int:route_id>/comments', methods=['GET'])
def get_comments(route_id):
    route = Route.query.get(route_id)
    if not route:
        return jsonify(msg='Route not found'), 404

    if route.status != 'approved':
        current_user_id = None
        try:
            from flask_jwt_extended import verify_jwt_in_request
            verify_jwt_in_request(optional=True)
            current_user_id = int(get_jwt_identity())
        except Exception:
            pass
        if not current_user_id:
            return jsonify(msg='Route not found'), 404
        current_user = User.query.get(current_user_id)
        if not current_user or (current_user.role != 'admin' and route.user_id != current_user_id):
            return jsonify(msg='Route not found'), 404

    comments = Comment.query.filter_by(route_id=route_id).order_by(Comment.created_at.desc()).all()
    return jsonify(comments=[c.to_dict() for c in comments])


@comments_bp.route('/routes/<int:route_id>/comments', methods=['POST'])
@jwt_required()
def create_comment(route_id):
    user_id = int(get_jwt_identity())
    route = Route.query.get(route_id)
    if not route:
        return jsonify(msg='Route not found'), 404
    if route.status != 'approved':
        return jsonify(msg='Cannot comment on unapproved route'), 403

    data = request.get_json()
    content = data.get('content', '').strip()
    if not content:
        return jsonify(msg='Content is required'), 400

    comment = Comment(route_id=route_id, user_id=user_id, content=content)
    db.session.add(comment)
    db.session.commit()
    return jsonify(msg='Comment created', comment=comment.to_dict()), 201


@comments_bp.route('/comments/<int:comment_id>', methods=['DELETE'])
@jwt_required()
def delete_comment(comment_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    comment = Comment.query.get(comment_id)
    if not comment:
        return jsonify(msg='Comment not found'), 404
    if comment.user_id != user_id and user.role != 'admin':
        return jsonify(msg='Permission denied'), 403

    db.session.delete(comment)
    db.session.commit()
    return jsonify(msg='Comment deleted')
