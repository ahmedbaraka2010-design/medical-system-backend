import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Req,
  ParseIntPipe,
} from '@nestjs/common';

import { CasesService } from './cases.service';
import { JwtGuard } from '../auth/jwt/jwt.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateCaseDto } from './dto/create-case.dto';
import { UpdateCaseDto } from './dto/update-case.dto';
import { AssignCaseDto } from './dto/assign-case.dto';
import type { AuthRequest } from '../common/types/auth-request';
import { Query } from '@nestjs/common';
import { QueryCasesDto } from './dto/query-cases.dto';

@UseGuards(JwtGuard, RolesGuard)
@Controller('cases')
export class CasesController {
  constructor(private readonly casesService: CasesService) {}

  // 🟡 OBSERVER
  @Roles('OBSERVER')
  @Post()
  create(@Body() body: CreateCaseDto) {
    return this.casesService.create(body);
  }

  // 🟣 LEADER + ANALYST
  @Roles('LEADER', 'ANALYST')
  @Get()
  findAll(
    @Req() req: AuthRequest,
    @Query() query: QueryCasesDto, // 🔥 لازم تضيف دي
  ) {
    return this.casesService.findAll(req.user, query);
  }

  // ⚫ LEADER / DISPATCHER
  @Roles('LEADER', 'DISPATCHER')
  @Patch(':id/confirm')
  confirm(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
    return this.casesService.confirm(id, req.user);
  }

  // ⚫ LEADER
  @Roles('LEADER')
  @Patch(':id/reject')
  reject(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
    return this.casesService.reject(id, req.user);
  }

  // 🔵 DISPATCHER
  @Roles('DISPATCHER')
  @Patch(':id/assign')
  assign(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: AssignCaseDto,
    @Req() req: AuthRequest,
  ) {
    return this.casesService.assign(
      id,
      body.userId,
      body.team,
      req.user.userId,
    );
  }

  // 🔴 RAPID + PHARMACY
  @Roles('RAPID_RESPONSE', 'PHARMACY')
  @Patch(':id/start')
  startProgress(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthRequest,
  ) {
    return this.casesService.startProgress(id, req.user);
  }

  // 🔴 RAPID + PHARMACY
  @Roles('RAPID_RESPONSE', 'PHARMACY')
  @Patch(':id/finish')
  finishCase(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
    return this.casesService.finishCase(id, req.user);
  }

  // ⚫ LEADER
  @Roles('LEADER')
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateCaseDto,
    @Req() req: AuthRequest,
  ) {
    return this.casesService.update(id, body, req.user);
  }

  // 👤 كل المستخدمين
  @Roles(
    'OBSERVER',
    'DISPATCHER',
    'RAPID_RESPONSE',
    'PHARMACY',
    'LEADER',
    'ANALYST',
  )
  @Get('my-cases')
  getMyCases(@Req() req: AuthRequest) {
    return this.casesService.findByUser(req.user.userId);
  }
  @Get('stats')
  getStats(): Promise<Record<string, number>> {
    return this.casesService.getStats();
  }

  @Get(':id/timeline')
  getTimeline(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
    return this.casesService.getTimeline(id, req.user);
  }
}
