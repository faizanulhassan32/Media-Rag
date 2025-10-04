export interface Session {
  id: string;
  title: string;
  categories: string[];
  createdAt: string;
  fileName: string;
  fileSize: string;
  duration: string;
  videoUrl?: string;
  youtubeUrl?: string;
  transcriptionLanguage?: string;
}

export interface TranscriptionSegment {
  id: string;
  timestamp: string;
  speaker: string;
  text: string;
  timeInSeconds: number;
}

export interface Note {
  id: string;
  timestamp: string;
  text: string;
  timeInSeconds: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface SessionDetailsData {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  media: any;
  notes: any[];
  chat_history: any[];
}

const API_BASE_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:5000';



// Authentication APIs
export const loginUser = async (email: string, password: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      return { success: true, token: data.token, user: data.user };
    } else {
      return { success: false, error: data.error || 'Login failed' };
    }
  } catch (error) {
    return { success: false, error: 'Network error' };
  }
};

export const signupUser = async (email: string, password: string, firstName: string, lastName: string, phone: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, first_name: firstName, last_name: lastName, phone }),
    });

    const data = await response.json();

    if (response.ok) {
      return { success: true, token: data.token, user: data.user };
    } else {
      return { success: false, error: data.error || 'Signup failed' };
    }
  } catch (error) {
    return { success: false, error: 'Network error' };
  }
};



// Sessions APIs
export const getSessions = async (): Promise<Session[]> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/sessions`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      // Map backend data to FE interface
      return data.map((session: any) => ({
        id: session.id,
        title: session.title,
        categories: session.category ? session.category.split(',').map((c: string) => c.trim()) : [],
        createdAt: new Date(session.created_at).toISOString().split('T')[0],
        fileName: session.file_name || 'Unknown',
        fileSize: session.file_size ? `${(session.file_size / (1024 * 1024)).toFixed(1)} MB` : 'Unknown',
        duration: session.duration_seconds ? `${Math.floor(session.duration_seconds / 60)}:${(session.duration_seconds % 60).toString().padStart(2, '0')}` : 'Unknown',
        videoUrl: session.storage_path,
        youtubeUrl: session.youtube_id ? `https://youtube.com/watch?v=${session.youtube_id}` : undefined,
        transcriptionLanguage: session.transcription_language,
      }));
    } else {
      throw new Error('Failed to fetch sessions');
    }
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return [];
  }
};

export const getSessionById = async (id: string): Promise<Session | null> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      // Map to Session interface
      const media = data.media || {};
      return {
        id: data.id,
        title: data.title,
        categories: data.category ? data.category.split(',').map((c: string) => c.trim()) : [],
        createdAt: new Date(data.created_at).toISOString().split('T')[0],
        fileName: media.file_name || 'Unknown',
        fileSize: media.file_size ? `${(media.file_size / (1024 * 1024)).toFixed(1)} MB` : 'Unknown',
        duration: media.duration_seconds ? `${Math.floor(media.duration_seconds / 60)}:${(media.duration_seconds % 60).toString().padStart(2, '0')}` : 'Unknown',
        videoUrl: media.storage_path,
        youtubeUrl: media.youtube_id ? `https://youtube.com/watch?v=${media.youtube_id}` : undefined,
        transcriptionLanguage: media.transcription_language,
      };
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error fetching session:', error);
    return null;
  }
};

export const createSession = async (data: {
  title: string;
  categories: string[];
  file?: File;
  youtubeUrl?: string;
}): Promise<Session> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('categories', data.categories.join(',')); // Join categories with comma

    if (data.file) {
      formData.append('file', data.file);
    } else if (data.youtubeUrl) {
      formData.append('url', data.youtubeUrl);
    } else {
      throw new Error('Either file or youtubeUrl must be provided');
    }

    const response = await fetch(`${API_BASE_URL}/sessions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (response.ok) {
      const result = await response.json();
      // Map the complete session data from backend to FE Session interface
      const sessionData = result.session;
      const media = sessionData.media || {};
      
      return {
        id: sessionData.id,
        title: sessionData.title,
        categories: sessionData.category ? sessionData.category.split(',').map((c: string) => c.trim()) : data.categories,
        createdAt: new Date(sessionData.created_at).toISOString().split('T')[0],
        fileName: media.file_name || (data.file ? 'Uploaded file' : 'YouTube video'),
        fileSize: media.file_size ? `${(media.file_size / (1024 * 1024)).toFixed(1)} MB` : 'Unknown',
        duration: media.duration_seconds ? `${Math.floor(media.duration_seconds / 60)}:${(media.duration_seconds % 60).toString().padStart(2, '0')}` : 'Unknown',
        videoUrl: media.storage_path,
        youtubeUrl: media.youtube_id ? `https://youtube.com/watch?v=${media.youtube_id}` : undefined,
        transcriptionLanguage: media.transcription_language,
      };
    } else {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create session');
    }
  } catch (error) {
    console.error('Error creating session:', error);
    throw error;
  }
};

export const getSessionDetails = async (id: string): Promise<SessionDetailsData | null> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      return data as SessionDetailsData;
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error fetching session details:', error);
    return null;
  }
};

export const updateSession = async (id: string, data: { title?: string; category?: string }): Promise<Session> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      const result = await response.json();
      // Map to FE Session interface
      return {
        id: result.session.id,
        title: result.session.title,
        categories: result.session.category ? result.session.category.split(',').map((c: string) => c.trim()) : [],
        createdAt: new Date(result.session.updated_at).toISOString().split('T')[0],
        fileName: 'Updated session',
        fileSize: 'Unknown',
        duration: 'Unknown',
      };
    } else {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update session');
    }
  } catch (error) {
    console.error('Error updating session:', error);
    throw error;
  }
};

export const deleteSession = async (id: string): Promise<void> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete session');
    }
  } catch (error) {
    console.error('Error deleting session:', error);
    throw error;
  }
};



// Notes APIs
export const getNotes = async (sessionId: string): Promise<Note[]> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/notes`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      // Map backend data to FE interface
      return data.map((note: any) => ({
        id: note.id,
        timestamp: note.timestamp_seconds ? formatTime(note.timestamp_seconds) : '00:00:00',
        text: note.text,
        timeInSeconds: note.timestamp_seconds || 0
      }));
    } else {
      throw new Error('Failed to fetch notes');
    }
  } catch (error) {
    console.error('Error fetching notes:', error);
    return [];
  }
};

export const createNote = async (sessionId: string, data: Omit<Note, 'id'>): Promise<Note> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/notes`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: data.text,
        timestamp_seconds: data.timeInSeconds
      }),
    });

    if (response.ok) {
      const result = await response.json();
      return {
        id: result.id,
        timestamp: formatTime(result.timestamp_seconds),
        text: result.text,
        timeInSeconds: result.timestamp_seconds
      };
    } else {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create note');
    }
  } catch (error) {
    console.error('Error creating note:', error);
    throw error;
  }
};

export const updateNote = async (id: string, data: Partial<Omit<Note, 'id'>>, sessionId: string): Promise<Note> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/notes/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session_id: sessionId,
        text: data.text
      }),
    });

    if (response.ok) {
      const result = await response.json();
      return {
        id: result.id,
        timestamp: formatTime(result.timestamp_seconds),
        text: result.text,
        timeInSeconds: result.timestamp_seconds
      };
    } else {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update note');
    }
  } catch (error) {
    console.error('Error updating note:', error);
    throw error;
  }
};
 
export const deleteNote = async (id: string, sessionId: string): Promise<void> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/notes/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session_id: sessionId
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete note');
    }
  } catch (error) {
    console.error('Error deleting note:', error);
    throw error;
  }
};



const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const getChatHistory = async (sessionId: string): Promise<ChatMessage[]> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  return [
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant. I can help you understand the content of this session, answer questions, and provide additional context.',
      timestamp: new Date().toISOString()
    },
    {
      id: '2',
      role: 'user',
      content: 'What are the main topics covered in this session?',
      timestamp: new Date().toISOString()
    },
    {
      id: '3',
      role: 'assistant',
      content: 'Based on the transcription, the main topics covered are:\n\n1. Introduction to React Hooks\n2. useState hook and its usage\n3. Differences between class state and useState\n4. useEffect hook for side effects\n\nWould you like me to explain any of these topics in more detail?',
      timestamp: new Date().toISOString()
    }
  ];
};

/**
 * Send chat message
 * Future: POST to Supabase Edge Function 'chat' (with AI integration)
 * Payload: { session_id, message, context }
 */
export const sendChatMessage = async (
  sessionId: string,
  message: string
): Promise<ChatMessage> => {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Dummy AI response
  const responses = [
    'That\'s a great question! Let me help you understand that better...',
    'Based on the session content, here\'s what I can tell you...',
    'I can provide more context on that topic if you\'d like.',
    'Let me break that down for you in simpler terms...'
  ];
  
  return {
    id: Date.now().toString(),
    role: 'assistant',
    content: responses[Math.floor(Math.random() * responses.length)],
    timestamp: new Date().toISOString()
  };
};
