# MediHub

MediHub es un MVP HealthTech para compras grupales de medicamentos y productos de salud. La app permite buscar productos, unirse a grupos de compra, gestionar recetas, comparar cotizaciones y revisar flujos demo para pacientes, farmacias y administradores.

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Supabase

## Configuracion local

1. Instala dependencias:

```bash
npm install
```

2. Crea tu archivo de variables locales:

```bash
cp .env.example .env.local
```

3. Completa las variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
```

Usa solo la anon/public key de Supabase. Nunca subas una `service_role`, `sb_secret_*` ni claves privadas.

4. Ejecuta el proyecto:

```bash
npm run dev
```

## Scripts

```bash
npm run dev
npm run build
npm run start
```

## Deploy en Vercel

En Vercel, configura estas variables en Project Settings > Environment Variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Luego usa el flujo normal de Vercel para proyectos Next.js. El build command es `npm run build`.

## Seguridad

Los archivos `.env` y `.env*.local` estan ignorados por Git. El repositorio solo incluye `.env.example` con nombres de variables y placeholders.
