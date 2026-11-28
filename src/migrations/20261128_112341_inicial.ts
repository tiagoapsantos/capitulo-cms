import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`noticias\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`organizacao_id\` integer,
  	\`titulo\` text,
  	\`resumo\` text,
  	\`imagem_id\` integer,
  	\`conteudo\` text,
  	\`data\` text,
  	\`endereco\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`imagem_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`noticias_organizacao_idx\` ON \`noticias\` (\`organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`noticias_imagem_idx\` ON \`noticias\` (\`imagem_id\`);`)
  await db.run(sql`CREATE INDEX \`noticias_endereco_idx\` ON \`noticias\` (\`endereco\`);`)
  await db.run(sql`CREATE INDEX \`noticias_updated_at_idx\` ON \`noticias\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`noticias_created_at_idx\` ON \`noticias\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`noticias__status_idx\` ON \`noticias\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_noticias_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_organizacao_id\` integer,
  	\`version_titulo\` text,
  	\`version_resumo\` text,
  	\`version_imagem_id\` integer,
  	\`version_conteudo\` text,
  	\`version_data\` text,
  	\`version_endereco\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`noticias\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_imagem_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_noticias_v_parent_idx\` ON \`_noticias_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_noticias_v_version_version_organizacao_idx\` ON \`_noticias_v\` (\`version_organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`_noticias_v_version_version_imagem_idx\` ON \`_noticias_v\` (\`version_imagem_id\`);`)
  await db.run(sql`CREATE INDEX \`_noticias_v_version_version_endereco_idx\` ON \`_noticias_v\` (\`version_endereco\`);`)
  await db.run(sql`CREATE INDEX \`_noticias_v_version_version_updated_at_idx\` ON \`_noticias_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_noticias_v_version_version_created_at_idx\` ON \`_noticias_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_noticias_v_version_version__status_idx\` ON \`_noticias_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_noticias_v_created_at_idx\` ON \`_noticias_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_noticias_v_updated_at_idx\` ON \`_noticias_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_noticias_v_latest_idx\` ON \`_noticias_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`eventos_programa\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`hora\` text,
  	\`descricao\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`eventos\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`eventos_programa_order_idx\` ON \`eventos_programa\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`eventos_programa_parent_id_idx\` ON \`eventos_programa\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`eventos\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`organizacao_id\` integer,
  	\`titulo\` text,
  	\`tipo\` text DEFAULT 'capitulo',
  	\`inicio\` text,
  	\`fim\` text,
  	\`local\` text,
  	\`localidade\` text,
  	\`mapa\` text,
  	\`imagem_id\` integer,
  	\`resumo\` text,
  	\`conteudo\` text,
  	\`partilhar_com_federacao\` integer DEFAULT true,
  	\`endereco\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`imagem_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`eventos_organizacao_idx\` ON \`eventos\` (\`organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`eventos_imagem_idx\` ON \`eventos\` (\`imagem_id\`);`)
  await db.run(sql`CREATE INDEX \`eventos_endereco_idx\` ON \`eventos\` (\`endereco\`);`)
  await db.run(sql`CREATE INDEX \`eventos_updated_at_idx\` ON \`eventos\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`eventos_created_at_idx\` ON \`eventos\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`eventos__status_idx\` ON \`eventos\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_eventos_v_version_programa\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`hora\` text,
  	\`descricao\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_eventos_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_eventos_v_version_programa_order_idx\` ON \`_eventos_v_version_programa\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_eventos_v_version_programa_parent_id_idx\` ON \`_eventos_v_version_programa\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_eventos_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_organizacao_id\` integer,
  	\`version_titulo\` text,
  	\`version_tipo\` text DEFAULT 'capitulo',
  	\`version_inicio\` text,
  	\`version_fim\` text,
  	\`version_local\` text,
  	\`version_localidade\` text,
  	\`version_mapa\` text,
  	\`version_imagem_id\` integer,
  	\`version_resumo\` text,
  	\`version_conteudo\` text,
  	\`version_partilhar_com_federacao\` integer DEFAULT true,
  	\`version_endereco\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`eventos\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_imagem_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_eventos_v_parent_idx\` ON \`_eventos_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_eventos_v_version_version_organizacao_idx\` ON \`_eventos_v\` (\`version_organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`_eventos_v_version_version_imagem_idx\` ON \`_eventos_v\` (\`version_imagem_id\`);`)
  await db.run(sql`CREATE INDEX \`_eventos_v_version_version_endereco_idx\` ON \`_eventos_v\` (\`version_endereco\`);`)
  await db.run(sql`CREATE INDEX \`_eventos_v_version_version_updated_at_idx\` ON \`_eventos_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_eventos_v_version_version_created_at_idx\` ON \`_eventos_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_eventos_v_version_version__status_idx\` ON \`_eventos_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_eventos_v_created_at_idx\` ON \`_eventos_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_eventos_v_updated_at_idx\` ON \`_eventos_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_eventos_v_latest_idx\` ON \`_eventos_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`paginas\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`organizacao_id\` integer,
  	\`titulo\` text,
  	\`entrada\` text,
  	\`imagem_id\` integer,
  	\`conteudo\` text,
  	\`endereco\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`imagem_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`paginas_organizacao_idx\` ON \`paginas\` (\`organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`paginas_imagem_idx\` ON \`paginas\` (\`imagem_id\`);`)
  await db.run(sql`CREATE INDEX \`paginas_endereco_idx\` ON \`paginas\` (\`endereco\`);`)
  await db.run(sql`CREATE INDEX \`paginas_updated_at_idx\` ON \`paginas\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`paginas_created_at_idx\` ON \`paginas\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`paginas__status_idx\` ON \`paginas\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_paginas_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_organizacao_id\` integer,
  	\`version_titulo\` text,
  	\`version_entrada\` text,
  	\`version_imagem_id\` integer,
  	\`version_conteudo\` text,
  	\`version_endereco\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`paginas\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_imagem_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_paginas_v_parent_idx\` ON \`_paginas_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_paginas_v_version_version_organizacao_idx\` ON \`_paginas_v\` (\`version_organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`_paginas_v_version_version_imagem_idx\` ON \`_paginas_v\` (\`version_imagem_id\`);`)
  await db.run(sql`CREATE INDEX \`_paginas_v_version_version_endereco_idx\` ON \`_paginas_v\` (\`version_endereco\`);`)
  await db.run(sql`CREATE INDEX \`_paginas_v_version_version_updated_at_idx\` ON \`_paginas_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_paginas_v_version_version_created_at_idx\` ON \`_paginas_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_paginas_v_version_version__status_idx\` ON \`_paginas_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_paginas_v_created_at_idx\` ON \`_paginas_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_paginas_v_updated_at_idx\` ON \`_paginas_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_paginas_v_latest_idx\` ON \`_paginas_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`produtos_caracteristicas\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`rotulo\` text,
  	\`valor\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`produtos\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`produtos_caracteristicas_order_idx\` ON \`produtos_caracteristicas\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`produtos_caracteristicas_parent_id_idx\` ON \`produtos_caracteristicas\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`produtos_onde_provar\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`nome\` text,
  	\`localidade\` text,
  	\`ligacao\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`produtos\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`produtos_onde_provar_order_idx\` ON \`produtos_onde_provar\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`produtos_onde_provar_parent_id_idx\` ON \`produtos_onde_provar\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`produtos\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`organizacao_id\` integer,
  	\`nome\` text,
  	\`resumo\` text,
  	\`imagem_id\` integer,
  	\`regiao\` text,
  	\`historia\` text,
  	\`endereco\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`imagem_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`produtos_organizacao_idx\` ON \`produtos\` (\`organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`produtos_imagem_idx\` ON \`produtos\` (\`imagem_id\`);`)
  await db.run(sql`CREATE INDEX \`produtos_endereco_idx\` ON \`produtos\` (\`endereco\`);`)
  await db.run(sql`CREATE INDEX \`produtos_updated_at_idx\` ON \`produtos\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`produtos_created_at_idx\` ON \`produtos\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`produtos__status_idx\` ON \`produtos\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_produtos_v_version_caracteristicas\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`rotulo\` text,
  	\`valor\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_produtos_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_produtos_v_version_caracteristicas_order_idx\` ON \`_produtos_v_version_caracteristicas\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_produtos_v_version_caracteristicas_parent_id_idx\` ON \`_produtos_v_version_caracteristicas\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_produtos_v_version_onde_provar\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`nome\` text,
  	\`localidade\` text,
  	\`ligacao\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_produtos_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_produtos_v_version_onde_provar_order_idx\` ON \`_produtos_v_version_onde_provar\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_produtos_v_version_onde_provar_parent_id_idx\` ON \`_produtos_v_version_onde_provar\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_produtos_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_organizacao_id\` integer,
  	\`version_nome\` text,
  	\`version_resumo\` text,
  	\`version_imagem_id\` integer,
  	\`version_regiao\` text,
  	\`version_historia\` text,
  	\`version_endereco\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`produtos\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_imagem_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_produtos_v_parent_idx\` ON \`_produtos_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_produtos_v_version_version_organizacao_idx\` ON \`_produtos_v\` (\`version_organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`_produtos_v_version_version_imagem_idx\` ON \`_produtos_v\` (\`version_imagem_id\`);`)
  await db.run(sql`CREATE INDEX \`_produtos_v_version_version_endereco_idx\` ON \`_produtos_v\` (\`version_endereco\`);`)
  await db.run(sql`CREATE INDEX \`_produtos_v_version_version_updated_at_idx\` ON \`_produtos_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_produtos_v_version_version_created_at_idx\` ON \`_produtos_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_produtos_v_version_version__status_idx\` ON \`_produtos_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_produtos_v_created_at_idx\` ON \`_produtos_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_produtos_v_updated_at_idx\` ON \`_produtos_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_produtos_v_latest_idx\` ON \`_produtos_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`receitas_ingredientes\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`quantidade\` text,
  	\`ingrediente\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`receitas\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`receitas_ingredientes_order_idx\` ON \`receitas_ingredientes\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`receitas_ingredientes_parent_id_idx\` ON \`receitas_ingredientes\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`receitas\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`organizacao_id\` integer,
  	\`titulo\` text,
  	\`imagem_id\` integer,
  	\`tempo\` text,
  	\`doses\` numeric,
  	\`produto_id\` integer,
  	\`preparacao\` text,
  	\`endereco\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`imagem_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`produto_id\`) REFERENCES \`produtos\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`receitas_organizacao_idx\` ON \`receitas\` (\`organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`receitas_imagem_idx\` ON \`receitas\` (\`imagem_id\`);`)
  await db.run(sql`CREATE INDEX \`receitas_produto_idx\` ON \`receitas\` (\`produto_id\`);`)
  await db.run(sql`CREATE INDEX \`receitas_endereco_idx\` ON \`receitas\` (\`endereco\`);`)
  await db.run(sql`CREATE INDEX \`receitas_updated_at_idx\` ON \`receitas\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`receitas_created_at_idx\` ON \`receitas\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`receitas__status_idx\` ON \`receitas\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_receitas_v_version_ingredientes\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`quantidade\` text,
  	\`ingrediente\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_receitas_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_receitas_v_version_ingredientes_order_idx\` ON \`_receitas_v_version_ingredientes\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_receitas_v_version_ingredientes_parent_id_idx\` ON \`_receitas_v_version_ingredientes\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_receitas_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_organizacao_id\` integer,
  	\`version_titulo\` text,
  	\`version_imagem_id\` integer,
  	\`version_tempo\` text,
  	\`version_doses\` numeric,
  	\`version_produto_id\` integer,
  	\`version_preparacao\` text,
  	\`version_endereco\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`receitas\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_imagem_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_produto_id\`) REFERENCES \`produtos\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_receitas_v_parent_idx\` ON \`_receitas_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_receitas_v_version_version_organizacao_idx\` ON \`_receitas_v\` (\`version_organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`_receitas_v_version_version_imagem_idx\` ON \`_receitas_v\` (\`version_imagem_id\`);`)
  await db.run(sql`CREATE INDEX \`_receitas_v_version_version_produto_idx\` ON \`_receitas_v\` (\`version_produto_id\`);`)
  await db.run(sql`CREATE INDEX \`_receitas_v_version_version_endereco_idx\` ON \`_receitas_v\` (\`version_endereco\`);`)
  await db.run(sql`CREATE INDEX \`_receitas_v_version_version_updated_at_idx\` ON \`_receitas_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_receitas_v_version_version_created_at_idx\` ON \`_receitas_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_receitas_v_version_version__status_idx\` ON \`_receitas_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_receitas_v_created_at_idx\` ON \`_receitas_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_receitas_v_updated_at_idx\` ON \`_receitas_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_receitas_v_latest_idx\` ON \`_receitas_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`galerias_fotografias\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`imagem_id\` integer,
  	\`legenda\` text,
  	FOREIGN KEY (\`imagem_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`galerias\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`galerias_fotografias_order_idx\` ON \`galerias_fotografias\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`galerias_fotografias_parent_id_idx\` ON \`galerias_fotografias\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`galerias_fotografias_imagem_idx\` ON \`galerias_fotografias\` (\`imagem_id\`);`)
  await db.run(sql`CREATE TABLE \`galerias\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`organizacao_id\` integer,
  	\`titulo\` text,
  	\`data\` text,
  	\`endereco\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`galerias_organizacao_idx\` ON \`galerias\` (\`organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`galerias_endereco_idx\` ON \`galerias\` (\`endereco\`);`)
  await db.run(sql`CREATE INDEX \`galerias_updated_at_idx\` ON \`galerias\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`galerias_created_at_idx\` ON \`galerias\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`galerias__status_idx\` ON \`galerias\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_galerias_v_version_fotografias\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`imagem_id\` integer,
  	\`legenda\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`imagem_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_galerias_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_galerias_v_version_fotografias_order_idx\` ON \`_galerias_v_version_fotografias\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_galerias_v_version_fotografias_parent_id_idx\` ON \`_galerias_v_version_fotografias\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_galerias_v_version_fotografias_imagem_idx\` ON \`_galerias_v_version_fotografias\` (\`imagem_id\`);`)
  await db.run(sql`CREATE TABLE \`_galerias_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_organizacao_id\` integer,
  	\`version_titulo\` text,
  	\`version_data\` text,
  	\`version_endereco\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`galerias\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_galerias_v_parent_idx\` ON \`_galerias_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_galerias_v_version_version_organizacao_idx\` ON \`_galerias_v\` (\`version_organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`_galerias_v_version_version_endereco_idx\` ON \`_galerias_v\` (\`version_endereco\`);`)
  await db.run(sql`CREATE INDEX \`_galerias_v_version_version_updated_at_idx\` ON \`_galerias_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_galerias_v_version_version_created_at_idx\` ON \`_galerias_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_galerias_v_version_version__status_idx\` ON \`_galerias_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_galerias_v_created_at_idx\` ON \`_galerias_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_galerias_v_updated_at_idx\` ON \`_galerias_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_galerias_v_latest_idx\` ON \`_galerias_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`cargos\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`organizacao_id\` integer,
  	\`orgao\` text NOT NULL,
  	\`cargo\` text NOT NULL,
  	\`nome\` text,
  	\`ordem\` numeric DEFAULT 0,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`cargos_organizacao_idx\` ON \`cargos\` (\`organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`cargos_updated_at_idx\` ON \`cargos\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`cargos_created_at_idx\` ON \`cargos\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`documentos\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`organizacao_id\` integer,
  	\`titulo\` text,
  	\`tipo\` text,
  	\`data\` text,
  	\`ficheiro_id\` integer,
  	\`descricao\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`ficheiro_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`documentos_organizacao_idx\` ON \`documentos\` (\`organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`documentos_ficheiro_idx\` ON \`documentos\` (\`ficheiro_id\`);`)
  await db.run(sql`CREATE INDEX \`documentos_updated_at_idx\` ON \`documentos\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`documentos_created_at_idx\` ON \`documentos\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`documentos__status_idx\` ON \`documentos\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_documentos_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_organizacao_id\` integer,
  	\`version_titulo\` text,
  	\`version_tipo\` text,
  	\`version_data\` text,
  	\`version_ficheiro_id\` integer,
  	\`version_descricao\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`documentos\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_ficheiro_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_documentos_v_parent_idx\` ON \`_documentos_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_documentos_v_version_version_organizacao_idx\` ON \`_documentos_v\` (\`version_organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`_documentos_v_version_version_ficheiro_idx\` ON \`_documentos_v\` (\`version_ficheiro_id\`);`)
  await db.run(sql`CREATE INDEX \`_documentos_v_version_version_updated_at_idx\` ON \`_documentos_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_documentos_v_version_version_created_at_idx\` ON \`_documentos_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_documentos_v_version_version__status_idx\` ON \`_documentos_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_documentos_v_created_at_idx\` ON \`_documentos_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_documentos_v_updated_at_idx\` ON \`_documentos_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_documentos_v_latest_idx\` ON \`_documentos_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`menus_itens\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`rotulo\` text NOT NULL,
  	\`destino\` text DEFAULT 'modulo' NOT NULL,
  	\`modulo\` text,
  	\`pagina_id\` integer,
  	\`url\` text,
  	FOREIGN KEY (\`pagina_id\`) REFERENCES \`paginas\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`menus\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`menus_itens_order_idx\` ON \`menus_itens\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`menus_itens_parent_id_idx\` ON \`menus_itens\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`menus_itens_pagina_idx\` ON \`menus_itens\` (\`pagina_id\`);`)
  await db.run(sql`CREATE TABLE \`menus\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`organizacao_id\` integer,
  	\`nome\` text DEFAULT 'Menu principal',
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`menus_organizacao_idx\` ON \`menus\` (\`organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`menus_updated_at_idx\` ON \`menus\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`menus_created_at_idx\` ON \`menus\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`ficheiros\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`organizacao_id\` integer,
  	\`alt\` text NOT NULL,
  	\`creditos\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`url\` text,
  	\`thumbnail_u_r_l\` text,
  	\`filename\` text,
  	\`mime_type\` text,
  	\`filesize\` numeric,
  	\`width\` numeric,
  	\`height\` numeric,
  	\`focal_x\` numeric,
  	\`focal_y\` numeric,
  	\`sizes_miniatura_url\` text,
  	\`sizes_miniatura_width\` numeric,
  	\`sizes_miniatura_height\` numeric,
  	\`sizes_miniatura_mime_type\` text,
  	\`sizes_miniatura_filesize\` numeric,
  	\`sizes_miniatura_filename\` text,
  	\`sizes_cartao_url\` text,
  	\`sizes_cartao_width\` numeric,
  	\`sizes_cartao_height\` numeric,
  	\`sizes_cartao_mime_type\` text,
  	\`sizes_cartao_filesize\` numeric,
  	\`sizes_cartao_filename\` text,
  	\`sizes_largo_url\` text,
  	\`sizes_largo_width\` numeric,
  	\`sizes_largo_height\` numeric,
  	\`sizes_largo_mime_type\` text,
  	\`sizes_largo_filesize\` numeric,
  	\`sizes_largo_filename\` text,
  	FOREIGN KEY (\`organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`ficheiros_organizacao_idx\` ON \`ficheiros\` (\`organizacao_id\`);`)
  await db.run(sql`CREATE INDEX \`ficheiros_updated_at_idx\` ON \`ficheiros\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`ficheiros_created_at_idx\` ON \`ficheiros\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`ficheiros_filename_idx\` ON \`ficheiros\` (\`filename\`);`)
  await db.run(sql`CREATE INDEX \`ficheiros_sizes_miniatura_sizes_miniatura_filename_idx\` ON \`ficheiros\` (\`sizes_miniatura_filename\`);`)
  await db.run(sql`CREATE INDEX \`ficheiros_sizes_cartao_sizes_cartao_filename_idx\` ON \`ficheiros\` (\`sizes_cartao_filename\`);`)
  await db.run(sql`CREATE INDEX \`ficheiros_sizes_largo_sizes_largo_filename_idx\` ON \`ficheiros\` (\`sizes_largo_filename\`);`)
  await db.run(sql`CREATE TABLE \`organizacoes_redes\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`rede\` text NOT NULL,
  	\`endereco\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`organizacoes_redes_order_idx\` ON \`organizacoes_redes\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`organizacoes_redes_parent_id_idx\` ON \`organizacoes_redes\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`organizacoes_modulos\` (
  	\`order\` integer NOT NULL,
  	\`parent_id\` integer NOT NULL,
  	\`value\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`organizacoes_modulos_order_idx\` ON \`organizacoes_modulos\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`organizacoes_modulos_parent_idx\` ON \`organizacoes_modulos\` (\`parent_id\`);`)
  await db.run(sql`CREATE TABLE \`organizacoes\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`nome\` text NOT NULL,
  	\`identificador\` text NOT NULL,
  	\`tipo\` text DEFAULT 'confraria' NOT NULL,
  	\`federacao_id\` integer,
  	\`dominio\` text,
  	\`emblema_id\` integer,
  	\`cor_principal\` text DEFAULT '#7A2E1F',
  	\`lema\` text,
  	\`mapa_x\` numeric,
  	\`mapa_y\` numeric,
  	\`email\` text,
  	\`telefone\` text,
  	\`morada\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`federacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`emblema_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`organizacoes_identificador_idx\` ON \`organizacoes\` (\`identificador\`);`)
  await db.run(sql`CREATE INDEX \`organizacoes_federacao_idx\` ON \`organizacoes\` (\`federacao_id\`);`)
  await db.run(sql`CREATE INDEX \`organizacoes_emblema_idx\` ON \`organizacoes\` (\`emblema_id\`);`)
  await db.run(sql`CREATE INDEX \`organizacoes_updated_at_idx\` ON \`organizacoes\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`organizacoes_created_at_idx\` ON \`organizacoes\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`utilizadores_organizacoes\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`organizacao_id\` integer NOT NULL,
  	FOREIGN KEY (\`organizacao_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`utilizadores\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`utilizadores_organizacoes_order_idx\` ON \`utilizadores_organizacoes\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`utilizadores_organizacoes_parent_id_idx\` ON \`utilizadores_organizacoes\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`utilizadores_organizacoes_organizacao_idx\` ON \`utilizadores_organizacoes\` (\`organizacao_id\`);`)
  await db.run(sql`CREATE TABLE \`utilizadores_sessions\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`created_at\` text,
  	\`expires_at\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`utilizadores\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`utilizadores_sessions_order_idx\` ON \`utilizadores_sessions\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`utilizadores_sessions_parent_id_idx\` ON \`utilizadores_sessions\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`utilizadores\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`nome\` text NOT NULL,
  	\`perfil\` text DEFAULT 'editor' NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`email\` text NOT NULL,
  	\`reset_password_token\` text,
  	\`reset_password_expiration\` text,
  	\`salt\` text,
  	\`hash\` text,
  	\`reset_password_requested_at\` text,
  	\`login_attempts\` numeric DEFAULT 0,
  	\`lock_until\` text
  );
  `)
  await db.run(sql`CREATE INDEX \`utilizadores_updated_at_idx\` ON \`utilizadores\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`utilizadores_created_at_idx\` ON \`utilizadores\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`utilizadores_email_idx\` ON \`utilizadores\` (\`email\`);`)
  await db.run(sql`CREATE TABLE \`payload_kv\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`key\` text NOT NULL,
  	\`data\` text NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`payload_kv_key_idx\` ON \`payload_kv\` (\`key\`);`)
  await db.run(sql`CREATE TABLE \`payload_locked_documents\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`global_slug\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_global_slug_idx\` ON \`payload_locked_documents\` (\`global_slug\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_updated_at_idx\` ON \`payload_locked_documents\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_created_at_idx\` ON \`payload_locked_documents\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`noticias_id\` integer,
  	\`eventos_id\` integer,
  	\`paginas_id\` integer,
  	\`produtos_id\` integer,
  	\`receitas_id\` integer,
  	\`galerias_id\` integer,
  	\`cargos_id\` integer,
  	\`documentos_id\` integer,
  	\`menus_id\` integer,
  	\`ficheiros_id\` integer,
  	\`organizacoes_id\` integer,
  	\`utilizadores_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`noticias_id\`) REFERENCES \`noticias\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`eventos_id\`) REFERENCES \`eventos\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`paginas_id\`) REFERENCES \`paginas\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`produtos_id\`) REFERENCES \`produtos\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`receitas_id\`) REFERENCES \`receitas\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`galerias_id\`) REFERENCES \`galerias\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`cargos_id\`) REFERENCES \`cargos\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`documentos_id\`) REFERENCES \`documentos\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`menus_id\`) REFERENCES \`menus\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`ficheiros_id\`) REFERENCES \`ficheiros\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`organizacoes_id\`) REFERENCES \`organizacoes\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`utilizadores_id\`) REFERENCES \`utilizadores\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_noticias_id_idx\` ON \`payload_locked_documents_rels\` (\`noticias_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_eventos_id_idx\` ON \`payload_locked_documents_rels\` (\`eventos_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_paginas_id_idx\` ON \`payload_locked_documents_rels\` (\`paginas_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_produtos_id_idx\` ON \`payload_locked_documents_rels\` (\`produtos_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_receitas_id_idx\` ON \`payload_locked_documents_rels\` (\`receitas_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_galerias_id_idx\` ON \`payload_locked_documents_rels\` (\`galerias_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_cargos_id_idx\` ON \`payload_locked_documents_rels\` (\`cargos_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_documentos_id_idx\` ON \`payload_locked_documents_rels\` (\`documentos_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_menus_id_idx\` ON \`payload_locked_documents_rels\` (\`menus_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_ficheiros_id_idx\` ON \`payload_locked_documents_rels\` (\`ficheiros_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_organizacoes_id_idx\` ON \`payload_locked_documents_rels\` (\`organizacoes_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_utilizadores_id_idx\` ON \`payload_locked_documents_rels\` (\`utilizadores_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_preferences\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`key\` text,
  	\`value\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_preferences_key_idx\` ON \`payload_preferences\` (\`key\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_updated_at_idx\` ON \`payload_preferences\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_created_at_idx\` ON \`payload_preferences\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_preferences_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`utilizadores_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_preferences\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`utilizadores_id\`) REFERENCES \`utilizadores\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_order_idx\` ON \`payload_preferences_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_parent_idx\` ON \`payload_preferences_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_path_idx\` ON \`payload_preferences_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_utilizadores_id_idx\` ON \`payload_preferences_rels\` (\`utilizadores_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_migrations\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`batch\` numeric,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_migrations_updated_at_idx\` ON \`payload_migrations\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_migrations_created_at_idx\` ON \`payload_migrations\` (\`created_at\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`noticias\`;`)
  await db.run(sql`DROP TABLE \`_noticias_v\`;`)
  await db.run(sql`DROP TABLE \`eventos_programa\`;`)
  await db.run(sql`DROP TABLE \`eventos\`;`)
  await db.run(sql`DROP TABLE \`_eventos_v_version_programa\`;`)
  await db.run(sql`DROP TABLE \`_eventos_v\`;`)
  await db.run(sql`DROP TABLE \`paginas\`;`)
  await db.run(sql`DROP TABLE \`_paginas_v\`;`)
  await db.run(sql`DROP TABLE \`produtos_caracteristicas\`;`)
  await db.run(sql`DROP TABLE \`produtos_onde_provar\`;`)
  await db.run(sql`DROP TABLE \`produtos\`;`)
  await db.run(sql`DROP TABLE \`_produtos_v_version_caracteristicas\`;`)
  await db.run(sql`DROP TABLE \`_produtos_v_version_onde_provar\`;`)
  await db.run(sql`DROP TABLE \`_produtos_v\`;`)
  await db.run(sql`DROP TABLE \`receitas_ingredientes\`;`)
  await db.run(sql`DROP TABLE \`receitas\`;`)
  await db.run(sql`DROP TABLE \`_receitas_v_version_ingredientes\`;`)
  await db.run(sql`DROP TABLE \`_receitas_v\`;`)
  await db.run(sql`DROP TABLE \`galerias_fotografias\`;`)
  await db.run(sql`DROP TABLE \`galerias\`;`)
  await db.run(sql`DROP TABLE \`_galerias_v_version_fotografias\`;`)
  await db.run(sql`DROP TABLE \`_galerias_v\`;`)
  await db.run(sql`DROP TABLE \`cargos\`;`)
  await db.run(sql`DROP TABLE \`documentos\`;`)
  await db.run(sql`DROP TABLE \`_documentos_v\`;`)
  await db.run(sql`DROP TABLE \`menus_itens\`;`)
  await db.run(sql`DROP TABLE \`menus\`;`)
  await db.run(sql`DROP TABLE \`ficheiros\`;`)
  await db.run(sql`DROP TABLE \`organizacoes_redes\`;`)
  await db.run(sql`DROP TABLE \`organizacoes_modulos\`;`)
  await db.run(sql`DROP TABLE \`organizacoes\`;`)
  await db.run(sql`DROP TABLE \`utilizadores_organizacoes\`;`)
  await db.run(sql`DROP TABLE \`utilizadores_sessions\`;`)
  await db.run(sql`DROP TABLE \`utilizadores\`;`)
  await db.run(sql`DROP TABLE \`payload_kv\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_preferences\`;`)
  await db.run(sql`DROP TABLE \`payload_preferences_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_migrations\`;`)
}
