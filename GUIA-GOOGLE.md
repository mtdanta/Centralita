# Conectar la Centralita con Google

Esta guía se sigue **una sola vez** y lleva unos 15 minutos. Sirve para que tu app pueda leer y escribir en tu Google Calendar, tu Gmail, tus Google Tasks y una carpeta oculta de tu Drive (donde se guarda la copia que sincroniza tus dispositivos). Nadie más que tú tiene acceso: la app habla directamente con Google desde tu dispositivo.

> Hazlo desde el ordenador: la consola de Google Cloud es más cómoda en pantalla grande.

## 1. Crear el proyecto

1. Entra en <https://console.cloud.google.com> con tu cuenta de Gmail.
2. Arriba a la izquierda, pulsa el selector de proyectos → **Proyecto nuevo**.
3. Nombre: `Centralita` → **Crear**. Asegúrate de que queda seleccionado arriba.

## 2. Activar las APIs

1. Menú ☰ → **APIs y servicios** → **Biblioteca**.
2. Busca cada una de estas y pulsa **Habilitar**:
   - **Google Calendar API**
   - **Gmail API**
   - **Google Tasks API**
   - **Google Drive API**

## 3. Pantalla de consentimiento

1. Menú ☰ → **Google Auth Platform** (en algunas cuentas aparece como *APIs y servicios → Pantalla de consentimiento de OAuth*) → **Comenzar**.
2. **Información de la aplicación**: nombre `Centralita`, correo de asistencia: tu Gmail.
3. **Público**: elige **Externo**.
4. **Información de contacto**: tu Gmail. Acepta las condiciones → **Crear**.
5. Ve a **Público** (*Audience*) → **Usuarios de prueba** → **Añadir usuarios** → escribe tu Gmail → **Guardar**.

## 4. Crear el ID de cliente

1. Ve a **Clientes** → **Crear cliente**.
2. Tipo de aplicación: **Aplicación web**. Nombre: `Centralita web`.
3. **Orígenes de JavaScript autorizados** → Añadir URI: `https://mtdanta.github.io`
4. **URIs de redireccionamiento autorizados** → Añadir URI: la dirección que te muestra la Centralita en **Ajustes → Google** (botón *Copiar*). Debería ser `https://mtdanta.github.io/Centralita/` — tiene que coincidir **exactamente**, con mayúsculas y la barra final.
5. **Crear**. Copia el **ID de cliente** (termina en `.apps.googleusercontent.com`). No necesitas el «secreto».

## 5. Conectar la app

1. Abre la Centralita → **Ajustes** → tarjeta **Google**.
2. Pega el ID de cliente → **Guardar** → **Conectar con Google**.
3. Elige tu cuenta. Google mostrará **«Google no ha verificado esta aplicación»**: es normal, porque es tu propia app. Pulsa **Configuración avanzada** → **Ir a Centralita**.
4. Marca **todos** los permisos → **Continuar**.

Listo. En **Ajustes → Google** puedes elegir qué calendarios ver, en cuál se guardan los eventos nuevos y si quieres copiar los bloques de trabajo y las tareas a Google (para los widgets).

En los demás dispositivos (móvil, tablet, ordenador) lo más fácil es **Ajustes → Vincular otro dispositivo** y escanear el QR: le pasa el ID de cliente y te deja listo para pulsar **Conectar con Google**. Si prefieres hacerlo a mano, pega el mismo ID de cliente y conecta; a partir de ahí tus datos se sincronizan solos.

## 6. Calendario de los dos

1. En el ordenador, abre <https://calendar.google.com>.
2. A la izquierda, junto a **Otros calendarios**, pulsa **+** → **Crear calendario** → nombre `Los dos` → **Crear calendario**.
3. En su configuración → **Compartir con determinadas personas** → añade el correo de tu novia con el permiso **Hacer cambios en eventos**.
4. Ella recibe un correo para añadirlo. Lo verá en su app de calendario (Google Calendar, el de Samsung o el del iPhone si tiene su cuenta de Google añadida).
5. En la Centralita pulsa **Sincronizar ahora**: aparecerá con su color.

## 7. Calendario de Samsung y widgets

- **Tablet Samsung**: Ajustes → **Cuentas y copia de seguridad** → **Administrar cuentas** → **Añadir cuenta** → Google. Luego, en el Calendario de Samsung → ☰ → ⚙ → **Calendarios** → activa los de Google.
- **Widget de agenda**: el de Google Calendar o el del Calendario de Samsung muestran tus eventos y tus bloques de trabajo.
- **Widget de tareas**: instala **Google Tasks** y añade su widget con la lista **Centralita**. Si marcas una tarea como hecha en el widget, se marca también en la app.

## 8. Ver cuándo está libre tu novia

Para que la Centralita pueda buscar huecos libres de los dos, ella tiene que dejarte ver su disponibilidad (solo si está libre u ocupada, sin detalles):

1. Ella abre <https://calendar.google.com> en el ordenador.
2. A la izquierda, en su calendario principal → ⋮ → **Configuración y uso compartido**.
3. **Compartir con determinadas personas** → **Añadir personas** → tu Gmail → permiso **Ver solo si está libre u ocupado (ocultar detalles)** → **Enviar**.
4. Tú, en la Centralita: **Ajustes → Los dos** → escribe su Gmail, elige vuestro calendario compartido → **Guardar** → **Comprobar su disponibilidad**.

A partir de ahí, en la Agenda pulsa **Hueco juntos**: te propone ratos en los que estáis libres los dos y, al tocar uno, crea el plan en vuestro calendario compartido.

## Problemas frecuentes

- **«Error 400: redirect_uri_mismatch»**: la URI del paso 4.4 no coincide exactamente con la que muestra la app. Cópiala con el botón y revisa la mayúscula y la barra final.
- **«Acceso bloqueado»**: no te has añadido como usuario de prueba (paso 3.5).
- **Error 403 al sincronizar**: falta habilitar alguna API (paso 2), o en la pantalla de Google desmarcaste alguna casilla de permisos. La app te avisa de cuál falta: vuelve a conectar y márcalas todas.
- **«La sesión ha caducado»**: es normal, Google da accesos de una hora. La app los renueva sola, sin pantallas, cuando vuelves a ella; solo si eso falla verás el aviso y basta con pulsar **Reconectar**.
- **Te pide aceptar de nuevo cada cierto tiempo**: con la app en modo «Prueba», Google puede pedirte que vuelvas a aceptar los permisos cada semana. Si te molesta, en **Público** puedes pulsar **Publicar aplicación**: seguirá apareciendo el aviso de app no verificada, pero sin caducar.
