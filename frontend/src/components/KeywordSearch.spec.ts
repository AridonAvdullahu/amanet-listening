import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import KeywordSearch from './KeywordSearch.vue';

describe('KeywordSearch', () => {
  it('submits unique keywords and includes the unfinished input', async () => {
    const user = userEvent.setup();

    const { emitted } = render(KeywordSearch, {
      props: {
        isSearching: false,
      },
    });

    const input = screen.getByRole('textbox', {
      name: 'Add a keyword or hashtag',
    });

    await user.type(input, '  new baby  {Enter}');
    await user.type(input, 'NEW BABY{Enter}');
    await user.type(input, 'first home');

    await user.click(
      screen.getByRole('button', {
        name: 'Search posts',
      }),
    );

    expect(emitted().search).toEqual([
      [['new baby', 'first home']],
    ]);
  });

  it('leaves removed keywords out of the search', async () => {
    const user = userEvent.setup();

    const { emitted } = render(KeywordSearch, {
      props: {
        isSearching: false,
      },
    });

    const input = screen.getByRole('textbox', {
      name: 'Add a keyword or hashtag',
    });

    await user.type(input, 'new baby{Enter}');
    await user.type(input, 'first home{Enter}');

    await user.click(
      screen.getByRole('button', {
        name: 'Remove keyword new baby',
      }),
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Search posts',
      }),
    );

    expect(emitted().search).toEqual([
      [['first home']],
    ]);
  });

  it('disables the search while results are loading', () => {
    render(KeywordSearch, {
      props: {
        isSearching: true,
      },
    });

    expect(
      screen.getByRole('textbox', {
        name: 'Add a keyword or hashtag',
      }),
    ).toBeDisabled();

    expect(
      screen.getByRole('button', {
        name: 'Searching...',
      }),
    ).toBeDisabled();
  });
});