CREATE TYPE "public"."tipo_marca" AS ENUM('entrada', 'salida');--> statement-breakpoint
CREATE TABLE "fichajes" (
	"id" serial PRIMARY KEY NOT NULL,
	"empleado_id" integer NOT NULL,
	"tipo" "tipo_marca" NOT NULL,
	"momento" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "fichajes" ADD CONSTRAINT "fichajes_empleado_id_empleados_id_fk" FOREIGN KEY ("empleado_id") REFERENCES "public"."empleados"("id") ON DELETE no action ON UPDATE no action;