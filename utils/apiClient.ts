// This should be in your environment variables in a real app
const API_BASE_URL = 'http://localhost:5001/api';

interface ApiClientOptions extends RequestInit {
  body?: any;
}

export const apiClient = async (endpoint: string, { body, ...customConfig }: ApiClientOptions = {}) => {
  const token = localStorage.getItem('opaims-token');
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    method: body ? 'POST' : 'GET',
    ...customConfig,
    headers: {
      ...headers,
      ...customConfig.headers,
    },
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (response.ok) {
      return data;
    } else {
      // The backend sends errors in { success: false, error: 'message' }
      throw new Error(data.error || `Request failed with status ${response.status}`);
    }
  } catch (error) {
     if (error instanceof Error) {
        console.error('API Client Error:', error.message);
        throw error; // Re-throw the error to be caught by the calling function
     }
     throw new Error('An unknown network error occurred.');
  }
};
