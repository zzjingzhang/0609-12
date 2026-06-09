from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Spot, User

spots_bp = Blueprint('spots', __name__)


def admin_required():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user or user.role != 'admin':
        return None
    return user


@spots_bp.route('/spots', methods=['GET'])
def get_spots():
    query = Spot.query
    category = request.args.get('category')
    location = request.args.get('location')
    keyword = request.args.get('keyword')

    if category:
        query = query.filter_by(category=category)
    if location:
        query = query.filter(Spot.location.contains(location))
    if keyword:
        query = query.filter(Spot.name.contains(keyword))

    spots = query.order_by(Spot.created_at.desc()).all()
    return jsonify(spots=[s.to_dict() for s in spots])


@spots_bp.route('/spots/<int:spot_id>', methods=['GET'])
def get_spot(spot_id):
    spot = Spot.query.get(spot_id)
    if not spot:
        return jsonify(msg='Spot not found'), 404
    return jsonify(spot=spot.to_dict())


@spots_bp.route('/spots', methods=['POST'])
@jwt_required()
def create_spot():
    if not admin_required():
        return jsonify(msg='Admin access required'), 403
    data = request.get_json()
    spot = Spot(
        name=data.get('name', ''),
        description=data.get('description', ''),
        location=data.get('location', ''),
        category=data.get('category', ''),
        image_url=data.get('image_url', ''),
        rating=data.get('rating', 0),
        latitude=data.get('latitude', 0),
        longitude=data.get('longitude', 0)
    )
    db.session.add(spot)
    db.session.commit()
    return jsonify(msg='Spot created', spot=spot.to_dict()), 201


@spots_bp.route('/spots/<int:spot_id>', methods=['PUT'])
@jwt_required()
def update_spot(spot_id):
    if not admin_required():
        return jsonify(msg='Admin access required'), 403
    spot = Spot.query.get(spot_id)
    if not spot:
        return jsonify(msg='Spot not found'), 404

    data = request.get_json()
    for field in ['name', 'description', 'location', 'category', 'image_url', 'rating', 'latitude', 'longitude']:
        if field in data:
            setattr(spot, field, data[field])

    db.session.commit()
    return jsonify(msg='Spot updated', spot=spot.to_dict())


@spots_bp.route('/spots/<int:spot_id>', methods=['DELETE'])
@jwt_required()
def delete_spot(spot_id):
    if not admin_required():
        return jsonify(msg='Admin access required'), 403
    spot = Spot.query.get(spot_id)
    if not spot:
        return jsonify(msg='Spot not found'), 404

    db.session.delete(spot)
    db.session.commit()
    return jsonify(msg='Spot deleted')
