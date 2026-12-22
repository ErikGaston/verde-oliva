CREATE TYPE "public"."forma_pago_pedido" AS ENUM('efectivo', 'transferencia', 'tarjeta');--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "forma_pago" "forma_pago_pedido" DEFAULT 'efectivo' NOT NULL;--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "paga_con_centavos" integer;--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "descuento_centavos" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "pedidos" ADD COLUMN "recargo_centavos" integer DEFAULT 0 NOT NULL;