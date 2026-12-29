import { Injectable } from '@nestjs/common';

import { UserDto } from './wallet.dto.js';
import { PrismaService } from '../prisma/prisma.service.ts';

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  async findUserByName(name: string): Promise<UserDto | null> {
    return this.prisma.user.findFirst({ where: { name }, select: { id: true, name: true } });
  }
}
