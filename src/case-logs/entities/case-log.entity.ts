import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity()
export class CaseLog {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  case_id!: number;

  @Column()
  action!: string;

  @Column()
  performed_by!: number;

  @Column({ nullable: true })
  notes!: string;

  @CreateDateColumn()
  created_at!: Date;
}
