# Tu CV y tu web, desde la Centralita

Editas tu CV en la Centralita (**Carrera → CV**), pulsas **Publicar en mi web** y en un par de minutos:
- se generan los dos PDF de tu CV (español e inglés) con tu formato y sustituyen a los de tu web, con el mismo nombre;
- se actualizan las secciones de tu web: investigación, publicaciones, charlas, docencia y divulgación, y méritos. El resto de la página no se toca.

## Lo único que haces en GitHub (una vez, unos 3 minutos)
1. Abre <https://github.com/settings/personal-access-tokens/new>.
2. Ponle de nombre **Centralita** y elige la caducidad más larga que te deje.
3. En **Repository access** elige **Only select repositories** y marca tu web (`mtdanta.github.io`).
4. En **Repository permissions**, pon:
   - en **Read and write**: **Contents**, **Workflows** y **Pages**;
   - en **Read-only**: **Actions**.
5. Pulsa **Generate token**, cópialo y pégalo en la Centralita: **Carrera → CV → Conectar mi web**.

La Centralita instala en tu web lo necesario:
- la carpeta `centralita/`, con el generador y tus datos;
- un proceso automático en `.github/workflows/`, que compila los PDF.

El token se guarda solo en ese dispositivo. Si caduca, la app te lo dirá: generas otro igual y lo vuelves a pegar.

## Cómo escribir
- Cada entrada tiene su texto en **español** y en **inglés**.
- Formato dentro de los textos: `**negrita**`, `*cursiva*`, `$\mathrm{GL}_n$` para fórmulas (en el PDF) y `[texto](https://…)` para enlaces. Las direcciones escritas tal cual (`https://…` o `www.…`) también se convierten en enlace, en el PDF y en la web.
- Para listas, empieza la línea con `- `.
- **Texto propio para la web** (opcional): úsalo cuando quieras que la web diga algo distinto del CV, por ejemplo una frase más divulgativa o «Supervised by…». Si lo dejas vacío, la web usa el texto del CV.
- **Sale en el CV** y **En la web** deciden dónde aparece cada entrada. Puede haber entradas solo para la web o solo para el CV.

## Si algo falla
- Si una fórmula tiene un error de LaTeX, el aviso de «Publicando…» te enlaza al detalle. Corrígela y vuelve a publicar: tu web sigue como estaba hasta entonces.
- El último `.tex` generado queda en `centralita/out/` de tu web, por si alguna vez quieres abrirlo en Overleaf.

## Si el CV se cambia fuera de la Centralita
Pulsa **Carrera → CV → Traer de mi web**. Te enseña qué es distinto y, si aceptas, el CV de la app se queda como el de la web.

Si las secciones de tu web están marcadas como hechas a mano (`data-manual`), publicar solo cambia los PDF del CV: la página no se toca.
