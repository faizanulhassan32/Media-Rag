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

export interface UserProfile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
}

export interface SessionDetailsData {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  media: {
    transcription?: TranscriptionSegment[];
    summary?: string;
    action_items?: string[];
    [key: string]: any;
  };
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
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/chat`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      // Map backend data to FE interface
      return data.map((message: any) => ({
        id: message.id,
        role: message.role,
        content: message.content,
        timestamp: message.created_at
      }));
    } else {
      throw new Error('Failed to fetch chat history');
    }
  } catch (error) {
    console.error('Error fetching chat history:', error);
    return [];
  }
};

export const sendChatMessage = async (
  sessionId: string,
  message: string
): Promise<{ userMessage: ChatMessage; agentMessage: ChatMessage }> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/chat`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });

    if (response.ok) {
      const data = await response.json();
      // Map backend data to FE interface
      return {
        userMessage: {
          id: data.user_message.id,
          role: data.user_message.role,
          content: data.user_message.content,
          timestamp: data.user_message.created_at
        },
        agentMessage: {
          id: data.agent_message.id,
          role: data.agent_message.role,
          content: data.agent_message.content,
          timestamp: data.agent_message.created_at
        }
      };
    } else {
      const error = await response.json();
      throw new Error(error.error || 'Failed to send message');
    }
  } catch (error) {
    console.error('Error sending chat message:', error);
    throw error;
  }
};

export const clearChatHistory = async (sessionId: string): Promise<void> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/chat`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to clear chat history');
    }
  } catch (error) {
    console.error('Error clearing chat history:', error);
    throw error;
  }
};

export const getUserProfile = async (): Promise<UserProfile> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/user/profile`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      return await response.json();
    } else {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch profile');
    }
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw error;
  }
};

export const updateUserProfile = async (profileData: Partial<UserProfile>): Promise<UserProfile> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/user/profile`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(profileData),
    });

    if (response.ok) {
      return await response.json();
    } else {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update profile');
    }
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

export const changePassword = async (oldPassword: string, newPassword: string): Promise<void> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/user/password`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        old_password: oldPassword,
        new_password: newPassword,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to change password');
    }
  } catch (error) {
    console.error('Error changing password:', error);
    throw error;
  }
};

export const deleteUserAccount = async (): Promise<void> => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No auth token');
    }

    const response = await fetch(`${API_BASE_URL}/user/account`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete account');
    }
  } catch (error) {
    console.error('Error deleting account:', error);
    throw error;
  }
};
