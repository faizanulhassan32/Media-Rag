import os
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