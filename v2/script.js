const consultaInput = document.getElementById('consulta');
const botonEnviar = document.getElementById('enviar');
const resultado = document.getElementById('resultado');

// Normaliza: minúsculas + sin tildes
function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Palabras clave (ya normalizadas)
const palabrasSoporte = [
  'error', 'falla', 'problema', 'ayuda', 'soporte', 'no funciona',
  'roto', 'bug', 'fallo', 'arreglar', 'solucionar', 'incidente'
];

const palabrasVentas = [
  'precio', 'costo', 'comprar', 'venta', 'descuento', 'oferta',
  'plan', 'pago', 'factura', 'presupuesto', 'cotizacion', 'adquirir'
];

function clasificar(texto) {
  const normalizado = normalizar(texto);

  // Prioridad explícita: soporte antes que ventas
  for (const palabra of palabrasSoporte) {
    if (normalizado.includes(palabra)) {
      return 'soporte';
    }
  }

  for (const palabra of palabrasVentas) {
    if (normalizado.includes(palabra)) {
      return 'ventas';
    }
  }

  return 'general';
}

const respuestas = {
  soporte: 'Categoría: Soporte\n\nRecibimos tu consulta de soporte. Nuestro equipo técnico la revisará a la brevedad. ¡Gracias por avisar!',
  ventas: 'Categoría: Ventas\n\n¡Gracias por tu interés! Un asesor comercial se pondrá en contacto para ayudarte con precios y opciones.',
  general: 'Categoría: General\n\n¡Hola! Recibimos tu consulta. Gracias por escribirnos. Te responderemos pronto.'
};

botonEnviar.addEventListener('click', () => {
  const texto = consultaInput.value.trim();

  if (texto === '') {
    resultado.textContent = 'Por favor escribí una consulta.';
    resultado.classList.add('error');
    return;
  }

  const categoria = clasificar(texto);
  resultado.classList.remove('error');
  resultado.textContent = respuestas[categoria];
});
