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
});