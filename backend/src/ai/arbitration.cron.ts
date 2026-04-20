import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AIReview, AIReviewStatus } from './schemas/ai-review.schema';
import { ProjectsService } from '../projects/projects.service';

@Injectable()
export class ArbitrationCron {
  private readonly logger = new Logger(ArbitrationCron.name);

  constructor(
    @InjectModel(AIReview.name) private aiReviewModel: Model<AIReview>,
    @Inject(forwardRef(() => ProjectsService))
    private projectsService: ProjectsService,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handleAutoResolution() {
    this.logger.debug('Checking for expired arbitration reviews...');

    const expiredReviews = await this.aiReviewModel.find({
      status: AIReviewStatus.WAITING_CLIENT,
      autoResolveAt: { $lte: new Date() },
      'aiResult.decision': 'APPROVE',
    });

    for (const review of expiredReviews) {
      try {
        this.logger.log(`Auto-approving project ${review.projectId} due to client inactivity.`);
        
        await this.projectsService.autoApproveFinalWork(review.projectId);
        
        review.status = AIReviewStatus.AUTO_APPROVED;
        await review.save();
        
        this.logger.log(`Successfully auto-approved project ${review.projectId}`);
      } catch (error) {
        this.logger.error(`Failed to auto-approve project ${review.projectId}: ${error.message}`);
      }
    }
  }
}
