import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Case, CaseStatus } from './entities/case.entity';
import { CaseLogsService } from '../case-logs/case-logs.service';
import { CreateCaseDto } from './dto/create-case.dto';
import { UpdateCaseDto } from './dto/update-case.dto';
import { CurrentUser } from 'src/common/types/current-user';
import { QueryCasesDto } from './dto/query-cases.dto';

@Injectable()
export class CasesService {
  // ✅ constructor
  constructor(
    @InjectRepository(Case)
    private caseRepo: Repository<Case>,
    private caseLogsService: CaseLogsService,
  ) {}

  // ================== Helpers ==================

  private async findCaseOrFail(id: number): Promise<Case> {
    const caseItem = await this.caseRepo.findOneBy({ id });

    if (!caseItem) {
      throw new NotFoundException('Case not found');
    }

    return caseItem;
  }

  // 🔥 ownership + role
  private ensureOwnership(caseItem: Case, user: CurrentUser) {
    if (user.role === 'LEADER') return;

    if (caseItem.assignedTo !== user.userId) {
      throw new BadRequestException('Not your case');
    }
  }

  private ensureNotFinalized(caseItem: Case) {
    if (
      caseItem.status === CaseStatus.DONE ||
      caseItem.status === CaseStatus.CLOSED
    ) {
      throw new BadRequestException('Case is finalized and cannot be modified');
    }
  }

  // 🔥 إنشاء حالة
  // ================== Core ==================

  async create(data: CreateCaseDto) {
    const newCase = this.caseRepo.create({
      ...data,
      status: CaseStatus.CREATED,
    });
    return this.caseRepo.save(newCase);
  }

  // 🔥 جلب كل الحالات
  async findAll(user: CurrentUser, query: QueryCasesDto) {
    const {
      page = '1',
      limit = '10',
      sort = 'createdAt',
      order = 'DESC',
      status,
      team,
    } = query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    const qb = this.caseRepo.createQueryBuilder('case');

    // 🔐 role-based filtering
    if (!['LEADER', 'ANALYST'].includes(user.role)) {
      qb.where('case.assignedTo = :userId', { userId: user.userId });
    }

    // 🎯 filtering
    if (status) {
      qb.andWhere('case.status = :status', { status });
    }

    if (team) {
      qb.andWhere('case.team = :team', { team });
    }

    // 🔥 sorting
    type SortField = 'createdAt' | 'status' | 'team';

    const allowedSortFields: SortField[] = ['createdAt', 'status', 'team'];

    if (allowedSortFields.includes(sort)) {
      qb.orderBy(`case.${sort}`, order);
    } else {
      qb.orderBy('case.createdAt', 'DESC');
    }

    // 📄 pagination
    qb.skip((pageNumber - 1) * limitNumber).take(limitNumber);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page: pageNumber,
        lastPage: Math.ceil(total / limitNumber),
      },
    };
  }

  // 🔥 توليد كود
  generateCode(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0'); // يضمن 3 أرقام دايمًا

    return `CASE-${timestamp}-${random}`;
  }

  // ✅ Confirm (تحويل لـ CODED)
  // ================== Actions ==================

  async confirm(id: number, user: CurrentUser) {
    const caseItem = await this.findCaseOrFail(id);

    if (caseItem.status !== CaseStatus.CREATED) {
      throw new BadRequestException('Case already processed');
    }

    caseItem.code = this.generateCode();
    caseItem.status = CaseStatus.CODED;
    caseItem.is_locked = true;

    const saved = await this.caseRepo.save(caseItem);

    await this.caseLogsService.log({
      case_id: saved.id,
      action: 'CONFIRM',
      performed_by: user.userId,
    });

    return saved;
  }

  // ❌ Reject
  async reject(id: number, user: CurrentUser) {
    const caseItem = await this.findCaseOrFail(id);

    if (caseItem.status !== CaseStatus.CREATED) {
      throw new BadRequestException('Case already processed');
    }

    caseItem.status = CaseStatus.CLOSED;

    const saved = await this.caseRepo.save(caseItem);

    await this.caseLogsService.log({
      case_id: saved.id,
      action: 'REJECT',
      performed_by: user.userId,
    });

    return saved;
  }

  // ✏️ Update (🔥 cleaned)
  async update(id: number, data: UpdateCaseDto, user: CurrentUser) {
    const caseItem = await this.findCaseOrFail(id);

    // 🔥 منع التعديل بعد النهاية
    this.ensureNotFinalized(caseItem);

    // 🔐 منع التعديل لو مقفولة
    if (caseItem.is_locked) {
      throw new BadRequestException('Case is locked and cannot be modified');
    }

    // 🔥 ownership
    this.ensureOwnership(caseItem, user);

    // 🔐 الحقول الممنوعة
    const excludedFields: (keyof Case)[] = ['status', 'assignedTo', 'team'];

    // 🔐 safe object
    const safeData: Partial<Case> = {};

    for (const key of Object.keys(data) as (keyof UpdateCaseDto)[]) {
      const value = data[key];

      // ✅ skip undefined values
      if (value === undefined) continue;
      if (excludedFields.includes(key)) continue;

      // ✅ بدون any أو Record
      (safeData as Record<keyof Case, unknown>)[key as keyof Case] = value;
    }
    // ✅ check إن فيه بيانات صالحة فعلاً
    if (!Object.keys(safeData).length) {
      throw new BadRequestException('No valid fields to update');
    }

    // ✅ update آمن
    Object.assign(caseItem, safeData);

    const saved = await this.caseRepo.save(caseItem);

    // 🧾 log (معرفة التعديلات)
    await this.caseLogsService.log({
      case_id: saved.id,
      action: 'UPDATE',
      performed_by: user.userId,
      notes: `Updated fields: ${Object.keys(safeData).join(', ')}`,
    });

    return saved;
  }

  // 👤 Assign (مسئول التوزيع)
  async assign(id: number, userId: number, team: string, performedBy: number) {
    const caseItem = await this.findCaseOrFail(id);

    // 2. Validate input
    if (!userId || !team) {
      throw new BadRequestException('User and team are required');
    }

    // 🔥 3. منع التعديل بعد النهاية
    this.ensureNotFinalized(caseItem);

    // 🔐 2. التأكد إن الحالة جاهزة للتوزيع
    if (caseItem.status !== CaseStatus.CODED) {
      throw new BadRequestException('Case must be coded first');
    }

    caseItem.assignedTo = userId;
    caseItem.team = team;
    caseItem.status = CaseStatus.ASSIGNED;

    const saved = await this.caseRepo.save(caseItem);

    await this.caseLogsService.log({
      case_id: saved.id,
      action: 'ASSIGN',
      performed_by: performedBy,
      notes: `Assigned to ${team}`,
    });

    return saved;
  }

  // 🔥 بدء التنفيذ
  async startProgress(id: number, user: CurrentUser) {
    const caseItem = await this.findCaseOrFail(id);

    // 🔥 1. منع التعديل بعد DONE / CLOSED
    this.ensureNotFinalized(caseItem);
    this.ensureOwnership(caseItem, user);

    // 🔐 2. لازم تكون حالتك
    if (caseItem.status !== CaseStatus.ASSIGNED) {
      throw new BadRequestException('Case must be assigned first');
    }

    caseItem.status = CaseStatus.IN_PROGRESS;

    const saved = await this.caseRepo.save(caseItem);

    // 🧾 4. تسجيل log (اختياري بس مهم 🔥)
    await this.caseLogsService.log({
      case_id: saved.id,
      action: 'START_PROGRESS',
      performed_by: user.userId,
    });

    return saved;
  }

  // 🔥 إنهاء التنفيذ
  async finishCase(id: number, user: CurrentUser) {
    const caseItem = await this.findCaseOrFail(id);

    // 🔥 1. منع التعديل بعد DONE / CLOSED
    this.ensureNotFinalized(caseItem);

    // 🔐 ownership
    this.ensureOwnership(caseItem, user);

    // 🚫 لازم تكون IN_PROGRESS
    if (caseItem.status !== CaseStatus.IN_PROGRESS) {
      throw new BadRequestException('Case must be in progress first');
    }
    caseItem.status = CaseStatus.DONE;

    const saved = await this.caseRepo.save(caseItem);

    // 🧾 4. تسجيل log
    await this.caseLogsService.log({
      case_id: saved.id,
      action: 'FINISH',
      performed_by: user.userId, // ✅ الصح
    });

    return saved;
  }

  // 🔵 موافقة التوزيع (إغلاق)
  async approve(id: number, user: CurrentUser) {
    const caseItem = await this.findCaseOrFail(id);

    // 🔥 منع التعديل بعد النهاية
    this.ensureNotFinalized(caseItem);

    // 🚫 لازم تكون DONE الأول
    if (caseItem.status !== CaseStatus.DONE) {
      throw new BadRequestException('Case must be finished first');
    }

    caseItem.status = CaseStatus.CLOSED;

    const saved = await this.caseRepo.save(caseItem);

    await this.caseLogsService.log({
      case_id: saved.id,
      action: 'APPROVE',
      performed_by: user.userId, // ✅
    });

    return saved;
  }
  // 👤 الحالات الخاصة بمستخدم
  findByUser(userId: number) {
    return this.caseRepo.find({
      where: { assignedTo: userId },
    });
  }

  //-----------------Dashboart-----------------------
  async getStats(): Promise<Record<string, number>> {
    const total = await this.caseRepo.count();

    // ✅ لازم تضيف ده
    type StatusCount = {
      status: CaseStatus;
      count: string;
    };

    const grouped = await this.caseRepo
      .createQueryBuilder('case')
      .select('case.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('case.status')
      .getRawMany<StatusCount>(); // 🔥 هنا هيشتغل

    type StatsKey =
      | 'created'
      | 'coded'
      | 'assigned'
      | 'in_progress'
      | 'done'
      | 'closed';

    const stats: Record<StatsKey | 'total', number> = {
      total,
      created: 0,
      coded: 0,
      assigned: 0,
      in_progress: 0,
      done: 0,
      closed: 0,
    };

    for (const item of grouped) {
      const key = item.status.toLowerCase() as StatsKey;
      stats[key] = Number(item.count);
    }

    return stats;
  }

  async getTimeline(id: number, user: CurrentUser) {
    const caseItem = await this.findCaseOrFail(id);

    this.ensureOwnership(caseItem, user);

    return this.caseLogsService.findByCase(id);
  }
}
