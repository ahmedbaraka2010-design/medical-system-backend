import { IsString, IsNotEmpty, IsOptional, Length } from 'class-validator';

export class CreateCaseDto {
  @IsString()
  @IsNotEmpty()
  @Length(3, 100)
  full_name!: string;

  @IsString()
  @IsNotEmpty()
  @Length(10, 20)
  phone!: string;

  @IsString()
  @IsNotEmpty()
  @Length(14, 14)
  national_id!: string;

  @IsString()
  @IsNotEmpty()
  governorate!: string;

  @IsString()
  @IsNotEmpty()
  hospital!: string;

  @IsString()
  @IsOptional()
  diagnosis?: string;

  @IsString()
  @IsOptional()
  required_action?: string;

  @IsString()
  @IsNotEmpty()
  source!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;
}
