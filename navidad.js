/* =====================================================
   HASSEL BA · ESPECIAL NAVIDAD 2026
   Cargar DESPUÉS de script.js.

   Qué hace:
   1) Muestra en "Navidad en Hassel" los productos del Sheet que tengan
      "SI" en la columna NAVIDAD (de cualquier pestaña), usando las mismas
      cards del catálogo (precio, PRECIO_ANTES tachado, DETALLE, WhatsApp).
   2) Si ningún producto tiene SI, la sección no se muestra.
   3) Apaga toda la edición navideña sola después de la fecha de fin.

   No modifica script.js: envuelve renderProductos() para redibujar la
   sección cada vez que el catálogo se actualiza.
===================================================== */

const NAVIDAD_CONFIG = {
  // true = campaña encendida · false = vuelve la web normal (hero original incluido)
  activa: true,

  // Último día de la campaña (inclusive, hora Argentina). Formato AAAA-MM-DD
  fin: "2027-01-06",

  // Nombre de la columna del Sheet que marca los productos de Navidad
  columna: "NAVIDAD",

  // Máximo de productos en la sección
  maximo: 8,

  // Texto de la cinta roja sobre la foto de cada card
  etiqueta: "Precio Navidad"
};

(function () {
  const raiz = document.documentElement;
  const heroNavidad = document.getElementById("hero");
  const heroClasico = document.getElementById("hero-clasico");

  function campaniaVigente() {
    if (!NAVIDAD_CONFIG.activa) return false;
    const fin = new Date(NAVIDAD_CONFIG.fin + "T23:59:59-03:00");
    if (isNaN(fin.getTime())) return true;
    return new Date() <= fin;
  }

  // Vuelve a la web normal: quita la clase y devuelve el id "hero" al hero original
  function apagar() {
    raiz.classList.remove("navidad");
    if (heroNavidad && heroClasico) {
      heroNavidad.id = "hero-navidad";
      heroClasico.id = "hero";
      const img = heroClasico.querySelector("img");
      if (img) {
        img.loading = "eager";
        img.setAttribute("fetchpriority", "high");
      }
    }
  }

  if (!campaniaVigente()) {
    apagar();
    return;
  }

  function limpiar(valor) {
    return String(valor || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .trim();
  }

  function marcadoNavidad(p) {
    const v = limpiar(getVal(p, NAVIDAD_CONFIG.columna));
    return v === "si" || v === "x" || v === "1" || v === "true" || v === "yes";
  }

  let ultimaFirma = null;

  function renderNavidad() {
    const seccion = document.getElementById("navidad-hassel");
    const grid = document.getElementById("navidad-grid");
    const cta = document.getElementById("nv-hero-cta");
    if (!seccion || !grid) return;

    const lista = (typeof productosGlobales !== "undefined" ? productosGlobales : [])
      .filter(marcadoNavidad);

    if (lista.length > NAVIDAD_CONFIG.maximo) {
      console.warn(
        `[Navidad] Hay ${lista.length} productos con ${NAVIDAD_CONFIG.columna}=SI; se muestran los primeros ${NAVIDAD_CONFIG.maximo}.`
      );
    }
    const items = lista.slice(0, NAVIDAD_CONFIG.maximo);

    // Evita redibujar (y reanimar) mientras se escribe en el buscador, cambia el orden, etc.
    const firma =
      items
        .map((p) =>
          [p.MODELO, p.GB, p.SSD, p.COLOR, p.USD, p.PRECIO_ANTES, p.DETALLE, p.IMAGEN_1].join("|")
        )
        .join("~") +
      "#" +
      (typeof dolarWeb !== "undefined" ? dolarWeb : 0);
    if (firma === ultimaFirma) return;
    ultimaFirma = firma;

    const hay = items.length > 0;
    seccion.hidden = !hay;

    // El botón del hero va a las promociones si existen; si no, a las categorías
    if (cta) cta.setAttribute("href", hay ? "#navidad-hassel" : "#regalos");

    if (!hay) {
      grid.innerHTML = "";
      return;
    }

    grid.innerHTML = items
      .map((p) => {
        let html = construirCard(p);

        // Los ids del slider deben ser únicos: la misma card también está en el catálogo
        html = html
          .replace(/id="slider-/g, 'id="slider-nv-')
          .replace(/moverSlide\('/g, "moverSlide('nv-");

        // Cinta roja sobre la foto
        html = html.replace(
          '<div class="mb-4 relative">',
          `<div class="mb-4 relative"><span class="nv-ribbon">${NAVIDAD_CONFIG.etiqueta}</span>`
        );
        return html;
      })
      .join("");

    if (typeof initReveals === "function") setTimeout(initReveals, 50);
  }

  // Envuelve renderProductos() sin modificar script.js
  if (typeof renderProductos === "function") {
    const original = renderProductos;
    window.renderProductos = function () {
      const resultado = original.apply(this, arguments);
      try {
        renderNavidad();
      } catch (e) {
        console.error("[Navidad] Error dibujando la sección:", e);
      }
      return resultado;
    };
  }
})();
