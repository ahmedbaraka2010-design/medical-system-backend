import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Case } from './entities/case.entity';
import { CasesService } from './cases.service';
import { CasesController } from './cases.controller';

// 🔥 ضيف ده
import { CaseLogsModule } from '../case-logs/case-logs.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Case]),
    CaseLogsModule, // 🔥 أهم سطر
  ],
  controllers: [CasesController],
  providers: [CasesService],
})
export class CasesModule {}
