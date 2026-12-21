import { MigrationInterface, QueryRunner } from 'typeorm';

export class QualityTiers3006001200_1722000000000 implements MigrationInterface {
  name = 'QualityTiers3006001200_1722000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "pricing_configs" RENAME COLUMN "price100Simplex" TO "price1200Simplex"`);
    await queryRunner.query(`ALTER TABLE "pricing_configs" RENAME COLUMN "price100Duplex" TO "price1200Duplex"`);
    await queryRunner.query(`UPDATE "pricing_configs" SET "price1200Simplex" = NULL, "price1200Duplex" = NULL`);
  }

  public async down(): Promise<void> {}
}
