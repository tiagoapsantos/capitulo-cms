# Guia de alojamento (União Europeia)

Como pôr o Capítulo a funcionar num servidor na UE, com HTTPS, PostgreSQL e cópias de segurança.
Escrito para ser seguido passo a passo. **Estado:** o suporte a PostgreSQL está no código, mas ainda não foi
testado com uma base de dados real (o computador de desenvolvimento não tem PostgreSQL). Fazer o primeiro teste
num servidor de ensaio antes de usar com dados reais.

## 1. Escolher o alojamento

O site precisa de um servidor que corra **Node.js** (não serve um alojamento só de PHP).

| Opção | Onde | Notas |
|---|---|---|
| VPS pequena (2 vCPU, 4 GB RAM, 40 GB) | Hetzner (Alemanha/Finlândia), OVHcloud (França), Scaleway (França) | Barato (poucos euros/mês), controlo total; o guia abaixo usa esta opção |
| PostgreSQL gerido | Mesmos fornecedores | Cópias de segurança automáticas; custa mais |

Requisitos legais: centro de dados **na UE**, contrato de subcontratação (RGPD, art. 28.º) aceite no painel do
fornecedor, e o servidor registado no registo de atividades de tratamento.

## 2. Preparar o servidor (Ubuntu 24.04 LTS)

```bash
# Atualizações e firewall (só SSH, HTTP e HTTPS)
sudo apt update && sudo apt upgrade -y
sudo apt install -y ufw unattended-upgrades
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable

# Node.js 24 LTS e PostgreSQL 16
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs postgresql

# Utilizador próprio para a aplicação (sem permissões de administrador)
sudo adduser --system --group --home /srv/capitulo capitulo
```

Entrar por SSH só com chave (desligar a entrada por palavra-passe em `/etc/ssh/sshd_config`: `PasswordAuthentication no`).

## 3. Base de dados

```bash
sudo -u postgres createuser --pwprompt capitulo      # escolher uma palavra-passe longa
sudo -u postgres createdb --owner=capitulo capitulo
```

A base de dados só aceita ligações locais (é o comportamento normal do PostgreSQL no Ubuntu).

## 4. Instalar a aplicação

```bash
sudo -u capitulo git clone https://github.com/tiagoapsantos/capitulo-cms.git /srv/capitulo/app
cd /srv/capitulo/app
sudo -u capitulo npm ci
sudo -u capitulo cp .env.example .env
sudo -u capitulo nano .env
```

Preencher o `.env` (nunca vai para o Git):

```
DATABASE_URL=postgres://capitulo:A_PALAVRA_PASSE@localhost:5432/capitulo
PAYLOAD_SECRET=<gerar com: node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))">
SITE_URL=https://o-dominio.pt
NODE_ENV=production
```

Não preencher `SEED_ADMIN_*` em produção. O primeiro utilizador cria-se em `https://o-dominio.pt/admin`
(fica Administrador da plataforma).

Estrutura da base de dados: em desenvolvimento o Payload cria as tabelas sozinho; em produção usam-se migrações:

```bash
sudo -u capitulo npx payload migrate:create inicial   # fazer uma vez, no computador de desenvolvimento, e guardar no Git
sudo -u capitulo npx payload migrate                  # no servidor, depois de cada atualização
sudo -u capitulo npm run build
```

## 5. Manter a aplicação ligada (systemd)

`/etc/systemd/system/capitulo.service`:

```ini
[Unit]
Description=Capítulo
After=network.target postgresql.service

[Service]
User=capitulo
WorkingDirectory=/srv/capitulo/app
EnvironmentFile=/srv/capitulo/app/.env
ExecStart=/usr/bin/npm run start -- -p 3000 -H 127.0.0.1
Restart=always
NoNewPrivileges=true
ProtectSystem=full

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now capitulo
```

A aplicação só ouve em `127.0.0.1`: o acesso de fora passa sempre pelo Caddy (HTTPS).

## 6. HTTPS com o Caddy (certificados automáticos)

```bash
sudo apt install -y caddy
```

`/etc/caddy/Caddyfile`:

```
o-dominio.pt, www.o-dominio.pt {
  encode gzip
  reverse_proxy 127.0.0.1:3000
  request_body {
    max_size 12MB
  }
}
```

```bash
sudo systemctl reload caddy
```

No fornecedor do domínio, apontar o registo A (e AAAA) para o endereço do servidor. Cada confraria com domínio
próprio entra também no Caddyfile.

## 7. Cópias de segurança

O que guardar: a **base de dados** e a pasta **`ficheiros/`** (imagens e PDF enviados no painel).

`/srv/capitulo/copia.sh`:

```bash
#!/bin/sh
set -e
DATA=$(date +%F)
mkdir -p /srv/capitulo/copias
pg_dump -U capitulo -h localhost capitulo | gzip > /srv/capitulo/copias/bd-$DATA.sql.gz
tar -czf /srv/capitulo/copias/ficheiros-$DATA.tar.gz -C /srv/capitulo/app ficheiros
find /srv/capitulo/copias -mtime +30 -delete   # guardar 30 dias
```

Agendar todos os dias às 3h (`crontab -e` do utilizador `capitulo`): `0 3 * * * /srv/capitulo/copia.sh`.
A palavra-passe da base de dados vai num ficheiro `~/.pgpass` (permissões `600`).

**Guardar também uma cópia fora do servidor** (outro fornecedor na UE, por exemplo um armazenamento de objetos),
cifrada. Testar a reposição pelo menos uma vez por trimestre:

```bash
gunzip -c bd-AAAA-MM-DD.sql.gz | psql -U capitulo -h localhost capitulo_teste
```

## 8. Atualizar

```bash
cd /srv/capitulo/app
sudo -u capitulo git pull
sudo -u capitulo npm ci
sudo -u capitulo npx payload migrate
sudo -u capitulo npm run build
sudo systemctl restart capitulo
```

Fazer sempre uma cópia de segurança antes.

## 9. Lista de verificação antes de abrir ao público

- [ ] Servidor e cópias na UE; contrato de subcontratação aceite.
- [ ] `NODE_ENV=production`, `SITE_URL` com `https://`, `PAYLOAD_SECRET` novo e longo.
- [ ] HTTPS a funcionar e HSTS ativo (cabeçalho `Strict-Transport-Security`).
- [ ] Entrada SSH só por chave; firewall ligada; atualizações automáticas de segurança.
- [ ] `npm run verificar:regras` e `npm run testar:acessibilidade` a passar (num ambiente de ensaio).
- [ ] Cópias de segurança agendadas e uma reposição testada.
- [ ] Política de privacidade e declaração de acessibilidade revistas por cada organização.
- [ ] Contas do painel com palavras-passe fortes; retirar contas de teste.
