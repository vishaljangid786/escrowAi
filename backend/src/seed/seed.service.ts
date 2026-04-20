import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserRole, WalletType } from '../users/schemas/user.schema';
import { Project, MilestoneStatus } from '../projects/schemas/project.schema';
import { Bid } from '../bids/schemas/bid.schema';
import { Post } from '../posts/schemas/post.schema';

@Injectable()
export class SeedService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Project.name) private projectModel: Model<Project>,
    @InjectModel(Bid.name) private bidModel: Model<Bid>,
    @InjectModel(Post.name) private postModel: Model<Post>,
  ) {}

  async reset() {
    await this.userModel.deleteMany({});
    await this.projectModel.deleteMany({});
    await this.bidModel.deleteMany({});
    await this.postModel.deleteMany({});
    return { message: 'Database cleared' };
  }

  async run() {
    await this.reset();

    // --- Helper Data ---
    const avatars = [
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1535850452425-140ee4a8dbae?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200',
    ];

    const techImages = [
      'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1551288049-bbdac8a28a1e?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc51?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=600',
    ];

    // --- 1. Create 10 Users (4 Clients, 6 Freelancers) ---
    const clientData = [
      { name: 'NexGen Labs', company: 'NexGen Ventures', industry: 'Venture Capital', bio: 'Investing in the future of decentralized autonomous organizations.' },
      { name: 'CyberSafe AI', company: 'CyberSafe', industry: 'Cybersecurity', bio: 'Advanced threat detection using localized machine learning models.' },
      { name: 'EcoChain', company: 'EcoChain Foundation', industry: 'Sustainability', bio: 'Verifying carbon credits on-chain with satellite data.' },
      { name: 'AeroDynamics', company: 'AeroSpace Inc', industry: 'Aerospace', bio: 'Building the next generation of modular orbital platforms.' },
    ];

    const freelancerData = [
      { name: 'Marco Rossi', title: 'Solidity Expert', skills: ['Solidity', 'Foundry', 'Go'], bio: 'Security-focused smart contract developer.' },
      { name: 'Lena Schmidt', title: 'Product Designer', skills: ['Figma', 'Prototyping', 'React'], bio: 'Crafting pixel-perfect DeFi user experiences.' },
      { name: 'Amara Okafor', title: 'Full Stack Engineer', skills: ['Node.js', 'PostgreSQL', 'AWS'], bio: 'Scaling backend systems for high-traffic dApps.' },
      { name: 'Yuki Tanaka', title: 'AI Researcher', skills: ['Python', 'PyTorch', 'Rust'], bio: 'Bridging the gap between LLMs and on-chain agents.' },
      { name: 'David Miller', title: 'Technical Writer', skills: ['Documentation', 'GitBook', 'API Design'], bio: 'Simplifying complex technical architectures for developers.' },
      { name: 'Sofia Garcia', title: 'DevOps Architect', skills: ['Docker', 'Kubernetes', 'Terraform'], bio: 'Infrastructure as code for decentralized networks.' },
    ];

    const users: User[] = [];
    // Create Clients
    for (let i = 0; i < 4; i++) {
      const u = await this.userModel.create({
        clerkId: `seed_client_${i}`,
        email: `contact@${clientData[i].company.toLowerCase().replace(' ', '')}.com`,
        name: clientData[i].name,
        role: UserRole.CLIENT,
        walletType: i % 2 === 0 ? WalletType.DEMO : WalletType.REAL,
        demoBalance: i % 2 === 0 ? 100 : 0,
        avatar: avatars[i],
        bio: clientData[i].bio,
        companyName: clientData[i].company,
        industry: clientData[i].industry,
        website: `https://${clientData[i].company.toLowerCase().replace(' ', '')}.com`,
        address: `0xClientAddress${i}${Math.random().toString(16).slice(2, 8)}`,
      });
      users.push(u);
    }
    // Create Freelancers
    for (let i = 0; i < 6; i++) {
      const u = await this.userModel.create({
        clerkId: `seed_free_${i}`,
        email: `${freelancerData[i].name.toLowerCase().replace(' ', '.')}@freelance.com`,
        name: freelancerData[i].name,
        role: UserRole.FREELANCER,
        walletType: i % 2 === 0 ? WalletType.DEMO : WalletType.REAL,
        demoBalance: i % 2 === 0 ? 10 : 0,
        avatar: avatars[i + 4],
        bio: freelancerData[i].bio,
        title: freelancerData[i].title,
        skills: freelancerData[i].skills,
        experience: `${3 + i} Years`,
        github: `https://github.com/seed_${i}`,
        address: `0xFreelancerAddress${i}${Math.random().toString(16).slice(2, 8)}`,
        rating: 4.5 + (i * 0.1),
        completedProjects: 5 + i,
      });
      users.push(u);
    }

    const clients = users.filter(u => u.role === UserRole.CLIENT);
    const freelancers = users.filter(u => u.role === UserRole.FREELANCER);

    // --- 2. Create 15 Projects ---
    const projectTemplates = [
      { title: 'DeFi Yield Aggregator', desc: 'Build a smart contract that automatically moves funds between lending protocols for max yield.' },
      { title: 'NFT Marketplace UI', desc: 'Develop a responsive frontend for a curated NFT marketplace using Next.js and Tailwind.' },
      { title: 'Privacy-Preserving KYC', desc: 'Implement a ZK-proof based KYC solution for a regulated DeFi platform.' },
      { title: 'Cross-Chain Bridge Audit', desc: 'Conduct a comprehensive security audit of our new Polygon-Ethereum bridge.' },
      { title: 'DAO Governance Tooling', desc: 'Create a dashboard for snapshot voting and on-chain proposal execution.' },
      { title: 'Decentralized Identity SDK', desc: 'Develop a TypeScript SDK for managing DID on the Arbitrum network.' },
      { title: 'Real Estate Tokenization', desc: 'Draft legal-compliant smart contracts for fractional real estate ownership.' },
      { title: 'GameFi Economy Design', desc: 'Consult on the tokenomics and reward structure for an upcoming RPG game.' },
      { title: 'AI-Powered Smart Audit', desc: 'Build an LLM-based tool to scan Solidity code for common vulnerabilities.' },
      { title: 'Oracle Integration Suite', desc: 'Connect our dApp to Chainlink and Pyth for robust price feeds.' },
      { title: 'Gas-Optimized Multi-sig', desc: 'Design a 2-of-3 multi-sig wallet with minimal gas overhead.' },
      { title: 'Subsquid Data Indexing', desc: 'Set up an indexing service for our protocol using Subsquid or The Graph.' },
      { title: 'Staking Interface', desc: 'Create a clean, mobile-friendly UI for our liquid staking protocol.' },
      { title: 'Social Graph Analysis', desc: 'Build a tool to visualize Lens Protocol social connections.' },
      { title: 'P2P Energy Trading', desc: 'Develop a local grid energy trading platform on a private EVM sidechain.' },
    ];

    const projects: Project[] = [];
    for (let i = 0; i < 15; i++) {
      const client = clients[i % clients.length];
      const p = await this.projectModel.create({
        title: projectTemplates[i].title,
        description: projectTemplates[i].desc,
        scope: 'Comprehensive development including testing and documentation.',
        clientAddress: client.address || '',
        clientId: client._id.toString(),
        status: i < 5 ? 'OPEN' : (i < 10 ? 'FUNDED' : (i < 13 ? 'IN_PROGRESS' : 'COMPLETED')),
        budget: 1 + (i * 0.5),
        blockchainId: 1000 + i,
        contractAddress: `0xEscrowContract${i}${Math.random().toString(16).slice(2, 8)}`,
        milestones: [
          { title: 'Research & Spec', description: 'Detailed project requirements document.', amount: 200000000000000000, status: MilestoneStatus.APPROVED },
          { title: 'MVP Development', description: 'Functional core with basic features.', amount: 500000000000000000, status: i < 10 ? MilestoneStatus.PENDING : MilestoneStatus.FUNDED },
          { title: 'Final Delivery', description: 'Polished product with full test suite.', amount: 300000000000000000, status: MilestoneStatus.PENDING },
        ]
      });
      projects.push(p);
    }

    // --- 3. Create 1-4 Bids for each Project ---
    for (const project of projects) {
      if (['OPEN', 'FUNDED'].includes(project.status)) {
        const bidCount = Math.floor(Math.random() * 4) + 1;
        const shuffledFreelancers = [...freelancers].sort(() => 0.5 - Math.random());
        for (let i = 0; i < bidCount; i++) {
          const free = shuffledFreelancers[i];
          await this.bidModel.create({
            projectId: project._id.toString(),
            freelancerId: free._id.toString(),
            proposedAmount: ((project.budget || 0) * (0.8 + Math.random() * 0.4)) * 1e18,
            message: `Hi, I'm ${free.name}. I've worked on similar projects like ${project.title?.split(' ')[0]} and can deliver high quality results within your budget.`,
            status: 'PENDING'
          });
        }
      }
    }

    // --- 4. Create 3 Posts for each Freelancer ---
    const postTopics = [
      ['The Future of Web3', 'Why I moved from Web2 to Web3', 'Gas Optimization Tips'],
      ['UI/UX in DeFi', 'Designing for Trust', 'Mobile-First dApps'],
      ['Scaling Node.js', 'PostgreSQL vs Mongo for Web3', 'Dockerizing your dApp'],
      ['LLMs for Smart Contracts', 'AI Agents on the Blockchain', 'Prompt Engineering for Devs'],
      ['Documentation as Code', 'API Design Patterns', 'Developer Experience matters'],
      ['Terraform for dApps', 'K8s vs Serverless', 'CI/CD for Smart Contracts'],
    ];

    for (let i = 0; i < freelancers.length; i++) {
      const free = freelancers[i];
      const topics = postTopics[i % postTopics.length];
      for (let j = 0; j < 3; j++) {
        await this.postModel.create({
          author: free._id.toString(),
          title: topics[j],
          description: `Exploring the nuances of ${topics[j].toLowerCase()} and how it impacts the modern decentralized ecosystem.`,
          mediaUrl: techImages[j % techImages.length],
          tags: free.skills?.slice(0, 2) || [],
          likes: 10 + (i * j * 5),
        });
      }
    }

    return { 
      message: 'Comprehensive Seed completed successfully',
      counts: {
        users: users.length,
        projects: projects.length,
        bids: await this.bidModel.countDocuments(),
        posts: await this.postModel.countDocuments()
      }
    };
  }
}
