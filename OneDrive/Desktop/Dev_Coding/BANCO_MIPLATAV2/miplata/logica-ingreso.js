let intentosFallidos = 0;
const limiteIntentos = 3;

const formulario = document.getElementById('formulario-login');
const alertaCuadro = document.getElementById('alerta-intentos');
const mensajeContador = document.getElementById('contador');

// ============ LOGIN ============
formulario.addEventListener('submit', function(evento) {
    evento.preventDefault();

    const usuarioIngresado = document.getElementById('usuario').value.trim();
    const claveIngresada = document.getElementById('clave').value;

    const datosGuardados = JSON.parse(localStorage.getItem('usuarioRegistrado'));

    if (datosGuardados && usuarioIngresado === datosGuardados.usuario && claveIngresada === datosGuardados.clave) {
        // Guardar sesión activa
        localStorage.setItem('sesionActiva', JSON.stringify(datosGuardados));
        window.location.href = "dashboard.html";
    } else {
        intentosFallidos++;
        alertaCuadro.style.display = 'block';
        mensajeContador.textContent = intentosFallidos;

        if (intentosFallidos >= limiteIntentos) {
            alert("Cuenta bloqueada por seguridad. Superaste los 3 intentos.");
            document.querySelector('.boton-entrar').disabled = true;
            document.querySelector('.boton-entrar').style.backgroundColor = "#ccc";
            document.querySelector('.boton-entrar').textContent = "Cuenta bloqueada";
        } else {
            alert("Usuario o contraseña incorrectos. Intenta de nuevo.");
        }
    }
});

// ============ MODAL RECUPERAR CLAVE ============
const btnOlvideClave = document.getElementById('btn-olvide-clave');
const modalRecuperar = document.getElementById('modal-recuperar');
const modalCerrar = document.getElementById('modal-cerrar');
const btnVerificarDoc = document.getElementById('btn-verificar-doc');
const btnIrLogin = document.getElementById('btn-ir-login');

btnOlvideClave.addEventListener('click', function(e) {
    e.preventDefault();
    modalRecuperar.classList.add('activo');
    // Resetear el modal cada vez que se abre
    document.getElementById('paso-1').style.display = 'block';
    document.getElementById('paso-2').style.display = 'none';
    document.getElementById('error-recuperar').style.display = 'none';
    document.getElementById('doc-recuperar').value = '';
});

modalCerrar.addEventListener('click', function() {
    modalRecuperar.classList.remove('activo');
});

// Cerrar modal al hacer click fuera
modalRecuperar.addEventListener('click', function(e) {
    if (e.target === modalRecuperar) {
        modalRecuperar.classList.remove('activo');
    }
});

btnVerificarDoc.addEventListener('click', function() {
    const docIngresado = document.getElementById('doc-recuperar').value.trim();
    const datosGuardados = JSON.parse(localStorage.getItem('usuarioRegistrado'));
    const errorEl = document.getElementById('error-recuperar');

    if (!docIngresado) {
        errorEl.textContent = 'Por favor ingresa tu número de documento.';
        errorEl.style.display = 'block';
        return;
    }

    if (datosGuardados && docIngresado === datosGuardados.documento) {
        errorEl.style.display = 'none';
        document.getElementById('paso-1').style.display = 'none';
        document.getElementById('paso-2').style.display = 'block';

        // Mostrar clave enmascarada (primeros 2 + asteriscos)
        const clave = datosGuardados.clave;
        const claveParcial = clave.substring(0, 2) + '*'.repeat(Math.max(0, clave.length - 2));
        document.getElementById('nueva-clave-mostrar').textContent = claveParcial;

        document.getElementById('mensaje-recuperar').textContent =
            `Cuenta encontrada. Usuario: ${datosGuardados.usuario}`;
    } else {
        errorEl.textContent = 'No encontramos ninguna cuenta con ese documento.';
        errorEl.style.display = 'block';
    }
});

btnIrLogin.addEventListener('click', function() {
    modalRecuperar.classList.remove('activo');
});
