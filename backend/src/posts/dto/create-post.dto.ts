export class CreatePostDto {
  title: string;
  description: string;
  mediaUrl?: string;
  externalLink?: string;
  tags?: string[];
}
