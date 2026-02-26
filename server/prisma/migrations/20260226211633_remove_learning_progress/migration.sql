/*
  Warnings:

  - You are about to drop the `learning_progress` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "learning_progress" DROP CONSTRAINT "learning_progress_user_id_fkey";

-- DropTable
DROP TABLE "learning_progress";
