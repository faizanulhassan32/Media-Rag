from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, jwt_required, create_access_token, get_jwt_identity
from datetime import timedelta

import config
from supabase_client import *

app = Flask(__name__)

app.config['SECRET_KEY'] = config.SECRET_KEY
app.config['JWT_SECRET_KEY'] = config.JWT_SECRET_KEY
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)

CORS(app, origins=["http://localhost:3000"])
jwt = JWTManager(app)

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
        print(f"Create user result: {result}")
        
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
    """User login endpoint"""
    print("===== login() =====")
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({'error': 'Email and password are required'}), 400
        
        result = verify_user_credentials(email, password)
        print(f"Login verification result: {result}")
        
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

# Video Management Routes
@app.route('/videos', methods=['GET'])
@jwt_required()
def list_videos():
    """Get list of user's videos"""
    try:
        user_id = get_jwt_identity()
        # TODO: Implement video listing logic
        # - Fetch videos from database for user
        # - Return video summaries
        
        return jsonify([
            {
                'id': 'video_1',
                'title': 'Sample Video',
                'source_type': 'upload',
                'media_type': 'video',
                'duration_display': '10:30'
            }
        ]), 200
    except Exception as e:
        print(f"List videos error: {str(e)}")
        return jsonify({'error': 'Failed to fetch videos'}), 500

@app.route('/videos/<video_id>', methods=['GET'])
@jwt_required()
def get_video(video_id):
    """Get detailed video information"""
    try:
        user_id = get_jwt_identity()
        # TODO: Implement video detail logic
        # - Fetch video details from database
        # - Include transcript and notes
        
        return jsonify({
            'id': video_id,
            'title': 'Sample Video',
            'source_type': 'upload',
            'media_type': 'video',
            'media_url': '/media/sample.mp4',
            'transcript': [],
            'notes': []
        }), 200
    except Exception as e:
        print(f"Get video error: {str(e)}")
        return jsonify({'error': 'Video not found'}), 404

@app.route('/videos/upload', methods=['POST'])
@jwt_required()
def upload_video():
    """Upload and process video file"""
    try:
        user_id = get_jwt_identity()
        
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        title = request.form.get('title', '')
        
        # TODO: Implement file upload logic
        # - Save file to storage
        # - Extract audio if needed
        # - Generate transcript using Deepgram
        # - Store in database
        
        print(f"Processing uploaded file: {file.filename}")
        
        return jsonify({
            'message': 'File uploaded successfully',
            'video_id': 'new_video_id'
        }), 201
    except Exception as e:
        print(f"Upload error: {str(e)}")
        return jsonify({'error': 'Upload failed'}), 500

@app.route('/videos/youtube', methods=['POST'])
@jwt_required()
def add_youtube_video():
    """Add YouTube video for processing"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        url = data.get('url')
        title = data.get('title', '')
        
        if not url:
            return jsonify({'error': 'URL is required'}), 400
        
        # TODO: Implement YouTube processing logic
        # - Download video using ytdlp_service
        # - Extract audio
        # - Generate transcript using Deepgram
        # - Store in database
        
        print(f"Processing YouTube URL: {url}")
        
        return jsonify({
            'message': 'YouTube video added successfully',
            'video_id': 'youtube_video_id'
        }), 201
    except Exception as e:
        print(f"YouTube processing error: {str(e)}")
        return jsonify({'error': 'YouTube processing failed'}), 500

# Notes Routes
@app.route('/videos/<video_id>/notes', methods=['GET'])
@jwt_required()
def get_notes(video_id):
    """Get notes for a video"""
    try:
        user_id = get_jwt_identity()
        # TODO: Implement notes fetching logic
        
        return jsonify({
            'notes': []
        }), 200
    except Exception as e:
        print(f"Get notes error: {str(e)}")
        return jsonify({'error': 'Failed to fetch notes'}), 500

@app.route('/videos/<video_id>/notes', methods=['POST'])
@jwt_required()
def create_note(video_id):
    """Create a new note for a video"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        # TODO: Implement note creation logic
        
        return jsonify({
            'id': 'new_note_id',
            'message': 'Note created successfully'
        }), 201
    except Exception as e:
        print(f"Create note error: {str(e)}")
        return jsonify({'error': 'Failed to create note'}), 500

@app.route('/videos/<video_id>/notes/<note_id>', methods=['PATCH'])
@jwt_required()
def update_note(video_id, note_id):
    """Update an existing note"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        # TODO: Implement note update logic
        
        return jsonify({'message': 'Note updated successfully'}), 200
    except Exception as e:
        print(f"Update note error: {str(e)}")
        return jsonify({'error': 'Failed to update note'}), 500

@app.route('/videos/<video_id>/notes/<note_id>', methods=['DELETE'])
@jwt_required()
def delete_note(video_id, note_id):
    """Delete a note"""
    try:
        user_id = get_jwt_identity()
        
        # TODO: Implement note deletion logic
        
        return jsonify({'message': 'Note deleted successfully'}), 200
    except Exception as e:
        print(f"Delete note error: {str(e)}")
        return jsonify({'error': 'Failed to delete note'}), 500

# Chat Routes
@app.route('/videos/<video_id>/chat/session', methods=['GET'])
@jwt_required()
def get_chat_session(video_id):
    """Get or create chat session for a video"""
    try:
        user_id = get_jwt_identity()
        
        # TODO: Implement chat session logic
        
        return jsonify({
            'id': 'chat_session_id',
            'video_id': video_id,
            'created_at': '2024-01-01T00:00:00Z'
        }), 200
    except Exception as e:
        print(f"Get chat session error: {str(e)}")
        return jsonify({'error': 'Failed to get chat session'}), 500

@app.route('/videos/<video_id>/chat/sessions', methods=['POST'])
@jwt_required()
def create_chat_session(video_id):
    """Create or reset chat session for a video"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        # TODO: Implement chat session creation/reset logic
        
        return jsonify({
            'id': 'new_chat_session_id',
            'video_id': video_id,
            'created_at': '2024-01-01T00:00:00Z'
        }), 201
    except Exception as e:
        print(f"Create chat session error: {str(e)}")
        return jsonify({'error': 'Failed to create chat session'}), 500

@app.route('/chat/<chat_id>/messages', methods=['GET'])
@jwt_required()
def get_chat_messages(chat_id):
    """Get messages for a chat session"""
    try:
        user_id = get_jwt_identity()
        
        # TODO: Implement message fetching logic
        
        return jsonify([]), 200
    except Exception as e:
        print(f"Get chat messages error: {str(e)}")
        return jsonify({'error': 'Failed to fetch messages'}), 500

@app.route('/chat/<chat_id>/messages', methods=['POST'])
@jwt_required()
def send_chat_message(chat_id):
    """Send a message in a chat session"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        content = data.get('content')
        
        # TODO: Implement message sending and AI response logic
        # - Store user message
        # - Generate AI response using video context
        # - Store AI response
        # - Return both messages
        
        return jsonify({
            'message': 'Message sent successfully'
        }), 201
    except Exception as e:
        print(f"Send message error: {str(e)}")
        return jsonify({'error': 'Failed to send message'}), 500

# Health check
@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'Media-RAG Backend is running'
    }), 200

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    app.run(debug=True)