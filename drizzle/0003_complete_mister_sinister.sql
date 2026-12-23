CREATE TABLE "adicionales" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" varchar(80) NOT NULL,
	"precio_centavos" integer NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "detalle_adicionales" (
	"id" serial PRIMARY KEY NOT NULL,
	"detalle_id" integer NOT NULL,
	"adicional_id" integer,
	"nombre" varchar(80) NOT NULL,
	"precio_centavos" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "detalle_adicionales" ADD CONSTRAINT "detalle_adicionales_detalle_id_detalles_pedido_id_fk" FOREIGN KEY ("detalle_id") REFERENCES "public"."detalles_pedido"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detalle_adicionales" ADD CONSTRAINT "detalle_adicionales_adicional_id_adicionales_id_fk" FOREIGN KEY ("adicional_id") REFERENCES "public"."adicionales"("id") ON DELETE no action ON UPDATE no action;