// Verificar sesión activa
const sesion = JSON.parse(localStorage.getItem('sesionActiva'));
const datos = JSON.parse(localStorage.getItem('usuarioRegistrado'));

if (!sesion || !datos) {
    window.location.href = 'ingreso.html';
}

// Mostrar nombre
const nombreCompleto = datos.nombre || 'Usuario';
document.getElementById('nombre-header').textContent = nombreCompleto.split(' ')[0];

// Mostrar tipo de cuenta y cliente
const badgeTipo = document.getElementById('tipo-cliente-badge');
const esPremium = datos.tipoCliente === 'premium';
const tipoCuenta = datos.tipoCuenta === 'corriente' ? 'Cuenta Corriente' : 'Cuenta de Ahorros';
badgeTipo.textContent = esPremium ? `⭐ ${tipoCuenta} Premium` : tipoCuenta;

function generarNumeroCuenta() {
    return 'MP' + Math.floor(10000000 + Math.random() * 90000000).toString();
}

// Número de cuenta persistente
if (!datos.cuenta) {
    datos.cuenta = generarNumeroCuenta();
    localStorage.setItem('usuarioRegistrado', JSON.stringify(datos));
}

document.getElementById('num-cuenta').textContent = datos.cuenta;

// ===== SALDO =====
let saldoVisible = true;

function formatearSaldo(monto) {
    return new Intl.NumberFormat('es-CO').format(Math.round(monto));
}

function actualizarSaldo() {
    const datosActuales = JSON.parse(localStorage.getItem('usuarioRegistrado'));
    const saldo = datosActuales ? datosActuales.saldo : 0;
    document.getElementById('saldo-display').textContent = saldoVisible
        ? formatearSaldo(saldo)
        : '••••••';
}

document.getElementById('btn-toggle-saldo').addEventListener('click', function () {
    saldoVisible = !saldoVisible;
    this.textContent = saldoVisible ? '👁 Ocultar saldo' : '👁 Mostrar saldo';
    actualizarSaldo();
});

actualizarSaldo();

// ===== MOVIMIENTOS =====
function renderizarMovimientos() {
    const datosActuales = JSON.parse(localStorage.getItem('usuarioRegistrado'));
    const movimientos = datosActuales && datosActuales.movimientos ? datosActuales.movimientos : [];
    const contenedor = document.getElementById('lista-movimientos');

    if (movimientos.length === 0) {
        contenedor.innerHTML = '<div class="sin-movimientos">No tienes movimientos aún.</div>';
        return;
    }

    const recientes = [...movimientos].reverse().slice(0, 4);

    contenedor.innerHTML = recientes.map(mov => {
        const esEntrada = mov.monto > 0;
        const claseDir = esEntrada ? 'entrada' : 'salida';
        const signo = esEntrada ? '+' : '';
        return `
            <div class="item-movimiento">
                <div class="mov-icono ${claseDir}">${mov.icono || (esEntrada ? '⬇️' : '⬆️')}</div>
                <div class="mov-info">
                    <div class="mov-tipo">${mov.tipo}</div>
                    <div class="mov-fecha">${mov.fecha} · ${mov.hora}</div>
                </div>
                <div class="mov-monto ${claseDir}">
                    ${signo}$${formatearSaldo(Math.abs(mov.monto))}
                </div>
            </div>
        `;
    }).join('');
}

renderizarMovimientos();

// ===== CERRAR SESIÓN =====
document.getElementById('btn-logout').addEventListener('click', function () {
    if (confirm('¿Seguro que deseas cerrar sesión?')) {
        localStorage.removeItem('sesionActiva');
        window.location.href = 'ingreso.html';
    }
});
