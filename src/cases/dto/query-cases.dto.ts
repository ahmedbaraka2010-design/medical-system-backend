import { IsOptional, IsEnum, IsString } from 'class-validator';
import { CaseStatus } from '../entities/case.entity';

export enum SortField {
  CREATED_AT = 'createdAt',
  STATUS = 'status',
  TEAM = 'team',
}

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class QueryCasesDto {
  @IsOptional()
  @IsString()
  page?: string;

  @IsOptional()
  @IsString()
  limit?: string;

  @IsOptional()
  @IsEnum(CaseStatus)
  status?: CaseStatus;

  @IsOptional()
  @IsString()
  team?: string;

  @IsOptional()
  @IsEnum(SortField)
  sort?: SortField;

  @IsOptional()
  @IsEnum(SortOrder)
  order?: SortOrder;
}
