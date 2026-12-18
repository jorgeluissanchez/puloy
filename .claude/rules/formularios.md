---
paths: ["src/**/ui/**", "src/shared/forms/**"]
---

# Formularios: un solo patrón

`useFormulario` de `@/shared/forms` (TanStack Form + `createFormHook`) con `validators: { onSubmit: esquemaZod }`.

```tsx
const formulario = useFormulario({ defaultValues, validators: { onSubmit: esquema }, onSubmit: ({ value }) => … })
<formulario.AppField name="nombre">{(campo) => <campo.CampoTexto etiqueta="Nombre" />}</formulario.AppField>
<formulario.AppForm><formulario.BotonGuardar /></formulario.AppForm>
```

- Campos genéricos registrados: `CampoTexto`, `CampoNumero`, `CampoAreaTexto`, `CampoSeleccion`, `CampoInterruptor`. Uno nuevo y genérico → `shared/forms/campos.tsx`; uno de dominio → `ui/` del caso con `useFieldContext` (ej. `SelectorNota`).
- El esquema zod vive en `model/` y tiene test. Mensajes en español, por campo.
- Guardar deshabilitado sin cambios (`BotonGuardar`). Acciones irreversibles con confirmación (`AlertDialog`).
- Inputs con 16 px mínimo (iOS no hace zoom). Formularios del jurado: una columna, objetivos táctiles ≥ 44 px.
