import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserRole, WalletType } from './schemas/user.schema';
import { BadRequestException, NotFoundException } from '@nestjs/common';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async findByClerkId(clerkId: string): Promise<User | null> {
    return this.userModel.findOne({ clerkId }).exec();
  }

  async findById(id: string): Promise<User | null> {
    return this.userModel.findById(id).exec();
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async create(data: Partial<User>): Promise<User> {
    const user = new this.userModel(data);
    return user.save();
  }

  async updateProfile(clerkId: string, data: Partial<User>): Promise<User | null> {
    return this.userModel.findOneAndUpdate({ clerkId }, data, { new: true }).exec();
  }

  async updateProfileById(id: string, data: Partial<User>): Promise<User | null> {
    return this.userModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  async setOtp(clerkId: string, otp: string, expiry: Date): Promise<void> {
    await this.userModel.updateOne({ clerkId }, { otp, otpExpiry: expiry }).exec();
  }

  async verifyOtp(email: string, otp: string): Promise<boolean> {
    const user = await this.userModel.findOne({ 
      email, 
      otp, 
      otpExpiry: { $gt: new Date() } 
    }).exec();
    return !!user;
  }

  // --- Demo Wallet Logic ---
  async toggleWalletMode(userId: string): Promise<{ walletType: WalletType, demoBalance: number, lockedBalance: number }> {
    const user = await this.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const newType = user.walletType === WalletType.DEMO ? WalletType.REAL : WalletType.DEMO;
    
    // If turning on DEMO mode for the first time and balance is 0, give them 10000 fake credits
    if (newType === WalletType.DEMO && user.demoBalance === 0) {
        user.demoBalance = 10000;
    }

    user.walletType = newType;
    await user.save();

    return {
        walletType: user.walletType,
        demoBalance: user.demoBalance,
        lockedBalance: user.lockedBalance
    };
  }

  async getWallet(userId: string) {
    const user = await this.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    return {
        walletType: user.walletType,
        demoBalance: user.demoBalance,
        lockedBalance: user.lockedBalance
    };
  }

  async lockFunds(clientId: string, amountString: string) {
    const user = await this.findById(clientId);
    if (!user) throw new NotFoundException('Client not found');
    
    const amount = parseFloat(amountString);
    if (user.demoBalance < amount) {
        throw new BadRequestException('Insufficient DEMO wallet balance to fund this project');
    }

    user.demoBalance -= amount;
    user.lockedBalance += amount;
    await user.save();
  }

  async releaseFunds(clientId: string, freelancerId: string, amountString: string) {
    const client = await this.findById(clientId);
    const freelancer = await this.findById(freelancerId);
    
    if (!client) throw new NotFoundException('Client not found');
    if (!freelancer) throw new NotFoundException('Freelancer not found');

    const amount = parseFloat(amountString);
    
    if (client.lockedBalance < amount) {
        throw new BadRequestException('Insufficient locked balance to release');
    }

    client.lockedBalance -= amount;
    freelancer.demoBalance += amount;
    
    await Promise.all([client.save(), freelancer.save()]);
  }
}
