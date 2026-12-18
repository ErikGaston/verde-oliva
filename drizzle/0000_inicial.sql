CREATE TYPE "public"."estado_pedido" AS ENUM('en_preparacion', 'listo', 'entregado', 'cancelado');--> statement-breakpoint
CREATE TYPE "public"."origen_pedido" AS ENUM('whatsapp', 'mostrador', 'telefono');--> statement-breakpoint
CREATE TYPE "public"."rol_usuario" AS ENUM('admin', 'operador');--> statement-breakpoint
CREATE TABLE "detalles_pedido" (
	"id" serial PRIMARY KEY NOT NULL,
	"pedido_id" integer NOT NULL,
	"producto_id" integer,
	"nombre_producto" varchar(120) NOT NULL,
	"cantidad" integer NOT NULL,
	"precio_unitario_centavos" integer NOT NULL,
	"subtotal_centavos" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pedidos" (
	"id" serial PRIMARY KEY NOT NULL,
	"estado" "estado_pedido" DEFAULT 'en_preparacion' NOT NULL,
	"origen" "origen_pedido" NOT NULL,
	"cliente_nombre" varchar(120),
	"cliente_telefono" varchar(40),
	"entrega_domicilio" boolean DEFAULT false NOT NULL,
	"direccion" text,
	"zona_envio_id" integer,
	"total_centavos" integer DEFAULT 0 NOT NULL,
	"notas" text,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "productos" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" varchar(120) NOT NULL,
	"descripcion" text,
	"categoria" varchar(60),
	"precio_centavos" integer NOT NULL,
	"disponible" boolean DEFAULT true NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" varchar(120) NOT NULL,
	"email" varchar(160) NOT NULL,
	"password_hash" text NOT NULL,
	"rol" "rol_usuario" DEFAULT 'operador' NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usuarios_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "zonas_envio" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" varchar(120) NOT NULL,
	"costo_envio_centavos" integer DEFAULT 0 NOT NULL,
	"activa" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
ALTER TABLE "detalles_pedido" ADD CONSTRAINT "detalles_pedido_pedido_id_pedidos_id_fk" FOREIGN KEY ("pedido_id") REFERENCES "public"."pedidos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detalles_pedido" ADD CONSTRAINT "detalles_pedido_producto_id_productos_id_fk" FOREIGN KEY ("producto_id") REFERENCES "public"."productos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_zona_envio_id_zonas_envio_id_fk" FOREIGN KEY ("zona_envio_id") REFERENCES "public"."zonas_envio"("id") ON DELETE no action ON UPDATE no action;