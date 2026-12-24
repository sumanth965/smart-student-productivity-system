import { API_BASE_URL } from './apiConfig';

const parseResponse = async (response) => {
  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    return response.json();
  }

  return response.text();
};

const getAuthToken = () => {
  if (typeof window === 'undefined') return '';
  return (
    localStorage.getItem('student_token') ||
    sessionStorage.getItem('student_token') ||
    localStorage.getItem('admin_token') ||
    sessionStorage.getItem('admin_token') ||
    ''
  );
};

const buildUrl = (url, params) => {
  const fullUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
  if (!params || typeof params !== 'object') return fullUrl;

  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, String(value));
    }
  });
  const qs = query.toString();
  if (!qs) return fullUrl;
  return `${fullUrl}${fullUrl.includes('?') ? '&' : '?'}${qs}`;
};

const request = async (method, url, payload, config = {}) => {
  const fullUrl = buildUrl(url, config.params);
  const token = getAuthToken();

  const response = await fetch(fullUrl, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(config.headers || {}),
    },
    body: payload !== undefined ? JSON.stringify(payload) : undefined,
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    const error = new Error(data?.message || data?.error || `Request failed with status ${response.status}`);
    error.response = {
      data,
      status: response.status,
    };
    throw error;
  }

  return {
    data,
    status: response.status,
  };
};

const axios = {
  get: (url, config) => request('GET', url, undefined, config),
  post: (url, payload, config) => request('POST', url, payload, config),
  put: (url, payload, config) => request('PUT', url, payload, config),
  patch: (url, payload, config) => request('PATCH', url, payload, config),
  delete: (url, config) => request('DELETE', url, undefined, config),
};

export default axios;
