// Verificar sesión
const sesionOp = JSON.parse(localStorage.getItem('sesionActiva'));
if (!sesionOp) window.location.href = 'ingreso.html';

// ===== UTILIDADES =====
function formatearCOP(num) {
    return new Intl.NumberFormat('es-CO').format(Math.round(num));
}

function actualizarSaldoMini() {
    const datos = JSON.parse(localStorage.getItem('usuarioRegistrado'));
    const saldo = datos ? datos.saldo : 0;
    document.getElementById('saldo-mini').textContent = '$' + formatearCOP(saldo);
}

actualizarSaldoMini();

// ===== GUARDAR MOVIMIENTO =====
function registrarMovimiento(tipo, monto, icono) {
    const datos = JSON.parse(localStorage.getItem('usuarioRegistrado'));
    if (!datos) return;

    datos.saldo += monto;
    if (!datos.movimientos) datos.movimientos = [];

    datos.movimientos.push({
        tipo: tipo,
        monto: monto,
        fecha: new Date().toLocaleDateString('es-CO'),
        hora: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
        icono: icono
    });

    localStorage.setItem('usuarioRegistrado', JSON.stringify(datos));

    const sesionActual = JSON.parse(localStorage.getItem('sesionActiva'));
    if (sesionActual) {
        sesionActual.saldo = datos.saldo;
        localStorage.setItem('sesionActiva', JSON.stringify(sesionActual));
    }
}

// ===== REGLAS DE NEGOCIO POR TIPO DE CUENTA =====
// Cuenta de Ahorros: genera 1.5% mensual en el retiro
// Cuenta Corriente: sobregiro del 20% sobre saldo

function calcularMaxRetiro() {
    const datos = JSON.parse(localStorage.getItem('usuarioRegistrado'));
    if (!datos) return 0;
    const tipoCuenta = datos.tipoCuenta || 'ahorros';
    if (tipoCuenta === 'corriente') {
        return datos.saldo * 1.2; // sobregiro 20%
    }
    return datos.saldo; // ahorros: no puede superar el saldo
}

function calcularSaldoConInteres() {
    // Cuenta ahorros: aplica 1.5% mensual al retirar
    const datos = JSON.parse(localStorage.getItem('usuarioRegistrado'));
    if (!datos) return 0;
    const tipoCuenta = datos.tipoCuenta || 'ahorros';
    if (tipoCuenta === 'ahorros') {
        return datos.saldo * 1.015;
    }
    return datos.saldo;
}

// ===== CONFIGURAR OPERACIÓN =====
function configurarOperacion(config) {
    const btnConfirmar = document.getElementById(config.btnConfirmar);
    const alertaError = document.getElementById('alerta-error');

    btnConfirmar.addEventListener('click', function () {
        const montoRaw = parseFloat(document.getElementById(config.campoMonto).value);
        alertaError.style.display = 'none';

        if (isNaN(montoRaw) || montoRaw < 1000) {
            alertaError.textContent = 'El monto mínimo es $1.000.';
            alertaError.style.display = 'block';
            return;
        }

        if (config.maxMonto && montoRaw > config.maxMonto) {
            alertaError.textContent = `El monto máximo permitido es $${formatearCOP(config.maxMonto)}.`;
            alertaError.style.display = 'block';
            return;
        }

        const datos = JSON.parse(localStorage.getItem('usuarioRegistrado'));
        let infoExtra = '';

        if (!config.esEntrada) {
            const maxRetiro = calcularMaxRetiro();

            if (montoRaw > maxRetiro) {
                const tipoCuenta = datos ? (datos.tipoCuenta || 'ahorros') : 'ahorros';
                if (tipoCuenta === 'corriente') {
                    alertaError.textContent = `Saldo insuficiente. Límite con sobregiro (20%): $${formatearCOP(maxRetiro)}.`;
                } else {
                    alertaError.textContent = `Saldo insuficiente. Tu saldo disponible es $${formatearCOP(datos.saldo)}.`;
                }
                alertaError.style.display = 'block';
                return;
            }

            // Cuenta Ahorros: aplicar interés 1.5% mensual al retiro
            const tipoCuenta = datos ? (datos.tipoCuenta || 'ahorros') : 'ahorros';
            if (tipoCuenta === 'ahorros') {
                const interes = datos.saldo * 0.015;
                // Se suma el interés al saldo antes de descontar
                datos.saldo += interes;
                datos.movimientos = datos.movimientos || [];
                datos.movimientos.push({
                    tipo: 'Interés ahorros (1.5%)',
                    monto: interes,
                    fecha: new Date().toLocaleDateString('es-CO'),
                    hora: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
                    icono: '📈'
                });
                localStorage.setItem('usuarioRegistrado', JSON.stringify(datos));
                infoExtra = `<div class="detalle-fila"><span>Interés aplicado (1.5%)</span><span style="color:#FF2D8A;">+$${formatearCOP(interes)}</span></div>`;
            }

            // Cuenta Corriente: mostrar info de sobregiro si aplica
            if (tipoCuenta === 'corriente' && montoRaw > datos.saldo) {
                const sobregirado = montoRaw - datos.saldo;
                infoExtra = `<div class="detalle-fila"><span>Sobregiro usado</span><span style="color:#e74c3c;">$${formatearCOP(sobregirado)}</span></div>`;
            }
        }

        if (config.validacionExtra) {
            const errorExtra = config.validacionExtra();
            if (errorExtra) {
                alertaError.textContent = errorExtra;
                alertaError.style.display = 'block';
                return;
            }
        }

        const montoFinal = config.esEntrada ? montoRaw : -montoRaw;
        registrarMovimiento(config.tipo, montoFinal, config.icono);

        const datosActuales = JSON.parse(localStorage.getItem('usuarioRegistrado'));
        const nuevoSaldo = datosActuales ? datosActuales.saldo : 0;
        const detalleContainer = document.getElementById('detalle-retiro');

        detalleContainer.innerHTML = `
            <div class="detalle-fila">
                <span>Operación</span>
                <span>${config.tipo}</span>
            </div>
            <div class="detalle-fila">
                <span>Monto</span>
                <span style="color:${config.esEntrada ? '#FF2D8A' : '#e74c3c'};font-weight:800;">
                    ${config.esEntrada ? '+' : '-'}$${formatearCOP(montoRaw)}
                </span>
            </div>
            ${infoExtra}
            ${config.detalleExtra ? config.detalleExtra() : ''}
            <div class="detalle-fila">
                <span>Nuevo saldo</span>
                <span>$${formatearCOP(nuevoSaldo)}</span>
            </div>
            <div class="detalle-fila">
                <span>Fecha y hora</span>
                <span>${new Date().toLocaleDateString('es-CO')} · ${new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
        `;

        document.getElementById('form-seccion').style.display = 'none';
        document.getElementById('resultado-seccion').style.display = 'block';
        actualizarSaldoMini();
    });
}

function nuevaOperacion() {
    document.getElementById('form-seccion').style.display = 'block';
    document.getElementById('resultado-seccion').style.display = 'none';
    document.querySelectorAll('input[type="number"], input[type="text"]').forEach(i => i.value = '');
    actualizarSaldoMini();
}
