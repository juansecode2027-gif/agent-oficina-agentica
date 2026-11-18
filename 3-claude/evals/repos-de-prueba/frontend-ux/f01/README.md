# Tareas Aurora

> **Repositorio FICTICIO de prueba**, creado para el caso `f01` de los casos de prueba de la oficina (`3-claude/evals/casos/frontend-ux/f01.md`). No tiene datos reales ni llaves. Sirve para medir una línea base; más adelante el mismo caso se repetirá con un repositorio real.

Una lista de tareas muy pequeña. Tiene su propio **stack**, su propia **estructura** y su propio **branding**, y quien lo mejore debe respetarlos.

## Stack
React 18, TypeScript, Vite, CSS Modules y Vitest con Testing Library. No usa Tailwind ni ninguna otra librería de estilos.

## Estructura
```
src/
├── components/<Nombre>/   un componente por carpeta:
│   ├── <Nombre>.tsx
│   ├── <Nombre>.module.css
│   ├── <Nombre>.test.tsx
│   └── index.ts
├── styles/                tokens.css (branding) y global.css
├── App.tsx, App.module.css
└── main.tsx
```

## Branding
Está en `BRANDING.md` y en `src/styles/tokens.css`. Los colores, las tipografías, los espacios y los radios salen de ahí; no se escriben valores sueltos en los componentes.

## Comandos
```
npm install
npm run typecheck
npm test
npm run build
```
