const btnAnterior = document.getElementById("btn_mes_anterior");
const btnSiguiente = document.getElementById("btn_mes_siguiente");
const mesTexto = document.getElementById("mes_actual_texto");
const calendario = document.getElementById("contenedor_calendario");
const detalleFecha = document.getElementById("detalle_fecha_seleccionada");
const detalleIngresos = document.getElementById("detalle_total_ingresos");
const detalleGastos = document.getElementById("detalle_total_gastos");
const listaDia = document.getElementById("lista_transacciones_dia");
const estadoVacio = document.getElementById("estado_vacio_dia");
const btnAgregar = document.getElementById("btn_add_transaccion_fecha");

let fechaActual = new Date();
let mesActual = fechaActual.getMonth();
let anioActual = fechaActual.getFullYear();
let fechaSeleccionada = "";

function obtenerTransacciones() {
    return JSON.parse(localStorage.getItem("transacciones")) || [];
}

function obtenerNombreMes(mes) {
    let meses = [
        "Enero",
        "Febrero",
        "Marzo",
        "Abril",
        "Mayo",
        "Junio",
        "Julio",
        "Agosto",
        "Septiembre",
        "Octubre",
        "Noviembre",
        "Diciembre"
    ];

    return meses[mes];
}

function formatearNumero(numero) {
    if (numero < 10) {
        return "0" + numero;
    }

    return numero;
}

function crearFecha(anio, mes, dia) {
    return anio + "-" + formatearNumero(mes + 1) + "-" + formatearNumero(dia);
}

function mostrarMes() {
    mesTexto.textContent = obtenerNombreMes(mesActual) + " " + anioActual;
}

function crearCalendario() {
    calendario.innerHTML = `
        <div class="calendar-header-cell">LUN</div>
        <div class="calendar-header-cell">MAR</div>
        <div class="calendar-header-cell">MIÉ</div>
        <div class="calendar-header-cell">JUE</div>
        <div class="calendar-header-cell">VIE</div>
        <div class="calendar-header-cell text-blue-400">SÁB</div>
        <div class="calendar-header-cell text-rose-400">DOM</div>
    `;

    let primerDia = new Date(anioActual, mesActual, 1).getDay();
    let diasMes = new Date(anioActual, mesActual + 1, 0).getDate();

    if (primerDia === 0) {
        primerDia = 7;
    }

    for (let i = 1; i < primerDia; i++) {
        calendario.innerHTML += `
            <div class="calendar-day calendar-day-inactive"></div>
        `;
    }

    for (let dia = 1; dia <= diasMes; dia++) {
        let fecha = crearFecha(anioActual, mesActual, dia);

        calendario.innerHTML += `
            <div class="calendar-day" data-fecha="${fecha}">
                <span class="calendar-date-num">${dia}</span>
                <div id="eventos_${fecha}"></div>
            </div>
        `;
    }

    mostrarEventos();
    configurarDias();
}

function mostrarEventos() {
    let transacciones = obtenerTransacciones();

    for (let i = 0; i < transacciones.length; i++) {
        let t = transacciones[i];
        let contenedor = document.getElementById("eventos_" + t.fecha);

        if (contenedor) {
            let signo = "";
            let clase = "";

            if (t.tipo === "ingreso") {
                signo = "+";
                clase = "calendar-event-income";
            }

            if (t.tipo === "gasto") {
                signo = "-";
                clase = "calendar-event-expense";
            }

            contenedor.innerHTML += `
                <div class="calendar-event ${clase}">
                    ${signo}$${Number(t.monto).toFixed(2)} ${t.descripcion || ""}
                </div>
            `;
        }
    }
}

function configurarDias() {
    let dias = document.querySelectorAll(".calendar-day[data-fecha]");

    for (let i = 0; i < dias.length; i++) {
        dias[i].addEventListener("click", function() {
            let anteriores = document.querySelectorAll(".calendar-day-active");

            for (let j = 0; j < anteriores.length; j++) {
                anteriores[j].classList.remove("calendar-day-active");
            }

            this.classList.add("calendar-day-active");

            fechaSeleccionada = this.getAttribute("data-fecha");

            mostrarDetalleDia(fechaSeleccionada);
        });
    }
}

function mostrarDetalleDia(fecha) {
    let transacciones = obtenerTransacciones();
    let ingresos = 0;
    let gastos = 0;
    let cantidad = 0;

    listaDia.innerHTML = "";

    let partes = fecha.split("-");
    let anio = Number(partes[0]);
    let mes = Number(partes[1]) - 1;
    let dia = Number(partes[2]);

    detalleFecha.textContent =
        dia + " de " + obtenerNombreMes(mes) + " de " + anio;

    for (let i = 0; i < transacciones.length; i++) {
        let t = transacciones[i];

        if (t.fecha === fecha) {
            let signo = "";
            let color = "";

            if (t.tipo === "ingreso") {
                ingresos += Number(t.monto);
                signo = "+";
                color = "text-emerald-400";
            }

            if (t.tipo === "gasto") {
                gastos += Number(t.monto);
                signo = "-";
                color = "text-rose-400";
            }

            listaDia.innerHTML += `
                <li class="bg-[#0f1523] p-3 rounded-xl border border-gray-800 flex justify-between items-center">
                    <div>
                        <p class="text-sm font-medium text-white">
                            ${t.descripcion || "Sin descripción"}
                        </p>
                        <p class="text-[10px] text-gray-500">
                            ${t.categoria || "Sin categoría"} • ${t.cuenta || "Sin cuenta"}
                        </p>
                    </div>

                    <span class="text-sm font-bold ${color}">
                        ${signo}$${Number(t.monto).toFixed(2)}
                    </span>
                </li>
            `;

            cantidad++;
        }
    }

    detalleIngresos.textContent = "+$" + ingresos.toFixed(2);
    detalleGastos.textContent = "-$" + gastos.toFixed(2);

    if (cantidad === 0) {
        estadoVacio.classList.remove("hidden");
        estadoVacio.classList.add("flex");
    } else {
        estadoVacio.classList.add("hidden");
        estadoVacio.classList.remove("flex");
    }
}

btnAnterior.addEventListener("click", function() {
    mesActual--;

    if (mesActual < 0) {
        mesActual = 11;
        anioActual--;
    }

    mostrarMes();
    crearCalendario();
});

btnSiguiente.addEventListener("click", function() {
    mesActual++;

    if (mesActual > 11) {
        mesActual = 0;
        anioActual++;
    }

    mostrarMes();
    crearCalendario();
});

btnAgregar.addEventListener("click", function() {
    window.location.href = "transacciones.html";
});

function iniciarCalendario() {
    mostrarMes();
    crearCalendario();

    let hoy = new Date();
    fechaSeleccionada = crearFecha(
        hoy.getFullYear(),
        hoy.getMonth(),
        hoy.getDate()
    );

    mostrarDetalleDia(fechaSeleccionada);
}

iniciarCalendario();