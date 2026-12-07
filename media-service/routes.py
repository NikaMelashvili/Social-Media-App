import logging
from datetime import UTC

import requests
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt
from sqlalchemy.exc import SQLAlchemyError

from models import db, Post

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

routes = Blueprint('routes', __name__)

COMMENT_SERVICE_URL = 'http://comment-service:8080/rest/comments/get'


def current_username():
    # The token's `sub` is the user id; the display name lives in a custom claim.
    return get_jwt().get('username')


def iso_utc(dt):
    # Timestamps are stored naive (in UTC); mark them as UTC so clients don't
    # interpret them as local time.
    if dt is None:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=UTC)
    return dt.isoformat()


def fetch_comments(post_id):
    try:
        res = requests.get(f'{COMMENT_SERVICE_URL}/{post_id}', timeout=3)
        return res.json() if res.status_code == 200 else []
    except Exception as e:
        logger.warning(f"Could not load comments for post {post_id}: {e}")
        return []


def serialize(post, comments=None):
    return {
        'id': post.id,
        'content': post.content,
        'description': post.description or '',
        'image_url': post.image_url or '',
        'username': post.username,
        'created_at': iso_utc(post.created_at),
        'comments': comments if comments is not None else [],
    }


@routes.route('/posts', methods=['POST'])
@jwt_required()
def create_post():
    username = current_username()
    if not username:
        return jsonify(msg="Token is missing the username claim"), 401

    data = request.get_json(silent=True) or {}
    content = (data.get('content') or '').strip()
    if not content:
        return jsonify(msg="Content is required"), 400

    try:
        post = Post(
            content=content,
            description=(data.get('description') or '').strip(),
            image_url=data.get('image_url') or '',
            username=username,
        )
        db.session.add(post)
        db.session.commit()
        logger.info(f"Post {post.id} created by {username}")
        return jsonify(serialize(post)), 201
    except SQLAlchemyError as e:
        db.session.rollback()
        logger.error(f"Database error: {e}")
        return jsonify(msg="Could not save post"), 500


@routes.route('/posts', methods=['GET'])
@jwt_required()
def get_posts():
    posts = Post.query.order_by(Post.created_at.desc(), Post.id.desc()).all()
    return jsonify([serialize(p, fetch_comments(p.id)) for p in posts])


@routes.route('/posts/<int:post_id>', methods=['PUT'])
@jwt_required()
def update_post(post_id):
    post = db.get_or_404(Post, post_id)
    if post.username != current_username():
        return jsonify(msg="You can only edit your own posts"), 403

    data = request.get_json(silent=True) or {}
    if 'content' in data:
        content = (data.get('content') or '').strip()
        if not content:
            return jsonify(msg="Content cannot be empty"), 400
        post.content = content
    if 'description' in data:
        post.description = (data.get('description') or '').strip()
    db.session.commit()
    return jsonify(serialize(post))


@routes.route('/posts/<int:post_id>', methods=['DELETE'])
@jwt_required()
def delete_post(post_id):
    post = db.get_or_404(Post, post_id)
    if post.username != current_username():
        return jsonify(msg="You can only delete your own posts"), 403
    db.session.delete(post)
    db.session.commit()
    return jsonify(msg="Post deleted")
