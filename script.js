(function () {
  "use strict";

  const STORAGE_KEY = "bot-consultas-v3";

  // ----- Elementos del DOM -----
  const consultaInput = document.getElementById("consulta");
  const botonEnviar = document.getElementById("enviar");
  const resultado = document.getElementById("resultado");
  const avisoStorage = document.getElementById("aviso-storage");
  const listaHistorial = document.getElementById("lista-historial");
  const historialVacio = document.getElementById("historial-vacio");

  const cntTotal = document.getElementById("cnt-total");
  const cntPendientes = document.getElementById("cnt-pendientes");
  const cntResueltos = document.getElementById("cnt-resueltos");
  const cntSoporte = document.getElementById("cnt-soporte");
  const cntVentas = document.getElementById("cnt-ventas");
  const cntGeneral = document.getElementById("cnt-general");

  // ----- Normalización (minúsculas + sin tildes) -----
  function normalizar(texto) {
    return texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  // ----- Palabras clave (ya normalizadas) -----
  const palabrasSoporte = [
    "error", "falla", "problema", "ayuda", "soporte", "no funciona",
    "roto", "bug", "fallo", "arreglar", "solucionar", "incidente"
  ];

  const palabrasVentas = [
    "precio", "costo", "comprar", "venta", "descuento", "oferta",
    "plan", "pago", "factura", "presupuesto", "cotizacion", "adquirir"
  ];

  // ----- Clasificación con prioridad soporte > ventas > general -----
  function clasificar(texto) {
    const terminos = " " + normalizar(texto).replace(/[^a-z0-9]+/g, " ").trim() + " ";

    for (let i = 0; i < palabrasSoporte.length; i++) {
      if (terminos.includes(" " + palabrasSoporte[i] + " ")) {
        return "soporte";
      }
    }

    for (let i = 0; i < palabrasVentas.length; i++) {
      if (terminos.includes(" " + palabrasVentas[i] + " ")) {
        return "ventas";
      }
    }

    return "general";
  }

  const respuestas = {
    soporte: "Categoría: Soporte\n\nRecibimos tu consulta de soporte. Nuestro equipo técnico la va a revisar a la brevedad. ¡Gracias por avisar!",
    ventas: "Categoría: Ventas\n\n¡Gracias por tu interés! Un asesor comercial se va a poner en contacto para ayudarte con precios y opciones.",
    general: "Categoría: General\n\n¡Hola! Recibimos tu consulta. Gracias por escribirnos. Te vamos a responder pronto."
  };

  // ----- ID único -----
  function generarId() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);
  }

  // ----- localStorage con manejo de error -----
  function cargarHistorial() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const datos = JSON.parse(raw);
      if (!Array.isArray(datos)) return [];
      return datos;
    } catch (e) {
      return [];
    }
  }

  function guardarHistorial(lista) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
      ocultarAvisoStorage();
      return true;
    } catch (e) {
      mostrarAvisoStorage("No se pudo guardar el historial. Se mantiene el estado anterior.");
      return false;
    }
  }

  function mostrarAvisoStorage(msg) {
    avisoStorage.textContent = msg;
    avisoStorage.classList.remove("oculto");
  }

  function ocultarAvisoStorage() {
    avisoStorage.textContent = "";
    avisoStorage.classList.add("oculto");
  }

  // ----- Estado en memoria -----
  let historial = cargarHistorial();

  // Datos ficticios de demo si está vacío
  if (historial.length === 0) {
    const ahora = Date.now();
    historial = [
      {
        id: generarId(),
        mensaje: "El botón de pagar no responde desde ayer",
        categoria: "soporte",
        estado: "Pendiente",
        timestamp: ahora - 3600000
      },
      {
        id: generarId(),
        mensaje: "Necesito una cotización para el plan empresarial",
        categoria: "ventas",
        estado: "Resuelto",
        timestamp: ahora - 7200000
      },
      {
        id: generarId(),
        mensaje: "Quería saber los horarios de atención",
        categoria: "general",
        estado: "Pendiente",
        timestamp: ahora - 10800000
      }
    ];
    guardarHistorial(historial);
  }

  // ----- Contadores -----
  function actualizarContadores() {
    let total = historial.length;
    let pendientes = 0;
    let resueltos = 0;
    let soporte = 0;
    let ventas = 0;
    let general = 0;

    for (let i = 0; i < historial.length; i++) {
      const item = historial[i];
      if (item.estado === "Pendiente") pendientes++;
      if (item.estado === "Resuelto") resueltos++;
      if (item.categoria === "soporte") soporte++;
      if (item.categoria === "ventas") ventas++;
      if (item.categoria === "general") general++;
    }

    cntTotal.textContent = String(total);
    cntPendientes.textContent = String(pendientes);
    cntResueltos.textContent = String(resueltos);
    cntSoporte.textContent = String(soporte);
    cntVentas.textContent = String(ventas);
    cntGeneral.textContent = String(general);
  }

  // ----- Render del historial (solo textContent / createElement) -----
  function renderHistorial() {
    // Orden: más reciente primero
    const ordenado = historial.slice().sort(function (a, b) {
      return b.timestamp - a.timestamp;
    });

    // Limpiar lista
    while (listaHistorial.firstChild) {
      listaHistorial.removeChild(listaHistorial.firstChild);
    }

    if (ordenado.length === 0) {
      historialVacio.classList.remove("oculto");
      actualizarContadores();
      return;
    }

    historialVacio.classList.add("oculto");

    for (let i = 0; i < ordenado.length; i++) {
      const item = ordenado[i];

      const articulo = document.createElement("article");
      articulo.className = "item-historial";
      articulo.setAttribute("role", "listitem");
      if (item.estado === "Resuelto") {
        articulo.classList.add("resuelto");
      }

      // Meta
      const meta = document.createElement("div");
      meta.className = "item-meta";

      const badgeCat = document.createElement("span");
      badgeCat.className = "badge badge-" + item.categoria;
      badgeCat.textContent = item.categoria.charAt(0).toUpperCase() + item.categoria.slice(1);

      const badgeEst = document.createElement("span");
      badgeEst.className = "badge badge-" + (item.estado === "Pendiente" ? "pendiente" : "resuelto");
      badgeEst.textContent = item.estado;

      const fecha = document.createElement("span");
      const d = new Date(item.timestamp);
      fecha.textContent = d.toLocaleString("es-AR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });

      meta.appendChild(badgeCat);
      meta.appendChild(badgeEst);
      meta.appendChild(fecha);

      // Mensaje (textContent obligatorio)
      const pMensaje = document.createElement("p");
      pMensaje.className = "item-mensaje";
      pMensaje.textContent = item.mensaje;

      // Acciones
      const acciones = document.createElement("div");
      acciones.className = "item-acciones";

      const btnResolver = document.createElement("button");
      btnResolver.type = "button";
      btnResolver.className = "btn btn-ambar";
      btnResolver.textContent = item.estado === "Pendiente" ? "Marcar resuelto" : "Resuelto";
      btnResolver.disabled = item.estado === "Resuelto";
      btnResolver.setAttribute("data-id", item.id);
      btnResolver.setAttribute("aria-label", "Marcar consulta como resuelta");

      btnResolver.addEventListener("click", function () {
        marcarResuelto(item.id);
      });

      acciones.appendChild(btnResolver);

      articulo.appendChild(meta);
      articulo.appendChild(pMensaje);
      articulo.appendChild(acciones);

      listaHistorial.appendChild(articulo);
    }

    actualizarContadores();
  }

  // ----- Marcar resuelto -----
  function marcarResuelto(id) {
    const indice = historial.findIndex(item => item.id === id && item.estado === "Pendiente");
    if (indice === -1) return;
    const siguiente = historial.slice();
    siguiente[indice] = { ...historial[indice], estado: "Resuelto" };
    if (!guardarHistorial(siguiente)) return;
    historial = siguiente;
    renderHistorial();
  }

  // ----- Enviar consulta -----
  function enviarConsulta() {
    const texto = consultaInput.value.trim();

    if (texto === "") {
      resultado.textContent = "Por favor escribí una consulta.";
      resultado.classList.add("error");
      resultado.classList.remove("ok");
      return;
    }

    const categoria = clasificar(texto);
    const nuevo = {
      id: generarId(),
      mensaje: texto,
      categoria: categoria,
      estado: "Pendiente",
      timestamp: Date.now()
    };

    const copiaAnterior = historial.slice();
    historial.unshift(nuevo);

    const ok = guardarHistorial(historial);
    if (!ok) {
      historial = copiaAnterior;
      resultado.textContent = "No se pudo guardar la consulta. Se mantiene el estado anterior.";
      resultado.classList.add("error");
      resultado.classList.remove("ok");
      renderHistorial();
      return;
    }

    resultado.textContent = respuestas[categoria];
    resultado.classList.remove("error");
    resultado.classList.add("ok");

    consultaInput.value = "";
    renderHistorial();
  }

  // ----- Eventos -----
  botonEnviar.addEventListener("click", enviarConsulta);

  consultaInput.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && (ev.ctrlKey || ev.metaKey)) {
      ev.preventDefault();
      enviarConsulta();
    }
  });

  // Botones de la cartela de demo
  const demoBtns = document.querySelectorAll(".demo-btn");
  for (let i = 0; i < demoBtns.length; i++) {
    demoBtns[i].addEventListener("click", function () {
      const texto = this.getAttribute("data-texto") || "";
      consultaInput.value = texto;
      consultaInput.focus();
    });
  }

  // ----- Inicio -----
  renderHistorial();
})();
