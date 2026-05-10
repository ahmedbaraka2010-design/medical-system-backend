import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  password!: string;

  @Column({ default: 'USER' })
  role!: string; // ADMIN / DOCTOR / OPERATOR

  @Column({ default: true })
  is_active!: boolean;
}
export enum UserRole {
  OBSERVER = 'OBSERVER',
  DISPATCHER = 'DISPATCHER',
  RAPID_RESPONSE = 'RAPID_RESPONSE',
  PHARMACY = 'PHARMACY',
  LEADER = 'LEADER',
  ANALYST = 'ANALYST',
}
