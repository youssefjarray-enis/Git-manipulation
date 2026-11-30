// 1. ÉTAT DE L'APPLICATION (State)
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// 2. SÉLECTEURS DOM
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const taskCounter = document.getElementById('taskCounter');
const filterButtons = document.querySelectorAll('.filter-btn');

// 3. FONCTIONS MÉTIER (Logique pure)
function saveAndRender() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    render();
}

function addTask(text) {
    const newTask = {
        id: Date.now(), // Identifiant unique basé sur le timestamp
        text: text.trim(),
        completed: false
    };
    tasks.push(newTask);
    saveAndRender();
}

function toggleTask(id) {
    tasks = tasks.map(task => 
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveAndRender();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveAndRender();
}

// 4. RENDU DE L'INTERFACE (UI)
function render() {
    taskList.innerHTML = '';

    // Filtrer les tâches selon l'onglet actif
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    // Générer le DOM de manière sécurisée (évite les injections XSS)
    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.dataset.id = task.id;
        if (task.completed) li.classList.add('completed');

        const span = document.createElement('span');
        span.textContent = task.text; // textContent protège contre le code malveillant

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'X';
        deleteBtn.className = 'delete-btn';
        deleteBtn.setAttribute('aria-label', `Supprimer ${task.text}`);

        li.appendChild(span);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });

    // Mettre à jour le compteur
    const remainingCount = tasks.filter(t => !t.completed).length;
    taskCounter.textContent = `${remainingCount} tâche${remainingCount > 1 ? 's' : ''} restante${remainingCount > 1 ? 's' : ''}`;
}

// 5. ÉCOUTEURS D'ÉVÉNEMENTS
taskForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Empêche le rechargement de la page
    if (taskInput.value.trim()) {
        addTask(taskInput.value);
        taskInput.value = '';
    }
});

// Délégation d'événements sur la liste entière
taskList.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li) return;

    const id = Number(li.dataset.id);

    if (e.target.classList.contains('delete-btn')) {
        deleteTask(id);
    } else {
        toggleTask(id);
    }
});

// Gestion des boutons de filtre
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        render();
    });
});

// Initialisation au chargement
render();