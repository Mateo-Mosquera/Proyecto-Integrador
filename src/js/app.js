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

function crearGraficoPastel() {
    let categorias = {};
    let nombres = [];
    let valores = [];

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
    }

    let contenedor = document.getElementById("grafico_pastel_categorias");
    contenedor.innerHTML = "";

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
        legend: {
            show: false
        }
    };

    graficoPastel = new ApexCharts(contenedor, opciones);
    graficoPastel.render();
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