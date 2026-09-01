// Variables Globales
let transacciones = JSON.parse(localStorage.getItem("transacciones")) || [];
let ingresos = 0;
let gastos = 0;
let presupuesto = 0;
let graficoComparativa = null;

// Elementos del DOM
const gastoPromedio = document.getElementById("kpi_gasto_promedio");
const tasaAhorro = document.getElementById("kpi_tasa_ahorro");
const topCategoria = document.getElementById("kpi_top_categoria_nombre");
const topCategoriaMonto = document.getElementById("kpi_top_categoria_monto");
const topCategoriaPorcentaje = document.getElementById("kpi_top_categoria_porcentaje");
const proyeccion = document.getElementById("kpi_proyeccion_gasto");
const totalAnalizado = document.getElementById("valor_total_analizado_gastos");
const tablaCategorias = document.getElementById("tabla_cuerpo_categorias");

// PALETA DE COLORES CONSISTENTES
const PALETA_COLORES = [
    "#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#f43f5e", 
    "#06b6d4", "#84cc16", "#ec4899", "#f97316", "#6366f1"
];

function obtenerColorCategoria(nombreCategoria) {
    let hash = 0;
    for (let i = 0; i < nombreCategoria.length; i++) {
        hash = nombreCategoria.charCodeAt(i) + ((hash << 5) - hash);
    }
    let index = Math.abs(hash) % PALETA_COLORES.length;
    return PALETA_COLORES[index];
}

function calcularTotales() {
    ingresos = 0;
    gastos = 0;
    for (let i = 0; i < transacciones.length; i++) {
        if (transacciones[i].tipo === "ingreso") ingresos += Number(transacciones[i].monto);
        if (transacciones[i].tipo === "gasto") gastos += Number(transacciones[i].monto);
    }
}

function mostrarEstadisticas() {
    let promedio = 0;
    let ahorro = 0;
    let gastoProyectado = 0;

    // Obtener datos reales del calendario (Fechas de hoy)
    let hoy = new Date();
    let diaActual = hoy.getDate();
    let diasMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();

    if (gastos > 0) {
        promedio = gastos / diaActual; 
        gastoProyectado = promedio * diasMes;
    }

    if (ingresos > 0) {
        ahorro = ((ingresos - gastos) / ingresos) * 100;
        if (ahorro < 0) ahorro = 0; // Tasa mínima de 0 si los gastos superan los ingresos
    }

    gastoPromedio.textContent = "$" + promedio.toFixed(2);
    tasaAhorro.textContent = ahorro.toFixed(1) + "%";
    proyeccion.textContent = "$" + gastoProyectado.toFixed(2);
    totalAnalizado.textContent = "$" + gastos.toFixed(2);

    // Actualiza el texto para reflejar los días transcurridos
    const metaText = document.getElementById("kpi_gasto_promedio_meta");
    if(metaText && metaText.nextElementSibling) {
        metaText.nextElementSibling.textContent = `${diaActual} días analizados`;
    }
}

function calcularCategorias() {
    let categorias = {};
    for (let i = 0; i < transacciones.length; i++) {
        let t = transacciones[i];
        if (t.tipo === "gasto") {
            let monto = Number(t.monto);
            if (categorias[t.categoria]) {
                categorias[t.categoria] += monto;
            } else {
                categorias[t.categoria] = monto;
            }
        }
    }
    return categorias;
}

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

    let porcentaje = gastos > 0 ? (mayor / gastos) * 100 : 0;

    topCategoria.textContent = nombre;
    topCategoriaMonto.textContent = "$" + mayor.toFixed(2);
    topCategoriaPorcentaje.textContent = porcentaje.toFixed(1) + "% del total";
}

function mostrarPresupuesto() {
    let porcentaje = 0;
    let restante = 0;

    if (presupuesto > 0) {
        porcentaje = (gastos / presupuesto) * 100;
        if (porcentaje > 100) porcentaje = 100; // Limitar visualmente al 100%
        restante = presupuesto - gastos;
    }

    document.getElementById("presupuesto_gastado_monto").textContent = "$" + gastos.toFixed(2);
    document.getElementById("presupuesto_total_monto").textContent = "$" + presupuesto.toFixed(2);
    document.getElementById("barra_progreso_presupuesto").style.width = porcentaje + "%";

    let estadoPresupuesto = document.getElementById("presupuesto_alerta_texto");
    if (restante >= 0) {
        estadoPresupuesto.innerHTML = `Has consumido el <strong class="text-blue-400">${porcentaje.toFixed(1)}%</strong> de tu presupuesto. Quedan <strong>$${restante.toFixed(2)}</strong> disponibles.`;
    } else {
        estadoPresupuesto.innerHTML = `Te has excedido del presupuesto por <strong class="text-rose-400">$${Math.abs(restante).toFixed(2)}</strong>.`;
    }
}

function mostrarCategorias() {
    let categorias = calcularCategorias();
    tablaCategorias.innerHTML = "";

    for (let categoria in categorias) {
        let monto = categorias[categoria];
        let porcentaje = gastos > 0 ? (monto / gastos) * 100 : 0;
        let color = obtenerColorCategoria(categoria);

        tablaCategorias.innerHTML += `
            <tr class="hover:bg-[#1a2333]/50 transition">
                <td class="px-4 py-3.5 font-medium text-white flex items-center gap-3">
                    <span class="w-3 h-3 rounded-full" style="background-color: ${color}"></span>
                    <span>${categoria}</span>
                </td>
                <td class="px-4 py-3.5 text-gray-400">-</td>
                <td class="px-4 py-3.5 text-right font-semibold text-white">$${monto.toFixed(2)}</td>
                <td class="px-4 py-3.5 text-right text-gray-400">${porcentaje.toFixed(1)}%</td>
                <td class="px-4 py-3.5">
                    <div class="w-24 bg-gray-800 rounded-full h-1.5 mx-auto">
                        <div class="h-1.5 rounded-full" style="width: ${porcentaje.toFixed(1)}%; background-color: ${color}"></div>
                    </div>
                </td>
            </tr>
        `;
    }
}

// NUEVA: FILTRO DE CUENTAS
function cargarFiltroCuentasGrafico() {
    let cuentas = JSON.parse(localStorage.getItem("cuentas")) || [];
    let select = document.getElementById("filtro_grafico_cuentas");
    
    if (!select) return;
    
    select.innerHTML = '<option value="todas">Todas las cuentas</option>';
    cuentas.forEach(c => {
        select.innerHTML += `<option value="${c.id}">${c.nombre}</option>`;
    });

    select.addEventListener("change", (e) => {
        actualizarGraficoComparativa(e.target.value);
    });
}

// ACTUALIZADA: GRÁFICO COMPARATIVA RESPONSIVE AL FILTRO
function actualizarGraficoComparativa(cuentaId = "todas") {
    let ingresosFiltrados = 0;
    let gastosFiltrados = 0;

    transacciones.forEach(t => {
        if (cuentaId === "todas" || t.cuenta === cuentaId) {
            let monto = Number(t.monto);
            if (t.tipo === "ingreso") ingresosFiltrados += monto;
            if (t.tipo === "gasto") gastosFiltrados += monto;
        }
    });

    let opciones = {
        chart: { type: "bar", height: 280, toolbar: { show: false } },
        series: [
            { name: "Ingresos", data: [ingresosFiltrados] },
            { name: "Gastos", data: [gastosFiltrados] }
        ],
        colors: ["#10b981", "#f43f5e"], 
        xaxis: { categories: ["Balance de flujo de caja"], labels: { style: { colors: '#9ca3af' } } },
        yaxis: { labels: { style: { colors: '#9ca3af' } } },
        plotOptions: {
            bar: { borderRadius: 4, dataLabels: { position: 'top' } }
        },
        dataLabels: {
            enabled: true,
            formatter: function (val) { return "$" + val.toFixed(2); },
            style: { colors: ["#ffffff"] },
            offsetY: -20
        },
        legend: { labels: { colors: '#9ca3af' } },
        grid: { borderColor: '#1f2937' }
    };

    let contenedor = document.querySelector("#grafico_comparativa_barras");
    
    if (!graficoComparativa) {
        contenedor.innerHTML = ""; 
        graficoComparativa = new ApexCharts(contenedor, opciones);
        graficoComparativa.render();
    } else {
        graficoComparativa.updateOptions(opciones);
    }
}

// ACTUALIZADA: GRÁFICO CATEGORÍAS CON COLORES EXACTOS
function crearGraficoCategorias() {
    let categorias = calcularCategorias();
    let nombres = [];
    let valores = [];
    let colores = [];

    for (let categoria in categorias) {
        nombres.push(categoria);
        valores.push(categorias[categoria]);
        colores.push(obtenerColorCategoria(categoria));
    }

    if (valores.length === 0) {
        nombres = ["Sin gastos"];
        valores = [0];
        colores = ["#374151"]; // Gris si no hay data
    }

    let opciones = {
        chart: { type: "donut", height: 280 },
        series: valores,
        labels: nombres,
        colors: colores,
        legend: { 
            show: true, 
            position: 'bottom', 
            labels: { colors: '#9ca3af' } 
        },
        tooltip: { y: { formatter: function(val) { return "$" + val.toFixed(2); } } },
        stroke: { width: 1, colors: ['#0f1523'] }
    };

    let contenedor = document.querySelector("#grafico_donut_distribucion");
    contenedor.innerHTML = ""; 

    let grafico = new ApexCharts(contenedor, opciones);
    grafico.render();
    
    let totalCategoriasCount = document.getElementById("total_categorias_count");
    if(totalCategoriasCount) {
        let nCat = (valores.length === 1 && valores[0] === 0) ? 0 : nombres.length;
        totalCategoriasCount.textContent = nCat + (nCat === 1 ? " Categoría" : " Categorías");
    }
}

// EVENTOS DE BOTONES
document.getElementById("btn_configurar_presupuesto")?.addEventListener("click", function() {
    let nuevoPresupuesto = Number(prompt("Ingresa tu presupuesto general (Ej. 1000):"));
    if (!isNaN(nuevoPresupuesto) && nuevoPresupuesto >= 0) {
        presupuesto = nuevoPresupuesto;
        mostrarPresupuesto();
    }
});

document.getElementById("btn_exportar_reporte")?.addEventListener("click", function() {
    window.print();
});

// INICIAR
function iniciar() {
    calcularTotales();
    mostrarEstadisticas();
    mostrarCategoriaMayor();
    mostrarPresupuesto();
    mostrarCategorias();
    cargarFiltroCuentasGrafico();
    actualizarGraficoComparativa("todas");
    crearGraficoCategorias();
}

iniciar();