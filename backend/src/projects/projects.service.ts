import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Project, MilestoneStatus } from './schemas/project.schema';
import { ProjectUpdate } from './schemas/project-update.schema';
import { AiService } from '../ai/ai.service';
import { UsersService } from '../users/users.service';
import { createPublicClient, http } from 'viem';
import { mainnet, sepolia } from 'viem/chains';

@Injectable()
export class ProjectsService {
  private publicClient;

  constructor(
    @InjectModel(Project.name) private projectModel: Model<Project>,
    @InjectModel(ProjectUpdate.name)
    private projectUpdateModel: Model<ProjectUpdate>,
    private aiService: AiService,
    private usersService: UsersService,
  ) {
    // Initializing client with Sepolia for transaction verification
    this.publicClient = createPublicClient({
      chain: sepolia,
      transport: http(),
    });
  }

  async create(projectData: any): Promise<Project> {
    const newProject = new this.projectModel(projectData);
    return newProject.save();
  }

  async findAll(): Promise<Project[]> {
    return this.projectModel
      .find({})
      .populate(
        'clientId',
        'name avatar role companyName industry website projectsPosted activeProjects',
      )
      .populate(
        'assignedFreelancerId',
        'name avatar role title skills experience portfolioLinks github linkedin completedProjects rating',
      )
      .populate(
        'freelancerId',
        'name avatar role title skills experience portfolioLinks github linkedin completedProjects rating',
      )
      .exec();
  }

  async findClientProjects(rawClientId: string): Promise<Project[]> {
    const clientId = await this.resolveUserId(rawClientId);
    return this.projectModel
      .find({ clientId })
      .populate(
        'clientId',
        'name avatar role companyName industry website projectsPosted activeProjects',
      )
      .populate(
        'assignedFreelancerId',
        'name avatar role title skills experience portfolioLinks github linkedin completedProjects rating',
      )
      .populate(
        'freelancerId',
        'name avatar role title skills experience portfolioLinks github linkedin completedProjects rating',
      )
      .exec();
  }

  async findFreelancerProjects(rawFreelancerId: string): Promise<Project[]> {
    const freelancerId = await this.resolveUserId(rawFreelancerId);
    return this.projectModel
      .find({ assignedFreelancerId: freelancerId })
      .populate(
        'clientId',
        'name avatar role companyName industry website projectsPosted activeProjects',
      )
      .populate(
        'assignedFreelancerId',
        'name avatar role title skills experience portfolioLinks github linkedin completedProjects rating',
      )
      .populate(
        'freelancerId',
        'name avatar role title skills experience portfolioLinks github linkedin completedProjects rating',
      )
      .exec();
  }

  async findOne(id: string): Promise<Project> {
    const project = await this.projectModel
      .findById(id)
      .populate(
        'clientId',
        'name avatar role companyName industry website projectsPosted activeProjects walletType',
      )
      .populate(
        'assignedFreelancerId',
        'name avatar role title skills experience portfolioLinks github linkedin completedProjects rating walletType',
      )
      .exec();
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async fund(id: string, amount: string, transactionHash?: string) {
    const project = await this.findOne(id);

    const clientObj: any = project.clientId;
    const client = await this.usersService.findById(clientObj?._id || clientObj);
    const isDemo = client?.walletType === 'DEMO';

    if (isDemo) {
        await this.usersService.lockFunds(client._id.toString(), amount);
    } else {
        if (!transactionHash) {
          throw new BadRequestException('Transaction hash is required for funding in REAL mode');
        }

        try {
          const receipt = await this.publicClient.waitForTransactionReceipt({
            hash: transactionHash as `0x${string}`,
          });

          if (receipt.status !== 'success') {
            throw new BadRequestException('Transaction failed on-chain');
          }

          const tx = await this.publicClient.getTransaction({
            hash: transactionHash as `0x${string}`,
          });

          const expectedWei = BigInt(Math.round(parseFloat(amount) * 1e18));
          if (tx.value < expectedWei) {
            throw new BadRequestException(`Insufficient funding amount. Expected ${amount} ETH.`);
          }
        } catch (err) {
          throw new BadRequestException(
            `On-chain verification failed: ${err.message}`,
          );
        }
    }

    // Only change status to FUNDED if it's currently OPEN or PENDING
    if (['OPEN', 'PENDING'].includes(project.status)) {
      project.status = 'FUNDED';
    }

    // Always update milestones to FUNDED if they are PENDING
    project.milestones.forEach((m) => {
      if (m.status === MilestoneStatus.PENDING) {
        m.status = MilestoneStatus.FUNDED;
      }
    });

    return project.save();
  }

  async createAndFundFromTx(txHash: string, projectData: any) {
    const client = await this.usersService.findById(projectData.clientId);
    const isDemo = client?.walletType === 'DEMO';

    if (isDemo) {
        const totalAmount = projectData.milestones.reduce((acc: number, m: any) => acc + (parseFloat(m.amount) / 1e18), 0).toString();
        await this.usersService.lockFunds(client._id.toString(), totalAmount);
    } else {
        try {
          const receipt = await this.publicClient.waitForTransactionReceipt({
            hash: txHash as `0x${string}`,
          });

          if (receipt.status !== 'success') {
            throw new BadRequestException('Transaction failed on-chain');
          }
        } catch (err: any) {
          throw new BadRequestException(`Verification failed: ${err.message}`);
        }
    }

    const newProject = new this.projectModel({
      ...projectData,
      status: 'FUNDED',
    });

    // Also set all milestones to FUNDED since this is a create-and-fund operation
    newProject.milestones.forEach((m) => {
      m.status = MilestoneStatus.FUNDED;
    });

    return newProject.save();
  }

  async submitMilestone(
    projectId: string,
    milestoneId: number,
    content: string,
  ) {
    const project = await this.findOne(projectId);
    const milestone = project.milestones[milestoneId];

    if (!milestone) throw new NotFoundException('Milestone not found');

    milestone.submissionContent = content;
    milestone.status = MilestoneStatus.SUBMITTED;

    // Trigger AI Validation
    const aiResult = await this.aiService.validateMilestone(
      milestone.description,
      content,
    );

    milestone.aiFeedback = aiResult.reason;
    milestone.aiConfidence = aiResult.confidence;

    await project.save();
    return { milestone, aiResult };
  }

  async releasePayment(
    projectId: string,
    milestoneId: number,
    transactionHash?: string,
  ) {
    const project = await this.findOne(projectId);
    const milestone = project.milestones[milestoneId];
    if (!milestone) throw new NotFoundException('Milestone not found');

    const clientObj: any = project.clientId;
    const client = await this.usersService.findById(clientObj?._id || clientObj);
    const isDemo = client?.walletType === 'DEMO';

    if (isDemo) {
        const amount = (milestone.amount / 1e18).toString();
        const freelancerObj: any = project.assignedFreelancerId;
        await this.usersService.releaseFunds(client._id.toString(), freelancerObj?._id || freelancerObj, amount);
    } else {
        if (!transactionHash) {
          throw new BadRequestException(
            'Transaction hash is required for payment release in REAL mode',
          );
        }

        try {
          const receipt = await this.publicClient.waitForTransactionReceipt({
            hash: transactionHash as `0x${string}`,
          });

          if (receipt.status !== 'success') {
            throw new BadRequestException('Transaction failed on-chain');
          }
        } catch (err) {
          throw new BadRequestException(
            `On-chain verification failed: ${err.message}`,
          );
        }
    }

    milestone.status = MilestoneStatus.APPROVED;
    
    // Check if all milestones are approved to complete project
    const allApproved = project.milestones.every(m => m.status === MilestoneStatus.APPROVED);
    if (allApproved) {
      project.status = 'COMPLETED';
    }

    return project.save();
  }

  private async resolveUserId(userId: string): Promise<string> {
    if (userId && userId.startsWith('user_')) {
      const user = await this.usersService.findByClerkId(userId);
      if (!user) throw new NotFoundException('User not found for this session');
      return user._id.toString();
    }
    return userId;
  }

  async addUpdate(
    projectId: string,
    rawFreelancerId: string,
    description: string,
    files: string[],
  ) {
    const freelancerId = await this.resolveUserId(rawFreelancerId);
    const project = await this.findOne(projectId);

    // Check if caller is the assigned freelancer
    if (project.assignedFreelancerId?.toString() !== freelancerId) {
      throw new BadRequestException(
        'Only the assigned freelancer can post updates',
      );
    }

    if (project.status !== 'IN_PROGRESS') {
      throw new BadRequestException(
        'Project updates can only be posted while in progress',
      );
    }

    const update = new this.projectUpdateModel({
      projectId,
      freelancerId,
      description,
      files,
    });
    return update.save();
  }

  async getUpdates(projectId: string) {
    return this.projectUpdateModel
      .find({ projectId })
      .populate('freelancerId', 'name avatar role')
      .sort({ createdAt: -1 })
      .exec();
  }

  // --- Final Delivery Workflow ---

  async submitFinalWork(
    projectId: string,
    rawFreelancerId: string,
    payload: {
      description: string;
      github?: string;
      zipUrl?: string;
      images?: string[];
      docs?: string[];
    },
  ) {
    const freelancerId = await this.resolveUserId(rawFreelancerId);
    const project = await this.findOne(projectId);

    if (project.assignedFreelancerId?.toString() !== freelancerId) {
      throw new BadRequestException('Only the assigned freelancer can submit final work');
    }

    if (project.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Project must be IN_PROGRESS to submit final work');
    }

    if (!payload.github && !payload.zipUrl && (!payload.images || payload.images.length === 0) && (!payload.docs || payload.docs.length === 0)) {
      throw new BadRequestException('At least one proof of work (GitHub, ZIP, Images, or Docs) must be provided.');
    }

    project.completion = {
      submittedBy: freelancerId,
      submittedAt: new Date(),
      description: payload.description,
      deliveryLinks: {
        github: payload.github,
        zip: payload.zipUrl,
        images: payload.images || [],
        docs: payload.docs || [],
      },
    };

    project.status = 'SUBMITTED';
    return project.save();
  }

  async getSubmission(projectId: string) {
    const project = await this.findOne(projectId);
    if (!project.completion) {
      throw new NotFoundException('No submission found for this project');
    }
    return project.completion;
  }

  async approveFinalWork(projectId: string, rawClientId: string, transactionHash: string) {
    const clientId = await this.resolveUserId(rawClientId);
    const project = await this.findOne(projectId);

    const clientObj: any = project.clientId;
    if (clientObj?._id?.toString() !== clientId && clientObj?.toString() !== clientId) {
      throw new BadRequestException('Only the project client can approve final work');
    }

    if (project.status !== 'SUBMITTED') {
      throw new BadRequestException('Project must be SUBMITTED to approve final work');
    }

    const clientUser = await this.usersService.findById(clientObj?._id || clientObj);
    const isDemo = clientUser?.walletType === 'DEMO';

    if (isDemo) {
        const amount = (project.milestones.reduce((acc: any, m: any) => acc + m.amount, 0) / 1e18).toString();
        const freelancerObj: any = project.assignedFreelancerId;
        await this.usersService.releaseFunds(clientUser._id.toString(), freelancerObj?._id || freelancerObj, amount);
    } else {
        if (!transactionHash) {
          throw new BadRequestException('Transaction hash is required to release final payment in REAL mode');
        }

        try {
          const receipt = await this.publicClient.waitForTransactionReceipt({
            hash: transactionHash as `0x${string}`,
          });

          if (receipt.status !== 'success') {
            throw new BadRequestException('Transaction failed on-chain');
          }
        } catch (err: any) {
          throw new BadRequestException(`On-chain verification failed: ${err.message}`);
        }
    }

    project.status = 'COMPLETED';
    return project.save();
  }

  async autoApproveFinalWork(projectId: string) {
    const project = await this.findOne(projectId);

    if (project.status !== 'SUBMITTED') {
      throw new BadRequestException('Project must be SUBMITTED for auto-approval');
    }

    const clientObj: any = project.clientId;
    const clientUser = await this.usersService.findById(clientObj?._id || clientObj);
    const isDemo = clientUser?.walletType === 'DEMO';

    if (isDemo) {
        const amount = (project.milestones.reduce((acc: any, m: any) => acc + m.amount, 0) / 1e18).toString();
        const freelancerObj: any = project.assignedFreelancerId;
        await this.usersService.releaseFunds(clientUser._id.toString(), freelancerObj?._id || freelancerObj, amount);
    } else {
        // In REAL mode, auto-release would normally require a platform-signed transaction or multi-sig
        // For this demo, we'll log it as a limitation or assume a platform wallet handles it
        console.warn(`Auto-release requested for REAL mode project ${projectId}. Platform intervention required.`);
        throw new BadRequestException('Auto-release not supported for REAL mode in this version');
    }

    project.status = 'COMPLETED';
    return project.save();
  }
}
