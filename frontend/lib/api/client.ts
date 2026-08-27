/**
 * Typed API client wrapper.
 *
 * A single thin layer over `fetch` that:
 *   - prefixes the API base URL,
 *   - attaches the JWT from local storage,
 *   - unwraps the `{ success, data }` envelope,
 *   - throws a typed `ApiError` on failure so callers use try/catch uniformly.
 *
 * Feature-specific request functions live in `endpoints.ts` and build on this.
 */
import { getToken, clearToken } from '@/lib/auth/token';
import type { ApiErrorBody } from '@/lib/types';

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

/** A typed error carrying the HTTP status and any field-level details. */
export class ApiError extends Error {
  status: number;
  details?: Record<string, string>;

  constructor(status: number, message: string, details?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  /** Plain object body; serialised to JSON automatically. */
  body?: unknown;
  /** Skip attaching the auth token (used for login/signup). */
  auth?: boolean;
}

/**
 * Perform a request and return the unwrapped `data` payload.
 *
 * @typeParam T - the expected shape of `response.data`.
 * @throws {ApiError} on any non-2xx response.
 */
export async function apiRequest<T>(
  path: string,
  { body, auth = true, headers, ...rest }: RequestOptions = {}
): Promise<T> {
  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (auth) {
    const token = getToken();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...rest,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // Network-level failure (server down, CORS, offline).
    throw new ApiError(0, 'Unable to reach the server. Is the API running?');
  }

  // 204 No Content or empty body - nothing to parse.
  const text = await response.text();
  const json = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const err = (json ?? {}) as ApiErrorBody;
    // A 401 means the token is invalid/expired - proactively clear it.
    if (response.status === 401) clearToken();
    throw new ApiError(
      response.status,
      err.message || 'Request failed',
      err.details
    );
  }

  return (json?.data ?? null) as T;
}
