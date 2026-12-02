# Conectar la Centralita con Outlook

Con esta guía la Centralita puede leer tu correo de Outlook, ver y crear eventos en tu calendario e importar tus tareas de Microsoft To Do. Se hace **una sola vez** y lleva unos 15 minutos. Hazlo desde el ordenador.

> **Requisito de Microsoft:** para registrar una app hace falta un «directorio» de Microsoft Entra. Con una cuenta personal (`@outlook.com`, `@hotmail.com`) se consigue creando una cuenta gratuita de Azure. Como estudiante puedes usar **Azure for Students**, que no pide tarjeta: <https://azure.microsoft.com/free/students>. No tiene coste para lo que vamos a hacer.

## 1. Registrar la app

1. Entra en <https://entra.microsoft.com> (o <https://portal.azure.com>) con tu cuenta personal de Microsoft. Si te pide crear una cuenta de Azure, hazlo (ver el requisito de arriba).
2. Ve a **Identidad** → **Aplicaciones** → **Registros de aplicaciones** → **Nuevo registro**.
3. **Nombre**: `Centralita`.
4. **Tipos de cuenta compatibles**: *Cuentas en cualquier directorio organizativo y cuentas personales de Microsoft*.
5. **URI de redirección**: elige la plataforma **Aplicación de página única (SPA)** y pega la dirección que te muestra la Centralita en **Ajustes → Outlook** (botón *Copiar*). Debería ser `https://mtdanta.github.io/Centralita/`, exactamente, con la mayúscula y la barra final.
6. **Registrar**.
7. En la página que aparece, copia el **Id. de aplicación (cliente)** (36 caracteres con guiones).

## 2. Permisos

1. En el menú de la app → **Permisos de API** → **Agregar un permiso** → **Microsoft Graph** → **Permisos delegados**.
2. Marca: `User.Read`, `Mail.ReadWrite`, `Calendars.ReadWrite`, `Tasks.ReadWrite` y `offline_access` → **Agregar permisos**.

No hace falta «conceder consentimiento de administrador» para tu cuenta personal.

## 3. Conectar tus cuentas

1. En la Centralita → **Ajustes → Outlook** → pega el Id. de aplicación → **Guardar**.
2. **Añadir cuenta de Microsoft** → inicia sesión con tu cuenta personal → acepta los permisos.
3. Para la cuenta de la Universidad, pulsa otra vez **Añadir cuenta de Microsoft** e inicia sesión con la de la US.

> Microsoft deja a las apps web como esta mantener la sesión unas 24 horas seguidas. Cuando caduca, la Centralita la renueva sola (sin pantallas) al volver a abrirla; si tu cuenta necesita volver a escribir la contraseña o el doble factor, verás «Reconectar» junto a la cuenta.

Cada cuenta aparece en Ajustes con sus calendarios (elige cuáles ver), la opción de mostrar su correo y el botón **Importar tareas de To Do**. En **Ajustes → Eventos nuevos** eliges dónde se guardan por defecto los eventos que crees.

> En el móvil, la tablet y el ordenador tendrás que pulsar **Conectar en este dispositivo** una vez en cada uno. Si pasas más de un día sin abrir la app, Microsoft pide volver a entrar: aparecerá un botón **Reconectar Outlook**.

## Si la cuenta de la US no deja conectarse

Si al entrar con la cuenta de la Universidad sale **«Se necesita aprobación del administrador»**, la US no permite conectar apps externas. Alternativas:

- **Calendario (solo lectura):** en Outlook web de la US → ⚙ **Configuración** → **Calendario** → **Calendarios compartidos** → **Publicar un calendario** → elige tu calendario y «Puede ver todos los detalles» → **Publicar** → copia el enlace **ICS**. Luego, en <https://calendar.google.com> → **Otros calendarios** → **+** → **Desde URL** → pega el enlace. Aparecerá en la Centralita a través de Google (se actualiza cada pocas horas).
- **Correo:** en Outlook web de la US → ⚙ **Configuración** → **Correo** → **Reenvío** → reenvía a tu Gmail. Si la US lo tiene bloqueado, esta opción no aparecerá.

## Problemas frecuentes

- **«AADSTS50011: redirect URI mismatch»**: la URI del paso 1.5 no coincide exactamente. Revisa la mayúscula y la barra final, y que la plataforma sea **SPA** (no «Web»).
- **«AADSTS700016: application not found»**: el Id. de aplicación está mal copiado, o en el paso 1.4 no elegiste cuentas personales.
- **Error 403 al leer algo**: falta algún permiso del paso 2.
