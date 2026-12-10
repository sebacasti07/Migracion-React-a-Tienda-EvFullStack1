# Contexto obligatorio del frontend

Este archivo describe el frontend que debes respetar al editar, explicar o crear código.
Antes de cambiar algo, identifica la capa afectada y conserva los patrones existentes.

## Proyecto y comandos

- Aplicación React 19 creada con Vite 8.
- JavaScript con JSX; no convertir el proyecto a TypeScript salvo que se solicite explícitamente.
- Dependencias principales: React Router DOM 7, Axios, Bootstrap 5.3 y Vitest.
- Entradas principales: `src/main.jsx`, `src/App.jsx` y `src/index.css`.
- Ejecutar desde la raíz:
  - Desarrollo: `npm run dev`
  - Desarrollo contra EC2: `npm run dev:ec2`
  - Pruebas: `npm run test:run`
  - Pruebas de navegador: `npm run test:browser`
  - Pruebas Vitest watch: `npm test`
  - Lint: `npm run lint`
  - Build: `npm run build`
- Después de cambios de UI o comportamiento, ejecutar al menos el lint y las pruebas relacionadas.
- Usar rutas Windows con `\` en herramientas de PowerShell y documentación local.

## Arquitectura de frontend

- `src/main.jsx` monta `StrictMode`, `AuthProvider` y `App`.
- `src/App.jsx` contiene el router, el estado global de carrito y la composición de páginas.
- `src/context/AuthContext.jsx` administra autenticación, usuario, rol, permisos, renovación de sesión y sincronización entre pestañas.
- `src/hooks/useCatalogo.js` carga productos y categorías desde el backend y expone `recargar`.
- `src/api/cliente.js` contiene el cliente Axios y los interceptores JWT.
- `src/api/servicios.js` agrupa las llamadas al backend por recurso.
- `src/utils/` contiene almacenamiento, carrito, sesión, formatos, validaciones, permisos y reglas auxiliares.
- `src/components/` contiene componentes compartidos y el panel administrativo.
- `src/pages/` contiene las vistas asociadas a rutas.
- `src/data/` contiene datos locales para blogs y contenido editable del sitio.

No duplicar lógica de autenticación, permisos, almacenamiento o llamadas HTTP: reutilizar los hooks, contextos y utilidades existentes.

## Backend y persistencia

- La URL base predeterminada es `http://localhost:8080/api/v1`.
- Puede configurarse mediante `VITE_API_URL`.
- `src/api/cliente.js` agrega `Authorization: Bearer <token>`.
- Ante un 401 con sesión disponible, intenta renovar una vez mediante `/auth/refresh` y repetir la petición.
- La sesión vive en `localStorage` bajo `sesionTienda`.
- La sesión contiene token de acceso, refresh token y usuario.
- El carrito vive en `localStorage`.
- Los artículos y el contenido de Blogs/Nosotros/Contacto se guardan localmente en el navegador.
- Los productos, categorías y órdenes provienen del backend.
- Mostrar errores legibles con `mensajeError` y estados de carga coherentes.

`permisos.js` define la seguridad visual por rol. Siempre validar también en el backend:
- `ADMIN`: acceso completo.
- `VENDEDOR`: ver resumen, productos y órdenes; no comprar ni modificar.
- `CLIENTE`: comprar y revisar sus propias compras.
- Nunca tratar el ocultamiento de un botón como autorización segura.

## Rutas principales

Rutas públicas:
- `/`: Inicio
- `/productos`
- `/productos/:id`
- `/categorias`
- `/ofertas`
- `/nosotros`
- `/blogs`
- `/blogs/:slug`
- `/login`
- `/registro`
- `/acceso-denegado`

Rutas protegidas:
- `/cambiar-password`
- `/mis-compras`: cliente y administrador
- `/carrito`: cliente y administrador
- `/checkout`: cliente y administrador
- `/compra-exitosa/:id`: cliente y administrador
- `/compra-fallida`: cliente y administrador
- `/admin`: administrador y vendedor

Usar `RutaProtegida` para nuevas rutas restringidas y declarar el rol requerido.

## Estado y flujo de compra

- `useCatalogo` obtiene productos y categorías.
- `App` mantiene el carrito y sincroniza sus cantidades con el stock/precio vigente del backend.
- Las operaciones principales son agregar, aumentar, disminuir, eliminar y vaciar.
- No permitir cantidades negativas ni superar el stock disponible.
- Flujo esperado: `/carrito` -> `/checkout` -> `POST /ordenes` -> `/compra-exitosa/:id` o `/compra-fallida`.
- Al completar una compra se debe vaciar el carrito y recargar el catálogo.

## Diseño visual

- Tema oscuro gamer con interfaz de tienda.
- Tipografías importadas desde Google Fonts:
  - `Orbitron`: títulos, botones de navegación y elementos destacados.
  - `Rajdhani`: cuerpo, formulario y texto general.
- Tamaño base del body: 18px.
- Bootstrap está instalado y `index.css` adapta sus variables a modo oscuro.
- `html` usa `zoom: 80%`; al modificar escalado o responsive, comprobar que no se rompan los media queries ni el contenido.
- Layout principal: header, navegación superior, `main.contenido-principal`, pie y botón fijo para volver arriba.

Paleta principal:
- Fondo principal: `#111111`
- Fondo elevado: `#1d1d1d`
- Superficies de tarjetas y controles: `#1c1c1c`, `#2b2b2b`, `#3a3a3a`
- Texto principal: `#f5f5f5`
- Texto secundario: `#b5b5b5` y `#d4d4d4`
- Borde neutro: `#444444`, `#555555`
- Naranja principal: `#f28c00`
- Naranja claro/hover: `#ffad1f`
- Amarillo destacado: `#ffd23f`
- Éxito: fondo `#1d5c35`, borde `#35b765`, texto `#d8ffe5`
- Peligro: `#8f2222`, `#d94343`, `#a92d2d`, texto peligro `#ff7777`
- Blanco puro: `#ffffff`
- Negro puro para overlays o detalles específicos: `#000000`

Convenciones visuales:
- Mantener contraste alto y tema oscuro.
- Usar bordes de 1px o 2px en naranja para tarjetas, formularios y superficies principales.
- Los botones principales usan naranja sobre texto oscuro.
- Los estados hover usan naranja claro `#ffad1f` o amarillo `#ffd23f`.
- Usar `Orbitron` para títulos y acciones; `Rajdhani` para texto largo y formularios.
- Mantener radios suaves según Bootstrap o los estilos actuales; no introducir otro sistema visual sin necesidad.
- Preservar responsividad en 640px y 900px.
- Añadir `aria-label`, estado `disabled`, foco visible y navegación por teclado en controles interactivos.
- No reemplazar el estilo existente por estilos inline si existe una clase o bloque CSS apropiado.

## Convenciones de código

- Componentes funcionales y Hooks.
- Separar vistas en `src/pages`, componentes reutilizables en `src/components` y lógica compartida en `src/utils`/`src/hooks`.
- Mantener nombres existentes en español y preservar la semántica de los datos.
- Usar JSX y el mismo estilo de imports que ya usa cada archivo.
- Validar errores de API y proteger contra datos vacíos o de carga.
- Mantener sincronización entre estado React, `localStorage` y datos vigentes del backend.
- No leer secretos ni agregar credenciales al código.
- Mantener compatibilidad con rutas SPA y navegadores modernos.
- Los cambios visuales deben conservar identidad gamer y no introducir una paleta o tipografía ajena.

## Panel administrativo

- `src/pages/Admin.jsx` cambia de pestaña según permisos.
- ADMIN puede administrar productos, categorías, órdenes, usuarios y contenido.
- VENDEDOR solo puede revisar resumen, productos y órdenes.
- Los componentes `src/components/admin/*` contienen las tablas, formularios y acciones del panel.
- Toda acción administrativa debe reflejar el permiso que la habilita y manejar errores del backend.

## Pruebas

- Vitest y Testing Library cubren componentes, utilidades y integración básica.
- Jasmine/Karma cubren utilidades y especificaciones adicionales.
- Colocar pruebas junto a la pieza que validan o dentro de `src/specs`.
- Antes de afirmar que una corrección está completa, ejecuta el comando de validación más pequeño que cubra el cambio y verifica el resultado real.
