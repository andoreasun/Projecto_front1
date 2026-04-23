document.getElementById('form-registro').addEventListener('submit', function(event) {
    event.preventDefault();

    const documento = document.getElementById('documento').value.trim();
    const nombre = document.getElementById('nombre').value.trim();
    const celular = document.getElementById('celular').value.trim();
    const usuario = document.getElementById('usuario').value.trim();
    const tipoCuenta = document.getElementById('tipo-cuenta').value;
    const tipoCliente = document.getElementById('tipo-cliente').value;
    const riesgo = document.getElementById('riesgo').value;
    const pass = document.getElementById('pass').value;
    const confirmPass = document.getElementById('confirm-pass').value;

    if (pass.length < 6) {
        alert("La contraseña debe tener al menos 6 caracteres.");
        return;
    }

    if (pass !== confirmPass) {
        alert("Las contraseñas no coinciden. Verifica e intenta de nuevo.");
        return;
    }

    const regexCelular = /^3\d{9}$/;
    if (!regexCelular.test(celular)) {
        alert("Por favor ingresa un número de celular válido (ej: 3001234567).");
        return;
    }

    if (isNaN(documento) || documento.length < 5) {
        alert("El número de documento no es válido.");
        return;
    }

    const nuevoUsuario = {
        documento: documento,
        nombre: nombre,
        celular: celular,
        usuario: usuario,
        tipoCuenta: tipoCuenta,
        tipoCliente: tipoCliente,
        riesgo: riesgo,
        clave: pass,
        saldo: 500000,
        cupoUsado: 0,
        cuenta: generarNumeroCuentaMP(),
        movimientos: [
            {
                tipo: 'Bono de bienvenida',
                monto: 500000,
                fecha: new Date().toLocaleDateString('es-CO'),
                hora: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
                icono: '🎁'
            }
        ]
    };

    localStorage.setItem('usuarioRegistrado', JSON.stringify(nuevoUsuario));

    const nombreTipoCuenta = tipoCuenta === 'corriente' ? 'Cuenta Corriente' : 'Cuenta de Ahorros';
    alert(`¡Registro exitoso! Bienvenido a Mi Plata, ${nombre.split(' ')[0]}.\nTipo de cuenta: ${nombreTipoCuenta}`);
    window.location.href = "ingreso.html";
});

function generarNumeroCuentaMP() {
    return 'MP' + Math.floor(10000000 + Math.random() * 90000000).toString();
}
