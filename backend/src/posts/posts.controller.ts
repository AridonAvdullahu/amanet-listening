import { Controller, Get, Query } from '@nestjs/common';
import { SearchPostsDto } from './dto/search-posts.dto';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  searchPosts(@Query() query: SearchPostsDto) {
    return this.postsService.search(query.q, query.cursor);
  }
}