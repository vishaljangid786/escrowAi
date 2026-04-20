import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Post } from './schemas/post.schema';
import { CreatePostDto } from './dto/create-post.dto';

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<Post>,
    @InjectModel('User') private userModel: Model<any>,
  ) {}

  async create(authorId: string, createPostDto: CreatePostDto): Promise<Post> {
    const newPost = new this.postModel({
      ...createPostDto,
      author: authorId,
    });
    return newPost.save();
  }

  async findAll(search?: string): Promise<Post[]> {
    // 1. Find all freelancers (or those matching search if search is provided)
    const authorQuery: any = { role: 'FREELANCER' };
    if (search) {
      authorQuery.name = { $regex: search, $options: 'i' };
    }

    const matchingAuthors = await this.userModel.find(authorQuery).select('_id');
    const authorIds = matchingAuthors.map(a => a._id);

    // 2. Build the main post query
    const postQuery: any = {
      $or: [
        { author: { $in: authorIds } }
      ]
    };

    if (search) {
      postQuery.$or.push(
        { title: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      );
    }

    return this.postModel
      .find(postQuery)
      .populate('author', 'name avatar role')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findAllByUser(userId: string): Promise<Post[]> {
    return this.postModel.find({ author: userId }).populate('author', 'name avatar role').sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<Post | null> {
    return this.postModel.findById(id).populate('author', 'name avatar role bio title skills github linkedin').exec();
  }

  async update(id: string, userId: string, updateData: Partial<CreatePostDto>): Promise<Post | null> {
    return this.postModel.findOneAndUpdate(
      { _id: id, author: userId },
      { $set: updateData },
      { new: true }
    ).exec();
  }

  async remove(id: string, userId: string): Promise<any> {
    return this.postModel.deleteOne({ _id: id, author: userId }).exec();
  }
}
