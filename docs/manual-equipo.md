# Manual del equipo: trabajar en Puloy con Claude Code

Este manual explica cómo trabajamos en Puloy. Le pedimos los cambios a Claude Code en lenguaje natural, Claude edita el front y consulta la base de datos por MCP, y nosotros revisamos el resultado en el navegador antes de subirlo.

---

## 1. Lo que necesitas instalar (una sola vez)

| Herramienta           | Para qué                         | Cómo                                                                             |
| --------------------- | -------------------------------- | -------------------------------------------------------------------------------- |
| Git                   | Clonar y subir cambios           | https://git-scm.com                                                              |
| Node 24               | Correr el proyecto               | https://nodejs.org (versión 24)                                                  |
| pnpm                  | Gestor de paquetes del repo      | `npm install -g pnpm`                                                            |
| VS Code               | Editor                           | https://code.visualstudio.com                                                    |
| Claude Code           | El asistente que edita el código | Extensión «Claude Code» en VS Code, o `npm install -g @anthropic-ai/claude-code` |
| GitHub CLI (opcional) | Abrir PR desde la terminal       | https://cli.github.com, luego `gh auth login`                                    |

Necesitas una cuenta de Claude con plan Pro o Max (o una de equipo) para iniciar sesión en Claude Code.

## 2. Aceptar las invitaciones

1. **GitHub**: acepta la invitación a `jorgeluissanchez/puloy` (llega al correo o aparece en https://github.com/notifications).
2. **Supabase**: acepta la invitación al equipo (llega al correo). Al entrar en https://supabase.com/dashboard debes ver el proyecto **puloy**.

## 3. Clonar y arrancar

```bash
git clone https://github.com/jorgeluissanchez/puloy.git
cd puloy
pnpm install
pnpm dev
```

Abre http://localhost:3000. Por defecto el proyecto corre en **modo demo**: el backend es un Supabase simulado en memoria (MSW), así que no necesitas claves para empezar.

Cuentas del modo demo:

| Rol            | Usuario                                              | Contraseña    |
| -------------- | ---------------------------------------------------- | ------------- |
| Administración | `admin`                                              | `Admin2027!`  |
| Jurado         | `atorres`, `cmendoza`, `dospina`, `evargas`, `frios` | `Jurado2027!` |

Si reinicias el servidor, los datos vuelven a la semilla.

### Usar el Supabase real (solo si lo necesitas)

1. Copia `.env.example` a `.env.local`.
2. En el dashboard de Supabase › proyecto puloy › **Project Settings › API Keys**, copia la URL, la clave publicable (`sb_publishable_…`) y la secreta (`sb_secret_…`) en `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` y `SUPABASE_SECRET_KEY`.
3. Pon `NEXT_PUBLIC_DEMO=false` y vuelve a correr `pnpm dev`.

`.env.local` nunca se sube al repo y las claves no se pegan en chats ni en capturas.

## 4. Conectar Claude Code a Supabase (MCP)

Con el MCP, Claude puede leer las tablas, ver los logs, correr SQL y revisar las advertencias de seguridad del proyecto sin que tengas que copiar nada a mano.

El repo ya trae la configuración en `.mcp.json` (Supabase y Playwright), así que no hay que instalar nada. La primera vez que abras Claude Code en la carpeta, te preguntará si confías en esos servidores: acéptalos.

Después escribe `/mcp`, elige **supabase** y pulsa **Authenticate**. Se abre el navegador para que entres con tu cuenta de Supabase (la que invitamos). Vuelve a `/mcp` para comprobar que diga **connected**.

Para probarlo, pídele a Claude: «lista las tablas de Supabase».

### Playwright (ver la app en un navegador)

Viene en el mismo `.mcp.json` y no pide login. Con este MCP, Claude abre la app, hace clic y toma capturas para comprobar que un cambio se ve bien.

## 5. Cómo se trabaja con Claude

1. **Actualiza y crea tu rama**:
   ```bash
   git checkout main && git pull
   git checkout -b feat/nombre-corto
   ```
2. **Abre Claude Code** en la carpeta del repo (panel de Claude en VS Code, o `claude` en la terminal). Claude lee solo `CLAUDE.md` y `.claude/` (reglas, skills, agentes), así que ya conoce la arquitectura y las convenciones.
3. **Pide el cambio en español y con detalle.** Por ejemplo:
   - «En la pantalla de calificar del jurado, cambia el botón Enviar para que quede fijo abajo en el celular.»
   - «Agrega a la tabla de agrupaciones una columna con la categoría. Mira en Supabase qué columna la guarda.»
   - «Al publicar resultados sale un error 500. Revisa los logs de Supabase y arréglalo.»
     Si tienes una captura o un diseño, pégalo en el chat.
4. **Mira el resultado** en http://localhost:3000 (con `pnpm dev` corriendo, el navegador se recarga solo). Si algo no te gusta, díselo a Claude en el mismo chat.
5. **Verifica**: Claude corre `pnpm px check` (tipos, lint, límites, tamaño, formato y tests) antes de terminar. Si tocaste un flujo completo, pídele también `pnpm test:e2e`.
6. **Sube el cambio** cuando estés conforme. Claude no hace commit ni push si no se lo pides:
   - «Haz commit y abre un PR a main.»
   - Los commits siguen el formato `type(scope): descripción`, por ejemplo `feat(evaluacion): botón enviar fijo en celular`. El hook de lefthook lo valida.
7. **Revisión**: otra persona del equipo revisa el PR y el CI debe salir en verde antes de mergear.

## 6. Reglas del proyecto (Claude ya las sigue; tú también)

- Todo en **español**: textos de la UI, comentarios y mensajes.
- Archivos y carpetas en **kebab-case**.
- **El navegador nunca habla con Supabase**: el front llama a `/api/...` y es el servidor de Next el que consulta Supabase.
- **Nada de datos personales reales** en mocks, seeds, tests ni historias de Storybook.
- `src/shared/ui/**` no se edita a mano (solo con `pnpm dlx shadcn@latest add …`).
- Archivos de **300 líneas como máximo**.
- **TDD**: primero el test y después el código.

## 7. Cuidado con la base de datos

El MCP de Supabase trabaja sobre la **base real** del proyecto.

- **Leer** (listar tablas, consultar datos, ver logs) no tiene riesgo.
- **Cambiar el esquema** (tablas, columnas, funciones, RLS) se hace con una **migración** en `supabase/migrations/` dentro de un PR, junto con su test pgTAP y la réplica en el simulador. Nunca con SQL suelto en la base real.
- Antes de que Claude ejecute un `INSERT`, `UPDATE`, `DELETE` o una migración, lee lo que va a correr. Si tienes dudas, dile «no lo ejecutes, solo muéstrame el SQL».
- Si Claude pide permiso para algo que no entiendes, recházalo y pregunta en el grupo.

## 8. Comandos útiles

```bash
pnpm dev                  # app en modo demo (http://localhost:3000)
pnpm px check             # todo lo que corre el CI, resumido
pnpm test                 # tests unitarios y de componentes
pnpm test:e2e             # Playwright en celular, tablet y escritorio
pnpm storybook            # design system en http://localhost:6006
pnpm px new caso <modulo> <caso>   # esqueleto de un caso de uso con tests
```

## 9. Problemas frecuentes

| Problema                                                       | Solución                                                                                         |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `/mcp` muestra supabase como «failed» o «needs authentication» | Vuelve a autenticar desde `/mcp`. Comprueba que aceptaste la invitación de Supabase.             |
| Claude dice que no ve el proyecto de Supabase                  | Tu cuenta no está en el equipo: pide que te reenvíen la invitación.                              |
| `pnpm install` falla                                           | Revisa que tengas Node 24 (`node -v`).                                                           |
| El commit se rechaza                                           | El mensaje no sigue `type(scope): descripción`, o falló el lint. Pídele a Claude que lo arregle. |
| La app muestra datos que no esperabas                          | Revisa si estás en modo demo (`NEXT_PUBLIC_DEMO`) o en el Supabase real.                         |
