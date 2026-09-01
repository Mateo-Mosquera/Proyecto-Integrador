// PALETA DE COLORES CONSISTENTES (Colores Tailwind)
const PALETA_COLORES = [
    "#3b82f6", // blue-500
    "#10b981", // emerald-500
    "#8b5cf6", // violet-500
    "#f59e0b", // amber-500
    "#f43f5e", // rose-500
    "#06b6d4", // cyan-500
    "#84cc16", // lime-500
    "#ec4899", // pink-500
    "#f97316", // orange-500
    "#6366f1"  // indigo-500
];
// Asigna siempre el mismo color a una categoría específica
function obtenerColorCategoria(nombreCategoria) {
    let hash = 0;
    for (let i = 0; i < nombreCategoria.length; i++) {
        hash = nombreCategoria.charCodeAt(i) + ((hash << 5) - hash);
    }
    let index = Math.abs(hash) % PALETA_COLORES.length;
    return PALETA_COLORES[index];
}
let transacciones = JSON.parse(localStorage.getItem("transacciones")) || [];
let ingresos = 0;
let gastos = 0;
let graficoPastel;
let graficoLineas;

function calcularTotales() {
    ingresos = 0;
    gastos = 0;

    for (let i = 0; i < transacciones.length; i++) {
        let monto = Number(transacciones[i].monto);

        if (transacciones[i].tipo === "ingreso") {
            ingresos += monto;
        }

        if (transacciones[i].tipo === "gasto") {
            gastos += monto;
        }
    }
}

function mostrarResumen() {
    let balance = ingresos - gastos;

    document.getElementById("valor_balance").textContent = "$" + balance.toFixed(2);
    document.getElementById("valor_ingresos").textContent = "+$" + ingresos.toFixed(2);
    document.getElementById("valor_gastos").textContent = "-$" + gastos.toFixed(2);
    document.getElementById("porcentaje_ingresos").textContent = "0%";
    document.getElementById("porcentaje_gastos").textContent = "0%";
}

function mostrarRecientes() {
    let lista = document.getElementById("lista_transacciones_recientes");
    lista.innerHTML = "";

    if (transacciones.length === 0) {
        lista.innerHTML = "<li class='text-sm text-gray-500'>Sin transacciones registradas</li>";
        return;
    }

    let inicio = transacciones.length - 1;
    let limite = inicio - 4;

    if (limite < 0) {
        limite = 0;
    }

    for (let i = inicio; i >= limite; i--) {
        let t = transacciones[i];
        let signo = t.tipo === "gasto" ? "-" : "+";

        lista.innerHTML += `
            <li class="flex justify-between items-center bg-[#0f1523] p-3 rounded-xl border border-gray-800/50">
                <div>
                    <p class="text-sm font-medium text-white">${t.descripcion || "Sin descripción"}</p>
                    <p class="text-xs text-gray-500">${t.categoria || "Sin categoría"}</p>
                </div>
                <p class="text-sm font-medium">${signo}$${Number(t.monto).toFixed(2)}</p>
            </li>
        `;
    }
}

function mostrarFecha() {
    let fecha = new Date();

    document.getElementById("fecha_actual").textContent = fecha.toLocaleDateString("es-ES", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// Reemplaza tu función actual por esta:
function crearGraficoPastel() {
    let categorias = {};
    let nombres = [];
    let valores = [];
    let colores = []; 

    for (let i = 0; i < transacciones.length; i++) {
        let t = transacciones[i];
        if (t.tipo === "gasto") {
            if (categorias[t.categoria]) {
                categorias[t.categoria] += Number(t.monto);
            } else {
                categorias[t.categoria] = Number(t.monto);
            }
        }
    }

    for (let categoria in categorias) {
        nombres.push(categoria);
        valores.push(categorias[categoria]);
        colores.push(obtenerColorCategoria(categoria)); 
    }

    let contenedor = document.getElementById("grafico_pastel_categorias");
    let contenedorLeyenda = document.getElementById("lista_leyenda_categorias");
    
    contenedor.innerHTML = "";
    contenedorLeyenda.innerHTML = ""; 

    if (valores.length === 0) {
        contenedor.innerHTML = "<p class='text-gray-500'>Sin gastos registrados</p>";
        return;
    }

    let opciones = {
        chart: {
            type: "pie",
            height: 250,
            width: "100%"
        },
        series: valores,
        labels: nombres,
        colors: colores, // Sincroniza los colores con el gráfico
        legend: {
            show: false // Ocultamos la leyenda por defecto para usar tu HTML
        },
        tooltip: {
            y: { formatter: function(val) { return "$" + val.toFixed(2); } }
        }
    };

    graficoPastel = new ApexCharts(contenedor, opciones);
    graficoPastel.render();

    // Construcción de la leyenda personalizada HTML
    nombres.forEach((nombre, index) => {
        let color = colores[index];
        let valor = valores[index];
        let porcentaje = ((valor / gastos) * 100).toFixed(1);
        
        contenedorLeyenda.innerHTML += `
            <div class="flex justify-between items-center bg-[#151c2c] p-3 rounded-lg border border-gray-800 mb-2">
                <div class="flex items-center gap-3 overflow-hidden pr-2">
                    <span class="w-3 h-3 rounded-full flex-shrink-0" style="background-color: ${color}"></span>
                    <span class="text-sm font-medium text-white truncate" title="${nombre}">${nombre}</span>
                </div>
                <div class="text-right flex-shrink-0 ml-2">
                    <p class="text-sm font-bold text-white">$${valor.toFixed(2)}</p>
                    <p class="text-xs text-gray-400">${porcentaje}%</p>
                </div>
            </div>
        `;
    });
    
    // Volver a añadir el botón al final de la leyenda
    contenedorLeyenda.innerHTML += `<button id="btn_ver_categorias_dinamico" class="w-full mt-4 py-2 text-sm text-gray-400 border border-gray-700 rounded-lg hover:bg-gray-800 transition">Ver todas las categorías</button>`;
    
    document.getElementById("btn_ver_categorias_dinamico").addEventListener("click", function() {
        window.location.href = "./src/pages/estadisticas.html";
    });
}

function crearGraficoLineas() {
    let fechas = [];
    let ingresosGrafico = [];
    let gastosGrafico = [];
    let contenedor = document.getElementById("grafico_lineas_evolucion");

    for (let i = 0; i < transacciones.length; i++) {
        let t = transacciones[i];

        fechas.push(t.fecha || "");

        if (t.tipo === "ingreso") {
            ingresosGrafico.push(Number(t.monto));
            gastosGrafico.push(0);
        }

        if (t.tipo === "gasto") {
            ingresosGrafico.push(0);
            gastosGrafico.push(Number(t.monto));
        }
    }

    if (graficoLineas) {
        graficoLineas.destroy();
    }

    contenedor.innerHTML = "";

    if (transacciones.length === 0) {
        fechas = ["Sin datos"];
        ingresosGrafico = [0];
        gastosGrafico = [0];
    }

    let opciones = {
        chart: {
            type: "line",
            height: 250
        },
        series: [
            {
                name: "Ingresos",
                data: ingresosGrafico
            },
            {
                name: "Gastos",
                data: gastosGrafico
            }
        ],
        xaxis: {
            categories: fechas
        },
        markers: {
            size: 0
        }
    };

    graficoLineas = new ApexCharts(contenedor, opciones);
    graficoLineas.render();
}

function configurarBotones() {
    document.getElementById("btn_accion_nueva_transaccion").addEventListener("click", function() {
        window.location.href = "./src/pages/transacciones.html";
    });

    document.getElementById("btn_ver_estadisticas").addEventListener("click", function() {
        window.location.href = "./src/pages/estadisticas.html";
    });

    document.getElementById("btn_ver_categorias").addEventListener("click", function() {
        window.location.href = "./src/pages/estadisticas.html";
    });

    document.getElementById("btn_accion_reporte").addEventListener("click", function() {
        window.location.href = "./src/pages/estadisticas.html";
    });

    document.getElementById("btn_accion_transferencia").addEventListener("click", function() {
        window.location.href = "./src/pages/transacciones.html";
    });
}

function iniciar() {
    calcularTotales();
    mostrarResumen();
    mostrarRecientes();
    mostrarFecha();
    crearGraficoPastel();
    crearGraficoLineas();
    configurarBotones();
}
document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Actualizar Saludo Personalizado ---
    const elementoNombre = document.getElementById('nombre_usuario');
    const nombreGuardado = localStorage.getItem('nombre_usuario_perfil');
    
    if (elementoNombre && nombreGuardado) {
        // Extraer solo el primer nombre para un saludo más amigable
        const primerNombre = nombreGuardado.split(' ')[0];
        elementoNombre.textContent = primerNombre;
    }

    // --- 2. Actualizar Avatar Global y Redirección ---
    const imgPerfil = document.getElementById('img_perfil');
    const avatarGuardado = localStorage.getItem('avatar_usuario');
    
    if (imgPerfil) {
        // Reemplazar la imagen genérica por la subida en configuración
        if (avatarGuardado) {
            imgPerfil.src = avatarGuardado;
        }
        
        // Agregar evento click para redirigir a configuración
        imgPerfil.addEventListener('click', () => {
            // Como index.html está en la raíz, la ruta debe apuntar hacia src/pages/
            // Detectar si ya estamos dentro de /pages/ para evitar errores de ruta
            const enSubcarpeta = window.location.pathname.includes('/pages/');
            window.location.href = enSubcarpeta ? 'configuracion.html' : 'src/pages/configuracion.html';
        });
    }
});
iniciar();