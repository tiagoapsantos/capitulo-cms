# Guia de alojamento (União Europeia) — opção simples com SQLite

Como pôr o Capítulo a funcionar num servidor na UE, com HTTPS e cópias de segurança, **sem servidor de base de
dados**: a base de dados é um único ficheiro (SQLite). É a opção mais fácil de manter e chega para dezenas de
confrarias e poucos editores em simultâneo. Ver no fim quando compensa passar para PostgreSQL.

**Testado localmente a 28/11/2026:** migração numa base nova (o site arranca e o painel pede o primeiro
utilizador), cópia com `npm run copia:bd` e arranque do site a partir da cópia. Falta fazer o primeiro teste num
servidor real.

## 1. Escolher o alojamento

O site precisa de um servidor que corra **Node.js** e com **disco permanente** (a base de dados e as imagens
ficam no disco). Não serve um alojamento só de PHP, nem plataformas que apagam o disco a cada publicação (por
exemplo, Vercel).

| Opção | Onde | Notas |
|---|---|---|
| VPS pequena (2 vCPU, 4 GB RAM, 40 GB) | Hetzner (Alemanha/Finlândia), OVHcloud (França), Scaleway (França) | Poucos euros/mês; é a opção deste guia |
| Armazenamento de objetos (para as cópias fora do servidor) | Mesmos fornecedores, noutro centro de dados na UE | Cêntimos por mês para estes volumes |

Requisitos legais: centro de dados **na UE**, contrato de subcontratação (RGPD, art. 28.º) aceite no painel do
fornecedor, e o servidor no registo de atividades de tratamento.

## 2. Preparar o servidor (Ubuntu 24.04 LTS)

```bash
# Atualizações automáticas de segurança e firewall (só SSH, HTTP e HTTPS)
sudo apt update && sudo apt upgrade -y
sudo apt install -y ufw unattended-upgrades git
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable

# Node.js 24 LTS
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs

# Utilizador próprio para a aplicação (sem permissões de administrador)
sudo adduser --system --group --home /srv/capitulo capitulo
```

Entrar por SSH só com chave (em `/etc/ssh/sshd_config`: `PasswordAuthentication no`).

## 3. Instalar a aplicação

O código público está em https://github.com/tiagoapsantos/capitulo-cms (só leitura).

```bash
sudo -u capitulo git clone https://github.com/tiagoapsantos/capitulo-cms.git /srv/capitulo/app
cd /srv/capitulo/app
sudo -u capitulo mkdir -p /srv/capitulo/dados /srv/capitulo/copias
sudo -u capitulo npm ci
sudo -u capitulo cp .env.example .env && sudo -u capitulo chmod 600 .env
sudo -u capitulo nano .env
```

`.env` (nunca vai para o Git):

```
DATABASE_URL=file:/srv/capitulo/dados/capitulo.db
PAYLOAD_SECRET=<gerar com: node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))">
SITE_URL=https://o-dominio.pt
NODE_ENV=production
```

Não preencher `SEED_ADMIN_*` em produção nem correr `npm run exemplos`.

Criar as tabelas (migrações guardadas no Git, em `src/migrations`) e compilar:

```bash
sudo -u capitulo npm run migrar
sudo -u capitulo npm run build
```

O primeiro utilizador cria-se em `https://o-dominio.pt/admin` e fica Administrador da plataforma.

## 4. Manter a aplicação ligada (systemd)

`/etc/systemd/system/capitulo.service`:

```ini
[Unit]
Description=Capítulo
After=network.target

[Service]
User=capitulo
WorkingDirectory=/srv/capitulo/app
EnvironmentFile=/srv/capitulo/app/.env
ExecStart=/usr/bin/npm run start -- -p 3000 -H 127.0.0.1
Restart=always
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/srv/capitulo
PrivateTmp=true

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now capitulo
```

A aplicação só ouve em `127.0.0.1`: o acesso de fora passa sempre pelo Caddy (HTTPS).

## 5. HTTPS com o Caddy (certificados automáticos)

```bash
sudo apt install -y caddy
```

`/etc/caddy/Caddyfile`:

```
o-dominio.pt, www.o-dominio.pt {
  encode gzip
  reverse_proxy 127.0.0.1:3000
  header Strict-Transport-Security "max-age=31536000"
  request_body {
    max_size 12MB
  }
}
```

```bash
sudo systemctl reload caddy
```

No fornecedor do domínio, apontar o registo A (e AAAA) para o endereço do servidor.

## 6. Cópias de segurança

O que guardar: o **ficheiro da base de dados** e a pasta **`ficheiros/`** (imagens e PDF enviados no painel).

`/srv/capitulo/copia.sh` (dono `capitulo`, permissões `700`):

```bash
#!/bin/sh
set -e
cd /srv/capitulo/app
DATA=$(date +%F)
# Base de dados: cópia coerente mesmo com o site ligado
DATABASE_URL=file:/srv/capitulo/dados/capitulo.db node scripts/copia-bd.mjs /srv/capitulo/copias
# Imagens e PDF
tar -czf /srv/capitulo/copias/ficheiros-$DATA.tar.gz -C /srv/capitulo/app ficheiros
# Guardar 30 dias no servidor
find /srv/capitulo/copias -mtime +30 -delete
```

Tarefa diária (`sudo crontab -u capitulo -e`): `0 3 * * * /srv/capitulo/copia.sh`

**Cópia fora do servidor:** enviar a pasta `/srv/capitulo/copias` todos os dias, **cifrada**, para um armazenamento de
objetos noutro centro de dados na UE (por exemplo com `restic` ou `rclone` com cifra). Só assim uma avaria do
servidor não leva os dados.

**Repor (testar pelo menos uma vez por trimestre):**

```bash
sudo systemctl stop capitulo
cp /srv/capitulo/copias/bd-AAAA-MM-DD_HHMM.db /srv/capitulo/dados/capitulo.db
tar -xzf /srv/capitulo/copias/ficheiros-AAAA-MM-DD.tar.gz -C /srv/capitulo/app
sudo systemctl start capitulo
```

## 7. Atualizar

```bash
/srv/capitulo/copia.sh                        # cópia antes de mexer
cd /srv/capitulo/app
sudo -u capitulo git pull
sudo -u capitulo npm ci
sudo -u capitulo npm run migrar
sudo -u capitulo npm run build
sudo systemctl restart capitulo
```

Quando uma coleção muda no código, criar a migração no computador de desenvolvimento e guardá-la no Git:
`npx payload migrate:create descricao-curta`.

## 8. Lista de verificação antes de abrir ao público

- [ ] Servidor e cópias na UE; contrato de subcontratação aceite.
- [ ] `NODE_ENV=production`, `SITE_URL` com `https://`, `PAYLOAD_SECRET` novo e longo, `.env` com permissões `600`.
- [ ] HTTPS a funcionar e HSTS ativo.
- [ ] Entrada SSH só por chave; firewall ligada; atualizações automáticas de segurança.
- [ ] Cópias diárias agendadas, cópia fora do servidor cifrada e uma reposição testada.
- [ ] Política de privacidade e declaração de acessibilidade revistas por cada organização.
- [ ] Contas do painel com palavras-passe fortes; nenhuma conta de teste.

## 9. Quando passar para PostgreSQL

Só se for preciso correr a aplicação em mais de um servidor, ou se houver muitos editores a gravar ao mesmo tempo
(centenas de confrarias ativas). O código já aceita PostgreSQL (`DATABASE_URL=postgres://...`), mas as migrações são
diferentes: é preciso gerar migrações novas para PostgreSQL e passar os dados. Até lá, o SQLite é mais simples.
