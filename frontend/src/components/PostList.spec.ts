import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import PostList from './PostList.vue';
import type { SocialPost } from '../types/social-post';

const firstPost: SocialPost = {
  id: 'post-1',
  source: 'bluesky',
  authorName: 'Elira Hoxha',
  authorHandle: 'elira.test',
  avatarUrl: null,
  text: 'We finally moved into our first home!',
  url: null,
};

const secondPost: SocialPost = {
  id: 'post-2',
  source: 'bluesky',
  authorName: 'Arben Krasniqi',
  authorHandle: 'arben.test',
  avatarUrl: null,
  text: 'Starting a small business this month.',
  url: null,
};

describe('PostList', () => {
  it('shows a helpful message when no posts are found', () => {
    render(PostList, {
      props: {
        posts: [],
        selectedPostId: null,
      },
    });

    expect(
      screen.getByText(/no public posts found/i),
    ).toBeInTheDocument();

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('shows the authors and their posts', () => {
    render(PostList, {
      props: {
        posts: [firstPost, secondPost],
        selectedPostId: null,
      },
    });

    expect(screen.getAllByRole('listitem')).toHaveLength(2);

    expect(
      screen.getByText(firstPost.authorName),
    ).toBeInTheDocument();

    expect(
      screen.getByText(firstPost.text),
    ).toBeInTheDocument();

    expect(
      screen.getByText(secondPost.authorName),
    ).toBeInTheDocument();

    expect(
      screen.getByText(secondPost.text),
    ).toBeInTheDocument();
  });

  it('emits the clicked post and reflects the selected post', async () => {
    const user = userEvent.setup();

    const { emitted, rerender } = render(PostList, {
      props: {
        posts: [firstPost, secondPost],
        selectedPostId: firstPost.id,
      },
    });

    const firstButton = screen.getByRole('button', {
      name: /Elira Hoxha/i,
    });

    const secondButton = screen.getByRole('button', {
      name: /Arben Krasniqi/i,
    });

    expect(firstButton).toHaveAttribute('aria-pressed', 'true');
    expect(secondButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(secondButton);

    expect(emitted().select).toEqual([[secondPost]]);

    await rerender({
      selectedPostId: secondPost.id,
    });

    expect(firstButton).toHaveAttribute('aria-pressed', 'false');
    expect(secondButton).toHaveAttribute('aria-pressed', 'true');
  });
});