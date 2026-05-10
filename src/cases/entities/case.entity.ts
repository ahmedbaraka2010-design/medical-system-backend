import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export enum CaseStatus {
  CREATED = 'CREATED',
  CODED = 'CODED',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
  CLOSED = 'CLOSED',
}

@Entity()
export class Case {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ nullable: true })
  code!: string;

  @Column()
  full_name!: string;

  @Column()
  phone!: string;

  @Column()
  national_id!: string;

  @Column()
  governorate!: string;

  @Column()
  hospital!: string;

  @Column({ nullable: true })
  diagnosis!: string;

  @Column({ nullable: true })
  required_action!: string;

  @Column()
  source!: string;

  @Column()
  description!: string;

  // 🔥 الجديد الصح

  @Column({
    type: 'enum',
    enum: CaseStatus,
    default: CaseStatus.CREATED,
  })
  status!: CaseStatus;

  @Column({ default: false })
  is_locked!: boolean;

  @Column({ nullable: true })
  assignedTo?: number;

  @Column({ nullable: true })
  team?: string;
}
