-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "firebase_uid" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "user_id" INTEGER NOT NULL,
    "role_id" INTEGER NOT NULL,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("user_id","role_id")
);

-- CreateTable
CREATE TABLE "moderation_logs" (
    "id" BIGSERIAL NOT NULL,
    "actor_uid" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "target_id" TEXT NOT NULL,
    "reason" TEXT,
    "action_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "moderation_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_firebase_uid_key" ON "users"("firebase_uid");

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE INDEX "user_roles_role_id_idx" ON "user_roles"("role_id");

-- CreateIndex
CREATE INDEX "moderation_logs_target_id_action_timestamp_idx" ON "moderation_logs"("target_id", "action_timestamp");

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- A2 (viết tay): audit log append-only ở tầng database. Kể cả có ai gọi thẳng SQL, UPDATE/DELETE/TRUNCATE đều bị chặn.
CREATE FUNCTION "moderation_logs_append_only"() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'moderation_logs là append-only: không được % ', TG_OP;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "moderation_logs_no_update_delete"
  BEFORE UPDATE OR DELETE ON "moderation_logs"
  FOR EACH ROW EXECUTE FUNCTION "moderation_logs_append_only"();

CREATE TRIGGER "moderation_logs_no_truncate"
  BEFORE TRUNCATE ON "moderation_logs"
  FOR EACH STATEMENT EXECUTE FUNCTION "moderation_logs_append_only"();

-- Role mặc định.
INSERT INTO "roles" ("name") VALUES ('moderator'), ('admin');
