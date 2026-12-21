import { MigrationInterface, QueryRunner } from 'typeorm';

export class TenantAutoAcceptJobs1721900000000 implements MigrationInterface {
  name = 'TenantAutoAcceptJobs1721900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "tenants" ADD COLUMN IF NOT EXISTS "autoAcceptJobs" boolean NOT NULL DEFAULT true`);
  }

  public async down(): Promise<void> {}
}
