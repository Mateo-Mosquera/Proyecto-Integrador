const formulario = document.getElementById("form_registro_transaccion");
const monto = document.getElementById("input_monto");
const gasto = document.getElementById("radio_tipo_gasto");
const ingreso = document.getElementById("radio_tipo_ingreso");
const fecha = document.getElementById("input_fecha");
const categoria = document.getElementById("select_categoria");
const cuenta = document.getElementById("select_cuenta");
const descripcion = document.getElementById("input_descripcion");
const tabla = document.getElementById("cuerpo_tabla_historial");
const buscar = document.getElementById("input_buscar_historial");
const filtroMes = document.getElementById("select_filtro_mes_historial");
const sinResultados = document.getElementById("contenedor_sin_resultados");

function obtenerTransacciones() {
    return JSON.parse(localStorage.getItem("transacciones")) || [];
}

function guardarTransacciones(transacciones) {
    localStorage.setItem("transacciones", JSON.stringify(transacciones));
}

function agregarTransaccion() {
    let tipo = "";

    if (gasto.checked) {
        tipo = "gasto";
    }

    if (ingreso.checked) {
        tipo = "ingreso";
    }

    let nueva = {
        id: Date.now(),
        tipo: tipo,
        monto: Number(monto.value),
        fecha: fecha.value,
        categoria: categoria.value,
        cuenta: cuenta.value,
        descripcion: descripcion.value
    };

    let transacciones = obtenerTransacciones();
    transacciones.push(nueva);
    guardarTransacciones(transacciones);

    formulario.reset();
    mostrarTransacciones();
}

function mostrarTransacciones() {
    let transacciones = obtenerTransacciones();
    let texto = buscar.value.toLowerCase();
    let mes = filtroMes.value;
    let cantidad = 0;

    tabla.innerHTML = "";

    for (let i = transacciones.length - 1; i >= 0; i--) {
        let t = transacciones[i];

        let descripcionTexto = t.descripcion || "";
        let coincideTexto = descripcionTexto.toLowerCase().includes(texto);
        let mesTransaccion = t.fecha.slice(5, 7) + "-" + t.fecha.slice(0, 4);
        let coincideMes = mes === "todos" || mesTransaccion === mes;

        if (coincideTexto && coincideMes) {
            let signo = t.tipo === "gasto" ? "-" : "+";

            tabla.innerHTML += `
                <tr>
                    <td class="px-4 py-3">${t.fecha}</td>
                    <td class="px-4 py-3">${t.descripcion}</td>
                    <td class="px-4 py-3">${t.categoria}</td>
                    <td class="px-4 py-3">${t.cuenta}</td>
                    <td class="px-4 py-3">${signo}$${Number(t.monto).toFixed(2)}</td>
                    <td class="px-4 py-3">
                        <button onclick="eliminarTransaccion(${t.id})">Eliminar</button>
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
    let transacciones = obtenerTransacciones();
    let nuevas = [];

    for (let i = 0; i < transacciones.length; i++) {
        if (transacciones[i].id !== id) {
            nuevas.push(transacciones[i]);
        }
    }

    guardarTransacciones(nuevas);
    mostrarTransacciones();
}

formulario.addEventListener("submit", function(event) {
    event.preventDefault();

    if (monto.value === "" || fecha.value === "" || categoria.value === "") {
        alert("Completa los campos obligatorios");
        return;
    }

    agregarTransaccion();
});

buscar.addEventListener("input", function() {
    mostrarTransacciones();
});

filtroMes.addEventListener("change", function() {
    mostrarTransacciones();
});

mostrarTransacciones();