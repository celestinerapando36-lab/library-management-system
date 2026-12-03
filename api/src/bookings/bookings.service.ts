import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service.js";
import { CreateBookingDto } from "./dto/create-booking.dto.js";

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({ orderBy: { name: "asc" } });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { startTime: "desc" },
    });
  }

  async cancel(id: number) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException("Booking not found");
    if (booking.status === "CANCELLED") {
      throw new BadRequestException("Booking is already cancelled");
    }
    return this.prisma.booking.update({
      where: { id },
      data: { status: "CANCELLED" },
      include: { space: true },
    });
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: { startTime: "asc" },
    });
  }

  async create(userId: number, dto: CreateBookingDto) {
    const startTime = new Date(`${dto.date}T${dto.startTime}:00.000Z`);
    const endTime = new Date(`${dto.date}T${dto.endTime}:00.000Z`);

    if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime())) {
      throw new BadRequestException("Invalid date or time");
    }
    if (endTime <= startTime) {
      throw new BadRequestException("End time must be after start time");
    }
    if (startTime < new Date()) {
      throw new BadRequestException("You cannot book a time in the past");
    }

    const space = await this.prisma.space.findUnique({ where: { id: dto.spaceId } });
    if (!space) throw new NotFoundException("Space not found");

    // Two bookings overlap when each one starts before the other ends
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: "CONFIRMED",
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });
    if (conflict) {
      throw new ConflictException("This space is already booked for that time");
    }

    return this.prisma.booking.create({
      data: { spaceId: dto.spaceId, userId, startTime, endTime },
      include: { space: true },
    });
  }
}
