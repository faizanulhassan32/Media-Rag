import os
from flask import Flask, request, jsonify, send_from_directory, g
from flask_cors import CORS
from flask_jwt_extended import JWTManager, jwt_required, create_access_token, get_jwt_identity
from datetime import timedelta

import config
from supabase_client import *
from Downloader.downloader_factory import DownloaderFactory
from config import YouTubeFile

app = Flask(__name__)

app.config['SECRET_KEY'] = config.SECRET_KEY
app.config['JWT_SECRET_KEY'] = config.JWT_SECRET_KEY
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)

CORS(app)
jwt = JWTManager(app)


@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_index(path):
    index_file_path = os.path.join(FRONTEND_BUILD_DIR, 'index.html')
    if not os.path.exists(FRONTEND_BUILD_DIR):
        return "Error: Frontend build directory not found.", 500
    if not os.path.exists(index_file_path):
        return "Error: index.html not found in frontend build.", 404
    if ".." in path or path.startswith("/"):
        return "Not Found", 404
    requested_file_path = os.path.join(FRONTEND_BUILD_DIR, path)
    if os.path.isfile(requested_file_path) and not path.startswith(app.static_url_path.strip('/')):
        return send_from_directory(FRONTEND_BUILD_DIR, path)
    return send_from_directory(FRONTEND_BUILD_DIR, 'index.html')


@app.route('/auth/signup', methods=['POST'])
def signup():
    print("===== signup() =====")
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        email = data.get('email')
        password = data.get('password')
        first_name = data.get('first_name')
        last_name = data.get('last_name')
        phone = data.get('phone')
                
        if not email or not password:
            return jsonify({'error': 'Email and password are required'}), 400
        
        result = create_user(email, password, first_name, last_name, phone)
        
        if result['success']:
            token = create_access_token(identity=result['user']['id'])
            return jsonify({
                'message': 'User registered successfully',
                'token': token,
                'user': result['user']
            }), 201
        else:
            print(f"User creation failed: {result['error']}")
            return jsonify({'error': result['error']}), 400
            
    except Exception as e:
        print(f"Signup error: {str(e)}")
        return jsonify({'error': 'Registration failed'}), 400

@app.route('/auth/login', methods=['POST'])
def login():
    print("===== login() =====")
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({'error': 'Email and password are required'}), 400
        
        result = login_user(email, password)
        
        if result['success']:
            token = create_access_token(identity=result['user']['id'])
            return jsonify({
                'message': 'Login successful',
                'token': token,
                'user': result['user']
            }), 200
        else:
            print(f"Login failed: {result['error']}")
            return jsonify({'error': result['error']}), 401
            
    except Exception as e:
        print(f"Login error: {str(e)}")
        return jsonify({'error': 'Login failed'}), 401

@app.route('/user/profile', methods=['GET'])
@jwt_required()
def get_profile():
    try:
        user_id = get_jwt_identity()
        result = get_user_profile(user_id)
        
        if result['success']:
            return jsonify(result['user']), 200
        else:
            return jsonify({'error': result['error']}), 404
            
    except Exception as e:
        print(f"Get profile error: {str(e)}")
        return jsonify({'error': 'Failed to fetch profile'}), 500

@app.route('/user/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        first_name = data.get('first_name')
        last_name = data.get('last_name')
        phone = data.get('phone')
        
        result = update_user_profile(user_id, first_name, last_name, phone)
        
        if result['success']:
            return jsonify(result['user']), 200
        else:
            return jsonify({'error': result['error']}), 400
            
    except Exception as e:
        print(f"Update profile error: {str(e)}")
        return jsonify({'error': 'Failed to update profile'}), 500

@app.route('/user/password', methods=['PUT'])
@jwt_required()
def change_password():
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        old_password = data.get('old_password')
        new_password = data.get('new_password')
        
        if not old_password or not new_password:
            return jsonify({'error': 'Old password and new password are required'}), 400
        
        result = change_user_password(user_id, old_password, new_password)
        
        if result['success']:
            return jsonify({'message': 'Password changed successfully'}), 200
        else:
            return jsonify({'error': result['error']}), 400
            
    except Exception as e:
        print(f"Change password error: {str(e)}")
        return jsonify({'error': 'Failed to change password'}), 500

@app.route('/user/account', methods=['DELETE'])
@jwt_required()
def delete_account():
    try:
        user_id = get_jwt_identity()
        result = delete_user_account(user_id)
        
        if result['success']:
            return jsonify({'message': 'Account deleted successfully'}), 200
        else:
            return jsonify({'error': result['error']}), 400
            
    except Exception as e:
        print(f"Delete account error: {str(e)}")
        return jsonify({'error': 'Failed to delete account'}), 500



@app.route('/sessions', methods=['GET'])
@jwt_required()
def list_sessions():
    print("===== list_sessions() =====")
    try:
        user_id = get_jwt_identity()
        
        result = get_user_sessions(user_id)
        
        if result['success']:
            return jsonify(result['sessions']), 200
        else:
            print(f"Failed to fetch sessions: {result['error']}")
            return jsonify({'error': result['error']}), 500
            
    except Exception as e:
        print(f"List sessions error: {str(e)}")
        return jsonify({'error': 'Failed to fetch sessions'}), 500

@app.route('/sessions', methods=['POST'])
@jwt_required()
def create_session():
    print("===== create_session() =====")
    try:
        user_id = get_jwt_identity()
        
        title = request.form.get('title', 'New Session')
        categories = request.form.get('categories')
        
        media_url = None
        media_type = None
        
        upload_result = None
        
        if 'url' in request.form and request.form.get('url'):
            youtube_url = request.form.get('url')
            try:
                import re
                youtube_match = re.search(r'(?:youtube\.com/watch\?v=|youtu\.be/)([^&\n?#]+)', youtube_url)
                youtube_id = youtube_match.group(1) if youtube_match else None
                
                preferred_downloader = os.getenv("PREFERRED_YT_SERVICE", "ytdlp")
                downloader = DownloaderFactory.get_downloader(preferred_downloader, youtube_url)
                downloaded_file_path = downloader.download_video()
                
                youtube_file = YouTubeFile(downloaded_file_path)
                upload_result = upload_media_file(youtube_file, user_id)
                
                if not upload_result['success']:
                    return jsonify({'error': upload_result['error']}), 400
                
                upload_result['youtube_id'] = youtube_id
                upload_result['original_youtube_url'] = youtube_url
                if youtube_id:
                    upload_result['thumbnail_url'] = f"https://img.youtube.com/vi/{youtube_id}/maxresdefault.jpg"
                
                media_type = 'youtube'
                media_url = youtube_url
                
            except Exception as e:
                return jsonify({'error': f'Failed to process YouTube video: {str(e)}'}), 400
        
        elif 'file' in request.files:
            media_type = 'file'
            file = request.files['file']
            if file.filename == '':
                return jsonify({'error': 'No file selected'}), 400
                
            upload_result = upload_media_file(file, user_id)
            
            if not upload_result['success']:
                return jsonify({'error': upload_result['error']}), 400
            
            media_url = upload_result['url']
        
        else:
            return jsonify({'error': 'Either file or url must be provided'}), 400
        
        result = create_session_with_media(user_id, title, media_url, media_type, upload_result, categories)
        
        if result['success']:
            session_details = get_session_details(result['session']['id'], user_id)
            if session_details['success']:
                return jsonify({
                    'session': session_details['session'],
                    'message': 'Session created successfully'
                }), 201
            else:
                return jsonify({
                    'id': result['session']['id'],
                    'title': result['session']['title'],
                    'media_url': result['session']['media_url'],
                    'created_at': result['session']['created_at'],
                    'message': 'Session created successfully'
                }), 201
        else:
            print(f"Session creation failed: {result['error']}")
            return jsonify({'error': result['error']}), 400
            
    except Exception as e:
        print(f"Create session error: {str(e)}")
        return jsonify({'error': 'Failed to create session'}), 500

@app.route('/sessions/<session_id>', methods=['GET'])
@jwt_required()
def get_session_details_endpoint(session_id):
    print(f"===== get_session_details_endpoint() =====")
    try:
        user_id = get_jwt_identity()
        
        result = get_session_details(session_id, user_id)
        
        if result['success']:
            return jsonify(result['session']), 200
        else:
            print(f"Failed to fetch session details: {result['error']}")
            return jsonify({'error': result['error']}), 404
            
    except Exception as e:
        print(f"Get session details error: {str(e)}")
        return jsonify({'error': 'Failed to fetch session details'}), 500

@app.route('/sessions/<session_id>', methods=['PUT'])
@jwt_required()
def update_session_endpoint(session_id):
    print(f"===== update_session_endpoint() =====")
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        title = data.get('title')
        category = data.get('category')
        
        if title is None and category is None:
            return jsonify({'error': 'At least one field (title or category) must be provided'}), 400
        
        result = update_session(session_id, user_id, title, category)
        
        if result['success']:
            return jsonify({
                'session': result['session'],
                'message': 'Session updated successfully'
            }), 200
        else:
            print(f"Failed to update session: {result['error']}")
            return jsonify({'error': result['error']}), 404
            
    except Exception as e:
        print(f"Update session error: {str(e)}")
        return jsonify({'error': 'Failed to update session'}), 500

@app.route('/sessions/<session_id>', methods=['DELETE'])
@jwt_required()
def delete_session_endpoint(session_id):
    print(f"===== delete_session_endpoint() =====")
    try:
        user_id = get_jwt_identity()
        
        result = delete_session(session_id, user_id)
        
        if result['success']:
            return jsonify({'message': 'Session deleted successfully'}), 200
        else:
            print(f"Failed to delete session: {result['error']}")
            return jsonify({'error': result['error']}), 404
            
    except Exception as e:
        print(f"Delete session error: {str(e)}")
        return jsonify({'error': 'Failed to delete session'}), 500



@app.route('/sessions/<session_id>/notes', methods=['GET'])
@jwt_required()
def get_session_notes_endpoint(session_id):
    print(f"===== get_session_notes_endpoint() =====")
    try:
        user_id = get_jwt_identity()
        
        result = get_session_notes(session_id, user_id)
        
        if result['success']:
            return jsonify(result['notes']), 200
        else:
            print(f"Failed to fetch notes: {result['error']}")
            return jsonify({'error': result['error']}), 404
            
    except Exception as e:
        print(f"Get session notes error: {str(e)}")
        return jsonify({'error': 'Failed to fetch notes'}), 500

@app.route('/sessions/<session_id>/notes', methods=['POST'])
@jwt_required()
def create_note_endpoint(session_id):
    print(f"===== create_note_endpoint() =====")
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        text = data.get('text')
        timestamp_seconds = data.get('timestamp_seconds', 0)
        
        if not text or not text.strip():
            return jsonify({'error': 'Note text is required'}), 400
        
        result = create_note(session_id, user_id, text.strip(), timestamp_seconds)
        
        if result['success']:
            return jsonify(result['note']), 201
        else:
            print(f"Failed to create note: {result['error']}")
            return jsonify({'error': result['error']}), 400
            
    except Exception as e:
        print(f"Create note error: {str(e)}")
        return jsonify({'error': 'Failed to create note'}), 500

@app.route('/notes/<note_id>', methods=['PUT'])
@jwt_required()
def update_note_endpoint(note_id):
    print(f"===== update_note_endpoint() =====")
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        text = data.get('text')
        session_id = data.get('session_id')
        
        if not text or not text.strip():
            return jsonify({'error': 'Note text is required'}), 400
        
        if not session_id:
            return jsonify({'error': 'Session ID is required'}), 400
        
        result = update_note(note_id, user_id, session_id, text.strip())
        
        if result['success']:
            return jsonify(result['note']), 200
        else:
            print(f"Failed to update note: {result['error']}")
            return jsonify({'error': result['error']}), 404
            
    except Exception as e:
        print(f"Update note error: {str(e)}")
        return jsonify({'error': 'Failed to update note'}), 500

@app.route('/notes/<note_id>', methods=['DELETE'])
@jwt_required()
def delete_note_endpoint(note_id):
    print(f"===== delete_note_endpoint() =====")
    try:
        user_id = get_jwt_identity()
        data = request.get_json() or {}
        session_id = data.get('session_id')
        
        if not session_id:
            return jsonify({'error': 'Session ID is required'}), 400
        
        result = delete_note(note_id, user_id, session_id)
        
        if result['success']:
            return jsonify({'message': 'Note deleted successfully'}), 200
        else:
            print(f"Failed to delete note: {result['error']}")
            return jsonify({'error': result['error']}), 404
            
    except Exception as e:
        print(f"Delete note error: {str(e)}")
        return jsonify({'error': 'Failed to delete note'}), 500

@app.route('/sessions/<session_id>/chat', methods=['GET'])
@jwt_required()
def get_session_chat_endpoint(session_id):
    print(f"===== get_session_chat_endpoint() =====")
    try:
        user_id = get_jwt_identity()
        
        result = get_session_chat(session_id, user_id)
        
        if result['success']:
            return jsonify(result['chat_messages']), 200
        else:
            print(f"Failed to fetch chat: {result['error']}")
            return jsonify({'error': result['error']}), 404
            
    except Exception as e:
        print(f"Get session chat error: {str(e)}")
        return jsonify({'error': 'Failed to fetch chat'}), 500

@app.route('/sessions/<session_id>/chat', methods=['POST'])
@jwt_required()
def process_user_query_endpoint(session_id):
    print(f"===== process_user_query_endpoint() =====")
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        message = data.get('message')
        
        if not message or not message.strip():
            return jsonify({'error': 'Message is required'}), 400
        
        user_result = create_chat_message(session_id, user_id, 'user', message.strip())
        if not user_result['success']:
            return jsonify({'error': user_result['error']}), 400
        
        rag_result = process_user_query(session_id, user_id, message.strip())
        if not rag_result['success']:
            return jsonify({'error': rag_result['error']}), 400
        
        agent_result = create_chat_message(session_id, user_id, 'assistant', rag_result['response'])
        if not agent_result['success']:
            return jsonify({'error': agent_result['error']}), 400
        
        return jsonify({
            'user_message': user_result['message'],
            'agent_message': agent_result['message']
        }), 201
            
    except Exception as e:
        print(f"Send chat message error: {str(e)}")
        return jsonify({'error': 'Failed to send message'}), 500

@app.route('/sessions/<session_id>/chat', methods=['DELETE'])
@jwt_required()
def clear_chat_history_endpoint(session_id):
    print(f"===== clear_chat_history_endpoint() =====")
    try:
        user_id = get_jwt_identity()
        
        result = delete_session_chat(session_id, user_id)
        
        if result['success']:
            return jsonify({'message': 'Chat history cleared successfully'}), 200
        else:
            print(f"Failed to clear chat history: {result['error']}")
            return jsonify({'error': result['error']}), 404
            
    except Exception as e:
        print(f"Clear chat history error: {str(e)}")
        return jsonify({'error': 'Failed to clear chat history'}), 500




@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'message': 'Media-RAG Backend is running'
    }), 200

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    app.run(debug=True)