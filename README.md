# Proyecto Final TechLab — API REST de Productos

Proyecto construido a partir de la preentrega de Node.js. La versión anterior ejecutaba comandos con `process.argv` y consultaba Fake Store API; esta versión levanta un servidor HTTP con Express y guarda productos en Firestore.

## 1. Requisitos

- Node.js 20 o superior (se recomienda 22 LTS compatible).
- VS Code.
- Proyecto de Firebase y Firestore.
- Cuenta de servicio de Firebase para el backend.

## 2. Instalar

1. Abrí esta carpeta en VS Code: **Archivo > Abrir carpeta**.
2. Abrí **Terminal > Nueva terminal**.
3. Ejecutá `npm install express cors body-parser dotenv firebase jsonwebtoken firebase-admin`.
4. Copiá `.env.example` a `.env` y completá todas las variables.
5. Colocá `serviceAccountKey.json` en la raíz de la carpeta (NUNCA subir a Git).
6. Ejecutá `npm run start`.

> Ya está creado `package.json` con `type: module` y `start`. Si comenzás de cero, `npm init -y` genera inicialmente el archivo.

## 3. Configurar Firebase

1. En https://console.firebase.google.com/, creá un proyecto.
2. Entrá a **Firestore Database > Crear base de datos** y elegí el modo de producción (cerrado por defecto).
3. Seleccioná la región deseada (la ubicación puede no modificarse después).
4. En **Datos**, creá la colección `products` y un primer documento con ID automático:
   - `title` (string): `Mouse inalámbrico`
   - `price` (number): `15000`
   - `category` (string): `tecnologia`
   - `stock` (number): `12`
5. En **Reglas**, publicá el contenido de `firestore.rules`. Solo la API del servidor, autenticada con Admin SDK, accederá a los datos. **El SDK Admin omite las reglas de Firestore**, por lo que la cuenta de servicio debe ser secreta y con permisos mínimos.
6. En **Configuración del proyecto > Cuentas de servicio**, generá una clave privada de la cuenta de servicio para **este ambiente de desarrollo** y guardala como `serviceAccountKey.json`, solo localmente. Si las políticas de tu organización lo permiten; en producción preferí credenciales administradas sin archivos de claves.
7. Copiá el ID de proyecto a `FIREBASE_PROJECT_ID` en `.env`.
8. Asegurate de tener habilitada la API de Cloud Firestore y los permisos de servicio necesarios.

> `firebase` está instalado porque lo pide la consigna; `firebase-admin` es una dependencia adicional para que la **API de Node.js** acceda a Firestore como backend privado sin abrir reglas de lectura o escritura pública. La conexión usa `firebase-admin` en `config/firebase.js`.

## 4. Variables de entorno

Ejemplo de `.env` (NO pegar claves reales en GitHub):

```dotenv
PORT=3000
CORS_ORIGIN=http://localhost:5173
JWT_SECRET=COLOCA_AQUI_UN_SECRETO_ALEATORIO_DE_32_O_MAS_CARACTERES
JWT_EXPIRES_IN=1h
ADMIN_EMAIL=admin@ejemplo.com
ADMIN_PASSWORD=tu_password_para_pruebas
FIREBASE_PROJECT_ID=tu-id-proyecto
GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json
```

Generá una clave JWT aleatoria mediante `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`.

El usuario admin en `.env` es un **login de demostración para el trabajo académico**. En producción usar Firebase Authentication, contraseñas con hash en un almacén de usuarios, o un proveedor de identidad; no usar contraseñas en texto plano.

## 5. Iniciar y probar

```bash
npm run start
```

Salida esperada: `API en http://localhost:3000`.

Las siguientes pruebas se hacen desde **Thunder Client** o **Postman**:

| Método | URL | Token | Resultado |
| --- | --- | --- | --- |
| GET | `http://localhost:3000/api/products` | No | Lista de productos (`200`) |
| GET | `http://localhost:3000/api/products/ID` | No | Producto (`200`) o error (`404`) |
| POST | `http://localhost:3000/auth/login` | No | Token (`200`), `400` o `401` |
| POST | `http://localhost:3000/api/products/create` | Sí | Producto creado (`201`) |
| PUT | `http://localhost:3000/api/products/ID` | Sí | Producto actualizado (`200`) |
| DELETE | `http://localhost:3000/api/products/ID` | Sí | Sin contenido (`204`) |

### 5.1. Login

`POST http://localhost:3000/auth/login`

Header `Content-Type: application/json`

```json
{ "email": "admin@ejemplo.com", "password": "tu_password_para_pruebas" }
```

Copiá el campo `token` de la respuesta. Para POST, PUT o DELETE agregá el header `Authorization: Bearer PEGAR_TOKEN_AQUI`.

### 5.2. Crear producto

`POST http://localhost:3000/api/products/create`

```json
{ "title": "Teclado mecánico", "price": 25000, "category": "tecnologia", "stock": 8 }
```

Copiá el `id` devuelto y usalo en las URLs de detalle, actualización y eliminación.

### 5.3. Actualizar producto

`PUT http://localhost:3000/api/products/ID`

```json
{ "price": 23000, "stock": 5 }
```

### 5.4. Casos de error para mostrar en el entregable

- URL inexistente: `GET /ruta-que-no-existe` → `404`.
- Producto inexistente: `GET /api/products/ID_INEXISTENTE` → `404`.
- Falta de token: `POST /api/products/create` → `401`.
- Token inválido o vencido → `401`.
- Token firmado válido pero sin `role: admin` → `403`.
- Body sin campos o con tipos incorrectos → `400` (con token válido).
- Servicio Firestore no disponible → `500` (no revelar credenciales).

**Nota:** El `403` tiene sentido si más adelante agregás usuarios con distintos roles. El login de demostración solo emite tokens `admin`, de modo que ese caso no se dispara con el usuario configurado.

## 6. Arquitectura

```text
Cliente / Thunder Client
  → routes (definen endpoints)
    → middlewares (verifican JWT y permisos)
      → controllers (solicitudes y respuestas HTTP)
        → services (validan y aplican lógica)
          → models (consultas Firestore)
            → config/firebase.js (conexión a Firestore)
```

| Carpeta | Responsabilidad |
| --- | --- |
| `routes` | Define URLs y métodos HTTP |
| `controllers` | Responde solicitudes |
| `services` | Contiene reglas de negocio |
| `models` | Lee y escribe datos |
| `middlewares` | Seguridad y manejo de errores |
| `config` | Conecta con servicios externos |
| `utils` | Reglas de validación y errores propios |
| `tests` | Pruebas unitarias |

## 7. Verificación local

```bash
npm test
```

## 8. Correspondencia con requisitos

1. `index.js`, `package.json`, ESModules y script `start`: sí.
2. Instalación de `express`, `cors`, `body-parser`, `dotenv`, `firebase`, `jsonwebtoken` y `firebase-admin`: comando provisto (requiere ejecutarlo).
3. Servidor Express, CORS, JSON, 404, `.env`: sí.
4. Rutas GET, GET por ID, POST create, DELETE, login: sí. Se sumó PUT para cumplir CRUD completo.
5. Capas controllers y services: sí.
6. Models y conexión a Firestore: código listo, falta crear y configurar **tu propio proyecto Firebase**.
7. JWT, autenticación, autorización y login: sí, con credenciales de ejemplo aptas para aprendizaje, no para producción.

## 9. Antes de producción real

Se deben implementar gestión segura de usuarios (Firebase Authentication o un IdP), secretos fuera de archivos locales, HTTPS, rate limiting de login, logging estructurado y pruebas integrales. Este entregable es una base académica, no una configuración endurecida para publicar tal cual.
