import 'reflect-metadata';
import { Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RepliesService } from './replies.service.js';

const { createInteraction } = vi.hoisted(() => ({
  createInteraction: vi.fn(),
}));

vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    interactions = {
      create: createInteraction,
    };
  },
}));

const input = {
  authorName: 'Emily',
  postText: 'We got the keys to our first home today!',
};

describe('RepliesService', () => {
  let service: RepliesService;

  beforeEach(() => {
    createInteraction.mockReset();

    vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});

    const configService = new ConfigService({
      GEMINI_API_KEY: 'test-key',
      GEMINI_MODEL: 'gemini-3.5-flash-lite',
    });

    service = new RepliesService(configService);
  });

  it('returns the generated reply without surrounding whitespace', async () => {
    createInteraction.mockResolvedValue({
      status: 'completed',
      output_text: '  Congratulations on your first home, Emily!  ',
    });

    const result = await service.suggestReply(input);

    expect(result).toEqual({
      reply: 'Congratulations on your first home, Emily!',
    });

    expect(createInteraction).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'gemini-3.5-flash-lite',
        input: JSON.stringify(input),
        store: false,
      }),
    );
  });

  it('returns a service error when Gemini is unavailable', async () => {
    createInteraction.mockRejectedValue(
      new Error('The API quota has been exceeded.'),
    );

    await expect(
      service.suggestReply(input),
    ).rejects.toThrow(ServiceUnavailableException);
  });

  it('rejects an empty reply', async () => {
    createInteraction.mockResolvedValue({
      status: 'completed',
      output_text: '   ',
    });

    await expect(
      service.suggestReply(input),
    ).rejects.toThrow(ServiceUnavailableException);
  });

  it('rejects an unfinished reply even when some text was returned', async () => {
    createInteraction.mockResolvedValue({
      status: 'incomplete',
      output_text: 'Congratulations on your',
    });

    await expect(
      service.suggestReply(input),
    ).rejects.toThrow(ServiceUnavailableException);
  });
});