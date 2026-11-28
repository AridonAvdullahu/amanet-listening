import { IsString, Matches, MaxLength } from 'class-validator';

export class SuggestReplyDto {
  @IsString()
  @Matches(/\S/)
  @MaxLength(191)
  authorName!: string;

  @IsString()
  @Matches(/\S/)
  @MaxLength(10000)
  postText!: string;
}