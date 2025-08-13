// Sistema de navegación y autenticación
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar sistema de autenticación
    initializeAuth();
    
    // Solo cargar el sistema principal si el usuario está autenticado
    if (isAuthenticated()) {
        showMainApp();
        loadExternalLibraries();
        initializeMainApp();
    } else {
        showAuthSystem();
    }
});

// Sistema de Autenticación
function initializeAuth() {
    const loginForm = document.getElementById('loginFormElement');
    const registerForm = document.getElementById('registerFormElement');
    const showRegisterLink = document.getElementById('showRegister');
    const showLoginLink = document.getElementById('showLogin');
    const logoutBtn = document.getElementById('logoutBtn');
    
    // Crear usuario por defecto si no existe
    createDefaultUser();
    
    // Prellenar campos de login con credenciales por defecto
    const loginEmail = document.getElementById('loginEmail');
    const loginPassword = document.getElementById('loginPassword');
    
    if (loginEmail && loginPassword) {
        loginEmail.value = 'admin@auditoria.gov.bo';
        loginPassword.value = 'admin123';
    }
    
    // Alternar entre formularios
    showRegisterLink?.addEventListener('click', function(e) {
        e.preventDefault();
        showRegisterForm();
    });
    
    showLoginLink?.addEventListener('click', function(e) {
        e.preventDefault();
        showLoginForm();
    });
    
    // Manejar inicio de sesión
    loginForm?.addEventListener('submit', function(e) {
        e.preventDefault();
        handleLogin();
    });
    
    // Manejar registro
    registerForm?.addEventListener('submit', function(e) {
        e.preventDefault();
        handleRegister();
    });
    
    // Manejar cierre de sesión
    logoutBtn?.addEventListener('click', function(e) {
        e.preventDefault();
        handleLogout();
    });
    
    // Validación en tiempo real para confirmación de contraseña
    const registerPassword = document.getElementById('registerPassword');
    const confirmPassword = document.getElementById('registerConfirmPassword');
    
    confirmPassword?.addEventListener('input', function() {
        if (this.value !== registerPassword.value) {
            this.setCustomValidity('Las contraseñas no coinciden');
        } else {
            this.setCustomValidity('');
        }
    });
}

function createDefaultUser() {
    const users = getStoredUsers();
    const defaultEmail = 'admin@auditoria.gov.bo';
    
    // Verificar si el usuario por defecto ya existe
    const existingUser = users.find(u => u.email === defaultEmail);
    
    if (!existingUser) {
        const defaultUser = {
            id: 'default_admin_user',
            firstName: 'Administrador',
            lastName: 'Sistema',
            email: defaultEmail,
            password: 'admin123',
            position: 'gerente',
            license: 'AUD-ADM-001',
            organization: 'Sistema de Papeles de Trabajo - Bolivia',
            registrationDate: new Date().toISOString(),
            acceptedTerms: true,
            acceptedPrivacy: true
        };
        
        users.push(defaultUser);
        localStorage.setItem('auditUsers', JSON.stringify(users));
        console.log('Usuario por defecto creado exitosamente');
    }
}

function showLoginForm() {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerForm').classList.add('hidden');
}

function showRegisterForm() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
}

function handleLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const remember = document.getElementById('rememberMe').checked;
    
    // Validar credenciales
    const users = getStoredUsers();
    const user = users.find(u => u.email === email);
    
    if (!user) {
        showAuthNotification('Usuario no encontrado. Por favor, regístrate primero.', 'error');
        return;
    }
    
    if (user.password !== password) {
        showAuthNotification('Contraseña incorrecta. Intenta nuevamente.', 'error');
        return;
    }
    
    // Guardar sesión
    const sessionData = {
        user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            position: user.position,
            license: user.license,
            organization: user.organization
        },
        loginTime: new Date().toISOString(),
        remember: remember
    };
    
    if (remember) {
        localStorage.setItem('auditSession', JSON.stringify(sessionData));
    } else {
        sessionStorage.setItem('auditSession', JSON.stringify(sessionData));
    }
    
    showAuthNotification('Inicio de sesión exitoso. Bienvenido al sistema.', 'success');
    
    setTimeout(() => {
        showMainApp();
        loadExternalLibraries();
        initializeMainApp();
        updateUserDisplay();
    }, 1500);
}

function handleRegister() {
    const firstName = document.getElementById('registerFirstName').value;
    const lastName = document.getElementById('registerLastName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    const position = document.getElementById('registerPosition').value;
    const license = document.getElementById('registerLicense').value;
    const organization = document.getElementById('registerOrganization').value;
    const acceptTerms = document.getElementById('acceptTerms').checked;
    const acceptPrivacy = document.getElementById('acceptPrivacy').checked;
    
    // Validaciones
    if (password !== confirmPassword) {
        showAuthNotification('Las contraseñas no coinciden.', 'error');
        return;
    }
    
    if (!acceptTerms || !acceptPrivacy) {
        showAuthNotification('Debes aceptar los términos y condiciones.', 'error');
        return;
    }
    
    // Verificar si el email ya existe
    const users = getStoredUsers();
    if (users.some(u => u.email === email)) {
        showAuthNotification('Este correo electrónico ya está registrado.', 'error');
        return;
    }
    
    // Crear nuevo usuario
    const newUser = {
        id: generateUserId(),
        firstName,
        lastName,
        email,
        password, // En producción, esto debería estar encriptado
        position,
        license,
        organization,
        registrationDate: new Date().toISOString(),
        acceptedTerms: acceptTerms,
        acceptedPrivacy: acceptPrivacy
    };
    
    users.push(newUser);
    localStorage.setItem('auditUsers', JSON.stringify(users));
    
    showAuthNotification('Cuenta creada exitosamente. Ahora puedes iniciar sesión.', 'success');
    
    setTimeout(() => {
        showLoginForm();
        // Prellenar email en el formulario de login
        document.getElementById('loginEmail').value = email;
    }, 2000);
}

function handleLogout() {
    // Limpiar sesiones
    localStorage.removeItem('auditSession');
    sessionStorage.removeItem('auditSession');
    
    showAuthNotification('Sesión cerrada exitosamente.', 'success');
    
    setTimeout(() => {
        showAuthSystem();
        clearForms();
    }, 1000);
}

function isAuthenticated() {
    const session = localStorage.getItem('auditSession') || sessionStorage.getItem('auditSession');
    return session !== null;
}

function getCurrentUser() {
    const session = localStorage.getItem('auditSession') || sessionStorage.getItem('auditSession');
    if (session) {
        return JSON.parse(session).user;
    }
    return null;
}

function getStoredUsers() {
    const users = localStorage.getItem('auditUsers');
    return users ? JSON.parse(users) : [];
}

function generateUserId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function showAuthSystem() {
    document.getElementById('authContainer').classList.remove('hidden');
    document.getElementById('mainApp').classList.add('hidden');
}

function showMainApp() {
    document.getElementById('authContainer').classList.add('hidden');
    document.getElementById('mainApp').classList.remove('hidden');
}

function updateUserDisplay() {
    const user = getCurrentUser();
    if (user) {
        const displayName = `${user.firstName} ${user.lastName}`;
        document.getElementById('currentUserName').textContent = displayName;
    }
}

function clearForms() {
    document.getElementById('loginFormElement').reset();
    document.getElementById('registerFormElement').reset();
    showLoginForm();
}

function showAuthNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `auth-notification ${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        z-index: 20000;
        animation: slideIn 0.3s ease-in-out;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        max-width: 400px;
        word-wrap: break-word;
    `;
    
    if (type === 'success') {
        notification.style.background = 'linear-gradient(135deg, #48bb78, #38a169)';
    } else if (type === 'error') {
        notification.style.background = 'linear-gradient(135deg, #f56565, #e53e3e)';
    } else if (type === 'warning') {
        notification.style.background = 'linear-gradient(135deg, #ed8936, #dd6b20)';
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in-out';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// CSS para animaciones de notificaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Cargar librerías externas
async function loadExternalLibraries() {
    try {
        // Cargar jsPDF
        if (!window.jspdf) {
            const jspdfScript = document.createElement('script');
            jspdfScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
            jspdfScript.onload = () => console.log('jsPDF loaded successfully');
            document.head.appendChild(jspdfScript);
        }
        
        // Cargar XLSX
        if (!window.XLSX) {
            const xlsxScript = document.createElement('script');
            xlsxScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
            xlsxScript.onload = () => console.log('XLSX loaded successfully');
            document.head.appendChild(xlsxScript);
        }
    } catch (error) {
        console.error('Error loading external libraries:', error);
    }
}

// Funciones para agregar elementos dinámicos
function addCuenta(moduleType) {
    const container = document.getElementById(`cuentas-container-${moduleType}`);
    const newItem = document.createElement('div');
    newItem.className = 'cuenta-item';
    newItem.innerHTML = `
        <input type="text" placeholder="Código de cuenta" class="cuenta-codigo">
        <input type="text" placeholder="Descripción" class="cuenta-descripcion">
        <input type="number" placeholder="Saldo anterior" class="cuenta-anterior">
        <input type="number" placeholder="Saldo actual" class="cuenta-actual">
        <button type="button" class="btn-remove">❌</button>
    `;
    
    container.appendChild(newItem);
    animateNewItem(newItem);
    initializeRemoveButtons();
}

function addTransaccion(moduleType) {
    const container = document.getElementById(`transacciones-container-${moduleType}`);
    const newItem = document.createElement('div');
    newItem.className = 'transaccion-item';
    newItem.innerHTML = `
        <input type="date" placeholder="Fecha" class="transaccion-fecha">
        <input type="text" placeholder="Descripción" class="transaccion-descripcion">
        <input type="text" placeholder="Documento" class="transaccion-documento">
        <input type="number" placeholder="Débito" class="transaccion-debito">
        <input type="number" placeholder="Crédito" class="transaccion-credito">
        <button type="button" class="btn-remove">❌</button>
    `;
    
    container.appendChild(newItem);
    animateNewItem(newItem);
    initializeRemoveButtons();
}

function addObservacion(moduleType) {
    const container = document.getElementById(`observaciones-container-${moduleType}`);
    const newItem = document.createElement('div');
    newItem.className = 'observacion-item';
    newItem.innerHTML = `
        <select class="observacion-tipo">
            <option value="deficiencia">Deficiencia</option>
            <option value="error">Error</option>
            <option value="irregularidad">Irregularidad</option>
            <option value="incumplimiento">Incumplimiento</option>
        </select>
        <input type="text" placeholder="Título de la observación" class="observacion-titulo">
        <textarea placeholder="Descripción detallada" class="observacion-descripcion" rows="3"></textarea>
        <select class="observacion-prioridad">
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
        </select>
        <textarea placeholder="Recomendación" class="observacion-recomendacion" rows="2"></textarea>
        <button type="button" class="btn-remove">❌</button>
    `;
    
    container.appendChild(newItem);
    animateNewItem(newItem);
    initializeRemoveButtons();
}

function addRecomendacion(moduleType) {
    const container = document.getElementById(`recomendaciones-container-${moduleType}`);
    const newItem = document.createElement('div');
    newItem.className = 'recomendacion-item';
    newItem.innerHTML = `
        <input type="text" placeholder="Código de recomendación" class="recomendacion-codigo">
        <textarea placeholder="Descripción de la recomendación original" class="recomendacion-original" rows="2"></textarea>
        <select class="recomendacion-estado">
            <option value="implementado">Totalmente Implementado</option>
            <option value="parcial">Parcialmente Implementado</option>
            <option value="pendiente">Pendiente de Implementación</option>
            <option value="no-aplicable">No Aplicable</option>
        </select>
        <select class="recomendacion-prioridad">
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
        </select>
        <input type="date" placeholder="Fecha límite" class="recomendacion-fecha-limite">
        <textarea placeholder="Evidencia de implementación" class="recomendacion-evidencia" rows="2"></textarea>
        <textarea placeholder="Observaciones del seguimiento" class="recomendacion-observaciones" rows="2"></textarea>
        <input type="text" placeholder="Responsable de implementación" class="recomendacion-responsable">
        <button type="button" class="btn-remove">❌</button>
    `;
    
    container.appendChild(newItem);
    animateNewItem(newItem);
    initializeRemoveButtons();
}

function addProcedimiento(moduleType) {
    const container = document.getElementById(`procedimientos-container-${moduleType}`);
    const newItem = document.createElement('div');
    newItem.className = 'procedimiento-item';
    newItem.innerHTML = `
        <input type="text" placeholder="Código del procedimiento" class="procedimiento-codigo">
        <textarea placeholder="Descripción del procedimiento" class="procedimiento-descripcion" rows="2"></textarea>
        <select class="procedimiento-tipo">
            <option value="sustantivo">Procedimiento Sustantivo</option>
            <option value="cumplimiento">Prueba de Cumplimiento</option>
            <option value="analitico">Procedimiento Analítico</option>
            <option value="detalle">Prueba de Detalle</option>
            <option value="observacion">Observación</option>
            <option value="inspeccion">Inspección</option>
            <option value="confirmacion">Confirmación</option>
            <option value="calculo">Recálculo</option>
        </select>
        <select class="procedimiento-naturaleza">
            <option value="obligatorio">Obligatorio</option>
            <option value="recomendado">Recomendado</option>
            <option value="opcional">Opcional</option>
            <option value="alternativo">Alternativo</option>
        </select>
        <input type="number" placeholder="Horas estimadas" class="procedimiento-horas" min="0.1" step="0.1">
        <input type="text" placeholder="Responsable" class="procedimiento-responsable">
        <input type="date" placeholder="Fecha programada" class="procedimiento-fecha-programada">
        <input type="date" placeholder="Fecha realizada" class="procedimiento-fecha-realizada">
        <select class="procedimiento-estado">
            <option value="pendiente">Pendiente</option>
            <option value="en-proceso">En Proceso</option>
            <option value="completado">Completado</option>
            <option value="no-aplicable">No Aplicable</option>
        </select>
        <input type="text" placeholder="Referencia del papel de trabajo" class="procedimiento-referencia">
        <textarea placeholder="Observaciones del procedimiento" class="procedimiento-observaciones" rows="2"></textarea>
        <button type="button" class="btn-remove">❌</button>
    `;
    
    container.appendChild(newItem);
    animateNewItem(newItem);
    initializeRemoveButtons();
}

function addContenido(moduleType) {
    const container = document.getElementById(`contenidos-container-${moduleType}`);
    const newItem = document.createElement('div');
    newItem.className = 'contenido-item';
    newItem.innerHTML = `
        <select class="contenido-tipo">
            <option value="antecedentes">Antecedentes</option>
            <option value="objetivo">Objetivo</option>
            <option value="alcance">Alcance</option>
            <option value="metodologia">Metodología</option>
            <option value="resultados">Resultados</option>
            <option value="analisis">Análisis</option>
            <option value="conclusion">Conclusión</option>
            <option value="recomendacion">Recomendación</option>
            <option value="accion-requerida">Acción Requerida</option>
            <option value="limitaciones">Limitaciones</option>
            <option value="observacion">Observación</option>
            <option value="comentario">Comentario</option>
        </select>
        <input type="text" placeholder="Título de la sección" class="contenido-titulo">
        <textarea placeholder="Contenido detallado de esta sección" class="contenido-descripcion" rows="4"></textarea>
        <select class="contenido-prioridad">
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
        </select>
        <input type="text" placeholder="Referencias/Evidencias" class="contenido-referencias">
        <button type="button" class="btn-remove">❌</button>
    `;
    
    container.appendChild(newItem);
    animateNewItem(newItem);
    initializeRemoveButtons();
}

function addAnexo(moduleType) {
    const container = document.getElementById(`anexos-container-${moduleType}`);
    const newItem = document.createElement('div');
    newItem.className = 'anexo-item';
    newItem.innerHTML = `
        <input type="text" placeholder="Código del anexo (Ej: Anexo A)" class="anexo-codigo">
        <input type="text" placeholder="Título del anexo" class="anexo-titulo">
        <textarea placeholder="Descripción del anexo" class="anexo-descripcion" rows="2"></textarea>
        <select class="anexo-tipo">
            <option value="documento">Documento</option>
            <option value="tabla">Tabla/Cuadro</option>
            <option value="grafico">Gráfico</option>
            <option value="foto">Fotografía</option>
            <option value="plano">Plano/Diagrama</option>
            <option value="normativa">Normativa</option>
            <option value="correspondencia">Correspondencia</option>
            <option value="calculo">Cálculo</option>
        </select>
        <input type="text" placeholder="Fuente/Origen del anexo" class="anexo-fuente">
        <button type="button" class="btn-remove">❌</button>
    `;
    
    container.appendChild(newItem);
    animateNewItem(newItem);
    initializeRemoveButtons();
}

function addDistribucion(moduleType) {
    const container = document.getElementById(`distribucion-container-${moduleType}`);
    const newItem = document.createElement('div');
    newItem.className = 'distribucion-item';
    newItem.innerHTML = `
        <input type="text" placeholder="Nombre del destinatario" class="distribucion-nombre">
        <input type="text" placeholder="Cargo/Posición" class="distribucion-cargo">
        <select class="distribucion-tipo">
            <option value="original">Original</option>
            <option value="copia">Copia</option>
            <option value="copia-conocimiento">Copia para conocimiento</option>
            <option value="archivo">Archivo</option>
        </select>
        <input type="date" placeholder="Fecha de entrega" class="distribucion-fecha">
        <textarea placeholder="Observaciones de entrega" class="distribucion-observaciones" rows="2"></textarea>
        <button type="button" class="btn-remove">❌</button>
    `;
    
    container.appendChild(newItem);
    animateNewItem(newItem);
    initializeRemoveButtons();
}

function addConfirmacion(moduleType) {
    const container = document.getElementById(`confirmaciones-container-${moduleType}`);
    const newItem = document.createElement('div');
    newItem.className = 'confirmacion-item';
    newItem.innerHTML = `
        <select class="confirmacion-tipo">
            <option value="banco">Confirmación Bancaria</option>
            <option value="cuentas-cobrar">Cuentas por Cobrar</option>
            <option value="cuentas-pagar">Cuentas por Pagar</option>
            <option value="inventarios">Inventarios</option>
            <option value="inversiones">Inversiones</option>
            <option value="prestamos">Préstamos</option>
            <option value="seguros">Seguros</option>
            <option value="legal">Confirmaciones Legales</option>
            <option value="otros">Otros</option>
        </select>
        <input type="text" placeholder="Nombre del tercero/entidad" class="confirmacion-tercero">
        <input type="text" placeholder="Persona de contacto" class="confirmacion-contacto">
        <input type="text" placeholder="Cargo del contacto" class="confirmacion-cargo">
        <input type="email" placeholder="Email" class="confirmacion-email">
        <input type="text" placeholder="Teléfono" class="confirmacion-telefono">
        <textarea placeholder="Dirección" class="confirmacion-direccion" rows="2"></textarea>
        <input type="text" placeholder="Cuenta/Concepto a confirmar" class="confirmacion-cuenta">
        <input type="number" placeholder="Monto/Saldo" class="confirmacion-monto" step="0.01">
        <select class="confirmacion-moneda">
            <option value="BOB">Bolivianos (BOB)</option>
            <option value="USD">Dólares (USD)</option>
            <option value="EUR">Euros (EUR)</option>
            <option value="OTROS">Otros</option>
        </select>
        <input type="date" placeholder="Fecha de envío" class="confirmacion-fecha-envio">
        <input type="date" placeholder="Fecha de respuesta" class="confirmacion-fecha-respuesta">
        <select class="confirmacion-estado">
            <option value="pendiente-envio">Pendiente de Envío</option>
            <option value="enviado">Enviado</option>
            <option value="respuesta-recibida">Respuesta Recibida</option>
            <option value="sin-respuesta">Sin Respuesta</option>
            <option value="respuesta-parcial">Respuesta Parcial</option>
            <option value="rechazado">Rechazado</option>
            <option value="procedimientos-alternativos">Procedimientos Alternativos</option>
        </select>
        <select class="confirmacion-resultado">
            <option value="pendiente">Pendiente</option>
            <option value="confirmado">Confirmado</option>
            <option value="diferencia-menor">Diferencia Menor</option>
            <option value="diferencia-material">Diferencia Material</option>
            <option value="no-confirmado">No Confirmado</option>
        </select>
        <input type="number" placeholder="Diferencia detectada" class="confirmacion-diferencia" step="0.01">
        <textarea placeholder="Procedimientos alternativos aplicados" class="confirmacion-alternativos" rows="2"></textarea>
        <textarea placeholder="Observaciones" class="confirmacion-observaciones" rows="2"></textarea>
        <input type="text" placeholder="Referencia P/T" class="confirmacion-referencia">
        <button type="button" class="btn-remove">❌</button>
    `;
    
    container.appendChild(newItem);
    animateNewItem(newItem);
    initializeRemoveButtons();
}

function initializeRemoveButtons() {
    const removeButtons = document.querySelectorAll('.btn-remove');
    removeButtons.forEach(btn => {
        btn.onclick = function() {
            const item = this.closest('.cuenta-item, .transaccion-item, .observacion-item, .recomendacion-item, .procedimiento-item, .contenido-item, .anexo-item, .distribucion-item, .confirmacion-item');
            if (item) {
                item.style.transform = 'translateX(-100%)';
                item.style.opacity = '0';
                setTimeout(() => item.remove(), 300);
            }
        };
    });
}

function animateNewItem(item) {
    item.style.opacity = '0';
    item.style.transform = 'translateY(20px)';
    setTimeout(() => {
        item.style.opacity = '1';
        item.style.transform = 'translateY(0)';
    }, 100);
}

// Función para obtener datos de formulario
function getFormData(moduleType) {
    const form = document.getElementById(`form-${moduleType}`);
    const formData = new FormData(form);
    const data = {};
    
    // Datos básicos
    const inputs = form.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        if (input.id) {
            data[input.id] = input.value;
        }
    });
    
    // Datos específicos por módulo
    if (moduleType === 'sumarias') {
        data.cuentas = getCuentasData(moduleType);
    } else if (moduleType === 'analiticas') {
        data.transacciones = getTransaccionesData(moduleType);
    } else if (moduleType === 'observaciones') {
        data.observaciones = getObservacionesData(moduleType);
    } else if (moduleType === 'seguimiento') {
        data.recomendaciones = getRecomendacionesData(moduleType);
    } else if (moduleType === 'programas') {
        data.procedimientos = getProcedimientosData(moduleType);
    } else if (moduleType === 'memorandos') {
        data.contenidos = getContenidosData(moduleType);
        data.anexos = getAnexosData(moduleType);
        data.distribucion = getDistribucionData(moduleType);
    } else if (moduleType === 'confirmaciones') {
        data.confirmaciones = getConfirmacionesData(moduleType);
    }
    
    return data;
}

function getCuentasData(moduleType) {
    const cuentas = [];
    const items = document.querySelectorAll(`#cuentas-container-${moduleType} .cuenta-item`);
    
    items.forEach(item => {
        cuentas.push({
            codigo: item.querySelector('.cuenta-codigo').value,
            descripcion: item.querySelector('.cuenta-descripcion').value,
            saldoAnterior: parseFloat(item.querySelector('.cuenta-anterior').value) || 0,
            saldoActual: parseFloat(item.querySelector('.cuenta-actual').value) || 0
        });
    });
    
    return cuentas;
}

function getTransaccionesData(moduleType) {
    const transacciones = [];
    const items = document.querySelectorAll(`#transacciones-container-${moduleType} .transaccion-item`);
    
    items.forEach(item => {
        transacciones.push({
            fecha: item.querySelector('.transaccion-fecha').value,
            descripcion: item.querySelector('.transaccion-descripcion').value,
            documento: item.querySelector('.transaccion-documento').value,
            debito: parseFloat(item.querySelector('.transaccion-debito').value) || 0,
            credito: parseFloat(item.querySelector('.transaccion-credito').value) || 0
        });
    });
    
    return transacciones;
}

function getObservacionesData(moduleType) {
    const observaciones = [];
    const items = document.querySelectorAll(`#observaciones-container-${moduleType} .observacion-item`);
    
    items.forEach(item => {
        observaciones.push({
            tipo: item.querySelector('.observacion-tipo').value,
            titulo: item.querySelector('.observacion-titulo').value,
            descripcion: item.querySelector('.observacion-descripcion').value,
            prioridad: item.querySelector('.observacion-prioridad').value,
            recomendacion: item.querySelector('.observacion-recomendacion').value
        });
    });
    
    return observaciones;
}

function getRecomendacionesData(moduleType) {
    const recomendaciones = [];
    const items = document.querySelectorAll(`#recomendaciones-container-${moduleType} .recomendacion-item`);
    
    items.forEach(item => {
        recomendaciones.push({
            codigo: item.querySelector('.recomendacion-codigo').value,
            original: item.querySelector('.recomendacion-original').value,
            estado: item.querySelector('.recomendacion-estado').value,
            prioridad: item.querySelector('.recomendacion-prioridad').value,
            fechaLimite: item.querySelector('.recomendacion-fecha-limite').value,
            evidencia: item.querySelector('.recomendacion-evidencia').value,
            observaciones: item.querySelector('.recomendacion-observaciones').value,
            responsable: item.querySelector('.recomendacion-responsable').value
        });
    });
    
    return recomendaciones;
}

function getProcedimientosData(moduleType) {
    const procedimientos = [];
    const items = document.querySelectorAll(`#procedimientos-container-${moduleType} .procedimiento-item`);
    
    items.forEach(item => {
        procedimientos.push({
            codigo: item.querySelector('.procedimiento-codigo').value,
            descripcion: item.querySelector('.procedimiento-descripcion').value,
            tipo: item.querySelector('.procedimiento-tipo').value,
            naturaleza: item.querySelector('.procedimiento-naturaleza').value,
            horas: parseFloat(item.querySelector('.procedimiento-horas').value) || 0,
            responsable: item.querySelector('.procedimiento-responsable').value,
            fechaProgramada: item.querySelector('.procedimiento-fecha-programada').value,
            fechaRealizada: item.querySelector('.procedimiento-fecha-realizada').value,
            estado: item.querySelector('.procedimiento-estado').value,
            referencia: item.querySelector('.procedimiento-referencia').value,
            observaciones: item.querySelector('.procedimiento-observaciones').value
        });
    });
    
    return procedimientos;
}

function getContenidosData(moduleType) {
    const contenidos = [];
    const items = document.querySelectorAll(`#contenidos-container-${moduleType} .contenido-item`);
    
    items.forEach(item => {
        contenidos.push({
            tipo: item.querySelector('.contenido-tipo').value,
            titulo: item.querySelector('.contenido-titulo').value,
            descripcion: item.querySelector('.contenido-descripcion').value,
            prioridad: item.querySelector('.contenido-prioridad').value,
            referencias: item.querySelector('.contenido-referencias').value
        });
    });
    
    return contenidos;
}

function getAnexosData(moduleType) {
    const anexos = [];
    const items = document.querySelectorAll(`#anexos-container-${moduleType} .anexo-item`);
    
    items.forEach(item => {
        anexos.push({
            codigo: item.querySelector('.anexo-codigo').value,
            titulo: item.querySelector('.anexo-titulo').value,
            descripcion: item.querySelector('.anexo-descripcion').value,
            tipo: item.querySelector('.anexo-tipo').value,
            fuente: item.querySelector('.anexo-fuente').value
        });
    });
    
    return anexos;
}

function getDistribucionData(moduleType) {
    const distribucion = [];
    const items = document.querySelectorAll(`#distribucion-container-${moduleType} .distribucion-item`);
    
    items.forEach(item => {
        distribucion.push({
            nombre: item.querySelector('.distribucion-nombre').value,
            cargo: item.querySelector('.distribucion-cargo').value,
            tipo: item.querySelector('.distribucion-tipo').value,
            fecha: item.querySelector('.distribucion-fecha').value,
            observaciones: item.querySelector('.distribucion-observaciones').value
        });
    });
    
    return distribucion;
}

function getConfirmacionesData(moduleType) {
    const confirmaciones = [];
    const items = document.querySelectorAll(`#confirmaciones-container-${moduleType} .confirmacion-item`);
    
    items.forEach(item => {
        confirmaciones.push({
            tipo: item.querySelector('.confirmacion-tipo').value,
            tercero: item.querySelector('.confirmacion-tercero').value,
            contacto: item.querySelector('.confirmacion-contacto').value,
            cargo: item.querySelector('.confirmacion-cargo').value,
            email: item.querySelector('.confirmacion-email').value,
            telefono: item.querySelector('.confirmacion-telefono').value,
            direccion: item.querySelector('.confirmacion-direccion').value,
            cuenta: item.querySelector('.confirmacion-cuenta').value,
            monto: parseFloat(item.querySelector('.confirmacion-monto').value) || 0,
            moneda: item.querySelector('.confirmacion-moneda').value,
            fechaEnvio: item.querySelector('.confirmacion-fecha-envio').value,
            fechaRespuesta: item.querySelector('.confirmacion-fecha-respuesta').value,
            estado: item.querySelector('.confirmacion-estado').value,
            resultado: item.querySelector('.confirmacion-resultado').value,
            diferencia: parseFloat(item.querySelector('.confirmacion-diferencia').value) || 0,
            alternativos: item.querySelector('.confirmacion-alternativos').value,
            observaciones: item.querySelector('.confirmacion-observaciones').value,
            referencia: item.querySelector('.confirmacion-referencia').value
        });
    });
    
    return confirmaciones;
}

// Generar PDF
async function generatePDF(moduleType) {
    try {
        // Verificar que jsPDF esté cargado
        if (!window.jspdf) {
            showNotification('Cargando librerías, intente nuevamente en unos segundos...', 'warning');
            setTimeout(() => generatePDF(moduleType), 2000);
            return;
        }
        
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        const data = getFormData(moduleType);
        
        // Configuración del documento
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 20;
        let yPos = 30;
        
        // Encabezado con logo Bolivia
        doc.setFontSize(16);
        doc.setFont(undefined, 'bold');
        doc.text('REPÚBLICA DE BOLIVIA', pageWidth / 2, yPos, { align: 'center' });
        yPos += 10;
        
        doc.setFontSize(20);
        doc.text(getModuleTitle(moduleType), pageWidth / 2, yPos, { align: 'center' });
        yPos += 20;
        
        // Información básica
        doc.setFontSize(12);
        const basicInfo = [
            ['Entidad Auditada:', data[`entidad-${moduleType}`] || 'No especificado'],
            ['Área/Cuenta Examinada:', data[`area-${moduleType}`] || 'No especificado'],
            ['Período del Examen:', data[`periodo-${moduleType}`] || 'No especificado'],
            ['Auditor:', data[`auditor-${moduleType}`] || 'No especificado'],
            ['Fecha de Realización:', data[`fecha-realizacion-${moduleType}`] || 'No especificado'],
            ['Supervisor:', data[`supervisor-${moduleType}`] || 'No especificado'],
            ['Fecha de Revisión:', data[`fecha-revision-${moduleType}`] || 'No especificado'],
            ['Índice:', data[`indice-${moduleType}`] || 'No especificado']
        ];
        
        basicInfo.forEach(([label, value]) => {
            doc.setFont(undefined, 'bold');
            doc.text(label, margin, yPos);
            doc.setFont(undefined, 'normal');
            const lines = doc.splitTextToSize(value, pageWidth - margin - 70);
            doc.text(lines, margin + 65, yPos);
            yPos += Math.max(8, lines.length * 6);
        });
        
        yPos += 10;
        
        // Referencias cruzadas
        if (data[`referencias-${moduleType}`]) {
            doc.setFont(undefined, 'bold');
            doc.text('Referencias Cruzadas:', margin, yPos);
            yPos += 8;
            doc.setFont(undefined, 'normal');
            const refLines = doc.splitTextToSize(data[`referencias-${moduleType}`], pageWidth - 2 * margin);
            doc.text(refLines, margin, yPos);
            yPos += refLines.length * 6 + 5;
        }
        
        // Marcas de auditoría
        if (data[`marcas-${moduleType}`]) {
            doc.setFont(undefined, 'bold');
            doc.text('Marcas de Auditoría:', margin, yPos);
            yPos += 8;
            doc.setFont(undefined, 'normal');
            const marcasLines = doc.splitTextToSize(data[`marcas-${moduleType}`], pageWidth - 2 * margin);
            doc.text(marcasLines, margin, yPos);
            yPos += marcasLines.length * 6 + 10;
        }
        
        // Contenido específico por módulo
        if (moduleType === 'sumarias' && data.cuentas && data.cuentas.length > 0) {
            yPos = addCuentasToPDF(doc, data.cuentas, yPos, margin, pageWidth);
        } else if (moduleType === 'analiticas' && data.transacciones && data.transacciones.length > 0) {
            yPos = addTransaccionesToPDF(doc, data.transacciones, yPos, margin, pageWidth);
        } else if (moduleType === 'observaciones' && data.observaciones && data.observaciones.length > 0) {
            yPos = addObservacionesToPDF(doc, data.observaciones, yPos, margin, pageWidth);
        } else if (moduleType === 'seguimiento' && data.recomendaciones && data.recomendaciones.length > 0) {
            yPos = addRecomendacionesToPDF(doc, data.recomendaciones, yPos, margin, pageWidth);
        } else if (moduleType === 'programas' && data.procedimientos && data.procedimientos.length > 0) {
            yPos = addProcedimientosToPDF(doc, data.procedimientos, data, yPos, margin, pageWidth);
        } else if (moduleType === 'memorandos') {
            yPos = addMemorandoToPDF(doc, data, yPos, margin, pageWidth);
        } else if (moduleType === 'confirmaciones' && data.confirmaciones && data.confirmaciones.length > 0) {
            yPos = addConfirmacionesToPDF(doc, data.confirmaciones, data, yPos, margin, pageWidth);
        }
        
        // Observaciones finales
        if (data[`observaciones-${moduleType}`] || data[`conclusiones-${moduleType}`]) {
            const observaciones = data[`observaciones-${moduleType}`] || data[`conclusiones-${moduleType}`];
            if (yPos > 230) {
                doc.addPage();
                yPos = 30;
            }
            
            doc.setFont(undefined, 'bold');
            doc.text('Observaciones y Conclusiones:', margin, yPos);
            yPos += 10;
            
            doc.setFont(undefined, 'normal');
            const obsLines = doc.splitTextToSize(observaciones, pageWidth - 2 * margin);
            doc.text(obsLines, margin, yPos);
        }
        
        // Pie de página
        const totalPages = doc.internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
            doc.setPage(i);
            doc.setFontSize(10);
            doc.setFont(undefined, 'normal');
            doc.text(`Página ${i} de ${totalPages}`, pageWidth - margin, doc.internal.pageSize.getHeight() - 10, { align: 'right' });
            doc.text(`Generado el: ${new Date().toLocaleDateString('es-BO')}`, margin, doc.internal.pageSize.getHeight() - 10);
        }
        
        // Descargar PDF
        const fileName = `${getModuleTitle(moduleType).replace(/\s+/g, '_')}_${data[`entidad-${moduleType}`] || 'Entidad'}_${new Date().toISOString().slice(0, 10)}.pdf`;
        doc.save(fileName);
        
        showNotification('PDF generado exitosamente', 'success');
        
    } catch (error) {
        console.error('Error generating PDF:', error);
        showNotification('Error al generar PDF: ' + error.message, 'error');
    }
}

function addCuentasToPDF(doc, cuentas, startY, margin, pageWidth) {
    let yPos = startY;
    
    if (yPos > 200) {
        doc.addPage();
        yPos = 30;
    }
    
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Detalle de Cuentas:', margin, yPos);
    yPos += 15;
    
    // Encabezados de tabla
    doc.setFontSize(10);
    const headers = ['Código', 'Descripción', 'Saldo Anterior', 'Saldo Actual', 'Variación'];
    const colWidth = (pageWidth - 2 * margin) / headers.length;
    
    doc.setFont(undefined, 'bold');
    headers.forEach((header, index) => {
        doc.text(header, margin + (index * colWidth), yPos);
    });
    
    yPos += 8;
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 5;
    
    // Datos de cuentas
    doc.setFont(undefined, 'normal');
    let totalAnterior = 0;
    let totalActual = 0;
    
    cuentas.forEach(cuenta => {
        if (yPos > 250) {
            doc.addPage();
            yPos = 30;
            // Repetir encabezados
            doc.setFont(undefined, 'bold');
            headers.forEach((header, index) => {
                doc.text(header, margin + (index * colWidth), yPos);
            });
            yPos += 8;
            doc.line(margin, yPos, pageWidth - margin, yPos);
            yPos += 5;
            doc.setFont(undefined, 'normal');
        }
        
        const variacion = (cuenta.saldoActual || 0) - (cuenta.saldoAnterior || 0);
        totalAnterior += cuenta.saldoAnterior || 0;
        totalActual += cuenta.saldoActual || 0;
        
        const row = [
            cuenta.codigo || '',
            cuenta.descripcion || '',
            (cuenta.saldoAnterior || 0).toLocaleString('es-BO'),
            (cuenta.saldoActual || 0).toLocaleString('es-BO'),
            variacion.toLocaleString('es-BO')
        ];
        
        row.forEach((cell, index) => {
            const text = doc.splitTextToSize(cell.toString(), colWidth - 5);
            doc.text(text, margin + (index * colWidth), yPos);
        });
        yPos += 12;
    });
    
    // Totales
    yPos += 5;
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 8;
    
    doc.setFont(undefined, 'bold');
    const totales = [
        'TOTALES',
        '',
        totalAnterior.toLocaleString('es-BO'),
        totalActual.toLocaleString('es-BO'),
        (totalActual - totalAnterior).toLocaleString('es-BO')
    ];
    
    totales.forEach((total, index) => {
        doc.text(total, margin + (index * colWidth), yPos);
    });
    
    return yPos + 15;
}

function addTransaccionesToPDF(doc, transacciones, startY, margin, pageWidth) {
    let yPos = startY;
    
    if (yPos > 200) {
        doc.addPage();
        yPos = 30;
    }
    
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Detalle de Transacciones:', margin, yPos);
    yPos += 15;
    
    let totalDebito = 0;
    let totalCredito = 0;
    
    transacciones.forEach((transaccion, index) => {
        if (yPos > 240) {
            doc.addPage();
            yPos = 30;
        }
        
        doc.setFontSize(11);
        doc.setFont(undefined, 'bold');
        doc.text(`Transacción ${index + 1}:`, margin, yPos);
        yPos += 10;
        
        doc.setFont(undefined, 'normal');
        const transInfo = [
            ['Fecha:', transaccion.fecha || 'No especificada'],
            ['Descripción:', transaccion.descripcion || 'Sin descripción'],
            ['Documento:', transaccion.documento || 'Sin documento'],
            ['Débito:', (transaccion.debito || 0).toLocaleString('es-BO')],
            ['Crédito:', (transaccion.credito || 0).toLocaleString('es-BO')]
        ];
        
        transInfo.forEach(([label, value]) => {
            doc.text(label, margin + 10, yPos);
            const valueLines = doc.splitTextToSize(value.toString(), pageWidth - margin - 80);
            doc.text(valueLines, margin + 50, yPos);
            yPos += Math.max(8, valueLines.length * 6);
        });
        
        totalDebito += transaccion.debito || 0;
        totalCredito += transaccion.credito || 0;
        
        yPos += 8;
        doc.line(margin, yPos, pageWidth - margin, yPos);
        yPos += 10;
    });
    
    // Totales
    doc.setFont(undefined, 'bold');
    doc.text('RESUMEN DE MOVIMIENTOS:', margin, yPos);
    yPos += 10;
    
    doc.text(`Total Débitos: ${totalDebito.toLocaleString('es-BO')}`, margin + 10, yPos);
    yPos += 8;
    doc.text(`Total Créditos: ${totalCredito.toLocaleString('es-BO')}`, margin + 10, yPos);
    yPos += 8;
    doc.text(`Diferencia: ${(totalDebito - totalCredito).toLocaleString('es-BO')}`, margin + 10, yPos);
    
    return yPos + 15;
}

function addObservacionesToPDF(doc, observaciones, startY, margin, pageWidth) {
    let yPos = startY;
    
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Observaciones Identificadas:', margin, yPos);
    yPos += 15;
    
    observaciones.forEach((obs, index) => {
        doc.setFont(undefined, 'bold');
        doc.text(`${index + 1}. ${obs.titulo} (${obs.tipo.toUpperCase()})`, margin, yPos);
        yPos += 10;
        
        doc.setFont(undefined, 'normal');
        doc.text(`Prioridad: ${obs.prioridad.toUpperCase()}`, margin, yPos);
        yPos += 8;
        
        const descLines = doc.splitTextToSize(obs.descripcion, pageWidth - 2 * margin);
        doc.text(descLines, margin, yPos);
        yPos += descLines.length * 6;
        
        doc.setFont(undefined, 'bold');
        doc.text('Recomendación:', margin, yPos);
        yPos += 8;
        
        doc.setFont(undefined, 'normal');
        const recLines = doc.splitTextToSize(obs.recomendacion, pageWidth - 2 * margin);
        doc.text(recLines, margin, yPos);
        yPos += recLines.length * 6 + 10;
        
        if (yPos > 230) {
            doc.addPage();
            yPos = 30;
        }
    });
}

function addRecomendacionesToPDF(doc, recomendaciones, startY, margin, pageWidth) {
    let yPos = startY;
    
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Seguimiento de Recomendaciones:', margin, yPos);
    yPos += 15;
    
    recomendaciones.forEach((rec, index) => {
        doc.setFont(undefined, 'bold');
        doc.text(`${index + 1}. ${rec.codigo} - ${rec.estado.toUpperCase()}`, margin, yPos);
        yPos += 10;
        
        doc.setFont(undefined, 'normal');
        doc.text(`Prioridad: ${rec.prioridad.toUpperCase()}`, margin, yPos);
        yPos += 8;
        
        if (rec.fechaLimite) {
            doc.text(`Fecha Límite: ${rec.fechaLimite}`, margin, yPos);
            yPos += 8;
        }
        
        doc.setFont(undefined, 'bold');
        doc.text('Recomendación Original:', margin, yPos);
        yPos += 8;
        
        doc.setFont(undefined, 'normal');
        const origLines = doc.splitTextToSize(rec.original, pageWidth - 2 * margin);
        doc.text(origLines, margin, yPos);
        yPos += origLines.length * 6;
        
        if (rec.evidencia) {
            doc.setFont(undefined, 'bold');
            doc.text('Evidencia de Implementación:', margin, yPos);
            yPos += 8;
            
            doc.setFont(undefined, 'normal');
            const evidLines = doc.splitTextToSize(rec.evidencia, pageWidth - 2 * margin);
            doc.text(evidLines, margin, yPos);
            yPos += evidLines.length * 6;
        }
        
        if (rec.observaciones) {
            doc.setFont(undefined, 'bold');
            doc.text('Observaciones:', margin, yPos);
            yPos += 8;
            
            doc.setFont(undefined, 'normal');
            const obsLines = doc.splitTextToSize(rec.observaciones, pageWidth - 2 * margin);
            doc.text(obsLines, margin, yPos);
            yPos += obsLines.length * 6;
        }
        
        if (rec.responsable) {
            doc.text(`Responsable: ${rec.responsable}`, margin, yPos);
            yPos += 8;
        }
        
        yPos += 10;
        
        if (yPos > 230) {
            doc.addPage();
            yPos = 30;
        }
    });
}

function addProcedimientosToPDF(doc, procedimientos, data, startY, margin, pageWidth) {
    let yPos = startY;
    
    // Información adicional del programa
    if (data['objetivo-general-programas']) {
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('Objetivo General:', margin, yPos);
        yPos += 8;
        
        doc.setFont(undefined, 'normal');
        const objLines = doc.splitTextToSize(data['objetivo-general-programas'], pageWidth - 2 * margin);
        doc.text(objLines, margin, yPos);
        yPos += objLines.length * 6 + 10;
    }
    
    if (data['alcance-programas']) {
        doc.setFont(undefined, 'bold');
        doc.text('Alcance:', margin, yPos);
        yPos += 8;
        
        doc.setFont(undefined, 'normal');
        const alcanceLines = doc.splitTextToSize(data['alcance-programas'], pageWidth - 2 * margin);
        doc.text(alcanceLines, margin, yPos);
        yPos += alcanceLines.length * 6 + 10;
    }
    
    // Resumen estadístico
    const totalProc = procedimientos.length;
    const completados = procedimientos.filter(p => p.estado === 'completado').length;
    const porcentaje = totalProc > 0 ? Math.round((completados / totalProc) * 100) : 0;
    
    doc.setFont(undefined, 'bold');
    doc.text('Resumen del Programa:', margin, yPos);
    yPos += 10;
    
    doc.setFont(undefined, 'normal');
    doc.text(`Total de Procedimientos: ${totalProc}`, margin, yPos);
    yPos += 8;
    doc.text(`Procedimientos Completados: ${completados}`, margin, yPos);
    yPos += 8;
    doc.text(`Porcentaje de Avance: ${porcentaje}%`, margin, yPos);
    yPos += 15;
    
    // Lista de procedimientos
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Procedimientos de Auditoría:', margin, yPos);
    yPos += 15;
    
    procedimientos.forEach((proc, index) => {
        if (yPos > 240) {
            doc.addPage();
            yPos = 30;
        }
        
        doc.setFontSize(11);
        doc.setFont(undefined, 'bold');
        doc.text(`${index + 1}. ${proc.codigo} - ${proc.estado.toUpperCase()}`, margin, yPos);
        yPos += 8;
        
        doc.setFont(undefined, 'normal');
        doc.text(`Tipo: ${proc.tipo} | Naturaleza: ${proc.naturaleza}`, margin, yPos);
        yPos += 6;
        
        if (proc.responsable) {
            doc.text(`Responsable: ${proc.responsable}`, margin, yPos);
            yPos += 6;
        }
        
        if (proc.horas > 0) {
            doc.text(`Horas Estimadas: ${proc.horas}`, margin, yPos);
            yPos += 6;
        }
        
        if (proc.fechaProgramada) {
            doc.text(`Fecha Programada: ${proc.fechaProgramada}`, margin, yPos);
            yPos += 6;
        }
        
        if (proc.fechaRealizada) {
            doc.text(`Fecha Realizada: ${proc.fechaRealizada}`, margin, yPos);
            yPos += 6;
        }
        
        doc.setFont(undefined, 'bold');
        doc.text('Descripción:', margin, yPos);
        yPos += 6;
        
        doc.setFont(undefined, 'normal');
        const descLines = doc.splitTextToSize(proc.descripcion, pageWidth - 2 * margin);
        doc.text(descLines, margin, yPos);
        yPos += descLines.length * 6;
        
        if (proc.referencia) {
            doc.text(`Referencia P/T: ${proc.referencia}`, margin, yPos);
            yPos += 6;
        }
        
        if (proc.observaciones) {
            doc.setFont(undefined, 'bold');
            doc.text('Observaciones:', margin, yPos);
            yPos += 6;
            
            doc.setFont(undefined, 'normal');
            const obsLines = doc.splitTextToSize(proc.observaciones, pageWidth - 2 * margin);
            doc.text(obsLines, margin, yPos);
            yPos += obsLines.length * 6;
        }
        
        yPos += 10;
    });
}

function addMemorandoToPDF(doc, data, startY, margin, pageWidth) {
    let yPos = startY;
    
    // Información del memorando
    if (data['tipo-memorando-memorandos']) {
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text(`Tipo: ${data['tipo-memorando-memorandos'].toUpperCase()}`, margin, yPos);
        yPos += 8;
    }
    
    if (data['numero-memorando-memorandos']) {
        doc.text(`No. ${data['numero-memorando-memorandos']}`, margin, yPos);
        yPos += 8;
    }
    
    if (data['destinatario-memorandos']) {
        doc.text(`Para: ${data['destinatario-memorandos']}`, margin, yPos);
        yPos += 8;
    }
    
    if (data['remitente-memorandos']) {
        doc.text(`De: ${data['remitente-memorandos']}`, margin, yPos);
        yPos += 8;
    }
    
    if (data['asunto-memorandos']) {
        doc.setFont(undefined, 'bold');
        doc.text('Asunto:', margin, yPos);
        doc.setFont(undefined, 'normal');
        const asuntoLines = doc.splitTextToSize(data['asunto-memorandos'], pageWidth - 2 * margin - 40);
        doc.text(asuntoLines, margin + 40, yPos);
        yPos += asuntoLines.length * 6 + 10;
    }
    
    yPos += 5;
    
    // Contenido del memorando
    if (data.contenidos && data.contenidos.length > 0) {
        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.text('CONTENIDO:', margin, yPos);
        yPos += 15;
        
        data.contenidos.forEach((contenido, index) => {
            if (yPos > 240) {
                doc.addPage();
                yPos = 30;
            }
            
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            const titulo = contenido.titulo || `${contenido.tipo.toUpperCase()}`;
            doc.text(`${index + 1}. ${titulo}`, margin, yPos);
            yPos += 10;
            
            doc.setFont(undefined, 'normal');
            if (contenido.descripcion) {
                const descLines = doc.splitTextToSize(contenido.descripcion, pageWidth - 2 * margin);
                doc.text(descLines, margin + 10, yPos);
                yPos += descLines.length * 6;
            }
            
            if (contenido.prioridad && contenido.prioridad !== 'baja') {
                doc.setFont(undefined, 'bold');
                doc.text(`Prioridad: ${contenido.prioridad.toUpperCase()}`, margin + 10, yPos);
                yPos += 8;
            }
            
            if (contenido.referencias) {
                doc.setFont(undefined, 'italic');
                doc.text(`Ref: ${contenido.referencias}`, margin + 10, yPos);
                yPos += 8;
            }
            
            yPos += 8;
        });
    }
    
    // Anexos
    if (data.anexos && data.anexos.length > 0) {
        if (yPos > 220) {
            doc.addPage();
            yPos = 30;
        }
        
        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.text('ANEXOS:', margin, yPos);
        yPos += 15;
        
        data.anexos.forEach(anexo => {
            if (yPos > 250) {
                doc.addPage();
                yPos = 30;
            }
            
            doc.setFontSize(11);
            doc.setFont(undefined, 'bold');
            doc.text(`${anexo.codigo}: ${anexo.titulo}`, margin, yPos);
            yPos += 8;
            
            doc.setFont(undefined, 'normal');
            if (anexo.descripcion) {
                const descLines = doc.splitTextToSize(anexo.descripcion, pageWidth - 2 * margin - 20);
                doc.text(descLines, margin + 10, yPos);
                yPos += descLines.length * 6;
            }
            
            doc.text(`Tipo: ${anexo.tipo} | Fuente: ${anexo.fuente || 'N/A'}`, margin + 10, yPos);
            yPos += 10;
        });
    }
    
    // Distribución
    if (data.distribucion && data.distribucion.length > 0) {
        if (yPos > 220) {
            doc.addPage();
            yPos = 30;
        }
        
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('DISTRIBUCIÓN:', margin, yPos);
        yPos += 15;
        
        data.distribucion.forEach(dist => {
            doc.setFont(undefined, 'normal');
            doc.text(`${dist.tipo.toUpperCase()}: ${dist.nombre} - ${dist.cargo}`, margin, yPos);
            if (dist.fecha) {
                doc.text(`Fecha: ${dist.fecha}`, margin + 150, yPos);
            }
            yPos += 8;
        });
    }
}

function addConfirmacionesToPDF(doc, confirmaciones, data, startY, margin, pageWidth) {
    let yPos = startY;
    
    // Información adicional
    if (data['objetivo-confirmaciones']) {
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('Objetivo de las Confirmaciones:', margin, yPos);
        yPos += 8;
        
        doc.setFont(undefined, 'normal');
        const objLines = doc.splitTextToSize(data['objetivo-confirmaciones'], pageWidth - 2 * margin);
        doc.text(objLines, margin, yPos);
        yPos += objLines.length * 6 + 10;
    }
    
    // Información de fechas importantes
    const fechasInfo = [
        ['Fecha de Corte:', data['fecha-corte-confirmaciones'] || ''],
        ['Fecha de Envío:', data['fecha-envio-confirmaciones'] || ''],
        ['Fecha Límite de Respuesta:', data['fecha-limite-respuesta-confirmaciones'] || ''],
        ['Segundo Envío:', data['segundo-envio-confirmaciones'] === 'si' ? 'Sí' : 'No']
    ];
    
    fechasInfo.forEach(([label, value]) => {
        doc.setFont(undefined, 'bold');
        doc.text(label, margin, yPos);
        doc.setFont(undefined, 'normal');
        doc.text(value, margin + 80, yPos);
        yPos += 8;
    });
    
    yPos += 10;
    
    // Resumen estadístico
    const totalConf = confirmaciones.length;
    const enviadas = confirmaciones.filter(c => c.estado !== 'pendiente-envio').length;
    const respuestas = confirmaciones.filter(c => c.estado === 'respuesta-recibida').length;
    const confirmadas = confirmaciones.filter(c => c.resultado === 'confirmado').length;
    const diferencias = confirmaciones.filter(c => c.resultado === 'diferencia-menor' || c.resultado === 'diferencia-material').length;
    const sinRespuesta = confirmaciones.filter(c => c.estado === 'sin-respuesta').length;
    const alternativos = confirmaciones.filter(c => c.estado === 'procedimientos-alternativos').length;
    const porcentajeRespuesta = enviadas > 0 ? Math.round((respuestas / enviadas) * 100) : 0;
    
    doc.setFont(undefined, 'bold');
    doc.text('Resumen de Confirmaciones:', margin, yPos);
    yPos += 15;
    
    const resumenData = [
        ['Total de Confirmaciones:', totalConf],
        ['Confirmaciones Enviadas:', enviadas],
        ['Respuestas Recibidas:', respuestas],
        ['Porcentaje de Respuesta:', `${porcentajeRespuesta}%`],
        ['Confirmadas:', confirmadas],
        ['Con Diferencias:', diferencias],
        ['Sin Respuesta:', sinRespuesta],
        ['Procedimientos Alternativos:', alternativos]
    ];
    
    doc.setFont(undefined, 'normal');
    resumenData.forEach(([label, value]) => {
        doc.text(label, margin, yPos);
        doc.text(value.toString(), margin + 80, yPos);
        yPos += 8;
    });
    
    yPos += 10;
    
    // Lista de confirmaciones
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Detalle de Confirmaciones:', margin, yPos);
    yPos += 15;
    
    confirmaciones.forEach((conf, index) => {
        if (yPos > 230) {
            doc.addPage();
            yPos = 30;
        }
        
        doc.setFontSize(11);
        doc.setFont(undefined, 'bold');
        doc.text(`${index + 1}. ${conf.tipo.toUpperCase()} - ${conf.estado.toUpperCase()}`, margin, yPos);
        yPos += 8;
        
        doc.setFont(undefined, 'normal');
        doc.text(`Tercero: ${conf.tercero}`, margin, yPos);
        yPos += 6;
        
        doc.text(`Contacto: ${conf.contacto} - ${conf.cargo}`, margin, yPos);
        yPos += 6;
        
        doc.text(`Email: ${conf.email} | Tel: ${conf.telefono}`, margin, yPos);
        yPos += 6;
        
        if (conf.direccion) {
            const dirLines = doc.splitTextToSize(`Dirección: ${conf.direccion}`, pageWidth - 2 * margin);
            doc.text(dirLines, margin, yPos);
            yPos += dirLines.length * 6;
        }
        
        doc.text(`Cuenta/Concepto: ${conf.cuenta}`, margin, yPos);
        yPos += 6;
        
        doc.text(`Monto: ${conf.monto.toLocaleString()} ${conf.moneda}`, margin, yPos);
        yPos += 6;
        
        if (conf.fechaEnvio) {
            doc.text(`Fecha Envío: ${conf.fechaEnvio}`, margin, yPos);
            yPos += 6;
        }
        
        if (conf.fechaRespuesta) {
            doc.text(`Fecha Respuesta: ${conf.fechaRespuesta}`, margin, yPos);
            yPos += 6;
        }
        
        doc.setFont(undefined, 'bold');
        doc.text(`Resultado: ${conf.resultado.toUpperCase()}`, margin, yPos);
        yPos += 6;
        
        doc.setFont(undefined, 'normal');
        
        if (conf.diferencia !== 0) {
            doc.text(`Diferencia: ${conf.diferencia.toLocaleString()} ${conf.moneda}`, margin, yPos);
            yPos += 6;
        }
        
        if (conf.alternativos) {
            doc.setFont(undefined, 'bold');
            doc.text('Procedimientos Alternativos:', margin, yPos);
            yPos += 6;
            
            doc.setFont(undefined, 'normal');
            const altLines = doc.splitTextToSize(conf.alternativos, pageWidth - 2 * margin);
            doc.text(altLines, margin + 10, yPos);
            yPos += altLines.length * 6;
        }
        
        if (conf.observaciones) {
            doc.setFont(undefined, 'bold');
            doc.text('Observaciones:', margin, yPos);
            yPos += 6;
            
            doc.setFont(undefined, 'normal');
            const obsLines = doc.splitTextToSize(conf.observaciones, pageWidth - 2 * margin);
            doc.text(obsLines, margin + 10, yPos);
            yPos += obsLines.length * 6;
        }
        
        if (conf.referencia) {
            doc.text(`Ref P/T: ${conf.referencia}`, margin, yPos);
            yPos += 6;
        }
        
        yPos += 10;
    });
}

// Generar Excel
async function generateExcel(moduleType) {
    try {
        // Verificar que XLSX esté cargado
        if (!window.XLSX) {
            showNotification('Cargando librerías, intente nuevamente en unos segundos...', 'warning');
            setTimeout(() => generateExcel(moduleType), 2000);
            return;
        }
        
        const data = getFormData(moduleType);
        
        // Crear workbook
        const wb = XLSX.utils.book_new();
        
        // Hoja de información básica
        const basicData = [
            [`${getModuleTitle(moduleType).toUpperCase()} - REPÚBLICA DE BOLIVIA`],
            [''],
            ['INFORMACIÓN BÁSICA:'],
            ['Entidad Auditada:', data[`entidad-${moduleType}`] || 'No especificado'],
            ['Área/Cuenta Examinada:', data[`area-${moduleType}`] || 'No especificado'],
            ['Período del Examen:', data[`periodo-${moduleType}`] || 'No especificado'],
            ['Auditor:', data[`auditor-${moduleType}`] || 'No especificado'],
            ['Fecha de Realización:', data[`fecha-realizacion-${moduleType}`] || 'No especificado'],
            ['Supervisor:', data[`supervisor-${moduleType}`] || 'No especificado'],
            ['Fecha de Revisión:', data[`fecha-revision-${moduleType}`] || 'No especificado'],
            ['Índice:', data[`indice-${moduleType}`] || 'No especificado'],
            [''],
            ['INFORMACIÓN ADICIONAL:'],
            ['Referencias Cruzadas:', data[`referencias-${moduleType}`] || 'No especificado'],
            ['Marcas de Auditoría:', data[`marcas-${moduleType}`] || 'No especificado'],
            [''],
            ['OBSERVACIONES Y CONCLUSIONES:'],
            [data[`observaciones-${moduleType}`] || data[`conclusiones-${moduleType}`] || 'No especificado'],
            [''],
            ['Documento generado el:', new Date().toLocaleString('es-BO')]
        ];
        
        const wsBasic = XLSX.utils.aoa_to_sheet(basicData);
        
        // Ajustar ancho de columnas
        wsBasic['!cols'] = [
            { width: 25 },
            { width: 50 }
        ];
        
        XLSX.utils.book_append_sheet(wb, wsBasic, 'Información Básica');
        
        // Hojas específicas por módulo
        if (moduleType === 'sumarias' && data.cuentas && data.cuentas.length > 0) {
            const cuentasData = [
                ['DETALLE DE CUENTAS'],
                [''],
                ['Código', 'Descripción', 'Saldo Anterior', 'Saldo Actual', 'Variación', 'Variación %'],
                ...data.cuentas.map(c => {
                    const anterior = c.saldoAnterior || 0;
                    const actual = c.saldoActual || 0;
                    const variacion = actual - anterior;
                    const variacionPct = anterior !== 0 ? ((variacion / anterior) * 100).toFixed(2) + '%' : 'N/A';
                    
                    return [
                        c.codigo || '',
                        c.descripcion || '',
                        anterior,
                        actual,
                        variacion,
                        variacionPct
                    ];
                }),
                [''],
                ['TOTALES:', '', 
                 data.cuentas.reduce((sum, c) => sum + (c.saldoAnterior || 0), 0),
                 data.cuentas.reduce((sum, c) => sum + (c.saldoActual || 0), 0),
                 data.cuentas.reduce((sum, c) => sum + ((c.saldoActual || 0) - (c.saldoAnterior || 0)), 0),
                 '']
            ];
            
            const wsCuentas = XLSX.utils.aoa_to_sheet(cuentasData);
            wsCuentas['!cols'] = [
                { width: 15 },
                { width: 30 },
                { width: 18 },
                { width: 18 },
                { width: 18 },
                { width: 15 }
            ];
            XLSX.utils.book_append_sheet(wb, wsCuentas, 'Detalle de Cuentas');
        }
        
        if (moduleType === 'analiticas' && data.transacciones && data.transacciones.length > 0) {
            const transData = [
                ['DETALLE DE TRANSACCIONES'],
                [''],
                ['Fecha', 'Descripción', 'Documento', 'Débito', 'Crédito', 'Saldo Acumulado'],
                ...data.transacciones.map((t, index, array) => {
                    const saldoAcumulado = array.slice(0, index + 1).reduce((sum, trans) => sum + (trans.debito || 0) - (trans.credito || 0), 0);
                    return [
                        t.fecha || '',
                        t.descripcion || '',
                        t.documento || '',
                        t.debito || 0,
                        t.credito || 0,
                        saldoAcumulado
                    ];
                }),
                [''],
                ['TOTALES:', '', '',
                 data.transacciones.reduce((sum, t) => sum + (t.debito || 0), 0),
                 data.transacciones.reduce((sum, t) => sum + (t.credito || 0), 0),
                 data.transacciones.reduce((sum, t) => sum + (t.debito || 0) - (t.credito || 0), 0)]
            ];
            
            const wsTransacciones = XLSX.utils.aoa_to_sheet(transData);
            wsTransacciones['!cols'] = [
                { width: 12 },
                { width: 30 },
                { width: 20 },
                { width: 15 },
                { width: 15 },
                { width: 18 }
            ];
            XLSX.utils.book_append_sheet(wb, wsTransacciones, 'Transacciones');
        }
        
        if (moduleType === 'observaciones' && data.observaciones && data.observaciones.length > 0) {
            const obsData = [
                ['OBSERVACIONES IDENTIFICADAS'],
                [''],
                ['#', 'Tipo', 'Título', 'Prioridad', 'Descripción', 'Recomendación'],
                ...data.observaciones.map((o, index) => [
                    index + 1,
                    o.tipo || '',
                    o.titulo || '',
                    o.prioridad || '',
                    o.descripcion || '',
                    o.recomendacion || ''
                ]),
                [''],
                ['RESUMEN POR TIPO:'],
                ...Object.entries(
                    data.observaciones.reduce((acc, obs) => {
                        acc[obs.tipo] = (acc[obs.tipo] || 0) + 1;
                        return acc;
                    }, {})
                ).map(([tipo, cantidad]) => [tipo.toUpperCase(), cantidad])
            ];
            
            const wsObservaciones = XLSX.utils.aoa_to_sheet(obsData);
            wsObservaciones['!cols'] = [
                { width: 5 },
                { width: 15 },
                { width: 25 },
                { width: 12 },
                { width: 40 },
                { width: 40 }
            ];
            XLSX.utils.book_append_sheet(wb, wsObservaciones, 'Observaciones');
        }
        
        if (moduleType === 'seguimiento' && data.recomendaciones && data.recomendaciones.length > 0) {
            const recData = [
                ['CÓDIGO', 'RECOMENDACIÓN', 'ESTADO', 'PRIORIDAD', 'FECHA LÍMITE', 'EVIDENCIA', 'OBSERVACIONES', 'RESPONSABLE'],
                ...data.recomendaciones.map(r => [
                    r.codigo,
                    r.original,
                    r.estado,
                    r.prioridad,
                    r.fechaLimite,
                    r.evidencia,
                    r.observaciones,
                    r.responsable
                ])
            ];
            const wsRecomendaciones = XLSX.utils.aoa_to_sheet(recData);
            XLSX.utils.book_append_sheet(wb, wsRecomendaciones, 'Seguimiento');
        }
        
        if (moduleType === 'programas' && data.procedimientos && data.procedimientos.length > 0) {
            const procData = [
                ['CÓDIGO', 'DESCRIPCIÓN', 'TIPO', 'NATURALEZA', 'HORAS', 'RESPONSABLE', 'FECHA PROGRAMADA', 'FECHA REALIZADA', 'ESTADO', 'REFERENCIA', 'OBSERVACIONES'],
                ...data.procedimientos.map(p => [
                    p.codigo,
                    p.descripcion,
                    p.tipo,
                    p.naturaleza,
                    p.horas,
                    p.responsable,
                    p.fechaProgramada,
                    p.fechaRealizada,
                    p.estado,
                    p.referencia,
                    p.observaciones
                ])
            ];
            const wsProcedimientos = XLSX.utils.aoa_to_sheet(procData);
            XLSX.utils.book_append_sheet(wb, wsProcedimientos, 'Procedimientos');
            
            // Hoja de resumen
            const totalProc = data.procedimientos.length;
            const completados = data.procedimientos.filter(p => p.estado === 'completado').length;
            const porcentaje = totalProc > 0 ? Math.round((completados / totalProc) * 100) : 0;
            const horasTotal = data.procedimientos.reduce((sum, p) => sum + (parseFloat(p.horas) || 0), 0);
            
            const resumenData = [
                ['RESUMEN DEL PROGRAMA DE AUDITORÍA'],
                [''],
                ['Total de Procedimientos:', totalProc],
                ['Procedimientos Completados:', completados],
                ['Porcentaje de Avance:', `${porcentaje}%`],
                ['Horas Totales Estimadas:', horasTotal.toFixed(1)],
                ['Tipo de Auditoría:', data['tipo-auditoria-programas'] || ''],
                ['Horas Estimadas del Programa:', data['horas-estimadas-programas'] || '']
            ];
            const wsResumen = XLSX.utils.aoa_to_sheet(resumenData);
            XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen');
        }
        
        if (moduleType === 'memorandos' && data.contenidos) {
            // Información del memorando
            const memoInfo = [
                ['INFORMACIÓN DEL MEMORANDO'],
                [''],
                ['Tipo de Memorando:', data['tipo-memorando-memorandos'] || ''],
                ['Número:', data['numero-memorando-memorandos'] || ''],
                ['Para:', data['destinatario-memorandos'] || ''],
                ['De:', data['remitente-memorandos'] || ''],
                ['Asunto:', data['asunto-memorandos'] || '']
            ];
            const wsMemoInfo = XLSX.utils.aoa_to_sheet(memoInfo);
            XLSX.utils.book_append_sheet(wb, wsMemoInfo, 'Info Memorando');
            
            // Contenido
            const contenidoData = [
                ['TIPO', 'TÍTULO', 'DESCRIPCIÓN', 'PRIORIDAD', 'REFERENCIAS'],
                ...data.contenidos.map(c => [
                    c.tipo,
                    c.titulo,
                    c.descripcion,
                    c.prioridad,
                    c.referencias
                ])
            ];
            const wsContenido = XLSX.utils.aoa_to_sheet(contenidoData);
            XLSX.utils.book_append_sheet(wb, wsContenido, 'Contenido');
            
            // Anexos
            if (data.anexos && data.anexos.length > 0) {
                const anexosData = [
                    ['CÓDIGO', 'TÍTULO', 'DESCRIPCIÓN', 'TIPO', 'FUENTE'],
                    ...data.anexos.map(a => [
                        a.codigo,
                        a.titulo,
                        a.descripcion,
                        a.tipo,
                        a.fuente
                    ])
                ];
                const wsAnexos = XLSX.utils.aoa_to_sheet(anexosData);
                XLSX.utils.book_append_sheet(wb, wsAnexos, 'Anexos');
            }
            
            // Distribución
            if (data.distribucion && data.distribucion.length > 0) {
                const distribData = [
                    ['NOMBRE', 'CARGO', 'TIPO', 'FECHA', 'OBSERVACIONES'],
                    ...data.distribucion.map(d => [
                        d.nombre,
                        d.cargo,
                        d.tipo,
                        d.fecha,
                        d.observaciones
                    ])
                ];
                const wsDistrib = XLSX.utils.aoa_to_sheet(distribData);
                XLSX.utils.book_append_sheet(wb, wsDistrib, 'Distribución');
            }
        }
        
        if (moduleType === 'confirmaciones' && data.confirmaciones && data.confirmaciones.length > 0) {
            // Información básica adicional
            const confirBasicData = [
                [''],
                ['INFORMACIÓN ADICIONAL DE CONFIRMACIONES'],
                [''],
                ['Fecha de Corte:', data['fecha-corte-confirmaciones'] || ''],
                ['Fecha de Envío:', data['fecha-envio-confirmaciones'] || ''],
                ['Fecha Límite Respuesta:', data['fecha-limite-respuesta-confirmaciones'] || ''],
                ['Segundo Envío Realizado:', data['segundo-envio-confirmaciones'] === 'si' ? 'Sí' : 'No'],
                ['Objetivo:', data['objetivo-confirmaciones'] || '']
            ];
            
            basicData.push(...confirBasicData);
            const wsBasicUpdated = XLSX.utils.aoa_to_sheet(basicData);
            XLSX.utils.book_append_sheet(wb, wsBasicUpdated, 'Información Básica');
            
            // Detalle de confirmaciones
            const confirmData = [
                ['TIPO', 'TERCERO', 'CONTACTO', 'CARGO', 'EMAIL', 'TELÉFONO', 'DIRECCIÓN', 'CUENTA/CONCEPTO', 'MONTO', 'MONEDA', 'FECHA ENVÍO', 'FECHA RESPUESTA', 'ESTADO', 'RESULTADO', 'DIFERENCIA', 'PROC. ALTERNATIVOS', 'OBSERVACIONES', 'REFERENCIA'],
                ...data.confirmaciones.map(c => [
                    c.tipo,
                    c.tercero,
                    c.contacto,
                    c.cargo,
                    c.email,
                    c.telefono,
                    c.direccion,
                    c.cuenta,
                    c.monto,
                    c.moneda,
                    c.fechaEnvio,
                    c.fechaRespuesta,
                    c.estado,
                    c.resultado,
                    c.diferencia,
                    c.alternativos,
                    c.observaciones,
                    c.referencia
                ])
            ];
            const wsConfirmaciones = XLSX.utils.aoa_to_sheet(confirmData);
            XLSX.utils.book_append_sheet(wb, wsConfirmaciones, 'Confirmaciones');
            
            // Resumen estadístico
            const totalConf = data.confirmaciones.length;
            const enviadas = data.confirmaciones.filter(c => c.estado !== 'pendiente-envio').length;
            const respuestas = data.confirmaciones.filter(c => c.estado === 'respuesta-recibida').length;
            const confirmadas = data.confirmaciones.filter(c => c.resultado === 'confirmado').length;
            const diferencias = data.confirmaciones.filter(c => c.resultado === 'diferencia-menor' || c.resultado === 'diferencia-material').length;
            const sinRespuesta = data.confirmaciones.filter(c => c.estado === 'sin-respuesta').length;
            const alternativos = data.confirmaciones.filter(c => c.estado === 'procedimientos-alternativos').length;
            const porcentajeRespuesta = enviadas > 0 ? Math.round((respuestas / enviadas) * 100) : 0;
            
            const resumenConfData = [
                ['RESUMEN ESTADÍSTICO DE CONFIRMACIONES'],
                [''],
                ['Total de Confirmaciones:', totalConf],
                ['Confirmaciones Enviadas:', enviadas],
                ['Respuestas Recibidas:', respuestas],
                ['Porcentaje de Respuesta:', `${porcentajeRespuesta}%`],
                ['Confirmadas:', confirmadas],
                ['Con Diferencias:', diferencias],
                ['Sin Respuesta:', sinRespuesta],
                ['Procedimientos Alternativos:', alternativos],
                [''],
                ['ANÁLISIS POR TIPO DE CONFIRMACIÓN'],
                [''],
                ...Object.entries(
                    data.confirmaciones.reduce((acc, conf) => {
                        acc[conf.tipo] = (acc[conf.tipo] || 0) + 1;
                        return acc;
                    }, {})
                ).map(([tipo, cantidad]) => [tipo.toUpperCase(), cantidad])
            ];
            const wsResumenConf = XLSX.utils.aoa_to_sheet(resumenConfData);
            XLSX.utils.book_append_sheet(wb, wsResumenConf, 'Resumen Estadístico');
        }
        
        // Descargar archivo
        const fileName = `${getModuleTitle(moduleType).replace(/\s+/g, '_')}_${data[`entidad-${moduleType}`] || 'Entidad'}_${new Date().toISOString().slice(0, 10)}.xlsx`;
        XLSX.writeFile(wb, fileName);
        
        showNotification('Excel generado exitosamente', 'success');
        
    } catch (error) {
        console.error('Error generating Excel:', error);
        showNotification('Error al generar Excel: ' + error.message, 'error');
    }
}

function calcularResumen(moduleType) {
    if (moduleType === 'programas') {
        const procedimientos = getProcedimientosData(moduleType);
        
        const totalProc = procedimientos.length;
        const completados = procedimientos.filter(p => p.estado === 'completado').length;
        const porcentaje = totalProc > 0 ? Math.round((completados / totalProc) * 100) : 0;
        const horasTotal = procedimientos.reduce((sum, p) => sum + (parseFloat(p.horas) || 0), 0);
        
        document.getElementById('total-procedimientos-programas').value = totalProc;
        document.getElementById('procedimientos-completados-programas').value = completados;
        document.getElementById('porcentaje-avance-programas').value = `${porcentaje}%`;
        document.getElementById('horas-reales-programas').value = horasTotal.toFixed(1);
        
        showNotification('Resumen calculado exitosamente', 'success');
        
    } else if (moduleType === 'confirmaciones') {
        const confirmaciones = getConfirmacionesData(moduleType);
        
        const totalConf = confirmaciones.length;
        const enviadas = confirmaciones.filter(c => c.estado !== 'pendiente-envio').length;
        const respuestas = confirmaciones.filter(c => c.estado === 'respuesta-recibida').length;
        const confirmadas = confirmaciones.filter(c => c.resultado === 'confirmado').length;
        const diferencias = confirmaciones.filter(c => c.resultado === 'diferencia-menor' || c.resultado === 'diferencia-material').length;
        const sinRespuesta = confirmaciones.filter(c => c.estado === 'sin-respuesta').length;
        const alternativos = confirmaciones.filter(c => c.estado === 'procedimientos-alternativos').length;
        const porcentajeRespuesta = enviadas > 0 ? Math.round((respuestas / enviadas) * 100) : 0;
        
        document.getElementById('total-confirmaciones-confirmaciones').value = totalConf;
        document.getElementById('enviadas-confirmaciones').value = enviadas;
        document.getElementById('respuestas-recibidas-confirmaciones').value = respuestas;
        document.getElementById('porcentaje-respuesta-confirmaciones').value = `${porcentajeRespuesta}%`;
        document.getElementById('confirmadas-confirmaciones').value = confirmadas;
        document.getElementById('diferencias-confirmaciones').value = diferencias;
        document.getElementById('sin-respuesta-confirmaciones').value = sinRespuesta;
        document.getElementById('procedimientos-alternativos-confirmaciones').value = alternativos;
        
        showNotification('Resumen calculado exitosamente', 'success');
    }
}

function getModuleTitle(moduleType) {
    const titles = {
        sumarias: 'Cédulas Sumarias',
        analiticas: 'Cédulas Analíticas',
        observaciones: 'Cédulas de Observaciones',
        seguimiento: 'Cédulas de Seguimiento',
        programas: 'Programas de Auditoría',
        memorandos: 'Memorandos de Auditoría',
        confirmaciones: 'Cartas de Confirmación'
    };
    return titles[moduleType] || 'Documento de Auditoría';
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        z-index: 10000;
        animation: slideIn 0.3s ease-in-out;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        max-width: 400px;
        word-wrap: break-word;
    `;
    
    if (type === 'success') {
        notification.style.background = 'linear-gradient(135deg, #48bb78, #38a169)';
    } else if (type === 'error') {
        notification.style.background = 'linear-gradient(135deg, #f56565, #e53e3e)';
    } else if (type === 'warning') {
        notification.style.background = 'linear-gradient(135deg, #ed8936, #dd6b20)';
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in-out';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// Initialize main application
function initializeMainApp() {
    // Configurar navegación entre módulos
    const navLinks = document.querySelectorAll('.nav-link');
    const moduleContents = document.querySelectorAll('.module-content');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const moduleId = this.getAttribute('data-module');
            
            // Remover clases activas
            navLinks.forEach(nav => nav.classList.remove('active'));
            moduleContents.forEach(content => content.classList.remove('active'));
            
            // Agregar clases activas
            this.classList.add('active');
            const targetModule = document.getElementById(moduleId);
            if (targetModule) {
                targetModule.classList.add('active');
            }
        });
    });
    
    // Configurar toggle del sidebar en móviles
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('open');
        });
    }
    
    // Inicializar botones de remover
    initializeRemoveButtons();
    
    // Configurar forms para prevenir submit por defecto
    const forms = document.querySelectorAll('.audit-form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
        });
    });
    
    // Prellenar algunos campos con información del usuario logueado
    const currentUser = getCurrentUser();
    if (currentUser) {
        const auditorFields = document.querySelectorAll('input[id$="-auditor"], input[id*="auditor-"]');
        auditorFields.forEach(field => {
            if (!field.value) {
                field.value = `${currentUser.firstName} ${currentUser.lastName}`;
            }
        });
        
        const fechaFields = document.querySelectorAll('input[type="date"][id*="realizacion"]');
        fechaFields.forEach(field => {
            if (!field.value) {
                field.value = new Date().toISOString().slice(0, 10);
            }
        });
    }
}