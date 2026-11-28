import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BanUserDto } from './dto/ban-user.dto';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { CreateAdminGameDto } from './dto/create-admin-game.dto';
import { UpdateAdminGameDto } from './dto/update-admin-game.dto';

const SECRET_FIELDS = ['password', 'sessionToken', 'resetToken', 'resetTokenExpiry', 'emailVerifyToken'];

function publicUser(user: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(user).filter(([key]) => !SECRET_FIELDS.includes(key)));
}

function withSubscription<T extends { subscriptions?: unknown[] }>(user: T) {
  return { ...user, subscription: user.subscriptions?.[0] ?? null };
}

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async users() {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        createdAt: true,
        subscriptions: {
          where: { status: 'active' },
          include: { plan: true },
          take: 1,
        },
      },
    });

    return users.map(withSubscription);
  }

  async setRole(id: number, role: string) {
    const user = await this.prisma.user.update({ where: { id }, data: { role } });
    return publicUser(user);
  }

  async ban(id: number, dto: BanUserDto) {
    if (dto.type === 'temporary') {
      throw new BadRequestException('Banimento temporário ainda não é suportado. Use banimento permanente.');
    }

    const user = await this.prisma.user.update({ where: { id }, data: { role: 'banned' } });
    return publicUser(user);
  }

  async unban(id: number) {
    const user = await this.prisma.user.update({ where: { id }, data: { role: 'user' } });
    return publicUser(user);
  }

  async deleteUser(id: number, currentUserId: number) {
    if (id === currentUserId) {
      throw new BadRequestException('Você não pode deletar a si mesmo.');
    }

    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    await this.prisma.$transaction([
      this.prisma.roomMember.deleteMany({ where: { userId: id } }),
      this.prisma.room.deleteMany({ where: { hostId: id } }),
      this.prisma.message.deleteMany({ where: { senderId: id } }),
      this.prisma.conversationParticipant.deleteMany({ where: { userId: id } }),
      this.prisma.friendship.deleteMany({
        where: { OR: [{ senderId: id }, { receiverId: id }] },
      }),
      this.prisma.notification.deleteMany({ where: { userId: id } }),
      this.prisma.favorite.deleteMany({ where: { userId: id } }),
      this.prisma.gameSession.deleteMany({ where: { userId: id } }),
      this.prisma.gameSave.deleteMany({ where: { userId: id } }),
      this.prisma.payment.deleteMany({ where: { userId: id } }),
      this.prisma.subscription.deleteMany({ where: { userId: id } }),
      this.prisma.user.delete({ where: { id } }),
    ]);
  }

  grantPlan(userId: number, planId: number | string) {
    return this.prisma.subscription.create({
      data: { userId, planId: Number(planId), status: 'active' },
      include: { plan: true },
    });
  }

  plans() {
    return this.prisma.plan.findMany();
  }

  createPlan(dto: CreatePlanDto) {
    return this.prisma.plan.create({
      data: {
        name: dto.name,
        price: Number(dto.price),
        description: dto.description ?? '',
        accessLevel: Number(dto.accessLevel ?? 0),
      },
    });
  }

  updatePlan(id: number, dto: UpdatePlanDto) {
    const data: { name?: string; price?: number; description?: string; accessLevel?: number } = {};

    if (dto.name !== undefined) data.name = dto.name;
    if (dto.price !== undefined) data.price = Number(dto.price);
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.accessLevel !== undefined) data.accessLevel = Number(dto.accessLevel);

    return this.prisma.plan.update({ where: { id }, data });
  }

  async deletePlan(id: number) {
    const activeSubscriptions = await this.prisma.subscription.count({
      where: { planId: id, status: 'active' },
    });

    if (activeSubscriptions > 0) {
      throw new BadRequestException(
        `Plano possui ${activeSubscriptions} assinatura(s) ativa(s). Cancele-as antes de deletar.`,
      );
    }

    await this.prisma.plan.delete({ where: { id } });
  }

  sales() {
    return this.prisma.subscription.findMany({
      include: {
        user: { select: { name: true, email: true } },
        plan: { select: { name: true, price: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async cancelSale(id: number) {
    const subscription = await this.prisma.subscription.findUnique({ where: { id } });

    if (!subscription) {
      throw new NotFoundException('Assinatura não encontrada.');
    }

    if (subscription.status === 'cancelled') {
      throw new BadRequestException('Assinatura já está cancelada.');
    }

    return this.prisma.subscription.update({ where: { id }, data: { status: 'cancelled' } });
  }

  categories() {
    return this.prisma.category.findMany({
      include: { games: { include: { game: true } } },
    });
  }

  createCategory(name: string) {
    return this.prisma.category.create({ data: { name } });
  }

  updateCategory(id: number, name?: string) {
    return this.prisma.category.update({ where: { id }, data: { name } });
  }

  async deleteCategory(id: number) {
    await this.prisma.category.delete({ where: { id } });
  }

  addGameToCategory(categoryId: number, gameId: number | string) {
    return this.prisma.gameCategory.create({
      data: { gameId: Number(gameId), categoryId },
    });
  }

  async removeGameFromCategory(categoryId: number, gameId: number) {
    await this.prisma.gameCategory.delete({
      where: { gameId_categoryId: { gameId, categoryId } },
    });
  }

  games() {
    return this.prisma.game.findMany({ orderBy: { id: 'asc' } });
  }

  createGame(dto: CreateAdminGameDto) {
    return this.prisma.game.create({
      data: {
        title: dto.title,
        console: dto.platform,
        image: dto.coverUrl ?? '',
        accessLevel: Number(dto.accessLevel ?? 0),
        planId: dto.planId ? Number(dto.planId) : null,
      },
    });
  }

  updateGame(id: number, dto: UpdateAdminGameDto) {
    const data: {
      title?: string;
      console?: string;
      image?: string;
      accessLevel?: number;
      planId?: number | null;
    } = {};

    if (dto.title !== undefined) data.title = dto.title;
    if (dto.platform !== undefined) data.console = dto.platform;
    if (dto.coverUrl) data.image = dto.coverUrl;
    if (dto.accessLevel !== undefined) data.accessLevel = Number(dto.accessLevel);
    if (dto.planId !== undefined) data.planId = dto.planId ? Number(dto.planId) : null;

    return this.prisma.game.update({ where: { id }, data });
  }

  async deleteGame(id: number) {
    const game = await this.prisma.game.findUnique({ where: { id } });
    if (!game) {
      throw new NotFoundException('Jogo não encontrado.');
    }

    await this.prisma.$transaction([
      this.prisma.favorite.deleteMany({ where: { gameId: id } }),
      this.prisma.gameSession.deleteMany({ where: { gameId: id } }),
      this.prisma.gameSave.deleteMany({ where: { gameId: id } }),
      this.prisma.gameCategory.deleteMany({ where: { gameId: id } }),
      this.prisma.game.delete({ where: { id } }),
    ]);
  }
}
