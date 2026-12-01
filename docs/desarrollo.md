[Volver al índice](../README.md)

---

# Desarrollo

Cómo ejecutar el proyecto en local.

---

## Frontend

```text
npm install
npm start
```

La web local (`http://localhost:4200`) usa la API de producción; CORS lo permite.

---

## API

```text
cd api
npm install
npx wrangler dev
```

Para poner al día una base de datos desde el ordenador (opcional, el despliegue ya lo hace):

```text
set NEON_DATABASE_URL=postgresql://...
npm run db:migrate
```
