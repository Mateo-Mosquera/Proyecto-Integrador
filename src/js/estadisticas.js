document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('sesion_activa') !== 'true') {
        window.location.href = 'login.html';
    }
});

let transacciones = JSON.parse(localStorage.getItem("transacciones")) || [];
let presupuesto = Number(localStorage.getItem("presupuesto_mensual")) || 0;

let ingresosGlobales = 0;
let gastosGlobales = 0;

// Gráficos de ApexCharts
let chartComparativa = null;
let chartDonut = null;

// Elementos del DOM
const gastoPromedio = document.getElementById("kpi_gasto_promedio");
const tasaAhorro = document.getElementById("kpi_tasa_ahorro");
const topCategoria = document.getElementById("kpi_top_categoria_nombre");
const topCategoriaMonto = document.getElementById("kpi_top_categoria_monto");
const topCategoriaPorcentaje = document.getElementById("kpi_top_categoria_porcentaje");
const proyeccion = document.getElementById("kpi_proyeccion_gasto");
const totalAnalizado = document.getElementById("valor_total_analizado_gastos");
const tablaCategorias = document.getElementById("tabla_cuerpo_categorias");
const filtroCuentaGrafico = document.getElementById("filtro_grafico_cuentas");
const filtroTipoCategoria = document.getElementById("filtro_tipo_categoria");
const totalCategoriasCount = document.getElementById("total_categorias_count");

// --- 1. CARGAR CUENTAS EN EL FILTRO ---
function cargarCuentasFiltro() {
    let cuentas = JSON.parse(localStorage.getItem("cuentas")) || [];
    filtroCuentaGrafico.innerHTML = '<option value="todas">Todas las cuentas</option>';
    cuentas.forEach(c => {
        filtroCuentaGrafico.innerHTML += `<option value="${c.id}">${c.nombre}</option>`;
    });
}

// --- 2. CÁLCULOS GLOBALES (KPIs Superiores) ---
function calcularTotalesKPIs() {
    ingresosGlobales = 0;
    gastosGlobales = 0;

    transacciones.forEach(t => {
        if (t.tipo === "ingreso") ingresosGlobales += Number(t.monto);
        if (t.tipo === "gasto") gastosGlobales += Number(t.monto);
    });

    let promedio = gastosGlobales > 0 ? gastosGlobales / 30 : 0;
    let gastoProyectado = promedio * 30;
    let ahorro = ingresosGlobales > 0 ? ((ingresosGlobales - gastosGlobales) / ingresosGlobales) * 100 : 0;

    gastoPromedio.textContent = "$" + promedio.toFixed(2);
    tasaAhorro.textContent = ahorro.toFixed(1) + "%";
    proyeccion.textContent = "$" + gastoProyectado.toFixed(2);
    totalAnalizado.textContent = "$" + gastosGlobales.toFixed(2);
}

// --- 3. GRÁFICO COMPARATIVO SINCORNIZADO ---
function actualizarGraficoComparativo() {
    let idCuentaFiltro = filtroCuentaGrafico.value;
    let ingGrafico = 0;
    let gasGrafico = 0;

    transacciones.forEach(t => {
        if (idCuentaFiltro === "todas" || t.cuenta === idCuentaFiltro) {
            if (t.tipo === "ingreso") ingGrafico += Number(t.monto);
            if (t.tipo === "gasto") gasGrafico += Number(t.monto);
        }
    });

    if (chartComparativa) chartComparativa.destroy();

    let opciones = {
        chart: { type: "bar", height: 280, foreColor: '#9ca3af', toolbar: { show: false } },
        series: [
            { name: "Ingresos", data: [ingGrafico] },
            { name: "Gastos", data: [gasGrafico] }
        ],
        colors: ['#10b981', '#f43f5e'],
        xaxis: { categories: ["Balance"] },
        plotOptions: { bar: { borderRadius: 4, columnWidth: '40%' } },
        dataLabels: { enabled: false },
        grid: { borderColor: '#1f2937' },
        theme: { mode: 'dark' }
    };

    chartComparativa = new ApexCharts(document.querySelector("#grafico_comparativa_barras"), opciones);
    chartComparativa.render();
}

// --- 4. TABLA DINÁMICA POR TIPO (Solo Gastos / Solo Ingresos) ---
function actualizarTablaCategorias() {
    let tipoSeleccionado = filtroTipoCategoria.value; // "gasto" o "ingreso"
    let categorias = {};
    let totalSeccion = 0;

    transacciones.forEach(t => {
        if (t.tipo === tipoSeleccionado) {
            categorias[t.categoria] = (categorias[t.categoria] || 0) + Number(t.monto);
            totalSeccion += Number(t.monto);
        }
    });

    tablaCategorias.innerHTML = "";
    totalCategoriasCount.textContent = Object.keys(categorias).length + " Categorías";

    // Estilos dependiendo del tipo
    let colorBadge = tipoSeleccionado === "gasto" ? "bg-rose-500" : "bg-emerald-500";
    let colorTexto = tipoSeleccionado === "gasto" ? "text-rose-400" : "text-emerald-400";

    // Ordenar categorías de mayor a menor monto
    let categoriasOrdenadas = Object.entries(categorias).sort((a, b) => b[1] - a[1]);

    if (categoriasOrdenadas.length === 0) {
        tablaCategorias.innerHTML = `<tr><td colspan="4" class="text-center py-6 text-gray-500">No hay transacciones registradas de este tipo.</td></tr>`;
        return;
    }

    categoriasOrdenadas.forEach(([cat, monto]) => {
        let porcentaje = totalSeccion > 0 ? (monto / totalSeccion) * 100 : 0;

        tablaCategorias.innerHTML += `
            <tr class="hover:bg-[#1a2333]/50 transition">
                <td class="px-4 py-3.5 font-medium text-white flex items-center gap-3">
                    <span class="w-3 h-3 rounded-full ${colorBadge}"></span>
                    <span>${cat}</span>
                </td>
                <td class="px-4 py-3.5 text-right font-semibold text-white">$${monto.toFixed(2)}</td>
                <td class="px-4 py-3.5 text-right text-gray-400">${porcentaje.toFixed(1)}%</td>
                <td class="px-4 py-3.5">
                    <div class="w-24 bg-gray-800 rounded-full h-1.5 mx-auto">
                        <div class="${colorBadge} h-1.5 rounded-full" style="width: ${porcentaje}%"></div>
                    </div>
                </td>
            </tr>
        `;
    });
}

// --- 5. GRÁFICO DONUT (KPI TOP CATEGORIA) ---
// --- 5. GRÁFICO DONUT (KPI TOP CATEGORIA) ---
function actualizarGraficoDonutYTopCat() {
    let categoriasGastos = {};
    
    // 1. Agrupar categorías y limpiar datos antiguos vacíos
    transacciones.forEach(t => {
        if (t.tipo === "gasto") {
            // Si la categoría está vacía o es undefined (datos viejos), le asignamos un nombre visible
            let nombreCategoria = (t.categoria && t.categoria.trim() !== "") ? t.categoria : "Sin Categoría / Otros";
            categoriasGastos[nombreCategoria] = (categoriasGastos[nombreCategoria] || 0) + Number(t.monto);
        }
    });

    let nombres = Object.keys(categoriasGastos);
    let valores = Object.values(categoriasGastos);

    // 2. Calcular el TOP 1 (Categoría Mayor)
    let nombreMayor = "Ninguna";
    let mayorMonto = 0;
    
    nombres.forEach((cat, index) => {
        if (valores[index] > mayorMonto) {
            mayorMonto = valores[index];
            nombreMayor = cat;
        }
    });

    let porcentajeTop = gastosGlobales > 0 ? (mayorMonto / gastosGlobales) * 100 : 0;
    topCategoria.textContent = nombreMayor;
    topCategoriaMonto.textContent = "$" + mayorMonto.toFixed(2);
    topCategoriaPorcentaje.textContent = porcentajeTop.toFixed(1) + "% del total";

    // 3. Renderizar Gráfico Donut
    if (chartDonut) chartDonut.destroy();

    // Paleta de colores asignada a tus categorías específicas para que el diseño sea coherente
    const paletaColores = {
        "Alimentación": "#f59e0b",         // Ámbar
        "Transporte": "#10b981",           // Esmeralda
        "Insumos y Negocio": "#8b5cf6",    // Morado
        "Ventas de Mercadería": "#3b82f6", // Azul
        "Servicios de Arte": "#06b6d4",    // Cyan
        "Ocio y Entretenimiento": "#f43f5e",// Rosa
        "Sin Categoría / Otros": "#6b7280" // Gris
    };

    // Mapear los colores en el mismo orden que los nombres obtenidos
    let coloresGrafico = nombres.map(nombre => paletaColores[nombre] || "#9ca3af");

    // Si no hay datos, mostrar anillo vacío
    if (valores.length === 0) { 
        nombres = ["Sin gastos registrados"]; 
        valores = [1]; 
        coloresGrafico = ["#1f2937"]; 
    }

    let opcionesDonut = {
        chart: { 
            type: "donut", 
            height: 320,
            background: 'transparent',
            foreColor: '#9ca3af' 
        },
        series: valores,
        labels: nombres,
        colors: coloresGrafico, // Aplicamos nuestra paleta personalizada
        stroke: { 
            show: true, 
            colors: '#151c2c', 
            width: 2 
        },
        theme: { mode: 'dark' },
        dataLabels: { enabled: false },
        legend: { 
            show: true, 
            position: 'bottom',
            fontSize: '13px',
            fontFamily: 'inherit',
            labels: { colors: '#9ca3af' },
            markers: { 
                width: 12, 
                height: 12, 
                radius: 12 
            },
            itemMargin: { 
                horizontal: 10, 
                vertical: 5 
            }
        }
    };

    chartDonut = new ApexCharts(document.querySelector("#grafico_donut_distribucion"), opcionesDonut);
    chartDonut.render();
}

// --- 6. PRESUPUESTO ---
function actualizarPresupuesto() {
    let porcentaje = presupuesto > 0 ? (gastosGlobales / presupuesto) * 100 : 0;
    let restante = presupuesto - gastosGlobales;

    document.getElementById("presupuesto_gastado_monto").textContent = "$" + gastosGlobales.toFixed(2);
    document.getElementById("presupuesto_total_monto").textContent = "$" + presupuesto.toFixed(2);
    
    // Evitar que la barra sobrepase el 100% visualmente
    let anchoBarra = porcentaje > 100 ? 100 : porcentaje;
    let barraDOM = document.getElementById("barra_progreso_presupuesto");
    barraDOM.style.width = anchoBarra + "%";

    let textoAlerta = document.getElementById("presupuesto_alerta_texto");
    if (presupuesto === 0) {
        textoAlerta.textContent = "Haz clic en 'Configurar' para establecer un límite mensual.";
        barraDOM.classList.replace("bg-blue-600", "bg-gray-600");
    } else if (restante < 0) {
        textoAlerta.innerHTML = `Has <strong class="text-rose-400">excedido</strong> tu límite por $${Math.abs(restante).toFixed(2)}.`;
        barraDOM.classList.replace("bg-blue-600", "bg-rose-500");
    } else {
        textoAlerta.innerHTML = `Has consumido el <strong class="text-blue-400">${porcentaje.toFixed(1)}%</strong>. Quedan <strong>$${restante.toFixed(2)}</strong> disponibles.`;
        barraDOM.classList.replace("bg-rose-500", "bg-blue-600");
    }
}

document.getElementById("btn_configurar_presupuesto").addEventListener("click", function() {
    let inputUsuario = prompt("Ingresa tu límite de presupuesto mensual base ($):", presupuesto);
    if (inputUsuario !== null && !isNaN(Number(inputUsuario))) {
        presupuesto = Number(inputUsuario);
        localStorage.setItem("presupuesto_mensual", presupuesto);
        actualizarPresupuesto();
    }
});

// Eventos de Filtros
filtroCuentaGrafico.addEventListener("change", actualizarGraficoComparativo);
filtroTipoCategoria.addEventListener("change", actualizarTablaCategorias);
document.getElementById("btn_exportar_reporte").addEventListener("click", () => window.print());

// Inicializador
function iniciarEstadisticas() {
    cargarCuentasFiltro();
    calcularTotalesKPIs();
    actualizarGraficoComparativo();
    actualizarTablaCategorias();
    actualizarGraficoDonutYTopCat();
    actualizarPresupuesto();
}

iniciarEstadisticas();