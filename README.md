# Café LARAT · sitio web

Hecho con [Astro](https://astro.build).

```powershell
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/ lista para subir
```

## Dónde editar

- **Teléfono, correo, horario, menú, talleres, reseñas y preguntas:** `src/data/site.ts`
- **Colores y tipografía:** `src/styles/global.css`
- **Fotos:** `src/assets/fotos/` (originales de Instagram en `originales/`)
- **Dominio final:** variable `SITE_URL` o `astro.config.mjs`. Defínelo antes de compilar para publicar.

## Formularios

No hay servidor ni base de datos. Cada formulario valida los datos, arma el mensaje y lo abre en WhatsApp
(número en `contacto.whatsapp`), con correo y copiar como alternativa. La persona presiona enviar.
# cafe_larat
