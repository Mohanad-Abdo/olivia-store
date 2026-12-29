const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request<T>(path: string, options: RequestInit = {}, attempt = 0): Promise<T> {
  const isFormData = options.body instanceof FormData;
  const headers: HeadersInit = isFormData
    ? options.headers || {}
    : {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  if (response.status === 503 && attempt === 0) {
    await new Promise((r) => setTimeout(r, 550));
    return request<T>(path, options, 1);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
    }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
    }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'PATCH',
      body: JSON.stringify(body ?? {}),
    }),
  del: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
  uploadFile: async (
    file: File,
    kind: 'payment_proof' | 'custom_field'
  ) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('kind', kind);
    return request<{ fileId: string; url: string; filename: string }>('/files/upload', {
      method: 'POST',
      body: fd,
    });
  },
  uploadProductImages: async (files: File[]) => {
    const fd = new FormData();
    files.forEach((f) => fd.append('images', f));
    return request<{ files: { fileId: string; url: string; filename: string }[] }>(
      '/files/upload-product-images',
      {
        method: 'POST',
        body: fd,
      }
    );
  },
};
