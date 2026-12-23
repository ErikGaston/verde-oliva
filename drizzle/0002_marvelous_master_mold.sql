ALTER TYPE "public"."estado_pedido" ADD VALUE 'en_camino' BEFORE 'entregado';--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "usuario_id" integer;--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "cancelado_por" integer;--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "listo_en" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "en_camino_en" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "entregado_en" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "cancelado_en" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_cancelado_por_usuarios_id_fk" FOREIGN KEY ("cancelado_por") REFERENCES "public"."usuarios"("id") ON DELETE no action ON UPDATE no action;