import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// send the saved token with every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// if the token is expired or invalid, log the user out (login/register errors are handled by their pages)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/auth');
    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Turns an API error into { field: message }. Anything without a field goes under "general".
export function getErrors(error) {
  const data = error.response?.data;
  if (data?.errors) return data.errors;
  return { general: data?.error || 'Something went wrong. Please try again.' };
}

export default api;
