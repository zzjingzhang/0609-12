import uuid
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Route, RouteItem, Favorite, User

routes_bp = Blueprint('routes', __name__)


@routes_bp.route('/routes', methods=['GET'])
def get_routes():
    query = Route.query
    status = request.args.get('status')
    user_id = request.args.get('user_id')

    if status:
        query = query.filter_by(status=status)
    if user_id:
        query = query.filter_by(user_id=user_id)

    routes = query.order_by(Route.created_at.desc()).all()
    return jsonify(routes=[r.to_dict() for r in routes])


@routes_bp.route('/routes/<int:route_id>', methods=['GET'])
def get_route(route_id):
    route = Route.query.get(route_id)
    if not route:
        return jsonify(msg='Route not found'), 404
    return jsonify(route=route.to_dict(include_items=True))


@routes_bp.route('/routes', methods=['POST'])
@jwt_required()
def create_route():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    route = Route(
        title=data.get('title', ''),
        description=data.get('description', ''),
        user_id=user_id,
        cover_image=data.get('cover_image', ''),
        duration=data.get('duration', ''),
        budget=data.get('budget', '')
    )
    db.session.add(route)
    db.session.flush()

    items_data = data.get('items', [])
    for item_data in items_data:
        item = RouteItem(
            route_id=route.id,
            spot_id=item_data.get('spot_id'),
            day_number=item_data.get('day_number', 1),
            order_index=item_data.get('order_index', 0),
            start_time=item_data.get('start_time', ''),
            end_time=item_data.get('end_time', ''),
            note=item_data.get('note', '')
        )
        db.session.add(item)

    db.session.commit()
    return jsonify(msg='Route created', route=route.to_dict(include_items=True)), 201


@routes_bp.route('/routes/<int:route_id>', methods=['PUT'])
@jwt_required()
def update_route(route_id):
    user_id = int(get_jwt_identity())
    route = Route.query.get(route_id)
    if not route:
        return jsonify(msg='Route not found'), 404
    if route.user_id != user_id:
        return jsonify(msg='Permission denied'), 403

    data = request.get_json()
    for field in ['title', 'description', 'cover_image', 'duration', 'budget', 'status']:
        if field in data:
            setattr(route, field, data[field])

    if 'items' in data:
        RouteItem.query.filter_by(route_id=route_id).delete()
        for item_data in data['items']:
            item = RouteItem(
                route_id=route.id,
                spot_id=item_data.get('spot_id'),
                day_number=item_data.get('day_number', 1),
                order_index=item_data.get('order_index', 0),
                start_time=item_data.get('start_time', ''),
                end_time=item_data.get('end_time', ''),
                note=item_data.get('note', '')
            )
            db.session.add(item)

    db.session.commit()
    return jsonify(msg='Route updated', route=route.to_dict(include_items=True))


@routes_bp.route('/routes/<int:route_id>', methods=['DELETE'])
@jwt_required()
def delete_route(route_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    route = Route.query.get(route_id)
    if not route:
        return jsonify(msg='Route not found'), 404
    if route.user_id != user_id and user.role != 'admin':
        return jsonify(msg='Permission denied'), 403

    RouteItem.query.filter_by(route_id=route_id).delete()
    Favorite.query.filter_by(route_id=route_id).delete()
    db.session.delete(route)
    db.session.commit()
    return jsonify(msg='Route deleted')


@routes_bp.route('/routes/<int:route_id>/favorite', methods=['POST'])
@jwt_required()
def toggle_favorite(route_id):
    user_id = int(get_jwt_identity())
    route = Route.query.get(route_id)
    if not route:
        return jsonify(msg='Route not found'), 404

    existing = Favorite.query.filter_by(user_id=user_id, route_id=route_id).first()
    if existing:
        db.session.delete(existing)
        db.session.commit()
        return jsonify(msg='Unfavorited', favorited=False)
    else:
        fav = Favorite(user_id=user_id, route_id=route_id)
        db.session.add(fav)
        db.session.commit()
        return jsonify(msg='Favorited', favorited=True)


@routes_bp.route('/favorites', methods=['GET'])
@jwt_required()
def get_favorites():
    user_id = int(get_jwt_identity())
    favorites = Favorite.query.filter_by(user_id=user_id).all()
    return jsonify(favorites=[f.to_dict() for f in favorites])


@routes_bp.route('/routes/<int:route_id>/share', methods=['POST'])
@jwt_required()
def share_route(route_id):
    user_id = int(get_jwt_identity())
    route = Route.query.get(route_id)
    if not route:
        return jsonify(msg='Route not found'), 404
    if route.user_id != user_id:
        return jsonify(msg='Permission denied'), 403

    if not route.share_code:
        route.share_code = uuid.uuid4().hex[:12]
        db.session.commit()

    return jsonify(msg='Share link generated', share_code=route.share_code)


@routes_bp.route('/share/<string:code>', methods=['GET'])
def get_shared_route(code):
    route = Route.query.filter_by(share_code=code).first()
    if not route:
        return jsonify(msg='Shared route not found'), 404
    return jsonify(route=route.to_dict(include_items=True))
