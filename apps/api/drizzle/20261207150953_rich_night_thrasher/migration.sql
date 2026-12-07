CREATE TYPE "workout_status" AS ENUM('in_progress', 'paused', 'completed', 'cancelled');--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workout_exercises" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"workout_id" uuid NOT NULL,
	"name" varchar(100),
	"position" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "workout_exercises_position_positive" CHECK ("position" >= 1)
);
--> statement-breakpoint
CREATE TABLE "workout_sets" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"workout_exercise_id" uuid NOT NULL,
	"weight" numeric(6,2) DEFAULT '0' NOT NULL,
	"reps" integer DEFAULT 1 NOT NULL,
	"position" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "workout_sets_weight_range" CHECK ("weight" between 0 and 9999.99),
	CONSTRAINT "workout_sets_reps_range" CHECK ("reps" between 1 and 999),
	CONSTRAINT "workout_sets_position_positive" CHECK ("position" >= 1)
);
--> statement-breakpoint
CREATE TABLE "workouts" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"title" varchar(100) DEFAULT 'Новая тренировка' NOT NULL,
	"status" "workout_status" DEFAULT 'in_progress'::"workout_status" NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"paused_at" timestamp with time zone,
	"paused_duration_seconds" integer DEFAULT 0 NOT NULL,
	"completed_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "workout_exercises_workout_position_idx" ON "workout_exercises" ("workout_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "workout_sets_exercise_position_idx" ON "workout_sets" ("workout_exercise_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "workouts_one_unfinished_per_user_idx" ON "workouts" ("user_id") WHERE "status" in ('in_progress', 'paused');--> statement-breakpoint
ALTER TABLE "workout_exercises" ADD CONSTRAINT "workout_exercises_workout_id_workouts_id_fkey" FOREIGN KEY ("workout_id") REFERENCES "workouts"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "workout_sets" ADD CONSTRAINT "workout_sets_workout_exercise_id_workout_exercises_id_fkey" FOREIGN KEY ("workout_exercise_id") REFERENCES "workout_exercises"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "workouts" ADD CONSTRAINT "workouts_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");