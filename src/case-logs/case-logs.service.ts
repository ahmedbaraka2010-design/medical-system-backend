import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CaseLog } from './entities/case-log.entity';

@Injectable()
export class CaseLogsService {
  constructor(
    @InjectRepository(CaseLog)
    private logRepo: Repository<CaseLog>,
  ) {}

  async log(data: Partial<CaseLog>) {
    const log = this.logRepo.create(data);
    return this.logRepo.save(log);
  }

  async findByCase(caseId: number) {
    return this.logRepo.find({
      where: { case_id: caseId },
      order: { created_at: 'ASC' },
    });
  }
}
