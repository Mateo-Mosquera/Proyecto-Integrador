import '../css/style.css';
import 'flowbite';
document.getElementById('btn_cerrar_sesion').addEventListener('click', () => {
    localStorage.removeItem('sesion_activa');
    window.location.href = 'login.html'; // Redirige a la página de login
});
document.addEventListener('DOMContentLoaded', () => {
    // Si NO hay sesión activa, expulsar al login
    if (localStorage.getItem('sesion_activa') !== 'true') {
        window.location.href = 'src/pages/login.html'; // Ajustar ruta según el nivel de la carpeta
    }

    // Funcionalidad para cerrar sesión (Botón en panel de seguridad en configuracion.html)
    const btnCerrarSesion = document.getElementById('btn_cerrar_sesion_pc');
    if (btnCerrarSesion) {
        btnCerrarSesion.addEventListener('click', () => {
            // Limpiar la sesión
            localStorage.removeItem('sesion_activa');
            // Redirigir al login
            window.location.href = 'login.html'; 
        });
    }
});
const inputSubirAvatar = document.getElementById('input_subir_avatar');
const btnCambiarAvatar = document.getElementById('btn_cambiar_avatar');
const contenedorAvatar = document.getElementById('contenedor_avatar');

// Ambos elementos abren el explorador de archivos
btnCambiarAvatar.addEventListener('click', () => inputSubirAvatar.click());
contenedorAvatar.addEventListener('click', () => inputSubirAvatar.click());

// Capturar la imagen seleccionada y mostrarla (opcionalmente guardarla en localStorage con FileReader)
inputSubirAvatar.addEventListener('change', (e) => {
    const archivo = e.target.files[0];
    if (archivo) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('img_avatar_config').src = e.target.result;
            // localStorage.setItem('avatar_guardado', e.target.result);
        }
        reader.readAsDataURL(archivo);
    }
});

