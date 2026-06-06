const STORAGE_TASKS_KEY = 'project_final_tasks';
const STORAGE_USER_KEY = 'project_final_user';
let toastTimeout = null;

const btnSalir = document.getElementById('btn-salir');
const sidebarTareas = document.getElementById('sidebar-tareas');
const createTaskBtn = document.querySelector('.create-task-btn');
const taskModal = document.getElementById('taskModal');
const closeTaskModal = document.getElementById('closeTaskModal');
const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const pendingCountEl = document.getElementById('pendingCount');
const nextTaskTitleEl = document.getElementById('nextTaskTitle');
const greetingText = document.getElementById('greetingText');
const toast = document.getElementById('taskToast');
const toastTitle = document.getElementById('toastTitle');
const toastMessage = document.getElementById('toastMessage');
const closeToast = document.getElementById('closeToast');

const sidebarItems = Array.from(document.querySelectorAll('.element_sidebar:not(.element-logo):not(.profile_item)'));
let editingTaskId = null;

function saveTasks(tasks) {
    localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(tasks));
}

function loadTasks() {
    const raw = localStorage.getItem(STORAGE_TASKS_KEY);
    if (!raw) {
        return [];
    }

    try {
        const tasks = JSON.parse(raw) || [];
        const isExampleSet = tasks.length === 2 &&
            tasks[0]?.title === 'Revisar planificación' &&
            tasks[1]?.title === 'Enviar reporte';
        if (isExampleSet) {
            const emptyTasks = [];
            saveTasks(emptyTasks);
            return emptyTasks;
        }
        return tasks;
    } catch (error) {
        console.error('Error cargando tareas:', error);
        return [];
    }
}

function getUserName() {
    const storedUser = localStorage.getItem(STORAGE_USER_KEY);
    return storedUser || 'Jean';
}

function formatTime(timeString) {
    if (!timeString) return '';
    const [hour, minute] = timeString.split(':').map(Number);
    if (Number.isNaN(hour) || Number.isNaN(minute)) return timeString;
    const period = hour >= 12 ? 'PM' : 'AM';
    const hour12 = (hour % 12) || 12;
    return `${hour12.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')} ${period}`;
}

function getNextTask(tasks) {
    const now = new Date();
    return tasks
        .filter(task => task.status === 'pending')
        .map(task => ({
            ...task,
            dateTime: new Date(`${task.date}T${task.time}`),
        }))
        .filter(task => !Number.isNaN(task.dateTime))
        .sort((a, b) => a.dateTime - b.dateTime)[0];
}

function renderTasks(tasks) {
    taskList.innerHTML = '';

    if (!tasks.length) {
        taskList.innerHTML = '<div class="task_card"><h3>No tienes tareas aún</h3><p>Crea una tarea para verla aquí y recibir notificaciones de pendientes.</p></div>';
        pendingCountEl.textContent = '0';
        nextTaskTitleEl.textContent = 'Sin tareas próximas';
        return;
    }

    const pendingTasks = tasks.filter(task => task.status === 'pending').length;
    pendingCountEl.textContent = pendingTasks.toString();

    const nextTask = getNextTask(tasks);
    nextTaskTitleEl.textContent = nextTask ? `${nextTask.title} · ${nextTask.date} ${formatTime(nextTask.time)}` : 'Sin tareas próximas';

    tasks
        .sort((a, b) => {
            const dateA = new Date(`${a.date}T${a.time}`);
            const dateB = new Date(`${b.date}T${b.time}`);
            return dateA - dateB;
        })
        .forEach(task => {
            const card = document.createElement('article');
            card.className = 'task_card';
            card.innerHTML = `
                <div>
                    <h3>${task.title}</h3>
                    <p>${task.description || 'Sin descripción'}</p>
                </div>
                <div class="task_card_footer">
                    <span class="task_badge ${task.status}">${task.status === 'pending' ? 'Pendiente' : 'Completada'}</span>
                    <span>${task.date} · ${formatTime(task.time)}</span>
                    <div>
                        <button class="primary-btn edit-task-btn" data-id="${task.id}">Editar</button>
                        <button class="small-btn toggle-status-btn" data-id="${task.id}">${task.status === 'pending' ? 'Marcar completada' : 'Marcar pendiente'}</button>
                        <button class="small-btn" data-id="${task.id}" data-delete>Eliminar</button>
                    </div>
                </div>
            `;
            taskList.appendChild(card);
        });

    document.querySelectorAll('.toggle-status-btn').forEach(button => {
        button.addEventListener('click', () => {
            const id = button.dataset.id;
            toggleTaskStatus(id);
        });
    });

    document.querySelectorAll('.edit-task-btn').forEach(button => {
        button.addEventListener('click', () => {
            const id = button.dataset.id;
            openEditModal(id);
        });
    });

    document.querySelectorAll('[data-delete]').forEach(button => {
        button.addEventListener('click', () => {
            const id = button.dataset.id;
            deleteTask(id);
        });
    });
}

function toggleTaskStatus(id) {
    const tasks = loadTasks();
    const updated = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                status: task.status === 'pending' ? 'completed' : 'pending',
            };
        }
        return task;
    });
    saveTasks(updated);
    renderTasks(updated);
    showToast('Tarea actualizada', 'El estado de la tarea cambió correctamente.', 3000);
}

function deleteTask(id) {
    const tasks = loadTasks().filter(task => task.id !== id);
    saveTasks(tasks);
    renderTasks(tasks);
    showToast('Tarea eliminada', 'La tarea se ha quitado de tu lista.', 3000);
}

function openModal() {
    taskModal.classList.remove('hidden');
}

function closeModal() {
    taskModal.classList.add('hidden');
    taskForm.reset();
    const today = new Date().toISOString().slice(0, 10);
    document.getElementById('taskDate').value = today;
    editingTaskId = null;
}

function openEditModal(id) {
    const tasks = loadTasks();
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    editingTaskId = id;
    document.getElementById('taskTitle').value = task.title || '';
    document.getElementById('taskDescription').value = task.description || '';
    document.getElementById('taskDate').value = task.date || '';
    document.getElementById('taskTime').value = task.time || '';
    document.getElementById('taskStatus').value = task.status || 'pending';
    taskModal.classList.remove('hidden');
}

function showToast(title, message, duration = 5000) {
    clearTimeout(toastTimeout);
    toastTitle.textContent = title;
    toastMessage.textContent = message;
    toast.classList.remove('hidden');
    toastTimeout = setTimeout(() => {
        toast.classList.add('hidden');
    }, duration);
}

function hideToast() {
    clearTimeout(toastTimeout);
    toast.classList.add('hidden');
}

function setupSidebarNavigation() {
    if (sidebarItems.length >= 4) { // Cambiado a >= 4 según tu HTML estructurado
        const [dashboardBtn, tasksBtn, notificationsBtn, userBtn] = sidebarItems;

        if(dashboardBtn) {
            dashboardBtn.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                showToast('Dashboard', 'Aquí está el resumen de tus tareas.', 2500);
            });
        }

        if(tasksBtn) {
            tasksBtn.addEventListener('click', () => {
                document.getElementById('tasksSection').scrollIntoView({ behavior: 'smooth' });
            });
        }

        if(notificationsBtn) {
            notificationsBtn.addEventListener('click', () => {
                const tasks = loadTasks();
                const nextTask = getNextTask(tasks);
                if (nextTask) {
                    showToast('Notificación', `Próxima: ${nextTask.title} el ${nextTask.date} a las ${formatTime(nextTask.time)}`, 5000);
                } else {
                    showToast('Notificación', 'No tienes tareas próximas por ahora.', 4000);
                }
            });
        }
    }
}

function initPage() {
    const tasks = loadTasks();
    renderTasks(tasks);

    // Notificación inicial al cargar la página si existe una tarea pendiente próxima
    const nextTask = getNextTask(tasks);
    if (nextTask) {
        showToast('Tarea próxima', `Tienes "${nextTask.title}" el ${nextTask.date} a las ${formatTime(nextTask.time)}.`, 6000);
    }
}

// --- FUNCIÓN DE GUARDADO/EDICIÓN UNIFICADA Y ASÍNCRONA ---
function guardarTarea(e) {
    e.preventDefault(); 

    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const date = document.getElementById('taskDate').value;
    const time = document.getElementById('taskTime').value;
    const status = document.getElementById('taskStatus').value;

    if (!title || !date || !time) {
        showToast('Error', 'Completa título, fecha y hora', 3000);
        return;
    }

    let tasks = loadTasks();

    if (editingTaskId) {
        // Modo Edición
        tasks = tasks.map(task => {
            if (task.id === editingTaskId) {
                return { ...task, title, description, date, time, status };
            }
            return task;
        });
        showToast('Tarea modificada', 'La tarea se editó de manera exitosa.', 3000);
    } else {
        // Modo Creación: Genera un ID único basado en el tiempo
        const newTask = {
            id: Date.now().toString(),
            title,
            description,
            date,
            time,
            status
        };
        tasks.push(newTask);
        showToast('Tarea guardada', 'La tarea se ha agregado a tu lista.', 3000);
    }

    saveTasks(tasks);
    renderTasks(tasks);
    closeModal();
}

// --- ASIGNACIÓN DE LOS LISTENERS DE EVENTOS ---
if (taskForm) {
    taskForm.addEventListener('submit', guardarTarea);
}

if (createTaskBtn) createTaskBtn.addEventListener('click', openModal);
if (closeTaskModal) closeTaskModal.addEventListener('click', closeModal);
if (closeToast) closeToast.addEventListener('click', hideToast);

if (btnSalir) {
    btnSalir.addEventListener("click", () => {
        const logoutForm = document.getElementById("logout-form");
        if (logoutForm) logoutForm.submit();
    });
}

// Inicialización de Inputs de Fecha
const taskDateInput = document.getElementById('taskDate');
if (taskDateInput) {
    const today = new Date().toISOString().slice(0, 10);
    taskDateInput.value = today;
    taskDateInput.min = today;
}

setupSidebarNavigation();

// Evento de inicialización cuando el DOM esté completamente cargado
window.addEventListener('DOMContentLoaded', initPage);