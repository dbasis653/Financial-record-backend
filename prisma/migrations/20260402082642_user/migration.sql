/*
  Warnings:

  - You are about to drop the column `avatarLocalPath` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `avatarUrl` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "avatarLocalPath",
DROP COLUMN "avatarUrl";
