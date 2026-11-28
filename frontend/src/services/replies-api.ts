import { API_BASE_URL } from '../config/api';
import type { SocialPost } from '../types/social-post';

interface ReplySuggestionResponse {
  reply: string;
}

export const suggestReply = async (
  post: SocialPost,
): Promise<string> => {
  const response = await fetch(
    `${API_BASE_URL}/api/replies/suggest`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        authorName: post.authorName,
        postText: post.text,
      }),
    },
  );

  if (!response.ok) {
    throw new Error(
      'Could not generate a suggestion. Please try again.',
    );
  }

  const data: ReplySuggestionResponse = await response.json();
  const reply = data.reply?.trim();

  if (!reply) {
    throw new Error(
      'No suggestion was returned. Please try again.',
    );
  }

  return reply;
};