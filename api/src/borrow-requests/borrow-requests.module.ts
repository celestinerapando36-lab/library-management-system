import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module.js";
import { AuthModule } from "../auth/auth.module.js";
import { BorrowRequestsController } from "./borrow-requests.controller.js";
import { BorrowRequestsService } from "./borrow-requests.service.js";

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [BorrowRequestsController],
  providers: [BorrowRequestsService],
})
export class BorrowRequestsModule {}
