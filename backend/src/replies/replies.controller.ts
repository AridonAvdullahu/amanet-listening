import { Body, Controller, Post } from '@nestjs/common';
import { RepliesService } from './replies.service.js';
import { SuggestReplyDto } from './dto/suggest-reply.dto.js';

@Controller('replies')
export class RepliesController {
  constructor(private readonly repliesService: RepliesService) {}

  @Post('suggest')
  suggestReply(@Body() input: SuggestReplyDto) {
    return this.repliesService.suggestReply(input);
  }
}