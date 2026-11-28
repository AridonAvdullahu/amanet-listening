import { API_BASE_URL } from '../config/api';
import type { SocialPost } from '../types/social-post';

export interface PostsPage {
  posts: SocialPost[];
  cursor: string | null;
}

export const searchPosts = async (
  query: string,
  cursor?: string,
): Promise<PostsPage> => {
  const params = new URLSearchParams({
    q: query,
  });

  if (cursor) {
    params.set('cursor', cursor);
  }

  const response = await fetch(
    `${API_BASE_URL}/api/posts?${params.toString()}`,
  );

  if (!response.ok) {
    throw new Error('Could not load posts. Please try again.');
  }

  const data: PostsPage = await response.json();

  return data;
};