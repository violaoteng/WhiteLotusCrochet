
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

let refreshPromise = null;

const jsonBody = (data) => JSON.stringify(data);

const listData = (data) =>
  Array.isArray(data) ? data : (data?.results || []);

function clearSession() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
}

function getErrorMessage(data, status) {
  if (typeof data === 'string') {
    return data;
  }

  if (data?.detail) {
    const detail = data.detail;

    if (
      typeof detail === 'string' &&
      (
        detail.toLowerCase().includes('token') ||
        detail.toLowerCase().includes('not valid')
      )
    ) {
      return 'Your session has expired. Please log in again.';
    }

    return detail;
  }

  if (data && typeof data === 'object') {
    return Object.entries(data)
      .map(([key, value]) => {
        const message = Array.isArray(value)
          ? value.join(', ')
          : typeof value === 'string'
            ? value
            : JSON.stringify(value);

        return `${key}: ${message}`;
      })
      .join(' | ');
  }

  return `Request failed (${status}).`;
}

// Refresh the access token using the stored refresh token.
async function refreshAccessToken() {
  const refreshToken = localStorage.getItem('refresh_token');

  if (!refreshToken) {
    throw new Error('Your session has expired. Please log in again.');
  }

  if (!refreshPromise) {
    refreshPromise = (async () => {
      const response = await fetch(`${API_URL}/token/refresh/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: jsonBody({ refresh: refreshToken }),
      });

      const data = await response.json();

      if (!response.ok || !data.access) {
        throw new Error('Your session has expired. Please log in again.');
      }

      localStorage.setItem('access_token', data.access);

      // Support refresh-token rotation if enabled in Django.
      if (data.refresh) {
        localStorage.setItem('refresh_token', data.refresh);
      }

      return data.access;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

async function apiRequest(path, options = {}, retry = true) {
  const token = localStorage.getItem('access_token');
  const isFormData = options.body instanceof FormData;

  const headers = { ...(options.headers || {}) };

  if (
    options.body &&
    !isFormData &&
    !headers['Content-Type']
  ) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Unable to connect to the server. Please try again.');
  }

  // If access token has expired, refresh it and retry once.
  if (response.status === 401 && retry && token) {
    try {
      const newAccessToken = await refreshAccessToken();

      return apiRequest(
        path,
        {
          ...options,
          headers: {
            ...(options.headers || {}),
            Authorization: `Bearer ${newAccessToken}`,
          },
        },
        false
      );
    } catch {
      clearSession();

      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }

      throw new Error('Your session has expired. Please log in again.');
    }
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';

  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    throw new Error(getErrorMessage(data, response.status));
  }

  return data;
}

// Public catalogue
export async function getProducts() {
  return listData(await apiRequest('/catalog/products/'));
}

export async function getProduct(id) {
  return apiRequest(`/catalog/products/${id}/`);
}

export async function getCategories() {
  return listData(await apiRequest('/catalog/categories/'));
}

export async function createCategory(data) {
  return apiRequest('/catalog/categories/', {
    method: 'POST',
    body: jsonBody(data),
  });
}

export async function createProduct(data) {
  return apiRequest('/catalog/products/', {
    method: 'POST',
    body: data instanceof FormData ? data : jsonBody(data),
  });
}

export async function updateProduct(id, data) {
  return apiRequest(`/catalog/products/${id}/`, {
    method: 'PATCH',
    body: data instanceof FormData ? data : jsonBody(data),
  });
}

export async function deleteProduct(id) {
  return apiRequest(`/catalog/products/${id}/`, {
    method: 'DELETE',
  });
}

// Yarn/raw-material inventory
export async function getYarns() {
  return listData(await apiRequest('/inventory/yarns/'));
}

export async function createYarn(data) {
  return apiRequest('/inventory/yarns/', {
    method: 'POST',
    body: jsonBody(data),
  });
}

export async function updateYarn(id, data) {
  return apiRequest(`/inventory/yarns/${id}/`, {
    method: 'PATCH',
    body: jsonBody(data),
  });
}

export async function deleteYarn(id) {
  return apiRequest(`/inventory/yarns/${id}/`, {
    method: 'DELETE',
  });
}

// Accounts/customers
export async function getUsers() {
  return listData(await apiRequest('/accounts/users/'));
}

export async function deleteUser(id) {
  return apiRequest(`/accounts/users/${id}/`, {
    method: 'DELETE',
  });
}

// Orders
export async function getOrders() {
  return listData(await apiRequest('/orders/orders/'));
}

export async function updateOrderStatus(id, status) {
  return apiRequest(`/orders/orders/${id}/status/`, {
    method: 'POST',
    body: jsonBody({ status }),
  });
}

export async function markOrderPaid(id) {
  return apiRequest(`/orders/orders/${id}/mark-paid/`, {
    method: 'POST',
    body: jsonBody({}),
  });
}

// Authentication
export async function loginUser(username, password) {
  const response = await fetch(`${API_URL}/token/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: jsonBody({ username, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Invalid username or password.');
  }

  localStorage.setItem('access_token', data.access);
  localStorage.setItem('refresh_token', data.refresh);

  return data;
}

export async function getProfile() {
  return apiRequest('/accounts/profile/');
}

export function logoutUser() {
  clearSession();
}

export async function registerUser(userData) {
  return apiRequest('/accounts/register/', {
    method: 'POST',
    body: jsonBody(userData),
  });
}

export async function createOrder(orderData) {
  return apiRequest('/orders/orders/', {
    method: 'POST',
    body: jsonBody(orderData),
  });
}

// M-Pesa payments
export async function initiateStkPayment(orderId, phoneNumber) {
  return apiRequest('/payments/stk/initiate/', {
    method: 'POST',
    body: jsonBody({
      order_id: orderId,
      phone_number: phoneNumber,
    }),
  });
}

export async function getMyOrders() {
  return getOrders();
}
