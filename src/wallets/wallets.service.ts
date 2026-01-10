import { Injectable } from '@nestjs/common';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class WalletsService {
  constructor(private prisma: PrismaService) {}

  create(userId: string, createWalletDto: CreateWalletDto) {
    const { name, acctno } = createWalletDto;
    return this.prisma.wallet.create({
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

  findOne(id: number) {
    return `This action returns a #${id} wallet`;
  }

  update(id: number, updateWalletDto: UpdateWalletDto) {
    return `This action updates a #${id} wallet`;
  }

  remove(id: number) {
    return `This action removes a #${id} wallet`;
  }
}
