import os
from config import *
from supabase import create_client, Client
import bcrypt

def get_supabase_client():
    try:
        supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
        print("Supabase client created successfully!")
        return supabase
    except Exception as e:
        print(f"Error creating Supabase client: {e}")
        raise

def create_user(email, password, first_name=None, last_name=None, phone=None):
    try:
        supabase = get_supabase_client()
        
        password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        user_data = {
            'email': email,
            'password_hash': password_hash,
            'first_name': first_name,
            'last_name': last_name,
            'phone': phone
        }
        
        result = supabase.table('users').insert(user_data).execute()
        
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