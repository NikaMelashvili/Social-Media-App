import axios, { isAxiosError } from 'axios';
import { AUTH_URL, COMMENT_URL, MEDIA_URL } from './config';
import { clearSession, getSession } from './auth';
import type { Comment, NewPost, Post, User } from '../common/types';

const authApi = axios.create({ baseURL: `${AUTH_URL}/api/auth` });
const mediaApi = axios.create({ baseURL: MEDIA_URL });
const commentApi = axios.create({ baseURL: `${COMMENT_URL}/rest/comments` });

for (const api of [mediaApi, commentApi]) {
  api.interceptors.request.use((config) => {
    const session = getSession();
    if (session) config.headers.Authorization = `Bearer ${session.token}`;
    return config;
  });
}

// The media service answers 401 (missing/expired) or 422 (malformed) for bad tokens.
mediaApi.interceptors.response.use(undefined, (error) => {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  if (status === 401 || status === 422) {
    clearSession();
    window.location.assign('/login?expired=1');
  }
  return Promise.reject(error);
});

/** Extracts a human-readable message from an API error. */
export function errorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    if (!error.response) return 'Network error. Check your connection.';
    const data = error.response.data as { msg?: string; message?: string };
    return data?.msg || data?.message || fallback;
  }
  return fallback;
}

export async function login(email: string, password: string) {
  const { data } = await authApi.post<{ token: string }>('/login', {
    email,
    password,
  });
  return data.token;
}

export async function register(user: Required<Omit<User, '_id'>>) {
  await authApi.post('/register', user);
}

export async function fetchPosts() {
  const { data } = await mediaApi.get<Post[]>('/posts');
  return data;
}

export async function createPost(post: NewPost) {
  await mediaApi.post('/posts', post);
}

export async function deletePost(id: number) {
  await mediaApi.delete(`/posts/${id}`);
}

export async function addComment(postId: number, content: string, author: string) {
  const { data } = await commentApi.post<Comment>('/add', {
    postId,
    content,
    author,
  });
  return data;
}
