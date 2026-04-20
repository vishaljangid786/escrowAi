import { Controller, Post, Param, Request, UseGuards, BadRequestException, Get, Inject, forwardRef } from '@nestjs/common';
import { AiService } from './ai.service';
import { ProjectsService } from '../projects/projects.service';
import { JwtAuthGuard, RolesGuard } from '../auth/guards/auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/schemas/user.schema';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('AI')
@ApiBearerAuth()
@Controller('ai')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AiController {
  constructor(
    private aiService: AiService,
    @Inject(forwardRef(() => ProjectsService))
    private projectsService: ProjectsService,
  ) {}

  @Post('review/:projectId')
  @Roles(UserRole.FREELANCER)
  @ApiOperation({ summary: 'Request an AI arbitration review (Freelancer only)' })
  async requestReview(@Param('projectId') projectId: string, @Request() req: any) {
    const project = await this.projectsService.findOne(projectId);

    if (!project) throw new BadRequestException('Project not found');

    // Validation
    if (project.status !== 'SUBMITTED') {
      throw new BadRequestException('Review can only be requested for submitted projects');
    }

    // Check if enough time has passed (demo: 2 mins)
    const submissionTime = project.completion?.submittedAt;
    if (!submissionTime) throw new BadRequestException('No submission found');
    
    const timePassed = Date.now() - new Date(submissionTime).getTime();
    const minWait = 2 * 60 * 1000; // 2 minutes for demo
    
    if (timePassed < minWait) {
      throw new BadRequestException(`Please wait at least 2 minutes after submission before requesting AI review.`);
    }

    // Role check: Only assigned freelancer can request
    // Note: In a real app, you'd check userId against project.assignedFreelancerId
    // For now, we'll assume the frontend only shows the button to the right person
    // but we can add a basic check if freelancerId is available in req.user

    return this.aiService.performArbitration(
      projectId,
      project.assignedFreelancerId?.toString() || '',
      project.clientId?.toString() || '',
      project,
      project.completion
    );
  }

  @Get('review/:projectId')
  async getReview(@Param('projectId') projectId: string) {
    return this.aiService.getReview(projectId);
  }
}
