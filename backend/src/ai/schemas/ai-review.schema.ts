import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';

export enum AIReviewStatus {
  PENDING = 'PENDING',
  AI_REVIEWING = 'AI_REVIEWING',
  WAITING_CLIENT = 'WAITING_CLIENT',
  AUTO_APPROVED = 'AUTO_APPROVED',
  REJECTED = 'REJECTED',
}

@Schema({ timestamps: true })
export class AIReview extends Document {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true })
  projectId: string;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  freelancerId: string;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  clientId: string;

  @Prop({ enum: AIReviewStatus, default: AIReviewStatus.PENDING })
  status: AIReviewStatus;

  @Prop({ type: Object })
  aiResult?: {
    confidence: number;
    decision: 'APPROVE' | 'REJECT';
    reasoning: string;
  };

  @Prop()
  requestedAt: Date;

  @Prop()
  autoResolveAt?: Date;
}

export const AIReviewSchema = SchemaFactory.createForClass(AIReview);
