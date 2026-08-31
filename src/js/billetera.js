const totalBilletera = document.getElementById("valor_total_billetera");
const contenedorCuentas = document.getElementById("contenedor_tarjetas_cuentas");
const filtroCuenta = document.getElementById("filtro_cuenta_movimientos");
const tabla = document.getElementById("cuerpo_movimientos_cuentas");
const btnAgregar = document.getElementById("btn_add_cuenta_header");
const tarjetaAgregar = document.getElementById("tarjeta_add_cuenta");

// --- Protección Global de Rutas y Datos de Configuración ---
document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('sesion_activa') !== 'true') {
        window.location.href = 'login.html';
    }
    
    // Cargar avatar de configuración si existe
    const imgPerfil = document.getElementById('img_perfil_billetera');
    const avatarGuardado = localStorage.getItem('avatar_usuario');
    if (imgPerfil && avatarGuardado) {
        imgPerfil.src = avatarGuardado;
    }
    if (imgPerfil) {
        imgPerfil.addEventListener('click', () => {
            window.location.href = 'configuracion.html';
        });
    }
});

function obtenerTransacciones() {
    return JSON.parse(localStorage.getItem("transacciones")) || [];
}

function obtenerCuentas() {
    let cuentas = JSON.parse(localStorage.getItem("cuentas"));

    if (cuentas === null || cuentas.length === 0) {
        cuentas = [
            { id: "banco_pichincha", nombre: "Banco Pichincha", tipo: "Cuenta Bancaria", saldoInicial: 0 },
            { id: "efectivo", nombre: "Efectivo (Billetera)", tipo: "Físico", saldoInicial: 0 },
            { id: "caja_negocio", nombre: "SEVEN TATTOO / ARKENSTYLE", tipo: "Caja Negocio", saldoInicial: 0 }
        ];
        localStorage.setItem("cuentas", JSON.stringify(cuentas));
    }

    return cuentas;
}

function guardarCuentas(cuentas) {
    localStorage.setItem("cuentas", JSON.stringify(cuentas));
}

function calcularSaldo(cuenta) {
    let transacciones = obtenerTransacciones();
    let saldo = Number(cuenta.saldoInicial);

    for (let i = 0; i < transacciones.length; i++) {
        let t = transacciones[i];
        if (t.cuenta === cuenta.id) {
            if (t.tipo === "ingreso") saldo += Number(t.monto);
            if (t.tipo === "gasto") saldo -= Number(t.monto);
        }
    }
    return saldo;
}

function mostrarCuentas() {
    let cuentas = obtenerCuentas();

    // Eliminar tarjetas renderizadas previamente para evitar duplicados
    let tarjetasPrevias = document.querySelectorAll(".cuenta-dinamica");
    tarjetasPrevias.forEach(t => t.remove());

    cuentas.forEach(cuenta => {
        let saldo = calcularSaldo(cuenta);
        let tarjeta = document.createElement("div");
        
        // Estilos condicionales para mantener el diseño visual de las cuentas predeterminadas
        let bgClass = "bg-[#151c2c] border-gray-700 hover:border-gray-500";
        let badgeColor = "text-gray-400";
        let textColor = "text-white";
        let blurColor = "bg-gray-500/10";
        
        if (cuenta.id === "banco_pichincha") {
            bgClass = "bg-gradient-to-br from-blue-900 to-[#101b3b] border-blue-800/50 hover:border-blue-500";
            badgeColor = "text-blue-300";
            textColor = "text-blue-400";
            blurColor = "bg-blue-500/10";
        } else if (cuenta.id === "efectivo") {
            bgClass = "bg-gradient-to-br from-[#12231e] to-[#0a1411] border-green-900/50 hover:border-green-500";
            badgeColor = "text-green-400";
            textColor = "text-green-500";
            blurColor = "bg-green-500/10";
        } else if (cuenta.id === "caja_negocio") {
            bgClass = "bg-gradient-to-br from-purple-900/50 to-[#151c2c] border-purple-800/50 hover:border-purple-500";
            badgeColor = "text-purple-300";
            textColor = "text-purple-400";
            blurColor = "bg-purple-500/10";
        }

        tarjeta.className = `cuenta-dinamica ${bgClass} p-6 rounded-2xl border shadow-lg relative overflow-hidden group transition`;

        // Generar botones de edición y eliminación, omitiéndolos si la cuenta es 'efectivo'
        let accionesHtml = "";
        if (cuenta.id !== "efectivo") {
            accionesHtml = `
                <div class="flex flex-col gap-2 relative z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onclick="editarCuenta('${cuenta.id}')" class="text-xs bg-blue-500/20 text-blue-400 border border-blue-500/30 hover:bg-blue-500 hover:text-white px-2 py-1 rounded transition">Editar</button>
                    <button onclick="eliminarCuenta('${cuenta.id}')" class="text-xs bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500 hover:text-white px-2 py-1 rounded transition">Eliminar</button>
                </div>
            `;
        }

        tarjeta.innerHTML = `
            <div class="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full ${blurColor} blur-2xl pointer-events-none"></div>
            <div class="flex justify-between items-start mb-8 relative z-10">
                <div>
                    <p class="${badgeColor} text-xs font-semibold uppercase tracking-wider">${cuenta.tipo}</p>
                    <h3 class="text-white font-medium mt-1">${cuenta.nombre}</h3>
                </div>
                ${accionesHtml}
            </div>
            <div class="relative z-10">
                <p class="text-white text-3xl font-bold">$${saldo.toFixed(2)}</p>
                <p class="${textColor} opacity-70 text-sm mt-1">Saldo disponible</p>
            </div>
        `;

        // Insertar tarjeta antes del botón de añadir nueva cuenta
        contenedorCuentas.insertBefore(tarjeta, tarjetaAgregar);
    });

    mostrarTotal();
    actualizarFiltro();
}

function mostrarTotal() {
    let cuentas = obtenerCuentas();
    let total = 0;

    for (let i = 0; i < cuentas.length; i++) {
        total += calcularSaldo(cuentas[i]);
    }

    totalBilletera.textContent = "$" + total.toFixed(2);
}

function agregarCuenta() {
    let nombre = prompt("Nombre de la nueva cuenta:");
    if (nombre === null || nombre.trim() === "") return;

    let tipo = prompt("Tipo de cuenta (Ej. Banco, Tarjeta, Ahorro):");
    if (tipo === null || tipo.trim() === "") tipo = "Otra cuenta";

    let saldo = prompt("Saldo inicial ($):");
    if (saldo === null || saldo.trim() === "") saldo = 0;

    saldo = Number(saldo);
    if (isNaN(saldo)) {
        alert("El saldo debe ser un valor numérico válido.");
        return;
    }

    let nuevaCuenta = {
        id: "cuenta_" + Date.now(),
        nombre: nombre.trim(),
        tipo: tipo.trim(),
        saldoInicial: saldo
    };

    let cuentas = obtenerCuentas();
    cuentas.push(nuevaCuenta);
    guardarCuentas(cuentas);

    mostrarCuentas();
}

function editarCuenta(id) {
    if (id === 'efectivo') {
        alert("La cuenta de Efectivo no puede ser editada.");
        return;
    }

    let cuentas = obtenerCuentas();
    let index = cuentas.findIndex(c => c.id === id);
    if (index === -1) return;

    // 1. Editar Nombre
    let nuevoNombre = prompt("Editar nombre de la cuenta:", cuentas[index].nombre);
    if (nuevoNombre === null) return; 

    // 2. Editar Tipo
    let nuevoTipo = prompt("Editar tipo de cuenta:", cuentas[index].tipo);
    if (nuevoTipo === null) return; 

    // 3. Editar Saldo Inicial (¡Lo que faltaba!)
    let nuevoSaldo = prompt("Editar saldo inicial base ($):", cuentas[index].saldoInicial);
    if (nuevoSaldo === null) return;

    let saldoNumerico = Number(nuevoSaldo);
    if (isNaN(saldoNumerico)) {
        alert("El saldo inicial debe ser un número válido.");
        return;
    }

    // Aplicar los cambios solo si no están en blanco
    if (nuevoNombre.trim() !== "") cuentas[index].nombre = nuevoNombre.trim();
    if (nuevoTipo.trim() !== "") cuentas[index].tipo = nuevoTipo.trim();
    cuentas[index].saldoInicial = saldoNumerico; // Se actualiza el saldo base

    guardarCuentas(cuentas);
    mostrarCuentas();
    mostrarMovimientos();
}

function eliminarCuenta(id) {
    if (id === 'efectivo') {
        alert("La cuenta de Efectivo es principal y no puede ser eliminada.");
        return;
    }

    if (!confirm("¿Estás seguro de que deseas eliminar esta cuenta? Este cambio no afectará el historial de movimientos.")) {
        return;
    }

    let cuentas = obtenerCuentas();
    let nuevas = cuentas.filter(cuenta => cuenta.id !== id);

    guardarCuentas(nuevas);
    mostrarCuentas();
    mostrarMovimientos();
}

function actualizarFiltro() {
    let cuentas = obtenerCuentas();
    let valorActual = filtroCuenta.value; // Conservar el filtro activo si se recarga

    filtroCuenta.innerHTML = `<option value="todas">Todas las cuentas</option>`;

    for (let i = 0; i < cuentas.length; i++) {
        filtroCuenta.innerHTML += `
            <option value="${cuentas[i].id}">
                ${cuentas[i].nombre}
            </option>
        `;
    }
    
    // Restaurar valor previo
    if([...filtroCuenta.options].some(opt => opt.value === valorActual)) {
        filtroCuenta.value = valorActual;
    }
}

function mostrarMovimientos() {
    let transacciones = obtenerTransacciones();
    let cuenta = filtroCuenta.value;

    tabla.innerHTML = "";

    for (let i = transacciones.length - 1; i >= 0; i--) {
        let t = transacciones[i];

        if (cuenta === "todas" || t.cuenta === cuenta) {
            let signo = "";
            let color = "";

            if (t.tipo === "gasto") {
                signo = "-";
                color = "text-red-400";
            } else if (t.tipo === "ingreso") {
                signo = "+";
                color = "text-green-400";
            }

            tabla.innerHTML += `
                <tr class="hover:bg-[#1a2333] transition">
                    <td class="px-4 py-4 font-medium text-white">${t.descripcion || "Sin descripción"}</td>
                    <td class="px-4 py-4">${t.categoria || "Sin categoría"}</td>
                    <td class="px-4 py-4 text-gray-300">${nombreCuenta(t.cuenta)}</td>
                    <td class="px-4 py-4 text-right font-bold ${color}">${signo}$${Number(t.monto).toFixed(2)}</td>
                    <td class="px-4 py-4 text-center">
                        <button onclick="eliminarMovimiento(${t.id})" class="text-gray-500 hover:text-rose-500 transition">
                            <svg class="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                    </td>
                </tr>
            `;
        }
    }
    
    if (tabla.innerHTML === "") {
        tabla.innerHTML = `<tr><td colspan="5" class="text-center py-8 text-gray-500">No hay movimientos registrados en esta cuenta.</td></tr>`;
    }
}

function nombreCuenta(id) {
    let cuentas = obtenerCuentas();
    for (let i = 0; i < cuentas.length; i++) {
        if (cuentas[i].id === id) return cuentas[i].nombre;
    }
    return id;
}

function eliminarMovimiento(id) {
    if (!confirm("¿Borrar este movimiento del historial?")) return;
    
    let transacciones = obtenerTransacciones();
    let nuevas = transacciones.filter(t => t.id !== id);

    localStorage.setItem("transacciones", JSON.stringify(nuevas));

    mostrarCuentas();
    mostrarMovimientos();
}

// Eventos de botones
btnAgregar.addEventListener("click", agregarCuenta);
tarjetaAgregar.addEventListener("click", agregarCuenta);
filtroCuenta.addEventListener("change", mostrarMovimientos);

function iniciarBilletera() {
    obtenerCuentas();
    mostrarCuentas();
    mostrarMovimientos();
}
iniciarBilletera();