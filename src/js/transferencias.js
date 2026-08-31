document.addEventListener('DOMContentLoaded', () => {
    // Proteger la ruta si no hay sesión
    if (localStorage.getItem('sesion_activa') !== 'true') {
        window.location.href = 'login.html';
    }
});

const formulario = document.getElementById("form_registro_transaccion");
const monto = document.getElementById("input_monto");
const gasto = document.getElementById("radio_tipo_gasto");
const ingreso = document.getElementById("radio_tipo_ingreso");
const fecha = document.getElementById("input_fecha");
const categoria = document.getElementById("select_categoria");
const cuentaSelect = document.getElementById("select_cuenta");
const descripcion = document.getElementById("input_descripcion");
const tabla = document.getElementById("cuerpo_tabla_historial");
const buscar = document.getElementById("input_buscar_historial");
const filtroMes = document.getElementById("select_filtro_mes_historial");
const sinResultados = document.getElementById("contenedor_sin_resultados");

// --- 1. LECTURA DE DATOS (LOCALSTORAGE) ---
function obtenerTransacciones() {
    return JSON.parse(localStorage.getItem("transacciones")) || [];
}

function guardarTransacciones(transacciones) {
    localStorage.setItem("transacciones", JSON.stringify(transacciones));
}

function obtenerCuentas() {
    let cuentas = JSON.parse(localStorage.getItem("cuentas"));
    if (!cuentas || cuentas.length === 0) {
        cuentas = [
            { id: "banco_pichincha", nombre: "Banco Pichincha", tipo: "Cuenta Bancaria", saldoInicial: 0 },
            { id: "efectivo", nombre: "Efectivo (Billetera)", tipo: "Físico", saldoInicial: 0 },
            { id: "caja_negocio", nombre: "Caja Negocio", tipo: "Caja Negocio", saldoInicial: 0 }
        ];
        localStorage.setItem("cuentas", JSON.stringify(cuentas));
    }
    return cuentas;
}

// --- 2. SINCRONIZAR CUENTAS CON EL SELECT ---
function cargarCuentasEnSelect() {
    let cuentas = obtenerCuentas();
    cuentaSelect.innerHTML = `<option value="" disabled selected>Selecciona una cuenta</option>`;
    
    for (let i = 0; i < cuentas.length; i++) {
        cuentaSelect.innerHTML += `<option value="${cuentas[i].id}">${cuentas[i].nombre}</option>`;
    }
}

// --- 3. CALCULAR SALDO DE UNA CUENTA (Para validación) ---
function calcularSaldoActual(idCuenta) {
    let cuentas = obtenerCuentas();
    let cuentaObj = cuentas.find(c => c.id === idCuenta);
    if (!cuentaObj) return 0;

    let saldo = Number(cuentaObj.saldoInicial);
    let transacciones = obtenerTransacciones();

    for (let i = 0; i < transacciones.length; i++) {
        if (transacciones[i].cuenta === idCuenta) {
            if (transacciones[i].tipo === "ingreso") saldo += Number(transacciones[i].monto);
            if (transacciones[i].tipo === "gasto") saldo -= Number(transacciones[i].monto);
        }
    }
    return saldo;
}

function obtenerNombreCuenta(idCuenta) {
    let cuentas = obtenerCuentas();
    let cuentaEncontrada = cuentas.find(c => c.id === idCuenta);
    return cuentaEncontrada ? cuentaEncontrada.nombre : "Cuenta Eliminada";
}

// --- 4. AGREGAR TRANSACCIÓN Y VALIDAR FONDOS ---
function agregarTransaccion() {
    let tipo = gasto.checked ? "gasto" : "ingreso";
    let valorMonto = Number(monto.value);
    let idCuentaSeleccionada = cuentaSelect.value;

    // LÓGICA MATEMÁTICA: Validación de fondos insuficientes
    if (tipo === "gasto") {
        let saldoDisponible = calcularSaldoActual(idCuentaSeleccionada);
        if (valorMonto > saldoDisponible) {
            alert(`FONDOS INSUFICIENTES.\nIntentas gastar $${valorMonto.toFixed(2)}, pero solo tienes $${saldoDisponible.toFixed(2)} en esta cuenta.`);
            return; // Detiene la ejecución, no se guarda la transacción
        }
    }

    let nueva = {
        id: Date.now(),
        tipo: tipo,
        monto: valorMonto,
        fecha: fecha.value,
        categoria: categoria.options[categoria.selectedIndex].text, // Guardamos el texto legible
        cuenta: idCuentaSeleccionada,
        descripcion: descripcion.value || "Sin descripción"
    };

    let transacciones = obtenerTransacciones();
    transacciones.push(nueva);
    guardarTransacciones(transacciones);

    formulario.reset();
    
    // Regresar la fecha a hoy por defecto
    document.getElementById("input_fecha").valueAsDate = new Date();
    
    mostrarTransacciones();
    alert("¡Movimiento registrado con éxito!");
}

// --- 5. RENDERIZAR TABLA CON ESTILOS ---
function mostrarTransacciones() {
    let transacciones = obtenerTransacciones();
    let texto = buscar.value.toLowerCase();
    let mes = filtroMes.value;
    let cantidad = 0;

    tabla.innerHTML = "";

    // Recorrer de la más nueva a la más vieja
    for (let i = transacciones.length - 1; i >= 0; i--) {
        let t = transacciones[i];

        let descripcionTexto = t.descripcion.toLowerCase();
        let coincideTexto = descripcionTexto.includes(texto);
        
        // Formato de fecha (YYYY-MM) para el filtro
        let mesTransaccion = t.fecha.slice(0, 7); 
        let coincideMes = mes === "todos" || mesTransaccion === mes; // Asumiendo que los values del select son "2026-08"

        if (coincideTexto && coincideMes) {
            let esGasto = t.tipo === "gasto";
            let signo = esGasto ? "-" : "+";
            let colorMonto = esGasto ? "text-rose-400" : "text-emerald-400";
            let colorBadge = esGasto ? "bg-rose-900/40 text-rose-400" : "bg-emerald-900/40 text-emerald-400";

            tabla.innerHTML += `
                <tr class="border-b border-gray-800 hover:bg-[#1a2333]/60 transition-colors">
                    <td class="px-4 py-4 whitespace-nowrap">${t.fecha}</td>
                    <td class="px-4 py-4 font-medium text-white">${t.descripcion}</td>
                    <td class="px-4 py-4 hidden md:table-cell">
                        <span class="${colorBadge} text-xs px-2 py-1 rounded">${t.categoria}</span>
                    </td>
                    <td class="px-4 py-4 hidden sm:table-cell">${obtenerNombreCuenta(t.cuenta)}</td>
                    <td class="px-4 py-4 text-right font-bold ${colorMonto}">${signo}$${Number(t.monto).toFixed(2)}</td>
                    <td class="px-4 py-4 text-center">
                        <button onclick="eliminarTransaccion(${t.id})" class="text-gray-500 hover:text-rose-500 transition">
                            <svg class="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                    </td>
                </tr>
            `;
            cantidad++;
        }
    }

    if (cantidad === 0) {
        sinResultados.classList.remove("hidden");
    } else {
        sinResultados.classList.add("hidden");
    }
}

function eliminarTransaccion(id) {
    if(!confirm("¿Estás seguro de eliminar este movimiento?")) return;
    
    let transacciones = obtenerTransacciones();
    let nuevas = transacciones.filter(t => t.id !== id);

    guardarTransacciones(nuevas);
    mostrarTransacciones();
}

// --- 6. EVENTOS ---
formulario.addEventListener("submit", function(event) {
    event.preventDefault();

    if (monto.value === "" || Number(monto.value) <= 0 || fecha.value === "" || categoria.value === "" || cuentaSelect.value === "") {
        alert("Por favor, completa todos los campos correctamente.");
        return;
    }

    agregarTransaccion();
});

buscar.addEventListener("input", mostrarTransacciones);
filtroMes.addEventListener("change", mostrarTransacciones);

// INICIALIZACIÓN
document.getElementById("input_fecha").valueAsDate = new Date(); // Poner fecha de hoy
cargarCuentasEnSelect();
mostrarTransacciones();