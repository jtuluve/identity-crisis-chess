import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../config/prisma.service";

@Injectable()
export class BoardConfigService {
  constructor(private db: PrismaService) {}
  async creteConfig(data: Prisma.BoardConfigCreateInput) {
    return await this.db.boardConfig.create({ data });
  }

  async exists(id: string) {
    const count = await this.db.boardConfig.count({ where: { id } });
    return count > 0;
  }
}
