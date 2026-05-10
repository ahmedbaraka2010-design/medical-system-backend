import { IsString, IsOptional, Length } from 'class-validator';

export class UpdateCaseDto {
  @IsString()
  @IsOptional()
  @Length(3, 100)
  full_name?: string;

  @IsString()
  @IsOptional()
  @Length(10, 20)
  phone?: string;

  @IsString()
  @IsOptional()
  @Length(14, 14)
  national_id?: string;

  @IsString()
  @IsOptional()
  governorate?: string;

  @IsString()
  @IsOptional()
  hospital?: string;

  @IsString()
  @IsOptional()
  diagnosis?: string;

  @IsString()
  @IsOptional()
  required_action?: string;

  @IsString()
  @IsOptional()
  source?: string;

  @IsString()
  @IsOptional()
  description?: string;
}
