// Configuración de perfiles
const profiles = {
    PC1: {
        name: 'PC 1',
        itc: 'C:\\Users\\Lali\\AppData\\Local\\Google\\Chrome\\User Data\\Profile 5',
        unsj: 'C:\\Users\\Lali\\AppData\\Local\\Google\\Chrome\\User Data\\Profile 10',
        showWork: true
    },
    PC2: {
        name: 'PC 2',
        itc: 'C:\\Users\\Lali\\AppData\\Local\\Google\\Chrome\\User Data\\Profile 1',
        unsj: 'C:\\Users\\Lali\\AppData\\Local\\Google\\Chrome\\User Data\\Profile 3',
        showWork: true
    },
    PC3: {
        name: 'PC 3 (Portátil)',
        itc: 'C:\\Users\\Lali\\AppData\\Local\\Google\\Chrome\\User Data\\Profile 2',
        unsj: 'C:\\Users\\Lali\\AppData\\Local\\Google\\Chrome\\User Data\\Profile 1',
        showWork: true
    },
    Celu: {
        name: 'Celular',
        showWork: false
    }
};

let currentProfile = null;
let projects = [];

// Función para convertir URLs en links clicables
function linkifyText(text) {
    if (!text) return '';
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.replace(urlRegex, (url) => {
        return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="text-blue-400 hover:text-blue-300 underline break-all comment-link">${url}</a>`;
    });
}

// Seleccionar perfil
function selectProfile(profileKey) {
    currentProfile = profileKey;
    localStorage.setItem('selectedProfile', profileKey);
    
    // Ocultar selección y mostrar dashboard
    document.getElementById('profileSelection').classList.add('hidden');
    document.getElementById('dashboardMain').classList.remove('hidden');
    document.getElementById('dashboardMain').classList.add('fade-in');
    
    // Actualizar nombre del perfil
    document.getElementById('currentProfile').textContent = profiles[profileKey].name;
    
    // Mostrar u ocultar sección de trabajo
    const workSection = document.getElementById('workSection');
    if (profiles[profileKey].showWork) {
        workSection.classList.remove('hidden');
    } else {
        workSection.classList.add('hidden');
    }
    
    // Cargar proyectos
    loadProjects();
}

// Cambiar de perfil
function changeProfile() {
    document.getElementById('dashboardMain').classList.add('hidden');
    document.getElementById('profileSelection').classList.remove('hidden');
    localStorage.removeItem('selectedProfile');
    currentProfile = null;
}

// Abrir perfil de Chrome
function openChromeProfile(type) {
    const profile = profiles[currentProfile];
    const profilePath = type === 'itc' ? profile.itc : profile.unsj;
    const workName = type === 'itc' ? 'ITC' : 'UNSJ';
    
    // Crear elemento para copiar al portapapeles
    const tempInput = document.createElement('input');
    tempInput.value = `chrome.exe --profile-directory="${profilePath.split('\\').pop()}"`;
    document.body.appendChild(tempInput);
    tempInput.select();
    
    try {
        document.execCommand('copy');
        alert(`📋 Comando copiado al portapapeles!\n\nPara abrir ${workName}:\n1. Presiona Win + R\n2. Pega el comando (Ctrl + V)\n3. Presiona Enter\n\nComando: ${tempInput.value}`);
    } catch (err) {
        alert(`Para abrir ${workName}, ejecuta este comando:\n\nchrome.exe --profile-directory="${profilePath.split('\\').pop()}"\n\nRuta completa: ${profilePath}`);
    }
    
    document.body.removeChild(tempInput);
}

// Cargar proyectos
function loadProjects() {
    const saved = localStorage.getItem('freelanceProjects');
    if (saved) {
        projects = JSON.parse(saved);
    }
    renderProjects();
}

// Guardar proyectos
function saveProjects() {
    localStorage.setItem('freelanceProjects', JSON.stringify(projects));
}

// Mostrar formulario de agregar
function showAddForm() {
    document.getElementById('addForm').classList.remove('hidden');
    document.getElementById('newDate').value = new Date().toISOString().split('T')[0];
}

// Ocultar formulario de agregar
function hideAddForm() {
    document.getElementById('addForm').classList.add('hidden');
    clearForm();
}

// Limpiar formulario
function clearForm() {
    document.getElementById('newName').value = '';
    document.getElementById('newStatus').value = 'En diseño';
    document.getElementById('newVersion').value = '';
    document.getElementById('newDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('newClient').value = '';
    document.getElementById('newLink').value = '';
    document.getElementById('newQaLink').value = '';
    document.getElementById('newComments').value = '';
}

// Agregar proyecto
function addProject() {
    const name = document.getElementById('newName').value.trim();
    if (!name) {
        alert('El nombre del proyecto es obligatorio');
        return;
    }

    const project = {
        id: Date.now(),
        name: name,
        status: document.getElementById('newStatus').value,
        version: document.getElementById('newVersion').value,
        lastUpdate: document.getElementById('newDate').value,
        client: document.getElementById('newClient').value,
        link: document.getElementById('newLink').value,
        qaLink: document.getElementById('newQaLink').value,
        comments: document.getElementById('newComments').value
    };

    projects.push(project);
    saveProjects();
    renderProjects();
    hideAddForm();
}

// Eliminar proyecto
function deleteProject(id) {
    if (confirm('¿Seguro que quieres eliminar este proyecto?')) {
        projects = projects.filter(p => p.id !== id);
        saveProjects();
        renderProjects();
    }
}

// Editar proyecto
function editProject(id) {
    const project = projects.find(p => p.id === id);
    const card = document.getElementById('project-' + id);
    
    card.innerHTML = `
        <div class="grid md:grid-cols-2 gap-3">
            <input type="text" id="edit-name-${id}" value="${project.name}" class="bg-white/10 text-white px-3 py-2 rounded-lg border border-white/20">
            <select id="edit-status-${id}" class="bg-white/10 text-white px-3 py-2 rounded-lg border border-white/20">
                <option value="En diseño" ${project.status === 'En diseño' ? 'selected' : ''}>En diseño</option>
                <option value="En desarrollo" ${project.status === 'En desarrollo' ? 'selected' : ''}>En desarrollo</option>
                <option value="Testing" ${project.status === 'Testing' ? 'selected' : ''}>Testing</option>
                <option value="Producción" ${project.status === 'Producción' ? 'selected' : ''}>Producción</option>
                <option value="Mantenimiento" ${project.status === 'Mantenimiento' ? 'selected' : ''}>Mantenimiento</option>
            </select>
            <input type="text" id="edit-version-${id}" value="${project.version}" placeholder="Versión" class="bg-white/10 text-white px-3 py-2 rounded-lg border border-white/20">
            <input type="date" id="edit-date-${id}" value="${project.lastUpdate}" class="bg-white/10 text-white px-3 py-2 rounded-lg border border-white/20">
            <input type="text" id="edit-client-${id}" value="${project.client}" placeholder="Cliente" class="bg-white/10 text-white px-3 py-2 rounded-lg border border-white/20">
            <input type="url" id="edit-link-${id}" value="${project.link}" placeholder="Link" class="bg-white/10 text-white px-3 py-2 rounded-lg border border-white/20">
            <input type="url" id="edit-qalink-${id}" value="${project.qaLink}" placeholder="Link QA" class="bg-white/10 text-white px-3 py-2 rounded-lg border border-white/20">
            <textarea id="edit-comments-${id}" placeholder="Comentarios" class="bg-white/10 text-white px-3 py-2 rounded-lg border border-white/20 md:col-span-2" rows="3">${project.comments}</textarea>
            <div class="flex gap-2 md:col-span-2">
                <button onclick="saveEdit(${id})" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                        <polyline points="17 21 17 13 7 13 7 21"/>
                        <polyline points="7 3 7 8 15 8"/>
                    </svg>
                    Guardar
                </button>
                <button onclick="renderProjects()" class="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M18 6 6 18"/>
                        <path d="m6 6 12 12"/>
                    </svg>
                    Cancelar
                </button>
            </div>
        </div>
    `;
}

// Guardar edición
function saveEdit(id) {
    const project = projects.find(p => p.id === id);
    project.name = document.getElementById('edit-name-' + id).value;
    project.status = document.getElementById('edit-status-' + id).value;
    project.version = document.getElementById('edit-version-' + id).value;
    project.lastUpdate = document.getElementById('edit-date-' + id).value;
    project.client = document.getElementById('edit-client-' + id).value;
    project.link = document.getElementById('edit-link-' + id).value;
    project.qaLink = document.getElementById('edit-qalink-' + id).value;
    project.comments = document.getElementById('edit-comments-' + id).value;
    
    saveProjects();
    renderProjects();
}

// Renderizar proyectos
function renderProjects() {
    const container = document.getElementById('projectsList');
    
    if (projects.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-purple-300">
                <p class="text-lg">No hay proyectos todavía</p>
                <p class="text-sm">Agrega tu primer proyecto con el botón "Nuevo"</p>
            </div>
        `;
        return;
    }

    const statusColors = {
        'En diseño': 'bg-purple-100 text-purple-800',
        'En desarrollo': 'bg-blue-100 text-blue-800',
        'Testing': 'bg-yellow-100 text-yellow-800',
        'Producción': 'bg-green-100 text-green-800',
        'Mantenimiento': 'bg-gray-100 text-gray-800'
    };

    container.innerHTML = '<div class="space-y-3">' + projects.map(project => `
        <div id="project-${project.id}" class="bg-white/5 rounded-xl p-4 border border-white/10 hover:bg-white/10 transition-all">
            <div class="flex items-start justify-between mb-3">
                <div class="flex-1">
                    <div class="flex items-center gap-3 mb-2 flex-wrap">
                        <h3 class="text-xl font-bold text-white">${project.name}</h3>
                        <span class="px-3 py-1 rounded-full text-xs font-semibold ${statusColors[project.status]}">${project.status}</span>
                    </div>
                    <div class="grid md:grid-cols-2 gap-2 text-sm">
                        <p class="text-purple-200"><span class="font-semibold">Cliente:</span> ${project.client || 'N/A'}</p>
                        <p class="text-purple-200"><span class="font-semibold">Versión:</span> ${project.version || 'N/A'}</p>
                        <p class="text-purple-200"><span class="font-semibold">Última actualización:</span> ${project.lastUpdate}</p>
                    </div>
                    ${project.comments ? `<p class="text-purple-200 text-sm mt-2"><span class="font-semibold">Comentarios:</span> ${linkifyText(project.comments)}</p>` : ''}
                    <div class="flex gap-2 mt-2 flex-wrap">
                        ${project.link ? `
                            <a href="${project.link}" target="_blank" rel="noopener noreferrer" class="text-blue-400 hover:text-blue-300 text-sm flex items-center gap-1">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                                    <polyline points="15 3 21 3 21 9"/>
                                    <line x1="10" x2="21" y1="14" y2="3"/>
                                </svg>
                                Ver proyecto
                            </a>
                        ` : ''}
                        ${project.qaLink ? `
                            <a href="${project.qaLink}" target="_blank" rel="noopener noreferrer" class="text-green-400 hover:text-green-300 text-sm flex items-center gap-1">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                                    <polyline points="15 3 21 3 21 9"/>
                                    <line x1="10" x2="21" y1="14" y2="3"/>
                                </svg>
                                QA
                            </a>
                        ` : ''}
                    </div>
                </div>
                <div class="flex gap-2">
                    <button onclick="editProject(${project.id})" class="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg" title="Editar">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
                            <path d="m15 5 4 4"/>
                        </svg>
                    </button>
                    <button onclick="deleteProject(${project.id})" class="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg" title="Eliminar">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M18 6 6 18"/>
                            <path d="m6 6 12 12"/>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    `).join('') + '</div>';
}

// Exportar datos
function exportData() {
    if (projects.length === 0) {
        alert('No hay proyectos para exportar');
        return;
    }
    const dataStr = JSON.stringify(projects, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `proyectos-freelance-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

// Importar datos
function importData(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const imported = JSON.parse(e.target.result);
                projects = imported;
                saveProjects();
                renderProjects();
                alert('✅ Datos importados correctamente');
            } catch (error) {
                alert('❌ Error al importar. Verifica que el archivo sea válido.');
            }
        };
        reader.readAsText(file);
    }
    event.target.value = '';
}

// Importar datos al inicio (antes de seleccionar perfil)
function importDataAtStart(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const imported = JSON.parse(e.target.result);
                projects = imported;
                saveProjects();
                alert('✅ Datos importados correctamente. Ahora selecciona tu perfil.');
            } catch (error) {
                alert('❌ Error al importar. Verifica que el archivo sea válido.');
            }
        };
        reader.readAsText(file);
    }
    event.target.value = '';
}

// Inicializar: verificar si hay perfil guardado
window.addEventListener('DOMContentLoaded', () => {
    const savedProfile = localStorage.getItem('selectedProfile');
    if (savedProfile && profiles[savedProfile]) {
        selectProfile(savedProfile);
    }
});