import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AdminGuard } from '../auth/guards/admin.guard';
import { AdminService } from './admin.service';
import { SetRoleDto } from './dto/set-role.dto';
import { SetStatusDto } from './dto/set-status.dto';
import { BanUserDto } from './dto/ban-user.dto';
import { GrantPlanDto } from './dto/grant-plan.dto';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { AddGameToCategoryDto } from './dto/add-game-to-category.dto';
import { CreateAdminGameDto } from './dto/create-admin-game.dto';
import { UpdateAdminGameDto } from './dto/update-admin-game.dto';

@Controller('api/admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  async users() {
    return { success: true, data: await this.adminService.users() };
  }

  @Patch('users/:id/role')
  async setRole(@Param('id', ParseIntPipe) id: number, @Body() dto: SetRoleDto) {
    return { success: true, data: await this.adminService.setRole(id, dto.role) };
  }

  @Patch('users/:id/status')
  async setStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: SetStatusDto) {
    return { success: true, data: await this.adminService.setRole(id, dto.role) };
  }

  @Post('users/:id/ban')
  @HttpCode(200)
  async ban(@Param('id', ParseIntPipe) id: number, @Body() dto: BanUserDto) {
    return { success: true, data: await this.adminService.ban(id, dto) };
  }

  @Post('users/:id/unban')
  @HttpCode(200)
  async unban(@Param('id', ParseIntPipe) id: number) {
    return { success: true, data: await this.adminService.unban(id) };
  }

  @Post('users/:id/grant-plan')
  async grantPlan(@Param('id', ParseIntPipe) id: number, @Body() dto: GrantPlanDto) {
    return { success: true, data: await this.adminService.grantPlan(id, dto.planId) };
  }

  @Delete('users/:id')
  async deleteUser(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    await this.adminService.deleteUser(id, req.user.id);
    return { success: true, message: 'Usuário deletado com sucesso.' };
  }

  @Get('plans')
  async plans() {
    return { success: true, data: await this.adminService.plans() };
  }

  @Post('plans')
  async createPlan(@Body() dto: CreatePlanDto) {
    return { success: true, data: await this.adminService.createPlan(dto) };
  }

  @Put('plans/:id')
  async updatePlan(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePlanDto) {
    return { success: true, data: await this.adminService.updatePlan(id, dto) };
  }

  @Delete('plans/:id')
  async deletePlan(@Param('id', ParseIntPipe) id: number) {
    await this.adminService.deletePlan(id);
    return { success: true, message: 'Plano deletado com sucesso.' };
  }

  @Get('sales')
  async sales() {
    return { success: true, data: await this.adminService.sales() };
  }

  @Patch('sales/:id/cancel')
  async cancelSale(@Param('id', ParseIntPipe) id: number) {
    const data = await this.adminService.cancelSale(id);
    return { success: true, data, message: 'Assinatura cancelada com sucesso.' };
  }

  @Get('categories')
  async categories() {
    return { success: true, data: await this.adminService.categories() };
  }

  @Post('categories')
  async createCategory(@Body() dto: CreateCategoryDto) {
    return { success: true, data: await this.adminService.createCategory(dto.name) };
  }

  @Put('categories/:id')
  async updateCategory(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCategoryDto) {
    return { success: true, data: await this.adminService.updateCategory(id, dto.name) };
  }

  @Delete('categories/:id')
  async deleteCategory(@Param('id', ParseIntPipe) id: number) {
    await this.adminService.deleteCategory(id);
    return { success: true };
  }

  @Post('categories/:id/games')
  async addGameToCategory(@Param('id', ParseIntPipe) id: number, @Body() dto: AddGameToCategoryDto) {
    return { success: true, data: await this.adminService.addGameToCategory(id, dto.gameId) };
  }

  @Delete('categories/:id/games/:gameId')
  async removeGameFromCategory(
    @Param('id', ParseIntPipe) id: number,
    @Param('gameId', ParseIntPipe) gameId: number,
  ) {
    await this.adminService.removeGameFromCategory(id, gameId);
    return { success: true };
  }

  @Get('games')
  async games() {
    return { success: true, data: await this.adminService.games() };
  }

  @Post('games')
  async createGame(@Body() dto: CreateAdminGameDto) {
    return { success: true, data: await this.adminService.createGame(dto) };
  }

  @Put('games/:id')
  async updateGame(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAdminGameDto) {
    return { success: true, data: await this.adminService.updateGame(id, dto) };
  }

  @Delete('games/:id')
  async deleteGame(@Param('id', ParseIntPipe) id: number) {
    await this.adminService.deleteGame(id);
    return { success: true, message: 'Jogo deletado com sucesso.' };
  }
}
