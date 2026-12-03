import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service.js";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto.js";
import { UpdateBorrowRequestDto } from "./dto/update-borrow-request.dto.js";
import { calculateFine } from "./fine-calculator.js";

const LOAN_DAYS = 14;
const FINE_RATE_PER_DAY = 0.5;
const DAY_MS = 24 * 60 * 60 * 1000;

// Which status changes are allowed
const TRANSITIONS: Record<string, string[]> = {
  PENDING: ["APPROVED", "REJECTED"],
  APPROVED: ["RETURNED"],
  REJECTED: [],
  RETURNED: [],
};

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException("Book not found");

    const open = await this.prisma.borrowRequest.findFirst({
      where: {
        userId,
        bookId: dto.bookId,
        status: { in: ["PENDING", "APPROVED"] },
      },
    });
    if (open) {
      throw new ConflictException("You already have an open request for this book");
    }

    return this.prisma.borrowRequest.create({
      data: { userId, bookId: dto.bookId },
      include: { book: true },
    });
  }

  findAll(user: { id: number; role: string }) {
    return this.prisma.borrowRequest.findMany({
      where: user.role === "LIBRARIAN" ? {} : { userId: user.id },
      include: {
        book: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { requestedAt: "desc" },
    });
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException("Borrow request not found");

    if (!TRANSITIONS[request.status].includes(dto.status)) {
      throw new BadRequestException(
        `Cannot change a ${request.status} request to ${dto.status}`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.status === "APPROVED") {
        const book = await tx.book.findUnique({ where: { id: request.bookId } });
        if (!book || book.availableCopies < 1) {
          throw new ConflictException("No copies available");
        }
        await tx.book.update({
          where: { id: book.id },
          data: { availableCopies: { decrement: 1 } },
        });
        return tx.borrowRequest.update({
          where: { id },
          data: {
            status: "APPROVED",
            dueDate: new Date(Date.now() + LOAN_DAYS * DAY_MS),
          },
        });
      }

      if (dto.status === "RETURNED") {
        const returnedAt = new Date();
        const fineAmount = request.dueDate
          ? calculateFine(request.dueDate, returnedAt, FINE_RATE_PER_DAY)
          : 0;
        await tx.book.update({
          where: { id: request.bookId },
          data: { availableCopies: { increment: 1 } },
        });
        return tx.borrowRequest.update({
          where: { id },
          data: { status: "RETURNED", returnedAt, fineAmount },
        });
      }

      return tx.borrowRequest.update({ where: { id }, data: { status: "REJECTED" } });
    });
  }
}
