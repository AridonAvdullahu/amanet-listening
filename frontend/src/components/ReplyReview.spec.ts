import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ReplyReview from './ReplyReview.vue';
import { suggestReply } from '../services/replies-api';
import type { SocialPost } from '../types/social-post';

vi.mock('../services/replies-api', () => ({
  suggestReply: vi.fn(),
}));

const post: SocialPost = {
  id: 'post-1',
  source: 'bluesky',
  authorName: 'Emily Parker',
  authorHandle: 'emily.example',
  avatarUrl: null,
  text: 'We got the keys to our first home today!',
  url: null,
};

describe('ReplyReview', () => {
  beforeEach(() => {
    vi.mocked(suggestReply).mockReset();
  });

  it('lets the user edit a suggestion before copying it', async () => {
    const user = userEvent.setup();

    const writeText = vi
      .spyOn(navigator.clipboard, 'writeText')
      .mockResolvedValue(undefined);

    const suggestion = 'Congratulations on your first home, Emily!';

    vi.mocked(suggestReply).mockResolvedValue(suggestion);

    render(ReplyReview, {
      props: {
        post,
      },
    });

    await user.click(
      screen.getByRole('button', {
        name: 'Generate suggestion',
      }),
    );

    const textarea = await screen.findByDisplayValue(suggestion);

    expect(suggestReply).toHaveBeenCalledWith(post);

    await user.clear(textarea);
    await user.type(
      textarea,
      'Congratulations, Emily! Enjoy your new home.',
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Copy reply',
      }),
    );

    expect(
      await screen.findByText('Reply copied to clipboard.'),
    ).toBeInTheDocument();

    expect(writeText).toHaveBeenCalledWith(
      'Congratulations, Emily! Enjoy your new home.',
    );
  });

  it('keeps the existing reply when generation fails', async () => {
    const user = userEvent.setup();

    vi.mocked(suggestReply).mockRejectedValue(
      new Error('The service is temporarily unavailable.'),
    );

    render(ReplyReview, {
      props: {
        post,
      },
    });

    const textarea = screen.getByRole('textbox', {
      name: 'Your reply (edit before using)',
    });

    await user.type(textarea, 'My own reply.');

    await user.click(
      screen.getByRole('button', {
        name: 'Generate suggestion',
      }),
    );

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('The service is temporarily unavailable.');

    expect(textarea).toHaveValue('My own reply.');

    expect(
      screen.getByRole('button', {
        name: 'Generate suggestion',
      }),
    ).toBeEnabled();
  });
});