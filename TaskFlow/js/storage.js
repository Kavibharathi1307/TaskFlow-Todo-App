/**
 * TaskFlow - Storage Module
 * 
 * Handles all data persistence using the localStorage API.
 * Provides methods to save, retrieve, and manage task data.
 */

const Storage = (() => {
    'use strict';

    /* ==========================================
       Constants
       ========================================== */

    /** localStorage key used to store tasks */
    const STORAGE_KEY = 'taskflow_tasks';

    /* ==========================================
       Core Load / Save Functions
       ========================================== */

    /**
     * Load tasks from localStorage.
     * Parses the stored JSON string into an array of task objects.
     * Returns an empty array if nothing is stored or data is corrupted.
     * 
     * @returns {Array} Array of task objects
     */
    const loadTasks = () => {
        try {
            const tasksJson = localStorage.getItem(STORAGE_KEY);

            // No data stored yet — return empty array
            if (tasksJson === null) {
                return [];
            }

            // Parse stored JSON
            const tasks = JSON.parse(tasksJson);

            // Ensure the parsed result is an array
            if (!Array.isArray(tasks)) {
                console.warn('Stored tasks are not an array. Resetting.');
                return [];
            }

            return tasks;
        } catch (error) {
            // Corrupted JSON or localStorage access error
            console.error('Failed to load tasks from localStorage:', error);
            return [];
        }
    };

    /**
     * Save tasks to localStorage.
     * Serializes the tasks array to a JSON string for persistence.
     * 
     * @param {Array} tasks - Array of task objects to persist
     */
    const saveTasks = (tasks) => {
        try {
            const tasksJson = JSON.stringify(tasks);
            localStorage.setItem(STORAGE_KEY, tasksJson);
        } catch (error) {
            // Storage quota exceeded or access error
            console.error('Failed to save tasks to localStorage:', error);
        }
    };

    /* ==========================================
       Backward Compatibility Alias
       ========================================== */

    /**
     * Alias for loadTasks().
     * Kept for compatibility with existing App module references.
     * 
     * @returns {Array} Array of task objects
     */
    const getTasks = () => loadTasks();

    /* ==========================================
       CRUD Helpers (use loadTasks/saveTasks internally)
       ========================================== */

    /**
     * Generate a unique ID for a new task
     * @returns {string} Unique identifier string
     */
    const generateId = () => {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    };

    /**
     * Add a new task and persist it
     * @param {Object} task - Task object with at least a `text` property
     * @returns {Object} The newly created task with id, completed, and createdAt
     */
    const addTask = (task) => {
        const tasks = loadTasks();
        const newTask = {
            id: generateId(),
            text: task.text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        tasks.push(newTask);
        saveTasks(tasks);
        return newTask;
    };

    /**
     * Remove a task by its ID
     * @param {string} id - The id of the task to remove
     * @returns {boolean} True if removed, false if not found
     */
    const removeTask = (id) => {
        const tasks = loadTasks();
        const filteredTasks = tasks.filter(task => task.id !== id);

        if (filteredTasks.length === tasks.length) {
            return false;
        }

        saveTasks(filteredTasks);
        return true;
    };

    /**
     * Toggle the completed status of a task
     * @param {string} id - The id of the task to toggle
     * @returns {Object|null} Updated task, or null if not found
     */
    const toggleTask = (id) => {
        const tasks = loadTasks();
        const task = tasks.find(t => t.id === id);

        if (!task) {
            return null;
        }

        task.completed = !task.completed;
        saveTasks(tasks);
        return task;
    };

    /**
     * Update the text of a task
     * @param {string} id - The id of the task to update
     * @param {string} newText - The new text content
     * @returns {Object|null} Updated task, or null if not found
     */
    const updateTask = (id, newText) => {
        const tasks = loadTasks();
        const task = tasks.find(t => t.id === id);

        if (!task) {
            return null;
        }

        task.text = newText;
        saveTasks(tasks);
        return task;
    };

    /**
     * Remove all completed tasks and persist the remaining active ones
     * @returns {Array} Array of remaining active tasks
     */
    const clearCompleted = () => {
        const tasks = loadTasks();
        const activeTasks = tasks.filter(task => !task.completed);
        saveTasks(activeTasks);
        return activeTasks;
    };

    /* ==========================================
       Public API
       ========================================== */

    return {
        loadTasks,
        saveTasks,
        getTasks,
        addTask,
        removeTask,
        toggleTask,
        updateTask,
        clearCompleted
    };
})();
