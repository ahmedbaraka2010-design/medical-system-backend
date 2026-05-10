// dto/assign-case.dto.ts
import { IsNumber, IsString, IsNotEmpty } from 'class-validator';

export class AssignCaseDto {
  @IsNumber()
  userId!: number;

  @IsString()
  @IsNotEmpty()
  team!: string;
}
