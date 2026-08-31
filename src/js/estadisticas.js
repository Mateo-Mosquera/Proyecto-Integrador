// Obtener transacciones
let transacciones = JSON.parse(localStorage.getItem("transacciones")) || [];

let ingresos = 0;
let gastos = 0;
let presupuesto = 0;

// Elementos principales
const gastoPromedio = document.getElementById("kpi_gasto_promedio");
const tasaAhorro = document.getElementById("kpi_tasa_ahorro");
const topCategoria = document.getElementById("kpi_top_categoria_nombre");
const topCategoriaMonto = document.getElementById("kpi_top_categoria_monto");
const topCategoriaPorcentaje = document.getElementById("kpi_top_categoria_porcentaje");
const proyeccion = document.getElementById("kpi_proyeccion_gasto");
const totalAnalizado = document.getElementById("valor_total_analizado_gastos");
const tablaCategorias = document.getElementById("tabla_cuerpo_categorias");

// Calcular ingresos y gastos
function calcularTotales() {
    ingresos = 0;
    gastos = 0;

    for (let i = 0; i < transacciones.length; i++) {
        if (transacciones[i].tipo === "ingreso") {
            ingresos += transacciones[i].monto;
        }

        if (transacciones[i].tipo === "gasto") {
            gastos += transacciones[i].monto;
        }
    }
}

// Mostrar estadísticas principales
function mostrarEstadisticas() {
    let promedio = 0;
    let ahorro = 0;
    let gastoProyectado = 0;

    if (gastos > 0) {
        promedio = gastos / 30;
        gastoProyectado = promedio * 30;
    }

    if (ingresos > 0) {
        ahorro = ((ingresos - gastos) / ingresos) * 100;
    }

    gastoPromedio.textContent = "$" + promedio.toFixed(2);
    tasaAhorro.textContent = ahorro.toFixed(1) + "%";
    proyeccion.textContent = "$" + gastoProyectado.toFixed(2);
    totalAnalizado.textContent = "$" + gastos.toFixed(2);
}

// Calcular categorías
function calcularCategorias() {
    let categorias = {};

    for (let i = 0; i < transacciones.length; i++) {
        let t = transacciones[i];

        if (t.tipo === "gasto") {
            if (categorias[t.categoria]) {
                categorias[t.categoria] += t.monto;
            } else {
                categorias[t.categoria] = t.monto;
            }
        }
    }

    return categorias;
}

// Mostrar categoría con mayor gasto
function mostrarCategoriaMayor() {
    let categorias = calcularCategorias();
    let nombre = "Ninguna";
    let mayor = 0;

    for (let categoria in categorias) {
        if (categorias[categoria] > mayor) {
            mayor = categorias[categoria];
            nombre = categoria;
        }
    }

    let porcentaje = 0;

    if (gastos > 0) {
        porcentaje = (mayor / gastos) * 100;
    }

    topCategoria.textContent = nombre;
    topCategoriaMonto.textContent = "$" + mayor.toFixed(2);
    topCategoriaPorcentaje.textContent = porcentaje.toFixed(1) + "% del total";
}

// Mostrar presupuesto
function mostrarPresupuesto() {
    let porcentaje = 0;
    let restante = 0;

    if (presupuesto > 0) {
        porcentaje = (gastos / presupuesto) * 100;
        restante = presupuesto - gastos;
    }

    document.getElementById("presupuesto_gastado_monto").textContent = "$" + gastos.toFixed(2);
    document.getElementById("presupuesto_total_monto").textContent = "$" + presupuesto.toFixed(2);
    document.getElementById("barra_progreso_presupuesto").style.width = porcentaje + "%";

    document.getElementById("presupuesto_alerta_texto").textContent =
        "Has consumido el " + porcentaje.toFixed(1) + "% de tu presupuesto. Quedan $" + restante.toFixed(2);
}

// Mostrar tabla de categorías
function mostrarCategorias() {
    let categorias = calcularCategorias();
    tablaCategorias.innerHTML = "";

    for (let categoria in categorias) {
        let monto = categorias[categoria];
        let porcentaje = 0;

        if (gastos > 0) {
            porcentaje = (monto / gastos) * 100;
        }

        tablaCategorias.innerHTML += `
            <tr>
                <td class="px-4 py-3">${categoria}</td>
                <td class="px-4 py-3">-</td>
                <td class="px-4 py-3 text-right">$${monto.toFixed(2)}</td>
                <td class="px-4 py-3 text-right">${porcentaje.toFixed(1)}%</td>
                <td class="px-4 py-3 text-center">${porcentaje.toFixed(1)}%</td>
            </tr>
        `;
    }
}

// Gráfico de ingresos y gastos
function crearGraficoComparativa() {
    let opciones = {
        chart: {
            type: "bar",
            height: 280
        },
        series: [
            {
                name: "Ingresos",
                data: [ingresos]
            },
            {
                name: "Gastos",
                data: [gastos]
            }
        ],
        xaxis: {
            categories: ["Total"]
        }
    };

    let grafico = new ApexCharts(
        document.querySelector("#grafico_comparativa_barras"),
        opciones
    );

    grafico.render();
}

// Gráfico de categorías
function crearGraficoCategorias() {
    let categorias = calcularCategorias();
    let nombres = [];
    let valores = [];

    for (let categoria in categorias) {
        nombres.push(categoria);
        valores.push(categorias[categoria]);
    }

    if (valores.length === 0) {
        nombres = ["Sin gastos"];
        valores = [0];
    }

    let opciones = {
        chart: {
            type: "donut",
            height: 240
        },
        series: valores,
        labels: nombres
    };

    let grafico = new ApexCharts(
        document.querySelector("#grafico_donut_distribucion"),
        opciones
    );

    grafico.render();
}

// Botón configurar presupuesto
document.getElementById("btn_configurar_presupuesto").addEventListener("click", function() {
    let nuevoPresupuesto = Number(prompt("Ingresa tu presupuesto:"));

    if (nuevoPresupuesto >= 0) {
        presupuesto = nuevoPresupuesto;
        mostrarPresupuesto();
    }
});

// Botón exportar
document.getElementById("btn_exportar_reporte").addEventListener("click", function() {
    window.print();
});

// Iniciar
function iniciar() {
    calcularTotales();
    mostrarEstadisticas();
    mostrarCategoriaMayor();
    mostrarPresupuesto();
    mostrarCategorias();
    crearGraficoComparativa();
    crearGraficoCategorias();
}

iniciar();