const BASE_URL = 'http://localhost:3001';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(BASE_URL + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    throw new ApiError(res.status, res.status === 404 ? 'ไม่พบข้อมูล' : `เกิดข้อผิดพลาด (${res.status})`);
  }
  return res.json() as Promise<T>;
}

// Builds the same 5 REST functions for any json-server resource
export function createResource<T extends { id: string }>(name: string) {
  return {
    list: () => request<T[]>(`/${name}`),
    get: (id: string) => request<T>(`/${name}/${id}`),
    create: (item: T) => request<T>(`/${name}`, { method: 'POST', body: JSON.stringify(item) }),
    update: (id: string, changes: Partial<T>) =>
      request<T>(`/${name}/${id}`, { method: 'PATCH', body: JSON.stringify(changes) }),
    remove: (id: string) => request<void>(`/${name}/${id}`, { method: 'DELETE' }),
  };
}
