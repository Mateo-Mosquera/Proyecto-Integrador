const totalBilletera = document.getElementById("valor_total_billetera");
const contenedorCuentas = document.getElementById("contenedor_tarjetas_cuentas");
const filtroCuenta = document.getElementById("filtro_cuenta_movimientos");
const tabla = document.querySelector("#tabla_movimientos_cuentas tbody");
const btnAgregar = document.getElementById("btn_add_cuenta_header");
const tarjetaAgregar = document.getElementById("tarjeta_add_cuenta");

function obtenerTransacciones() {
    return JSON.parse(localStorage.getItem("transacciones")) || [];
}

function obtenerCuentas() {
    let cuentas = JSON.parse(localStorage.getItem("cuentas"));

    if (cuentas === null) {
        cuentas = [
            {
                id: "banco_pichincha",
                nombre: "Banco Pichincha",
                tipo: "Cuenta Bancaria",
                saldoInicial: 0
            },
            {
                id: "efectivo",
                nombre: "Efectivo (Billetera)",
                tipo: "Físico",
                saldoInicial: 0
            },
            {
                id: "caja_negocio",
                nombre: "SEVEN TATTOO / ARKENSTYLE",
                tipo: "Caja Negocio",
                saldoInicial: 0
            }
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
            if (t.tipo === "ingreso") {
                saldo += Number(t.monto);
            }

            if (t.tipo === "gasto") {
                saldo -= Number(t.monto);
            }
        }
    }

    return saldo;
}

function mostrarCuentas() {
    let cuentas = obtenerCuentas();

    let extras = document.querySelectorAll(".cuenta-extra");

    for (let i = 0; i < extras.length; i++) {
        extras[i].remove();
    }

    let tarjetas = contenedorCuentas.children;

    if (cuentas[0]) {
        tarjetas[0].querySelector(".text-3xl").textContent =
            "$" + calcularSaldo(cuentas[0]).toFixed(2);
    }

    if (cuentas[1]) {
        tarjetas[1].querySelector(".text-3xl").textContent =
            "$" + calcularSaldo(cuentas[1]).toFixed(2);
    }

    if (cuentas[2]) {
        tarjetas[2].querySelector(".text-3xl").textContent =
            "$" + calcularSaldo(cuentas[2]).toFixed(2);
    }

    for (let i = 3; i < cuentas.length; i++) {
        let cuenta = cuentas[i];
        let saldo = calcularSaldo(cuenta);

        let tarjeta = document.createElement("div");
        tarjeta.className = "cuenta-extra bg-[#151c2c] p-6 rounded-2xl border border-gray-700 shadow-lg";

        tarjeta.innerHTML = `
            <div class="flex justify-between items-start mb-8">
                <div>
                    <p class="text-blue-400 text-xs font-semibold uppercase">${cuenta.tipo}</p>
                    <h3 class="text-white font-medium mt-1">${cuenta.nombre}</h3>
                </div>
                <button onclick="eliminarCuenta('${cuenta.id}')" class="text-red-400 text-sm">
                    Eliminar
                </button>
            </div>

            <p class="text-white text-3xl font-bold">$${saldo.toFixed(2)}</p>
            <p class="text-gray-500 text-sm mt-1">Cuenta personalizada</p>
        `;

        contenedorCuentas.insertBefore(tarjeta, tarjetaAgregar);
    }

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

    if (nombre === null || nombre === "") {
        return;
    }

    let tipo = prompt("Tipo de cuenta:");

    if (tipo === null || tipo === "") {
        tipo = "Otra cuenta";
    }

    let saldo = prompt("Saldo inicial:");

    if (saldo === null || saldo === "") {
        saldo = 0;
    }

    saldo = Number(saldo);

    if (isNaN(saldo)) {
        alert("El saldo debe ser un número");
        return;
    }

    let nuevaCuenta = {
        id: "cuenta_" + Date.now(),
        nombre: nombre,
        tipo: tipo,
        saldoInicial: saldo
    };

    let cuentas = obtenerCuentas();
    cuentas.push(nuevaCuenta);
    guardarCuentas(cuentas);

    mostrarCuentas();
    mostrarMovimientos();
}

function eliminarCuenta(id) {
    let cuentas = obtenerCuentas();
    let nuevas = [];

    for (let i = 0; i < cuentas.length; i++) {
        if (cuentas[i].id !== id) {
            nuevas.push(cuentas[i]);
        }
    }

    guardarCuentas(nuevas);
    mostrarCuentas();
    mostrarMovimientos();
}

function actualizarFiltro() {
    let cuentas = obtenerCuentas();

    filtroCuenta.innerHTML = `
        <option value="todas">Todas las cuentas</option>
    `;

    for (let i = 0; i < cuentas.length; i++) {
        filtroCuenta.innerHTML += `
            <option value="${cuentas[i].id}">
                ${cuentas[i].nombre}
            </option>
        `;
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
            }

            if (t.tipo === "ingreso") {
                signo = "+";
                color = "text-green-400";
            }

            tabla.innerHTML += `
                <tr class="border-b border-gray-800 hover:bg-[#1a2333] transition">
                    <td class="px-4 py-4 font-medium text-white">
                        ${t.descripcion || "Sin descripción"}
                    </td>

                    <td class="px-4 py-4">
                        ${t.categoria || "Sin categoría"}
                    </td>

                    <td class="px-4 py-4 text-gray-300">
                        ${nombreCuenta(t.cuenta)}
                    </td>

                    <td class="px-4 py-4 text-right ${color}">
                        ${signo}$${Number(t.monto).toFixed(2)}
                    </td>

                    <td class="px-4 py-4 text-center">
                        <button onclick="eliminarMovimiento(${t.id})" class="text-red-400">
                            Eliminar
                        </button>
                    </td>
                </tr>
            `;
        }
    }
}

function nombreCuenta(id) {
    let cuentas = obtenerCuentas();

    for (let i = 0; i < cuentas.length; i++) {
        if (cuentas[i].id === id) {
            return cuentas[i].nombre;
        }
    }

    return id;
}

function eliminarMovimiento(id) {
    let transacciones = obtenerTransacciones();
    let nuevas = [];

    for (let i = 0; i < transacciones.length; i++) {
        if (transacciones[i].id !== id) {
            nuevas.push(transacciones[i]);
        }
    }

    localStorage.setItem("transacciones", JSON.stringify(nuevas));

    mostrarCuentas();
    mostrarMovimientos();
}

btnAgregar.addEventListener("click", function() {
    agregarCuenta();
});

tarjetaAgregar.addEventListener("click", function() {
    agregarCuenta();
});

filtroCuenta.addEventListener("change", function() {
    mostrarMovimientos();
});

function iniciarBilletera() {
    obtenerCuentas();
    mostrarCuentas();
    mostrarMovimientos();
}

iniciarBilletera();