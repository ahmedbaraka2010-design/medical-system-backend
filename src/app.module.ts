import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CasesModule } from './cases/cases.module';
import { CaseLogsModule } from './case-logs/case-logs.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: '123456',
      database: 'medical_distress_system',
      autoLoadEntities: true,
      synchronize: true, // للتطوير فقط
    }),
    CasesModule,
    CaseLogsModule,
    UsersModule,
    AuthModule,
  ],
})
export class AppModule {}
