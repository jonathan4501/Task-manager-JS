/**
 * Task Manager Application
 * Main application logic for managing tasks
 */

// Application state
const TaskManager = {
    tasks: [],
    currentFilter: 'all',
    currentSort: 'newest',
    
    // DOM elements (will be initialized when DOM loads)
    elements: {},
    
    /**
     * Initialize the application
     */
    init() {
        console.log('🚀 Task Manager starting...');
        
        // Cache DOM elements
        this.cacheElements();
        
        // Set up event listeners
        this.bindEvents();
        
        // Load tasks from localStorage
        this.loadTasks();
        
        // Initial render
        this.render();
        
        console.log('✅ Task Manager initialized successfully');
    },
    
    /**
     * Cache frequently used DOM elements
     */
    cacheElements() {
        this.elements = {
            // Form elements
            taskForm: document.getElementById('task-form'),
            taskTitle: document.getElementById('task-title'),
            taskDescription: document.getElementById('task-description'),
            taskPriority: document.getElementById('task-priority'),
            
            // Display elements
            tasksContainer: document.getElementById('tasks-container'),
            emptyState: document.getElementById('empty-state'),
            totalTasks: document.getElementById('total-tasks'),
            completedTasks: document.getElementById('completed-tasks'),
            
            // Filter and sort elements
            filterButtons: document.querySelectorAll('.filter-btn'),
            sortSelect: document.getElementById('sort-tasks')
        };
        
        console.log('📋 DOM elements cached');
    },
    
    /**
     * Set up all event listeners
     */
    bindEvents() {
        // Form submission
        this.elements.taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });
        
        // Filter buttons
        this.elements.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
        
        // Sort dropdown
        this.elements.sortSelect.addEventListener('change', (e) => {
            this.setSort(e.target.value);
        });
        
        // Task container (using event delegation)
        this.elements.tasksContainer.addEventListener('click', (e) => {
            this.handleTaskClick(e);
        });
        
        // Task container (for checkbox changes)
        this.elements.tasksContainer.addEventListener('change', (e) => {
            this.handleTaskChange(e);
        });
        
        console.log('🔗 Event listeners bound');
    },
    
    /**
     * Add a new task
     */
    addTask() {
        try {
            // Get form values
            const title = this.elements.taskTitle.value;
            const description = this.elements.taskDescription.value;
            const priority = this.elements.taskPriority.value;
            
            // Create new task
            const task = new Task(title, description, priority);
            
            // Add to tasks array
            this.tasks.push(task);
            
            // Save to localStorage
            this.saveTasks();
            
            // Clear form
            this.clearForm();
            
            // Re-render
            this.render();
            
            console.log('✅ Task added:', task.title);
            
        } catch (error) {
            console.error('❌ Error adding task:', error.message);
            alert('Error: ' + error.message);
        }
    },
    
    /**
     * Delete a task by ID
     */
    deleteTask(taskId) {
        const taskIndex = this.tasks.findIndex(task => task.id === taskId);
        
        if (taskIndex !== -1) {
            const deletedTask = this.tasks.splice(taskIndex, 1)[0];
            this.saveTasks();
            this.render();
            console.log('🗑️ Task deleted:', deletedTask.title);
        }
    },
    
    /**
     * Toggle task completion status
     */
    toggleTask(taskId) {
        const task = this.tasks.find(task => task.id === taskId);
        
        if (task) {
            task.toggleComplete();
            this.saveTasks();
            this.render();
            console.log('✅ Task toggled:', task.title, task.completed ? 'completed' : 'active');
        }
    },
    
    /**
     * Handle clicks within the tasks container
     */
    handleTaskClick(e) {
        const taskId = e.target.closest('.task-item')?.dataset.taskId;
        
        if (!taskId) return;
        
        if (e.target.classList.contains('delete-btn')) {
            if (confirm('Are you sure you want to delete this task?')) {
                this.deleteTask(taskId);
            }
        }
    },
    
    /**
     * Handle changes within the tasks container (checkboxes)
     */
    handleTaskChange(e) {
        if (e.target.classList.contains('task-checkbox')) {
            const taskId = e.target.closest('.task-item').dataset.taskId;
            this.toggleTask(taskId);
        }
    },
    
    /**
     * Set the current filter
     */
    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active filter button
        this.elements.filterButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.render();
        console.log('🔍 Filter set to:', filter);
    },
    
    /**
     * Set the current sort method
     */
    setSort(sort) {
        this.currentSort = sort;
        this.render();
        console.log('📊 Sort set to:', sort);
    },
    
    /**
     * Get filtered and sorted tasks
     */
    getFilteredTasks() {
        let filteredTasks = [...this.tasks];
        
        // Apply filter
        switch (this.currentFilter) {
            case 'active':
                filteredTasks = filteredTasks.filter(task => !task.completed);
                break;
            case 'completed':
                filteredTasks = filteredTasks.filter(task => task.completed);
                break;
            // 'all' shows everything, no filtering needed
        }
        
        // Apply sort
        switch (this.currentSort) {
            case 'oldest':
                filteredTasks.sort((a, b) => a.createdAt - b.createdAt);
                break;
            case 'priority':
                const priorityOrder = { high: 3, medium: 2, low: 1 };
                filteredTasks.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
                break;
            case 'alphabetical':
                filteredTasks.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'newest':
            default:
                filteredTasks.sort((a, b) => b.createdAt - a.createdAt);
                break;
        }
        
        return filteredTasks;
    },
    
    /**
     * Render the entire application
     */
    render() {
        this.renderTasks();
        this.renderStats();
    },
    
    /**
     * Render the tasks list
     */
    renderTasks() {
        const filteredTasks = this.getFilteredTasks();
        
        // Show/hide empty state
        this.elements.emptyState.style.display = filteredTasks.length === 0 ? 'block' : 'none';
        
        // Clear existing tasks (except empty state)
        const existingTasks = this.elements.tasksContainer.querySelectorAll('.task-item');
        existingTasks.forEach(task => task.remove());
        
        // Render each task
        filteredTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.elements.tasksContainer.appendChild(taskElement);
        });
    },
    
    /**
     * Create a DOM element for a task
     */
    createTaskElement(task) {
        const taskDiv = document.createElement('div');
        taskDiv.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskDiv.dataset.taskId = task.id;
        
        taskDiv.innerHTML = `
            <div class="task-header">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                <div class="task-title">${this.escapeHtml(task.title)}</div>
                <span class="task-priority priority-${task.priority}">${task.priority}</span>
            </div>
            ${task.description ? `<div class="task-description">${this.escapeHtml(task.description)}</div>` : ''}
            <div class="task-meta">
                <span class="task-age">Created ${task.getAge()}</span>
                <div class="task-actions">
                    <button class="delete-btn">Delete</button>
                </div>
            </div>
        `;
        
        return taskDiv;
    },
    
    /**
     * Render task statistics
     */
    renderStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        
        this.elements.totalTasks.textContent = `${total} task${total !== 1 ? 's' : ''}`;
        this.elements.completedTasks.textContent = `${completed} completed`;
    },
    
    /**
     * Clear the form inputs
     */
    clearForm() {
        this.elements.taskTitle.value = '';
        this.elements.taskDescription.value = '';
        this.elements.taskPriority.value = 'medium';
        this.elements.taskTitle.focus();
    },
    
    /**
     * Save tasks to localStorage
     */
    saveTasks() {
        try {
            const tasksJson = this.tasks.map(task => task.toJSON());
            localStorage.setItem('taskManager_tasks', JSON.stringify(tasksJson));
            console.log('💾 Tasks saved to localStorage');
        } catch (error) {
            console.error('❌ Error saving tasks:', error);
        }
    },
    
    /**
     * Load tasks from localStorage
     */
    loadTasks() {
        try {
            const tasksJson = localStorage.getItem('taskManager_tasks');
            
            if (tasksJson) {
                const parsedTasks = JSON.parse(tasksJson);
                this.tasks = parsedTasks.map(taskData => Task.fromJSON(taskData));
                console.log(`📂 Loaded ${this.tasks.length} tasks from localStorage`);
            } else {
                console.log('📂 No saved tasks found');
            }
        } catch (error) {
            console.error('❌ Error loading tasks:', error);
            this.tasks = [];
        }
    },
    
    /**
     * Escape HTML to prevent XSS attacks
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    TaskManager.init();
});

// Make TaskManager available globally for debugging
window.TaskManager = TaskManager;