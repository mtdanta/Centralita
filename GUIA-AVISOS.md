# Avisos con la app cerrada (también en iPhone)

La Centralita puede mandarte recordatorios aunque no la tengas abierta: citas con el aviso que elijas (10 minutos antes por defecto), cumpleaños, hábitos pendientes a las 21:00 y tus planes «si… entonces…».

Para eso hace falta un pequeño servicio que envíe los avisos a su hora. Lo montas tú, gratis, en Cloudflare, y solo lo controlas tú. Se hace todo desde el navegador: no necesitas Mac ni instalar nada. Calcula unos 15 minutos.

**Privacidad:** la app cifra cada aviso en tu dispositivo antes de enviarlo. El servicio solo guarda bytes que no puede leer y la hora a la que debe reenviarlos.

> Los nombres de los menús de Cloudflare pueden cambiar un poco con el tiempo. Si no encuentras algo, busca la palabra clave (Workers, KV, Secrets, Cron).

## 1. Crea el Worker
1. Crea una cuenta gratuita en [cloudflare.com](https://dash.cloudflare.com/sign-up).
2. Entra en **Workers & Pages** y pulsa **Create** → **Create Worker**.
3. Ponle de nombre `centralita-avisos` y pulsa **Deploy**.
4. Pulsa **Edit code**, borra todo lo que hay y pega el contenido de [`worker/centralita-avisos.js`](worker/centralita-avisos.js).
5. Pulsa **Deploy**. Apunta la dirección que te da, del estilo `https://centralita-avisos.TU-USUARIO.workers.dev`.

## 2. Dale dónde guardar los avisos (KV)
1. En el menú, entra en **Storage & Databases** → **KV** y pulsa **Create**. Llámalo `centralita`.
2. Vuelve a tu Worker y entra en **Settings** → **Bindings** → **Add** → **KV namespace**.
3. En **Variable name** escribe exactamente `KV` y elige el espacio `centralita`.

## 3. Las claves
1. En la Centralita, entra en **Ajustes** → **Avisos con la app cerrada** y pulsa **Generar claves para el Worker**. Te mostrará tres valores.
2. En el Worker, entra en **Settings** → **Variables and Secrets** y añade cada valor como **Secret**:
   - `VAPID_PUBLIC`
   - `VAPID_PRIVATE` (el texto entero, con sus llaves `{…}`)
   - `TOKEN`
3. Opcionalmente puedes añadir también:
   - `SUBJECT` = `mailto:tu-correo@gmail.com`
   - `ORIGIN` = `https://mtdanta.github.io`
4. Pulsa **Deploy** si te lo pide.

## 4. Que mire la hora cada minuto
En el Worker, entra en **Settings** → **Trigger Events** (o **Triggers**) → **Cron Triggers** → **Add**. Escribe `* * * * *` (cada minuto) y guarda.

## 5. Actívalo en cada dispositivo
1. En la Centralita, **Ajustes** → **Avisos con la app cerrada**: pega la dirección del Worker y el `TOKEN` en «Clave», y pulsa **Guardar**.
2. Pulsa **Activar en este dispositivo** y acepta las notificaciones.
3. Pulsa **Probar**: en unos segundos debería llegarte un aviso.
4. Repite el paso 5 en el móvil y en la tablet. Cada dispositivo se activa por separado.

**En iPhone:** primero instala la app. En Safari, pulsa **Compartir** → **Añadir a la pantalla de inicio**, ábrela desde ese icono y activa los avisos desde ahí. Hace falta iOS 16.4 o posterior.

## 6. Avisos de correo nuevo (opcional)
En la Centralita: **Ajustes → Avisos → Qué te aviso → Correo nuevo con la app cerrada → Configurar**. La app te da un pequeño script ya preparado (con tu Worker y tu clave) para pegar en [script.google.com](https://script.google.com): mira tu Gmail cada minuto y, si llega algo nuevo sin leer, avisa a tu Worker, que te lo manda a todos tus dispositivos. Solo lee remitente, asunto y destinatario (nunca el contenido), e incluye lo que te llega de Outlook por reenvío, con el nombre de esa cuenta.

**Botones en los avisos** (Android y ordenador; el iPhone no los admite):
- Correo: **Marcar leído** (el script lo marca en Gmail en menos de un minuto) y **Responder** (abre ese correo en la Centralita, con el botón para responder en Gmail u Outlook).
- Tarea: **Hecha** (se apunta al abrir la app) y **En 10 min**.
- Evento: **Recuérdamelo en 10 min**.

Si ya tenías el script, vuelve a copiar el código y el manifiesto (`appsscript.json`), pégalos y ejecuta **instalar**: pedirá permiso para marcar correos como leídos.

## Límites y dudas
- **Coste:** el plan gratuito de Cloudflare sobra para una persona. El Worker lee los avisos una vez por minuto y solo escribe cuando cambian.
- **Qué se programa:** el próximo mes (cada evento con su aviso). La app lo actualiza sola cada vez que la abres o la cierras; si cambias algo, abre la app para que el Worker se entere.
- **Para desactivarlo:** Ajustes → **Desactivar**. Para cortarlo del todo, borra el Worker en Cloudflare.


## Billetes compartidos (desde la 6.25)

Para que un billete que pones en el calendario compartido le llegue a tu pareja **con el PDF**, tu Worker necesita el código nuevo:

1. Abre tu Worker en Cloudflare → **Edit code**.
2. Borra todo y pega el código de [worker/centralita-avisos.js](worker/centralita-avisos.js).
3. Pulsa **Deploy**.
4. En la Centralita: **Ajustes → Avisos con la app cerrada → Comprobar**. Debe salir «Código al día (6.25)».

No hace falta tocar nada más (ni secretos ni el KV). El PDF se cifra en tu móvil antes de subirlo; la clave solo va en el evento del calendario compartido, así que el Worker no puede leerlo. Se borra solo unas semanas después del viaje.


## Listas compartidas (desde la 6.30)

Para compartir una lista con tu pareja (la compra, por ejemplo):

1. Actualiza el código de tu Worker con el de `worker/centralita-avisos.js` (versión 6.29 o posterior) y pulsa **Deploy**. No hace falta cambiar nada más: usa el mismo `TOKEN` y el mismo `KV`.
2. En Centralita, abre la lista → lápiz → **Compartir con mi pareja** y manda la invitación (Copiar o Compartir…).
3. Tu pareja, en su Centralita: **Listas → Unirme** y pega la invitación.

La lista se guarda en tu Worker cifrada con una clave que solo está en la invitación, así que ni Cloudflare ni nadie sin la invitación puede leerla. Quien la comparte puede **Dejar de compartir** (la borra del Worker; cada uno se queda con su copia) y quien la recibe puede **Salir de la lista**.
