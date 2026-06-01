# MediHub

MediHub es un MVP HealthTech para coordinar compras grupales de medicamentos y productos de salud. La aplicacion conecta pacientes que necesitan el mismo producto con farmacias autorizadas, organiza la demanda por grupos y permite comparar cotizaciones antes de confirmar una compra.

## Objetivo del producto

Muchas personas compran medicamentos recurrentes o productos de cuidado todos los meses de forma individual. MediHub busca agrupar esa demanda para negociar mejores precios, dar visibilidad del ahorro estimado y mantener un flujo claro entre paciente, farmacia y administracion.

## Roles principales

- Paciente: busca productos, se une a grupos, carga recetas cuando corresponde y revisa el estado de su compra.
- Farmacia: recibe solicitudes, revisa recetas y envia cotizaciones para grupos activos.
- Administrador: monitorea grupos, usuarios, farmacias, cotizaciones y metricas demo del sistema.

## Funcionalidades incluidas

- Landing y panel de paciente.
- Busqueda de medicamentos y productos de salud.
- Grupos de compra con progreso, miembros, metas y ahorro estimado.
- Flujo de recetas y validacion manual.
- Panel de farmacia con solicitudes, recetas y cotizaciones.
- Panel administrativo con usuarios, farmacias, grupos y metricas.
- Datos demo para probar el flujo completo sin depender de usuarios reales.
- Integracion preparada para Supabase usando variables de entorno publicas seguras.

## Rutas principales

- `/` panel inicial y experiencia de paciente.
- `/buscar` resultados de busqueda.
- `/grupos` listado de grupos activos.
- `/grupos/[id]` detalle de grupo, miembros y cotizaciones.
- `/mi-compra` seguimiento de compras del usuario.
- `/login` acceso demo por rol.
- `/farmacia` panel de farmacia.
- `/farmacia/solicitudes` solicitudes de grupos.
- `/farmacia/recetas` revision de recetas.
- `/farmacia/cotizaciones` cotizaciones enviadas.
- `/admin` panel administrativo.
- `/admin/grupos` gestion de grupos.
- `/admin/usuarios` gestion de usuarios.
- `/admin/farmacias` gestion de farmacias.
- `/admin/demo` resumen demo.

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Supabase
- Vercel Analytics

## Configuracion local

Instala dependencias:

```bash
npm install
```

Crea un archivo local de entorno:

```bash
cp .env.example .env.local
```

Configura Supabase:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
```

Ejecuta el proyecto:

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

1. Importa este repositorio en Vercel.
2. Configura las variables de entorno en Project Settings > Environment Variables:

```bash
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
```

3. Usa `npm run build` como build command.
4. Publica desde la rama `main`.

## Seguridad operativa

- No subas `.env`, `.env.local` ni claves privadas. Ya estan ignoradas por Git.
- Usa solo publishable/anon keys de Supabase en variables `NEXT_PUBLIC_*`.
- Nunca uses `service_role`, `sb_secret_*` ni credenciales privadas en codigo frontend.
- Activa Row Level Security en todas las tablas expuestas de Supabase.
- Revisa politicas de acceso para los roles `anon` y `authenticated`.
- Protege los despliegues preview en Vercel antes de compartir enlaces.
- Corre `npm audit` antes de publicar cambios importantes.
- Mantén dependencias actualizadas y revisa alertas de GitHub Dependabot.

## Estado de vulnerabilidades

El proyecto usa un override de `postcss` para evitar una vulnerabilidad transitiva reportada por `npm audit` dentro de Next.js. Despues de instalar dependencias, `npm audit` debe quedar en cero vulnerabilidades conocidas.
