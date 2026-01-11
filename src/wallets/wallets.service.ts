import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from 'src/auth/auth.service';
@Injectable()
export class WalletsService {
  constructor(private prisma: PrismaService, private authService: AuthService) {}

  async create(userId: string, createWalletDto: CreateWalletDto) {
    const user = await this.authService.validateUserById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const walletExists = await this.prisma.wallet.findFirst({
      where: {
        acctno: createWalletDto.acctno,
        userId: userId,
      },
    });
    if (walletExists) {
      throw new NotFoundException('Wallet with this account number already exists');
    } 
    const { name, acctno } = createWalletDto;
    return await this.prisma.wallet.create({
      data: {
        userId,
        name,
        acctno,
      },
    }); 
  }

  findAll() {
    return `This action returns all wallets`;
  }

async findOne(id: string, userId: string) {
  return await this.prisma.wallet.findFirst({
    where: { 
      id,
      userId
    },
  });
} 
  update(id: number, updateWalletDto: UpdateWalletDto) {
    return `This action updates a #${id} wallet`;
  }

  remove(id: number) {
    return `This action removes a #${id} wallet`;
  }
}
