import os
import re
import json
import uuid
import bcrypt
from config import *
from deepgram_service import *
from AI import *
from rag import *


# ===========================
# User Management
# ===========================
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

def login_user(email, password):
    try:
        
        result = supabase_client.table('users').select('*').eq('email', email).execute()
        
        if not result.data:
            return {'success': False, 'error': 'Invalid email or password'}
        
        user = result.data[0]
        stored_password_hash = user['password_hash']
        
        # Verify password
        if bcrypt.checkpw(password.encode('utf-8'), stored_password_hash.encode('utf-8')):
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

def get_user_profile(user_id):
    try:
        result = supabase_client.table('users').select('id, email, first_name, last_name, phone').eq('id', user_id).execute()
        
        if result.data:
            user = result.data[0]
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
            return {'success': False, 'error': 'User not found'}
            
    except Exception as e:
        print(f"Error fetching user profile: {str(e)}")
        return {'success': False, 'error': str(e)}

def update_user_profile(user_id, first_name=None, last_name=None, phone=None):
    try:
        update_data = {}
        if first_name is not None:
            update_data['first_name'] = first_name
        if last_name is not None:
            update_data['last_name'] = last_name
        if phone is not None:
            update_data['phone'] = phone
        
        if not update_data:
            return {'success': False, 'error': 'No fields to update'}
        
        result = supabase_client.table('users').update(update_data).eq('id', user_id).execute()
        
        if result.data:
            user = result.data[0]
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
            return {'success': False, 'error': 'Failed to update profile'}
            
    except Exception as e:
        print(f"Error updating user profile: {str(e)}")
        return {'success': False, 'error': str(e)}

def change_user_password(user_id, old_password, new_password):
    try:
        result = supabase_client.table('users').select('password_hash').eq('id', user_id).execute()
        
        if not result.data:
            return {'success': False, 'error': 'User not found'}
        
        stored_password_hash = result.data[0]['password_hash']
        
        if not bcrypt.checkpw(old_password.encode('utf-8'), stored_password_hash.encode('utf-8')):
            return {'success': False, 'error': 'Current password is incorrect'}
        
        new_password_hash = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        update_result = supabase_client.table('users').update({
            'password_hash': new_password_hash
        }).eq('id', user_id).execute()
        
        if update_result.data:
            return {'success': True}
        else:
            return {'success': False, 'error': 'Failed to update password'}
            
    except Exception as e:
        print(f"Error changing password: {str(e)}")
        return {'success': False, 'error': str(e)}

def delete_user_account(user_id):
    try:
        sessions_result = supabase_client.table('sessions').select('id').eq('user_id', user_id).execute()
        
        if sessions_result.data:
            for session in sessions_result.data:
                session_id = session['id']
                
                media_result = supabase_client.table('session_media').select('storage_path').eq('session_id', session_id).execute()
                
                if media_result.data:
                    for media in media_result.data:
                        if media.get('storage_path'):
                            try:
                                supabase_client.storage.from_("media").remove([media['storage_path']])
                            except Exception as storage_error:
                                print(f"Failed to delete media file {media['storage_path']}: {str(storage_error)}")
                
                supabase_client.table('session_notes').delete().eq('session_id', session_id).execute()
                supabase_client.table('session_chat').delete().eq('session_id', session_id).execute()
                supabase_client.table('session_embeddings').delete().eq('session_id', session_id).execute()
                supabase_client.table('session_media').delete().eq('session_id', session_id).execute()
        
        supabase_client.table('sessions').delete().eq('user_id', user_id).execute()
        
        result = supabase_client.table('users').delete().eq('id', user_id).execute()
        
        if result:
            return {'success': True}
        else:
            return {'success': False, 'error': 'Failed to delete account'}
            
    except Exception as e:
        print(f"Error deleting user account: {str(e)}")
        return {'success': False, 'error': str(e)}



# ===========================
# Media Upload and Session Management
# ===========================
def upload_media_file(file, user_id):
    try:
        file_extension = os.path.splitext(file.filename)[1]
        temp_filename = f"{uuid.uuid4()}{file_extension}"
        temp_file_path = os.path.join(TEMP_STORAGE, temp_filename)
        
        file_content = file.read()
        
        with open(temp_file_path, 'wb') as temp_file:
            temp_file.write(file_content)
        
        unique_filename = f"{user_id}/{uuid.uuid4()}{file_extension}"
        
        file.seek(0)
        result = supabase_client.storage.from_("media").upload(unique_filename, file_content)

        if result:
            public_url = supabase_client.storage.from_("media").get_public_url(unique_filename)
            
            try:
                transcription, duration, detected_language = transcribe(temp_file_path)
                
                summary = None
                action_items = None
                if transcription:
                    try:
                        
                        speaker_mapping = identify_speakers(transcription)
                        
                        transcription_with_names = apply_speaker_mapping(transcription, speaker_mapping)
                        
                        full_text = " ".join([segment.get('text', '') for segment in transcription_with_names])
                        
                        ai_result = summary_action_items(full_text)
                        summary = ai_result.get('summary')
                        action_items = ai_result.get('action_items')
                        
                        transcription = transcription_with_names

                    except Exception as ai_error:
                        print(f"[Upload] Error in AI processing: {str(ai_error)}")
                        import traceback
                        print(f"[Upload] AI Error traceback: {traceback.format_exc()}")
                        
            except Exception as transcribe_error:
                print(f"[Transcription] Error: {str(transcribe_error)}")
                transcription = None
                duration = None
                detected_language = None
                summary = None
                action_items = None
            finally:
                cleanup_file(temp_file_path)
            
            return {
                'success': True,
                'url': public_url,
                'storage_path': unique_filename,
                'file_name': file.filename,
                'file_size': len(file_content),
                'transcription': transcription,
                'duration': duration,
                'detected_language': detected_language,
                'summary': summary,
                'action_items': action_items
            }
        else:
            cleanup_file(temp_file_path)
            return {'success': False, 'error': 'Failed to upload file'}
            
    except Exception as e:
        print(f"Error uploading file: {str(e)}")
        return {'success': False, 'error': str(e)}

def create_session_with_media(user_id, title, media_url, media_type, upload_details=None, categories=None):
    try:
        session_data = {
            'user_id': user_id,
            'title': title,
            'category': categories
        }
        
        session_result = supabase_client.table('sessions').insert(session_data).execute()
        
        if not session_result.data:
            return {'success': False, 'error': 'Failed to create session'}
            
        session = session_result.data[0]
        
        media_data = {
            'session_id': session['id'],
            'source_url': media_url
        }
        
        if media_type == 'url':
            youtube_match = re.search(r'(?:youtube\.com/watch\?v=|youtu\.be/)([^&\n?#]+)', media_url)
            if youtube_match:
                media_data['youtube_id'] = youtube_match.group(1)
        elif media_type == 'youtube' and upload_details:
            if upload_details.get('youtube_id'):
                media_data['youtube_id'] = upload_details['youtube_id']
            if upload_details.get('thumbnail_url'):
                media_data['thumbnail_url'] = upload_details['thumbnail_url']
            
            media_data.update({
                'storage_path': upload_details['storage_path'],
                'file_name': upload_details['file_name'],
                'file_size': upload_details['file_size']
            })
            
            if upload_details.get('transcription'):
                media_data['transcription'] = json.dumps(upload_details['transcription'])
            
            if upload_details.get('detected_language'):
                media_data['transcription_language'] = upload_details['detected_language']
            
            if upload_details.get('duration'):
                media_data['duration_seconds'] = int(upload_details['duration'])
            
            if upload_details.get('summary'):
                media_data['summary'] = upload_details['summary']
            
            if upload_details.get('action_items'):
                media_data['action_items'] = json.dumps(upload_details['action_items'])
        elif media_type == 'file' and upload_details:
            media_data.update({
                'storage_path': upload_details['storage_path'],
                'file_name': upload_details['file_name'],
                'file_size': upload_details['file_size']
            })
            
            if upload_details.get('transcription'):
                media_data['transcription'] = json.dumps(upload_details['transcription'])
            
            if upload_details.get('detected_language'):
                media_data['transcription_language'] = upload_details['detected_language']
            
            if upload_details.get('duration'):
                media_data['duration_seconds'] = int(upload_details['duration'])
            
            if upload_details.get('summary'):
                media_data['summary'] = upload_details['summary']
            
            if upload_details.get('action_items'):
                media_data['action_items'] = json.dumps(upload_details['action_items'])
        
        media_result = supabase_client.table('session_media').insert(media_data).execute()
        
        if media_result.data:
            if (media_type == 'file' or media_type == 'youtube') and upload_details and upload_details.get('transcription'):
                try:
                    create_embeddings_for_session(session['id'], user_id, upload_details['transcription'])
                except Exception as embedding_error:
                    pass
            
            return {
                'success': True,
                'session': {
                    'id': session['id'],
                    'title': session['title'],
                    'user_id': session['user_id'],
                    'media_url': media_url,
                    'created_at': session['created_at']
                }
            }
        else:
            return {'success': False, 'error': 'Failed to create media record'}
            
    except Exception as e:
        print(f"Error creating session: {str(e)}")
        return {'success': False, 'error': str(e)}

def get_session_details(session_id, user_id):
    try:
        session_result = supabase_client.table('sessions').select('*').eq('id', session_id).eq('user_id', user_id).execute()
        
        if not session_result.data:
            return {'success': False, 'error': 'Session not found'}
        
        session = session_result.data[0]
        
        media_result = supabase_client.table('session_media').select('*').eq('session_id', session_id).execute()
        media = media_result.data[0] if media_result.data else None
        
        if media and media.get('storage_path'):
            media['video_url'] = supabase_client.storage.from_("media").get_public_url(media['storage_path'])
        
        if media and media.get('youtube_id') and media.get('source_url'):
            media['youtube_video_url'] = media['source_url']
            if not media.get('thumbnail_url'):
                media['thumbnail_url'] = f"https://img.youtube.com/vi/{media['youtube_id']}/maxresdefault.jpg"
        
        if media and media.get('transcription'):
            try:
                media['transcription'] = json.loads(media['transcription'])
            except (json.JSONDecodeError, TypeError):
                pass
        
        if media and media.get('action_items'):
            try:
                media['action_items'] = json.loads(media['action_items'])
            except (json.JSONDecodeError, TypeError):
                pass
        
        chat_result = supabase_client.table('session_chat').select('*').eq('session_id', session_id).order('created_at', desc=False).execute()
        chat_history = chat_result.data if chat_result.data else []
        
        return {
            'success': True,
            'session': {
                'id': session['id'],
                'title': session['title'],
                'created_at': session['created_at'],
                'updated_at': session['updated_at'],
                'media': media,
                'chat_history': chat_history
            }
        }
        
    except Exception as e:
        print(f"Error fetching session details: {str(e)}")
        return {'success': False, 'error': str(e)}

def update_session(session_id, user_id, title=None, category=None):
    try:
        session_result = supabase_client.table('sessions').select('*').eq('id', session_id).eq('user_id', user_id).execute()
        
        if not session_result.data:
            return {'success': False, 'error': 'Session not found or access denied'}
        
        update_data = {}
        if title is not None:
            update_data['title'] = title
        if category is not None:
            update_data['category'] = category
        
        if not update_data:
            return {'success': False, 'error': 'No fields to update'}
        
        update_data['updated_at'] = 'now()'
        
        result = supabase_client.table('sessions').update(update_data).eq('id', session_id).eq('user_id', user_id).execute()
        
        if result.data:
            session = result.data[0]
            return {
                'success': True,
                'session': {
                    'id': session['id'],
                    'title': session['title'],
                    'category': session.get('category', ''),
                    'user_id': session['user_id'],
                    'updated_at': session['updated_at']
                }
            }
        else:
            return {'success': False, 'error': 'Failed to update session'}
            
    except Exception as e:
        print(f"Error updating session: {str(e)}")
        return {'success': False, 'error': str(e)}

def delete_session(session_id, user_id):
    try:
        session_result = supabase_client.table('sessions').select('*').eq('id', session_id).eq('user_id', user_id).execute()
        
        if not session_result.data:
            return {'success': False, 'error': 'Session not found'}
        
        media_result = supabase_client.table('session_media').select('storage_path').eq('session_id', session_id).execute()
        
        if media_result.data:
            for media in media_result.data:
                if media.get('storage_path'):
                    try:
                        supabase_client.storage.from_("media").remove([media['storage_path']])
                    except Exception as storage_error:
                        print(f"Failed to delete media file {media['storage_path']}: {str(storage_error)}")
        
        supabase_client.table('session_notes').delete().eq('session_id', session_id).execute()
        
        supabase_client.table('session_chat').delete().eq('session_id', session_id).execute()
        
        result = supabase_client.table('session_embeddings').delete().eq('session_id', session_id).execute()
        
        supabase_client.table('session_media').delete().eq('session_id', session_id).execute()
        
        result = supabase_client.table('sessions').delete().eq('id', session_id).eq('user_id', user_id).execute()
        
        if result:
            return {'success': True}
        else:
            return {'success': False, 'error': 'Failed to delete session'}
            
    except Exception as e:
        print(f"Error deleting session: {str(e)}")
        return {'success': False, 'error': str(e)}

def get_user_sessions(user_id):
    try:
        result = supabase_client.table('sessions').select(
            'id, title, user_id, category, created_at, updated_at, '
            'session_media(id, file_name, file_size, duration_seconds, transcription_language, source_url, youtube_id, storage_path)'
        ).eq('user_id', user_id).order('created_at', desc=True).execute()
        
        if result.data:
            sessions = []
            for session in result.data:
                media = session.get('session_media', [{}])[0] if session.get('session_media') else {}
                sessions.append({
                    'id': session['id'],
                    'title': session['title'],
                    'user_id': session['user_id'],
                    'category': session.get('category', ''),
                    'created_at': session['created_at'],
                    'file_name': media.get('file_name'),
                    'file_size': media.get('file_size'),
                    'duration_seconds': media.get('duration_seconds'),
                    'transcription_language': media.get('transcription_language'),
                    'source_url': media.get('source_url'),
                    'youtube_id': media.get('youtube_id'),
                    'storage_path': media.get('storage_path')
                })
            return {'success': True, 'sessions': sessions}
        else:
            return {'success': True, 'sessions': []}
            
    except Exception as e:
        print(f"Error fetching user sessions: {str(e)}")
        return {'success': False, 'error': str(e)}



# ===========================
# Session Notes Management
# ===========================
def get_session_notes(session_id, user_id):
    try:
        session_result = supabase_client.table('sessions').select('id').eq('id', session_id).eq('user_id', user_id).execute()
        
        if not session_result.data:
            return {'success': False, 'error': 'Session not found or access denied'}
        
        notes_result = supabase_client.table('session_notes').select('*').eq('session_id', session_id).order('created_at', desc=True).execute()
        
        notes = notes_result.data if notes_result.data else []
        return {'success': True, 'notes': notes}
        
    except Exception as e:
        print(f"Error fetching session notes: {str(e)}")
        return {'success': False, 'error': str(e)}

def create_note(session_id, user_id, text, timestamp_seconds):
    try:
        session_result = supabase_client.table('sessions').select('id').eq('id', session_id).eq('user_id', user_id).execute()
        
        if not session_result.data:
            return {'success': False, 'error': 'Session not found or access denied'}
        
        # Convert timestamp_seconds to integer to match database column type
        timestamp_int = int(float(timestamp_seconds))
        
        note_data = {
            'session_id': session_id,
            'text': text,
            'timestamp_seconds': timestamp_int
        }
        
        result = supabase_client.table('session_notes').insert(note_data).execute()
        
        if result.data:
            note = result.data[0]
            return {
                'success': True,
                'note': {
                    'id': note['id'],
                    'session_id': note['session_id'],
                    'text': note['text'],
                    'timestamp_seconds': note['timestamp_seconds'],
                    'created_at': note['created_at'],
                    'updated_at': note['updated_at']
                }
            }
        else:
            return {'success': False, 'error': 'Failed to create note'}
            
    except Exception as e:
        print(f"Error creating note: {str(e)}")
        return {'success': False, 'error': str(e)}

def update_note(note_id, user_id, session_id, text):
    try:
        update_data = {
            'text': text,
            'updated_at': 'now()'
        }
        
        result = supabase_client.table('session_notes').update(update_data).eq('id', note_id).eq('session_id', session_id).execute()
        
        if result.data:
            note = result.data[0]
            return {
                'success': True,
                'note': {
                    'id': note['id'],
                    'session_id': note['session_id'],
                    'text': note['text'],
                    'timestamp_seconds': note['timestamp_seconds'],
                    'created_at': note['created_at'],
                    'updated_at': note['updated_at']
                }
            }
        else:
            return {'success': False, 'error': 'Failed to update note'}
            
    except Exception as e:
        print(f"Error updating note: {str(e)}")
        return {'success': False, 'error': str(e)}

def delete_note(note_id, user_id, session_id):
    try:
        result = supabase_client.table('session_notes').delete().eq('id', note_id).eq('session_id', session_id).execute()
        
        if result:
            return {'success': True}
        else:
            return {'success': False, 'error': 'Failed to delete note'}
            
    except Exception as e:
        print(f"Error deleting note: {str(e)}")
        return {'success': False, 'error': str(e)}



# ===========================
# Session Chat Management with RAG
# ===========================
def get_session_chat(session_id, user_id):
    try:
        session_result = supabase_client.table('sessions').select('id').eq('id', session_id).eq('user_id', user_id).execute()
        if not session_result.data:
            return {'success': False, 'error': 'Session not found or access denied'}
        
        chat_result = supabase_client.table('session_chat').select('*').eq('session_id', session_id).order('created_at', desc=False).execute()
        
        chat_messages = chat_result.data if chat_result.data else []
        return {'success': True, 'chat_messages': chat_messages}
        
    except Exception as e:
        print(f"Error fetching session chat: {str(e)}")
        return {'success': False, 'error': str(e)}

def create_chat_message(session_id, user_id, role, content, metadata=None):
    try:
        session_result = supabase_client.table('sessions').select('id').eq('id', session_id).eq('user_id', user_id).execute()
        if not session_result.data:
            return {'success': False, 'error': 'Session not found or access denied'}
        
        message_data = {
            'session_id': session_id,
            'user_id': user_id,
            'role': role,
            'content': content,
            'metadata': json.dumps(metadata) if metadata else None
        }
        
        result = supabase_client.table('session_chat').insert(message_data).execute()
        
        if result.data:
            message = result.data[0]
            return {
                'success': True,
                'message': {
                    'id': message['id'],
                    'session_id': message['session_id'],
                    'user_id': message['user_id'],
                    'role': message['role'],
                    'content': message['content'],
                    'metadata': message['metadata'],
                    'created_at': message['created_at']
                }
            }
        else:
            return {'success': False, 'error': 'Failed to create chat message'}
            
    except Exception as e:
        print(f"Error creating chat message: {str(e)}")
        return {'success': False, 'error': str(e)}

def delete_session_chat(session_id, user_id):
    try:
        session_result = supabase_client.table('sessions').select('id').eq('id', session_id).eq('user_id', user_id).execute()
        if not session_result.data:
            return {'success': False, 'error': 'Session not found or access denied'}
        
        result = supabase_client.table('session_chat').delete().eq('session_id', session_id).execute()
        return {'success': True}
            
    except Exception as e:
        print(f"Error deleting chat messages: {str(e)}")
        return {'success': False, 'error': str(e)}

def process_user_query(session_id, user_id, message):
    try:
        session_result = supabase_client.table('sessions').select('id').eq('id', session_id).eq('user_id', user_id).execute()
        
        if not session_result.data:
            return {'success': False, 'error': 'Session not found or access denied'}
        
        chat_result = get_session_chat(session_id, user_id)
        chat_history = chat_result.get('chat_messages', []) if chat_result['success'] else []
        
        relevant_chunks = query_session_embeddings(session_id, user_id, message, limit=5)
        
        if not relevant_chunks:
            return {
                'success': True,
                'response': "I don't have enough information from this session's content to answer your question. Please try asking about topics that were discussed in the meeting."
            }
        
        context = build_context_from_chunks(relevant_chunks)
        response = rag_chat_response(context, message, chat_history)
        
        return {
            'success': True,
            'response': response
        }
        
    except Exception as e:
        print(f"Error processing RAG chat: {str(e)}")
        return {
            'success': False,
            'error': 'Failed to process chat message'
        }


