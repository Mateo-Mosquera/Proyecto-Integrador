document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Proteger ruta (Redirigir si no hay sesión activa)
    if (localStorage.getItem('sesion_activa') !== 'true') {
        window.location.href = 'login.html';
    }

    // 2. Funcionalidad de Cerrar Sesión
    const btnCerrarSesion = document.getElementById('btn_cerrar_sesion');
    if (btnCerrarSesion) {
        btnCerrarSesion.addEventListener('click', () => {
            // Limpiar datos de autenticación
            localStorage.removeItem('sesion_activa');
            localStorage.removeItem('nombre_usuario');
            
            // Redirigir al inicio de sesión
            window.location.href = 'login.html'; 
        });
    }

    // 3. Funcionalidad para Cambiar Foto de Perfil
    const inputSubirAvatar = document.getElementById('input_subir_avatar');
    const btnCambiarAvatar = document.getElementById('btn_cambiar_avatar');
    const contenedorAvatar = document.getElementById('contenedor_avatar');
    const imgAvatarConfig = document.getElementById('img_avatar_config');

    // Cargar avatar guardado previamente en el navegador (si existe)
    const avatarGuardado = localStorage.getItem('avatar_usuario');
    if (avatarGuardado) {
        imgAvatarConfig.src = avatarGuardado;
    }

    // Abrir el selector de archivos al hacer clic en el texto o en la imagen
    btnCambiarAvatar.addEventListener('click', () => inputSubirAvatar.click());
    contenedorAvatar.addEventListener('click', () => inputSubirAvatar.click());

    // Procesar la imagen seleccionada y convertirla a base64
    inputSubirAvatar.addEventListener('change', (e) => {
        const archivo = e.target.files[0];
        
        if (archivo) {
            const reader = new FileReader();
            
            reader.onload = function(evento) {
                const resultadoBase64 = evento.target.result;
                // Actualizar la etiqueta <img> en tiempo real
                imgAvatarConfig.src = resultadoBase64;
                
                // Guardar la imagen en localStorage para mantenerla al recargar la página
                localStorage.setItem('avatar_usuario', resultadoBase64);
            }
            
            // Leer el archivo como Data URL
            reader.readAsDataURL(archivo);
        }
    });
// --- Guardar Datos Completos del Perfil ---
    const formPerfil = document.getElementById('form_actualizar_perfil');
    const inputNombreUsuario = document.getElementById('input_nombre_usuario');
    const inputEmailUsuario = document.getElementById('input_email_usuario');
    const inputUbicacionUsuario = document.getElementById('input_ubicacion_usuario');

    // Cargar los datos si ya se habían guardado antes en el navegador
    const nombreGuardado = localStorage.getItem('nombre_usuario_perfil');
    const emailGuardado = localStorage.getItem('email_usuario_perfil');
    const ubicacionGuardada = localStorage.getItem('ubicacion_usuario_perfil');

    if (nombreGuardado) inputNombreUsuario.value = nombreGuardado;
    if (emailGuardado) inputEmailUsuario.value = emailGuardado;
    if (ubicacionGuardada) inputUbicacionUsuario.value = ubicacionGuardada;

    // Evento al hacer submit en el formulario de perfil
    if (formPerfil) {
        formPerfil.addEventListener('submit', (e) => {
            e.preventDefault(); // Evita que la página se recargue
            
            // Obtener los valores actuales de los inputs
            const nuevoNombre = inputNombreUsuario.value.trim();
            const nuevoEmail = inputEmailUsuario.value.trim();
            const nuevaUbicacion = inputUbicacionUsuario.value.trim();
            
            // Guardar todos los datos en localStorage
            localStorage.setItem('nombre_usuario_perfil', nuevoNombre);
            localStorage.setItem('email_usuario_perfil', nuevoEmail);
            localStorage.setItem('ubicacion_usuario_perfil', nuevaUbicacion);
            
            // Dar feedback visual al usuario (Botón verde de éxito)
            const btnGuardar = document.getElementById('btn_guardar_perfil');
            const textoOriginal = btnGuardar.textContent;
            
            btnGuardar.textContent = "¡Guardado correctamente!";
            btnGuardar.classList.remove('bg-blue-600', 'hover:bg-blue-700');
            btnGuardar.classList.add('bg-emerald-600', 'hover:bg-emerald-700');
            
            // Regresar el botón a la normalidad después de 2 segundos
            setTimeout(() => {
                btnGuardar.textContent = textoOriginal;
                btnGuardar.classList.remove('bg-emerald-600', 'hover:bg-emerald-700');
                btnGuardar.classList.add('bg-blue-600', 'hover:bg-blue-700');
            }, 2000);
        });
    }
});