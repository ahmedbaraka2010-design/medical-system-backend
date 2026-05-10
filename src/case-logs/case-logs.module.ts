import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaseLog } from './entities/case-log.entity';
import { CaseLogsService } from './case-logs.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([CaseLog]), // 🔥 أهم سطر
  ],
  providers: [CaseLogsService],
  exports: [CaseLogsService],
})
export class CaseLogsModule {}
