# Casa de Gatos — Tareas y Compras Familiares

Aplicación web familiar liviana, pensada primero para celular y datos móviles, para llevar el registro de tareas del hogar y la lista de compras entre **Carlos**, **Kevin** y **Miauma**.

## Qué incluye

- **Tareas de la casa**: 5 tareas (*Ir a comprar comida*, *Ir a la tienda*, *Lavar los platos*, *Ayudar a traer las compras*, *Limpiar la casa*) con contadores separados por persona, dibujados como **palitos de pizarra** (grupos de 5) en SVG en línea, botón `+1` optimista con huellitas CSS y botón **Deshacer**.
- **Historial real y períodos**: cada `+1` se guarda como registro individual con fecha y hora en Postgres. Filtros para **Esta semana** (lunes a domingo), **Este mes** y **Total** en zona horaria `America/La_Paz`.
- **Vista Resumen**: comparativa visual de quién hizo qué por período y desglose por tarea.
- **Cosas que faltan en casa**: agregar productos con cantidad opcional, editar, borrar, marcar/desmarcar como comprado (guardando quién y cuándo), limpiar comprados con confirmación y un gato dormido cuando no hay pendientes.
- **Acceso con clave familiar**: validación de `FAMILY_PIN` en el servidor, cookie segura `HttpOnly` firmada con HMAC-SHA256, límite de intentos fallidos en base de datos y selector **"¿Quién eres?"** cambiable en cualquier momento.
- **PWA básica**: se puede agregar a la pantalla de inicio del celular con ícono de gato.

## Stack

- **Next.js (App Router)** + **TypeScript** + **Tailwind CSS**
- **Postgres en Neon**
- **Drizzle ORM** con migraciones SQL (`drizzle/`)
- **Despliegue en Vercel**

---

## Cómo ejecutar localmente

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Copia `.env.example` a `.env.local` y completa las 3 variables (nunca subas `.env.local` a Git; ya está en `.gitignore`):

```env
DATABASE_URL="postgresql://usuario:clave@ep-xxxx.aws.neon.tech/neondb?sslmode=require"
FAMILY_PIN="tu-clave-familiar"
AUTH_SECRET="texto-largo-y-aleatorio-de-al-menos-32-caracteres"
```

### 3. Aplicar las migraciones de la base de datos

```bash
npm run db:migrate
```

*(Si modificas el esquema en `src/db/schema.ts`, genera una nueva migración con `npm run db:generate` antes de ejecutar `npm run db:migrate`.)*

### 4. Iniciar la aplicación

Para desarrollo:

```bash
npm run dev
```

Para compilar y probar la versión de producción:

```bash
npm run build
npm run start
```

Abre `http://localhost:3000` en tu navegador.

---

## Cómo subir a GitHub y desplegar en Vercel

### Paso 1: Subir el proyecto a GitHub

1. Crea un repositorio nuevo (puede ser **Private**) en https://github.com/new llamado por ejemplo `casa-de-gatos`. No marques "Add a README".
2. En tu computadora, abre una terminal en la carpeta del proyecto y ejecuta:

```bash
git add .
git commit -m "Versión inicial de Casa de Gatos"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/casa-de-gatos.git
git push -u origin main
```

*(Comprueba que `.env.local` no aparezca en `git status` — Git lo ignora automáticamente).*

### Paso 2: Desplegar en Vercel

1. Entra a https://vercel.com → **Add New…** → **Project**.
2. Importa tu repositorio `casa-de-gatos` desde GitHub.
3. Si ya creaste tu base de datos Neon en **Vercel Storage**, conéctala al proyecto (o copia `DATABASE_URL` manualmente).
4. En **Environment Variables**, agrega las 3 variables:
   - `DATABASE_URL`: tu cadena de conexión de Neon.
   - `FAMILY_PIN`: la clave familiar que elegirán en casa.
   - `AUTH_SECRET`: una cadena aleatoria larga (mínimo 32 caracteres).
5. Haz clic en **Deploy**. En 1–2 minutos tendrás tu enlace `https://tu-app.vercel.app`.

### Paso 3: Agregar a la pantalla de inicio del celular

- **Android (Chrome)**: abre el enlace de Vercel → menú `⋮` → **Agregar a la pantalla principal** / **Instalar app**.
- **iPhone (Safari)**: abre el enlace de Vercel → botón **Compartir** → **Agregar a inicio**.
