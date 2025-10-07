import json
from sentence_transformers import SentenceTransformer
from config import supabase_client

model = None

def get_embedding_model():
    global model
    if model is None:
        print("[RAG] Loading embedding model...")
        model = SentenceTransformer('all-MiniLM-L6-v2')
        print("[RAG] Embedding model loaded")
    return model

def chunk_transcription(transcription_segments, chunk_size=3):
    chunks = []
    current_chunk = []
    
    for segment in transcription_segments:
        current_chunk.append(segment)
        
        if len(current_chunk) >= chunk_size:
            chunk_text = " ".join([s["text"] for s in current_chunk])
            chunks.append({
                "text": chunk_text,
                "speaker": current_chunk[0]["speaker"],
                "timestamp_start": current_chunk[0]["timestamp"],
                "timestamp_end": current_chunk[-1]["timestamp"],
                "segments": current_chunk.copy()
            })
            current_chunk = []
    
    if current_chunk:
        chunk_text = " ".join([s["text"] for s in current_chunk])
        chunks.append({
            "text": chunk_text,
            "speaker": current_chunk[0]["speaker"],
            "timestamp_start": current_chunk[0]["timestamp"],
            "timestamp_end": current_chunk[-1]["timestamp"],
            "segments": current_chunk.copy()
        })
    
    return chunks

def create_embeddings_for_session(session_id, user_id, transcription_segments):
    try:
        
        embedding_model = get_embedding_model()
        chunks = chunk_transcription(transcription_segments)
        
        print(f"[RAG] Created {len(chunks)} chunks from transcription")
        
        embeddings_data = []
        for i, chunk in enumerate(chunks):
            embedding = embedding_model.encode(chunk["text"])
            
            embeddings_data.append({
                "session_id": session_id,
                "user_id": user_id,
                "chunk_text": chunk["text"],
                "speaker": chunk["speaker"],
                "timestamp_start": chunk["timestamp_start"],
                "timestamp_end": chunk["timestamp_end"],
                "chunk_index": i,
                "embedding": embedding.tolist()
            })
        
        result = supabase_client.table('session_embeddings').insert(embeddings_data).execute()
        
        if result.data:
            print(f"[RAG] Successfully stored {len(result.data)} embeddings")
            return True
        else:
            print("[RAG] Failed to store embeddings")
            return False
            
    except Exception as e:
        print(f"[RAG] Error creating embeddings: {str(e)}")
        return False

def query_session_embeddings(session_id, user_id, question, limit=5):
    try:
        print(f"[RAG] Querying embeddings for session {session_id}")
        
        embedding_model = get_embedding_model()
        question_embedding = embedding_model.encode(question)
        
        result = supabase_client.rpc('match_session_chunks', {
            'p_session_id': session_id,
            'p_user_id': user_id,
            'query_embedding': question_embedding.tolist(),
            'match_count': limit
        }).execute()
        
        if result.data:
            print(f"[RAG] Found {len(result.data)} relevant chunks")
            return result.data
        else:
            print("[RAG] No relevant chunks found")
            return []
            
    except Exception as e:
        print(f"[RAG] Error querying embeddings: {str(e)}")
        return []

def build_context_from_chunks(chunks):
    if not chunks:
        return ""
    
    context_parts = []
    for chunk in chunks:
        speaker = chunk.get('speaker', 'Unknown')
        timestamp = chunk.get('timestamp_start', '00:00:00')
        text = chunk.get('chunk_text', '')
        
        context_parts.append(f"[{timestamp}] {speaker}: {text}")
    
    return "\n\n".join(context_parts)

def delete_session_embeddings(session_id):
    try:
        print(f"[RAG] Deleting embeddings for session {session_id}")
        
        result = supabase_client.table('session_embeddings').delete().eq('session_id', session_id).execute()
        print(f"[RAG] Deleted embeddings for session {session_id}")
        return True
        
    except Exception as e:
        print(f"[RAG] Error deleting embeddings: {str(e)}")
        return False