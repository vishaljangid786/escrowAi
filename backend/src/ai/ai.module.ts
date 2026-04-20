import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { AIReview, AIReviewSchema } from './schemas/ai-review.schema';
import { ProjectsModule } from '../projects/projects.module';
import { ArbitrationCron } from './arbitration.cron';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AIReview.name, schema: AIReviewSchema },
    ]),
    forwardRef(() => ProjectsModule),
    AuthModule,
  ],
  controllers: [AiController],
  providers: [AiService, ArbitrationCron],
  exports: [AiService],
})
export class AiModule {}
