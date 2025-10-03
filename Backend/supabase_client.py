import os
import uuid
from config import *
import bcrypt

def create_user(email, password, first_name=None, last_name=None, phone=None):
    try:
        
        password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        user_data = {
            'email': email,
            'password_hash': password_hash,
            'first_name': first_name,
            'last_name': last_name,
            'phone': phone
        }
        
        result = supabase_client.table('users').insert(user_data).execute()
        
        if result.data:
            user = result.data[0]
            print(f"User created successfully: {user['id']}")
            return {
                'success': True,
                'user': {
                    'id': user['id'],
                    'email': user['email'],
                    'first_name': user['first_name'],
                    'last_name': user['last_name'],
                    'phone': user['phone']
                }
            }
        else:
            print("No data returned from Supabase insert")
            return {'success': False, 'error': 'Failed to create user'}
            
    except Exception as e:
        print(f"Error creating user: {str(e)}")
        return {'success': False, 'error': str(e)}

def verify_user_credentials(email, password):
    try:
        
        result = supabase_client.table('users').select('*').eq('email', email).execute()
        
        if not result.data:
            print(f"No user found with email: {email}")
            return {'success': False, 'error': 'Invalid email or password'}
        
        user = result.data[0]
        stored_password_hash = user['password_hash']
        
        # Verify password
        if bcrypt.checkpw(password.encode('utf-8'), stored_password_hash.encode('utf-8')):
            print(f"Login successful for user: {user['id']}")
            return {
                'success': True,
                'user': {
                    'id': user['id'],
                    'email': user['email'],
                    'first_name': user['first_name'],
                    'last_name': user['last_name'],
                    'phone': user['phone']
                }
            }
        else:
            print(f"Invalid password for user: {email}")
            return {'success': False, 'error': 'Invalid email or password'}
            
    except Exception as e:
        print(f"Error verifying user credentials: {str(e)}")
        return {'success': False, 'error': 'Login failed'}

def upload_media_file(file, user_id):
    try:
        # Generate unique filename
        file_extension = os.path.splitext(file.filename)[1]
        unique_filename = f"{user_id}/{uuid.uuid4()}{file_extension}"
        
        # Upload to Supabase storage
        result = supabase_client.storage.from_("media").upload(unique_filename, file.read())
        
        if result:
            # Get public URL
            public_url = supabase_client.storage.from_("media").get_public_url(unique_filename)
            return {
                'success': True,
                'url': public_url,
                'storage_path': unique_filename,
                'file_name': file.filename,
                'file_size': len(file.read())
            }
        else:
            return {'success': False, 'error': 'Failed to upload file'}
            
    except Exception as e:
        print(f"Error uploading file: {str(e)}")
        return {'success': False, 'error': str(e)}

def create_session_with_media(user_id, title, media_url, media_type, upload_details=None):
    try:
        # First create the session
        session_data = {
            'user_id': user_id,
            'title': title
        }
        
        session_result = supabase_client.table('sessions').insert(session_data).execute()
        
        if not session_result.data:
            return {'success': False, 'error': 'Failed to create session'}
            
        session = session_result.data[0]
        
        # Then create the media record
        media_data = {
            'session_id': session['id'],
            'source_type': media_type,
            'source_url': media_url
        }
        
        if media_type == 'url':
            # Extract YouTube ID if it's a YouTube URL
            import re
            youtube_match = re.search(r'(?:youtube\.com/watch\?v=|youtu\.be/)([^&\n?#]+)', media_url)
            if youtube_match:
                media_data['youtube_id'] = youtube_match.group(1)
        elif media_type == 'file' and upload_details:
            media_data.update({
                'storage_path': upload_details['storage_path'],
                'file_name': upload_details['file_name'],
                'file_size': upload_details['file_size']
            })
        
        media_result = supabase_client.table('session_media').insert(media_data).execute()
        
        if media_result.data:
            return {
                'success': True,
                'session': {
                    'id': session['id'],
                    'title': session['title'],
                    'user_id': session['user_id'],
                    'media_url': media_url,
                    'media_type': media_type,
                    'created_at': session['created_at']
                }
            }
        else:
            return {'success': False, 'error': 'Failed to create media record'}
            
    except Exception as e:
        print(f"Error creating session: {str(e)}")
        return {'success': False, 'error': str(e)}

def create_session(user_id, title='New Session'):
    try:
        session_data = {
            'user_id': user_id,
            'title': title
        }
        
        result = supabase_client.table('sessions').insert(session_data).execute()
        
        if result.data:
            session = result.data[0]
            print(f"Session created successfully: {session['id']}")
            return {
                'success': True,
                'session': {
                    'id': session['id'],
                    'title': session['title'],
                    'user_id': session['user_id'],
                    'created_at': session['created_at']
                }
            }
        else:
            print("No data returned from Supabase insert")
            return {'success': False, 'error': 'Failed to create session'}
            
    except Exception as e:
        print(f"Error creating session: {str(e)}")
        return {'success': False, 'error': str(e)}

def get_user_sessions(user_id):
    try:
        result = supabase_client.table('sessions').select('*').eq('user_id', user_id).order('created_at', desc=True).execute()
        
        if result.data:
            sessions = []
            for session in result.data:
                sessions.append({
                    'id': session['id'],
                    'title': session['title'],
                    'user_id': session['user_id'],
                    'created_at': session['created_at']
                })
            print(f"Found {len(sessions)} sessions for user: {user_id}")
            return {'success': True, 'sessions': sessions}
        else:
            print(f"No sessions found for user: {user_id}")
            return {'success': True, 'sessions': []}
            
    except Exception as e:
        print(f"Error fetching user sessions: {str(e)}")
        return {'success': False, 'error': str(e)}