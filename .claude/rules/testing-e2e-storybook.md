---
paths: ["e2e/**", "**/*.stories.tsx", ".storybook/**", "playwright.config.ts"]
---

# e2e y Storybook

- Playwright corre `pnpm build && pnpm start -p 3100` con `NEXT_PUBLIC_DEMO=true` y 3 proyectos: celular (Pixel 7), tablet (820×1180), escritorio (1440×900). Un worker; `reiniciarSimulador(page)` en cada test.
- Selectores por rol y nombre accesible (`getByRole`, `getByLabel`). Nada de clases ni `data-testid` salvo último recurso.
- Un spec por flujo principal (acceso, calificar, anular, configurar evento, jurados, ranking/reportes).
- Storybook (`@storybook/nextjs-vite`): stories del design system (`shared/`) y de los `ui/` presentacionales con props; sin red. `pnpm test:storybook` corre las stories como tests en Chromium (con a11y en modo error).
