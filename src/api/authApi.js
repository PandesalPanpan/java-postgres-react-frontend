import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

// Token management
export const getToken = () => {
  return localStorage.getItem('authToken');
};

export const setToken = (token) => {
  localStorage.setItem('authToken', token);
};

export const removeToken = () => {
  localStorage.removeItem('authToken');
};

// Authentication API calls
export const login = async (username, password) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
      username,
      password
    });
    
    if (response.data.token) {
      setToken(response.data.token);
      return {
        success: true,
        token: response.data.token,
        username: response.data.username
      };
    }
    
    throw new Error('No token received from server');
  } catch (error) {
    removeToken();
    
    if (error.response) {
      // Server responded with error
      const errorMessage = error.response.data?.message || 'Login failed';
      throw new Error(errorMessage);
    } else if (error.request) {
      // Request made but no response
      throw new Error('Network error. Please check your connection.');
    } else {
      // Something else happened
      throw new Error(error.message || 'Login failed');
    }
  }
};

export const logout = () => {
  removeToken();
};
