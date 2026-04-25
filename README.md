# rasta-discos

Plataforma de gestão e exibição de coleção pessoal de discos de vinil de reggae.

## Estrutura

```
rasta-discos/
├── apps/
│   ├── web/        # Site público — rasta.com.br
│   └── admin/      # CMS — admin.rasta.com.br
├── packages/
│   └── shared/     # Tipos TypeScript compartilhados
├── firestore.rules
├── storage.rules
└── firebase.json
```

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 14 (App Router) |
| Linguagem | TypeScript |
| Estilo | Tailwind CSS |
| Banco | Firebase Firestore |
| Auth | Firebase Authentication + TOTP (Google Authenticator) |
| Storage | Firebase Storage (imagens WebP) |
| Hospedagem | Vercel (dois projetos: web + admin) |
| i18n | next-intl (pt-BR / en) |
| Busca | Fuse.js |

---

## Setup — Passo a Passo

### 1. Clonar e instalar

```bash
git clone https://github.com/SEU_USER/rasta-discos.git
cd rasta-discos
npm install
```

### 2. Variáveis de ambiente

#### apps/admin/.env.local
```bash
cp apps/admin/.env.example apps/admin/.env.local
```

Preencha os valores (veja instruções de cada chave no `.env.example`).

Para gerar `NEXTAUTH_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Para gerar `TOTP_SECRET_ENCRYPTION_KEY` (exatamente 32 chars):
```bash
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

#### Firebase Admin SDK key
1. Firebase Console → Configurações do projeto → Contas de serviço
2. Clique em **Gerar nova chave privada** → baixe o JSON
3. Copie os campos para o `.env.local`:
   - `FIREBASE_ADMIN_PROJECT_ID` = `project_id`
   - `FIREBASE_ADMIN_CLIENT_EMAIL` = `client_email`
   - `FIREBASE_ADMIN_PRIVATE_KEY` = `private_key` (cole com as quebras `\n`)

#### apps/web/.env.local
```bash
cp apps/web/.env.example apps/web/.env.local
# Preencha com os mesmos valores NEXT_PUBLIC_ do Firebase
```

### 3. Criar usuário admin no Firebase

No Firebase Console → Authentication → Users → Add user:
- Email: seu email
- Senha: sua senha

Em seguida, no Firestore → coleção `adminUsers` → adicionar documento:
- **Document ID**: o UID do usuário criado (copie da aba Authentication)
- Campos:
  ```
  totpEnabled: false  (boolean)
  ```

### 4. Deploy das regras do Firestore e Storage

```bash
npm install -g firebase-tools
firebase login
firebase use rasta-prod   # ou rasta-stage
firebase deploy --only firestore:rules,storage
```

### 5. Rodar localmente

```bash
npm run dev
# web:   http://localhost:3000
# admin: http://localhost:3001
```

---

## Deploy na Vercel

### Projeto 1 — Site público (web)

1. Vercel Dashboard → **Add New Project** → selecione o repo `rasta-discos`
2. **Root Directory**: `apps/web`
3. **Framework**: Next.js
4. **Environment Variables**: copie o conteúdo de `apps/web/.env.example` e preencha
5. **Deploy**

### Projeto 2 — CMS Admin (admin)

1. Vercel Dashboard → **Add New Project** → mesmo repo
2. **Root Directory**: `apps/admin`
3. **Framework**: Next.js
4. **Environment Variables**: copie `apps/admin/.env.example` e preencha **todos** os campos
5. **Deploy**

### Domínios

No projeto **web** (Vercel):
- Settings → Domains → Add → `rasta.com.br` e `www.rasta.com.br`

No projeto **admin** (Vercel):
- Settings → Domains → Add → `admin.rasta.com.br`

### DNS no Registro.br

```
Tipo    Nome    Valor
A       @       76.76.21.21
CNAME   www     cname.vercel-dns.com
CNAME   admin   cname.vercel-dns.com
```

### Ambientes Stage

1. No projeto web da Vercel → Settings → Git → adicione branch `stage` com preview automático
2. Repita para o admin
3. Acesse os previews pela URL gerada pela Vercel (ex: `rasta-discos-git-stage-xxx.vercel.app`)

---

## Primeiro acesso ao CMS

1. Acesse `admin.rasta.com.br` (ou `localhost:3001`)
2. Entre com o email/senha criados no Firebase Authentication
3. Na tela de TOTP, escaneie o QR Code com o **Google Authenticator**
4. Insira o código de 6 dígitos para confirmar a configuração
5. A partir daí, o login sempre exigirá email + senha + código do Authenticator

---

## Configuração inicial recomendada

Após o primeiro login no CMS:

1. **Configurações** → defina a URL do WhatsApp, GA4 e textos do hero
2. **Categorias** → os filtros 12", 10", 7" já estão pré-configurados no site; use esta seção se quiser adicionar categorias extras
3. **Discos** → comece a cadastrar sua coleção

---

## Scripts úteis

```bash
npm run dev          # inicia web (3000) e admin (3001) em paralelo
npm run build        # build de todos os apps
npm run type-check   # checagem TypeScript em todos os apps
npm run lint         # ESLint em todos os apps
```
