const consultaInput = document.getElementById('consulta');
const botonEnviar = document.getElementById('enviar');
const resultado = document.getElementById('resultado');

botonEnviar.addEventListener('click', () => {
  const texto = consultaInput.value.trim();

  if (texto === '') {
    resultado.textContent = 'Por favor escribí una consulta.';
    resultado.classList.add('error');
    return;
  }

  resultado.classList.remove('error');
  resultado.textContent = '¡Hola! Recibimos tu consulta. Gracias por escribirnos.';
});
