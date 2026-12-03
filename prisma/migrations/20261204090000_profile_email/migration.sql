-- Private sign-in email on profiles, so a visitor may sign in with their username.
-- RLS stays enabled with no policies: only server code can read it.
ALTER TABLE "profiles" ADD COLUMN "email" VARCHAR(320);
CREATE UNIQUE INDEX "profiles_email_key" ON "profiles"("email");
