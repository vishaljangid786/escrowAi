import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AIReview, AIReviewStatus } from './schemas/ai-review.schema';

@Injectable()
export class AiService {
  private openai: OpenAI;

  constructor(
    private configService: ConfigService,
    @InjectModel(AIReview.name) private aiReviewModel: Model<AIReview>,
  ) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });
  }

  async performArbitration(
    projectId: string,
    freelancerId: string,
    clientId: string,
    projectDetails: any,
    submissionData: any,
  ): Promise<AIReview> {
    // 1. Create or update PENDING review
    let review = await this.aiReviewModel.findOne({ projectId });
    if (!review) {
      review = new this.aiReviewModel({
        projectId,
        freelancerId,
        clientId,
        status: AIReviewStatus.AI_REVIEWING,
        requestedAt: new Date(),
      });
    } else {
      review.status = AIReviewStatus.AI_REVIEWING;
    }
    await review.save();

    try {
      // 2. Call OpenAI
      const prompt = `You are a secure AI arbitrator for a decentralized freelance platform. 
      Analyze the project requirements and the submitted work to decide if the freelancer should be paid.
      
      Project Title: ${projectDetails.title}
      Project Description: ${projectDetails.description}
      
      Submission Description: ${submissionData.description}
      Submission Links: ${JSON.stringify(submissionData.deliveryLinks)}
      
      CRITICAL: You must be impartial. If the work meets the core requirements, suggest APPROVE. If it's missing major features or is poor quality, suggest REJECT.
      Respond ONLY in JSON format with fields: "decision" ("APPROVE" or "REJECT"), "confidence" (0-1), "reasoning" (string).`;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'system', content: prompt }],
        response_format: { type: 'json_object' },
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error('AI returned empty response');
      const result = JSON.parse(content);

      // 3. Update review with results
      review.aiResult = {
        decision: result.decision,
        confidence: result.confidence,
        reasoning: result.reasoning,
      };
      review.status = AIReviewStatus.WAITING_CLIENT;
      
      // Auto-resolve after 2 minutes for demo purposes (usually 24h+)
      const timeoutMinutes = 2; 
      review.autoResolveAt = new Date(Date.now() + timeoutMinutes * 60000);

      return review.save();
    } catch (error) {
      console.error('Arbitration Error:', error);
      review.status = AIReviewStatus.PENDING; // Reset to pending if failed
      return review.save();
    }
  }

  async getReview(projectId: string): Promise<AIReview | null> {
    return this.aiReviewModel.findOne({ projectId }).exec();
  }

  async validateMilestone(
    taskDescription: string,
    submissionContent: string,
  ): Promise<{ approved: boolean; reason: string; confidence: number }> {
    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are an expert project validator. Compare the proof of work against the task description. 
            Be strict but fair. Respond ONLY in JSON format with fields: "approved" (boolean), "reason" (string), "confidence" (number between 0 and 1).`,
          },
          {
            role: 'user',
            content: `Task Description: ${taskDescription}\nSubmission Proof: ${submissionContent}`,
          },
        ],
        response_format: { type: 'json_object' },
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error('AI returned empty response');

      const result = JSON.parse(content);
      return {
        approved: result.approved,
        reason: result.reason,
        confidence: result.confidence,
      };
    } catch (error) {
      console.error('AI Validation Error:', error);
      return {
        approved: false,
        reason: 'AI validation service unavailable. Manual review required.',
        confidence: 0,
      };
    }
  }

  async resolveDispute(
    taskDescription: string,
    submissionContent: string,
    chatLogs: string,
  ): Promise<{ summary: string; suggestion: 'RELEASE' | 'REFUND' | 'SPLIT' }> {
    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are an arbitrator for a freelance dispute. Analyze the project details and user communication to suggest a resolution.
            Respond ONLY in JSON format with fields: "summary" (string), "suggestion" ("RELEASE", "REFUND", "SPLIT").`,
          },
          {
            role: 'user',
            content: `Task: ${taskDescription}\nProof: ${submissionContent}\nChat Logs: ${chatLogs}`,
          },
        ],
        response_format: { type: 'json_object' },
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error('AI returned empty response');

      return JSON.parse(content);
    } catch (error) {
      console.error('AI Dispute Error:', error);
      return {
        summary: 'Error processing dispute via AI.',
        suggestion: 'SPLIT',
      };
    }
  }
}
