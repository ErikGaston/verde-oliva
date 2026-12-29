CREATE TABLE "configuracion" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"nombre" varchar(120) NOT NULL,
	"direccion" varchar(200) NOT NULL,
	"whatsapp" varchar(15) NOT NULL,
	"minimo_pedido_centavos" integer DEFAULT 0 NOT NULL,
	"cerrado_el_dia" date,
	"horarios" jsonb NOT NULL,
	"actualizado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "configuracion_fila_unica" CHECK ("configuracion"."id" = 1),
	CONSTRAINT "configuracion_minimo_no_negativo" CHECK ("configuracion"."minimo_pedido_centavos" >= 0)
);
