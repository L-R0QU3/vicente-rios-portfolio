# Migración a Cloudflare (Workers + D1)

El sitio ya no usa Supabase ni Vercel. Ahora todo corre en **un solo Cloudflare Worker**:

| Antes | Ahora |
|---|---|
| Vercel (frontend) | Worker con *static assets* (`apps/web/dist`) |
| Express en Render/local (`apps/api`) | Hono en el Worker (`apps/worker/src`) |
| Supabase PostgreSQL | Cloudflare D1 (`vicente-rios-db`) |
| Supabase Auth | Login propio: tabla `admin_users` + JWT (7 días) |
| Supabase Storage | Tabla `media` en D1, servida en `/media/...` |

Frontend y API comparten dominio, así que no hay CORS y `VITE_API_URL` queda vacío.
`apps/api` (Express) ya no se usa; puedes borrarlo cuando confirmes que todo funciona.

---

## 1. Primer despliegue (PowerShell)

```powershell
Set-Location C:\Proyectos\vicente-rios-portfolio
pnpm install

Set-Location apps\worker
npx wrangler login                       # abre el navegador, autoriza tu cuenta nueva
npx wrangler d1 create vicente-rios-db   # copia el "database_id" que imprime
```

Abre `apps/worker/wrangler.jsonc` y reemplaza `REEMPLAZAR_CON_TU_DATABASE_ID` por ese id.

```powershell
pnpm db:migrate:remote      # crea las tablas en D1
pnpm db:seed:remote         # carga los datos exportados de Supabase
pnpm run deploy               # compila el frontend y publica el Worker
```

Genera y guarda el secreto de las sesiones (pega el valor cuando lo pida):

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
npx wrangler secret put JWT_SECRET
```

Crea el usuario administrador (pide correo y contraseña de mínimo 10 caracteres):

```powershell
pnpm admin:remote
```

Listo: el sitio queda en `https://vicente-rios-portfolio.<tu-subdominio>.workers.dev`
y el panel en `/admin/login`.

## 2. Desarrollo local

```powershell
Set-Location C:\Proyectos\vicente-rios-portfolio\apps\worker
Copy-Item .dev.vars.example .dev.vars    # define JWT_SECRET local
pnpm db:migrate:local
pnpm db:seed:local
pnpm admin:local
Set-Location ..\..
pnpm dev     # web en http://localhost:5173 + Worker en http://localhost:8787
```

## 3. Dominio propio (opcional)

Cloudflare → Workers & Pages → `vicente-rios-portfolio` → Settings → Domains & Routes → Add custom domain.

## 4. Después de verificar

- Pausar el proyecto de Supabase `vicente-rios-portfolio` (libera un cupo del plan gratis).
- Eliminar el proyecto en Vercel.
- Borrar `apps/api` y la carpeta `supabase/`.

## Límites del plan gratis que importan aquí

- D1: 10 bases por cuenta, 500 MB por base, 5 M lecturas y 100 mil escrituras de filas por día.
- Imágenes: máx. ~1,9 MB cada una (el panel las reduce a 1600 px antes de subirlas).
  Si el sitio crece en imágenes, conviene pasar a R2.
