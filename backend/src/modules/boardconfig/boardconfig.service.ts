import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../config/prisma.service";

@Injectable()
export class BoardConfigService {
  constructor(private db: PrismaService) {}
  async createConfig(data: Prisma.BoardConfigCreateInput) {
    return await this.db.boardConfig.create({ data });
  }

  async findAllByUserId(userId: string) {
    return await this.db.boardConfig.findMany({ where: { createdById: userId } });
  }

  async exists(id: string) {
    const count = await this.db.boardConfig.count({ where: { id } });
    return count > 0;
  }
}
