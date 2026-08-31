document.addEventListener('DOMContentLoaded', () => {
    // 1. Verificar si ya hay una sesión activa para redirigir automáticamente
    if (localStorage.getItem('sesion_activa') === 'true') {
        window.location.href = '../../index.html';
    }

    const formLogin = document.getElementById('form_login');
    const inputUsuario = document.getElementById('input_usuario');
    const inputPassword = document.getElementById('input_password');
    const mensajeAlerta = document.getElementById('mensaje_alerta_login');

    // Credenciales predefinidas de prueba
    const CREDENCIALES = {
        usuario: 'grupo5',
        password: '1234'
    };

    // 2. Manejar el evento submit del formulario
    formLogin.addEventListener('submit', (e) => {
        e.preventDefault(); // Evitar la recarga de la página

        const usuarioIngresado = inputUsuario.value.trim();
        const passwordIngresada = inputPassword.value.trim();

        // Limpiar estados previos
        resetearErrores();

        // 3. Validar campos vacíos
        if (usuarioIngresado === '' || passwordIngresada === '') {
            mostrarError('Por favor, completa todos los campos.');
            if (usuarioIngresado === '') inputUsuario.classList.add('input_error');
            if (passwordIngresada === '') inputPassword.classList.add('input_error');
            return;
        }

        // 4. Validar credenciales
        if (usuarioIngresado === CREDENCIALES.usuario && passwordIngresada === CREDENCIALES.password) {
            // Login exitoso
            inputUsuario.classList.add('input_exito');
            inputPassword.classList.add('input_exito');
            
            // Guardar el estado de sesión en localStorage
            localStorage.setItem('sesion_activa', 'true');
            localStorage.setItem('nombre_usuario', usuarioIngresado);

            // Redirigir a la página principal tras un breve retraso
            setTimeout(() => {
                window.location.href = '../../index.html';
            }, 500);
        } else {
            // Login fallido
            mostrarError('Usuario o contraseña incorrectos.');
            inputUsuario.classList.add('input_error');
            inputPassword.classList.add('input_error');
            formLogin.classList.add('animacion_error');
            
            // Quitar la clase de animación después de que termine para poder reutilizarla
            setTimeout(() => {
                formLogin.classList.remove('animacion_error');
            }, 300);
        }
    });

    // Funciones auxiliares
    function mostrarError(mensaje) {
        mensajeAlerta.textContent = mensaje;
        mensajeAlerta.classList.remove('hidden');
    }

    function resetearErrores() {
        mensajeAlerta.classList.add('hidden');
        inputUsuario.classList.remove('input_error', 'input_exito');
        inputPassword.classList.remove('input_error', 'input_exito');
    }
});