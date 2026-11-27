# Capítulo

[![Verificações](https://github.com/tiagoapsantos/capitulo-cms/actions/workflows/verificacoes.yml/badge.svg)](https://github.com/tiagoapsantos/capitulo-cms/actions/workflows/verificacoes.yml)

**Português** · [English](README.en.md)

Plataforma de sites para **confrarias gastronómicas** e a sua **federação**: cada organização tem o seu site,
todas geridas num só painel (CMS) muito simples, pensado para quem não é técnico.
Projeto pessoal de portefólio de Tiago Santos. Todos os conteúdos de exemplo são fictícios.

Guia de instalação em produção (UE): [`docs/ALOJAMENTO.md`](docs/ALOJAMENTO.md).

- **Demonstração (estática, sem painel):** https://tiagoapsantos.github.io/capitulo-demo/
- **Estudo de caso:** https://tiagoapsantos.github.io/projects/capitulo/

![Painel: entrar, Início, marcar um evento e vê-lo no site](mockups/painel-demo.gif)

## Tecnologia

- [Next.js](https://nextjs.org) (site) + [Payload CMS](https://payloadcms.com) (painel em `/admin`), licença MIT
- Plugin oficial multi-cliente do Payload (cada organização = um "inquilino")
- SQLite em desenvolvimento; PostgreSQL em produção (alojamento na UE)

## Arrancar (Windows, PowerShell)

Requisitos: Node.js 24 LTS ou mais recente, npm.

```powershell
npm ci
copy .env.example .env
# Preencher PAYLOAD_SECRET no .env com um valor longo e aleatório:
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
mkdir dados
npm run dev
```

- Site: http://localhost:3000
- Painel: http://localhost:3000/admin (o primeiro utilizador criado fica Administrador da plataforma)

Outros comandos (com o servidor parado):

```powershell
npm run admin:criar        # conta de administrador de teste local (SEED_ADMIN_* no .env)
npm run verificar:regras   # verifica as regras de acesso (rascunhos, perfis, organizações)
npm run exemplos           # federação e 3 confrarias fictícias para ver o site preenchido
npm run generate:types     # depois de mudar coleções
```

Com o servidor a correr (porta 3100):

```powershell
npm run testar:acessibilidade   # WCAG 2.1 A/AA com axe-core em 20 páginas públicas (usa o Microsoft Edge)
node mockups/gerar.mjs          # volta a gerar os mockups do portefólio
node mockups/gerar-gif.mjs      # volta a gerar o GIF do painel (SITE_URL=http://localhost:3100 no servidor)
```

Notas:
- O npm 11 bloqueia scripts de instalação; o `package.json` já autoriza o `esbuild` (`allowScripts`).
- A base de dados (`dados/`), os ficheiros enviados (`ficheiros/`) e o `.env` nunca vão para o Git.
- Depois de um `npm run build`, se o `npm run dev` der erros, apagar a pasta `.next`.
- Alojamento em produção (UE, PostgreSQL, HTTPS, cópias de segurança): [`docs/ALOJAMENTO.md`](docs/ALOJAMENTO.md).

## Estrutura

| Caminho | O quê |
|---|---|
| `src/payload.config.ts` | Configuração do CMS (coleções, idioma, base de dados, multi-cliente) |
| `src/collections/` | Coleções: Organizações, Utilizadores, Ficheiros e conteúdos (`conteudos.ts`) |
| `src/i18n/pt-pt.ts` | Painel em português de Portugal |
| `src/componentes/` | Componentes do site e do painel |
| `src/scripts/` | Conta de teste, exemplos fictícios, verificação das regras |
| `docs/ALOJAMENTO.md` | Guia de instalação num servidor na UE |
| `src/access/perfis.ts` | Perfis do painel e regras de acesso |
| `src/app/(frontend)/` | Site público |
| `src/app/(payload)/` | Painel (gerado pelo Payload) |
| `tests/` | Testes (Vitest e Playwright) |

## Perfis

Administrador da plataforma · Gestor da federação · Gestor de confraria · Editor.

## Verificações automáticas

Em cada envio para o GitHub, o [GitHub Actions](.github/workflows/verificacoes.yml) verifica os tipos (TypeScript),
as 16 regras de acesso, a compilação de produção e a acessibilidade WCAG 2.1 A/AA das páginas públicas,
numa base de dados nova com os conteúdos de exemplo.

## Segurança (resumo)

Só gestores têm conta (o site público não tem contas nem formulários). Bloqueio após 5 tentativas falhadas,
sessão de 8 horas, cookies `SameSite=Strict`, segredos no `.env`, ficheiros só imagens e PDF (sem SVG), até 10 MB.
Cabeçalhos de segurança (nosniff, Referrer-Policy, frame-ancestors, Permissions-Policy, HSTS em produção), proteção
CSRF/CORS com o endereço do site, GraphQL desligado. Regras de acesso entre confrarias verificadas por
`npm run verificar:regras` (16 verificações).

## Portefólio

![Página inicial de uma confraria](mockups/mockup-site.png)

![Início do painel de gestão](mockups/mockup-cms.png)

Os mockups são gerados a partir das páginas reais com `node mockups/gerar.mjs` (servidor a correr na porta 3100,
exemplos criados com `npm run exemplos`). Fotografias de exemplo: Unsplash, ver `exemplos/imagens/CREDITOS.md`.

## Licença

Todos os direitos reservados: o código está visível para consulta (portefólio), mas não pode ser reutilizado sem
autorização. Ver [`LICENSE`](LICENSE).
