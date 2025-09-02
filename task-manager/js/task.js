/**
 * Task Constructor Function
 * Creates a new task object with all necessary properties
 * 
 * @param {string} title - The main title of the task
 * @param {string} description - Optional description of the task
 * @param {string} priority - Priority level: 'low', 'medium', or 'high'
 */

function Task (title, description, priority) {
    this.id = this.generateId();
    this.title = title.trim();
    this.description = description.trim();
    this.priority = priority;
    this.completed = false;
    this.createdAt = new Date();
    this.completedAt = null;

    if (!this.title) {
        throw new Error('Task must have a title');
    }
    if (!['low', 'medium', 'high'].includes(this.priority)) {
        throw new Error('Invalid priority level');
    } 
}

Task.prototype.generateId = function () {
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substr(2, 8);
    return `task_${timestamp}-${randomStr}`;
};

Task.prototype.toggleComplete = function () {
    this.completed = !this.completed;
    this.completedAt = this.completed ? new Date() : null;
};

/**
 * Update task properties
 * @param {Object} updates - Object containing properties to update
 */

Task.prototype.update = function (updates) {
    const allowedUpdates = ['title', 'description', 'priority'];

    for (const key in updates) {
        if (allowedUpdates.includes(key) && updates[key] !== undefined) {
            if  (key === 'title' && !updates[key].trim()) {
                throw new Error('Task title cannot be empty');
            }
            if (key === 'priority' && !['low', 'medium', 'high'].includes(updates[key])) {
                throw new Error('Invalid priority level');
            }
            this[key] = key === 'title' || key === 'description' 
            ? updates[key].trim() 
            : updates[key];
        }

    }
        
};

/**
 * Get a formatted date string for display
 * @param {Date} date - Date to format
 * @returns {string} Formatted date string
 */
Task.prototype.formatDate = function(date) {
    if (!date) return '';
    
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    
    return date.toLocaleDateString('en-US', options);
};

/**
 * Get task age in a human-readable format
 * @returns {string} Human-readable age string
 */
Task.prototype.getAge = function() {
    const now = new Date();
    const diffMs = now - this.createdAt;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    
    if (diffDays > 0) {
        return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else if (diffHours > 0) {
        return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else if (diffMinutes > 0) {
        return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
    } else {
        return 'Just now';
    }
};

/**
 * Convert task to JSON-serializable object
 * @returns {Object} Plain object representation of the task
 */
Task.prototype.toJSON = function() {
    return {
        id: this.id,
        title: this.title,
        description: this.description,
        priority: this.priority,
        completed: this.completed,
        createdAt: this.createdAt.toISOString(),
        completedAt: this.completedAt ? this.completedAt.toISOString() : null
    };
};

/**
 * Create a Task instance from a JSON object
 * @param {Object} json - JSON object to convert
 * @returns {Task} New Task instance
 */
Task.fromJSON = function(json) {
    const task = new Task(json.title, json.description, json.priority);
    
    // Restore original properties
    task.id = json.id;
    task.completed = json.completed;
    task.createdAt = new Date(json.createdAt);
    task.completedAt = json.completedAt ? new Date(json.completedAt) : null;
    
    return task;
};

