import { Controller, Get, Post, Body, Param, Delete, UseGuards, Req, Patch, Query } from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { JwtAuthGuard } from '../auth/guards/auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Posts')
@ApiBearerAuth()
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new post/work sample' })
  create(@Req() req, @Body() createPostDto: CreatePostDto) {
    return this.postsService.create(req.user.sub, createPostDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all posts with optional search' })
  findAll(@Query('search') search?: string) {
    return this.postsService.findAll(search);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get all posts for a specific user' })
  findAllByUser(@Param('userId') userId: string) {
    return this.postsService.findAllByUser(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single post by ID' })
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update a post' })
  update(@Req() req, @Param('id') id: string, @Body() updateData: Partial<CreatePostDto>) {
    return this.postsService.update(id, req.user.sub, updateData);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete a post' })
  remove(@Req() req, @Param('id') id: string) {
    return this.postsService.remove(id, req.user.sub);
  }
}
