import type { SocialPost } from '../types/social-post';


export const suggestReply = async (
  post: SocialPost,
): Promise<string> => {
  const response = await fetch('/api/replies/suggest', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      authorName: post.authorName,
      postText: post.text,
    }),
  });

  if (!response.ok) {
    throw new Error('Could not generate a suggestion. Please try again.');
  }

  const data = await response.json();

  if (!data.reply?.trim()) {
    throw new Error('No suggestion was returned. Please try again.');
  }

  return data.reply.trim();
};