/**
 * TaskFlow - Main Application Module
 * 
 * Serves as the entry point and orchestrator for the application.
 * Manages global state and coordinates interactions between modules.
 */

const App = (() => {
    'use strict';

    /* ==========================================
       Application State
       ========================================== */

    /**
     * Global array holding all task objects.
     * Each task: { id: number, title: string, completed: boolean, createdAt: string }
     */
    let tasks = [];

    /**
     * Tracks which filter is currently active.
     * Values: 'all', 'active', 'completed'
     */
    let currentFilter = 'all';

    /* ==========================================
       State Management Helpers
       ========================================== */

    /**
     * Load tasks from localStorage into the global state
     */
    const loadTasks = () => {
        tasks = Storage.getTasks();
    };

    /**
     * Persist the current tasks array to localStorage
     */
    const saveTasks = () => {
        Storage.saveTasks(tasks);
    };

    /**
     * Get the tasks array (read-only access for other modules)
     * @returns {Array} Current tasks array
     */
    const getTasks = () => {
        return tasks;
    };

    /**
     * Get the current filter value
     * @returns {string} Current filter ('all', 'active', 'completed')
     */
    const getCurrentFilter = () => currentFilter;

    /**
     * Set the current filter value
     * @param {string} filter - The new filter value
     */
    const setCurrentFilter = (filter) => {
        currentFilter = filter;
    };

    /* ==========================================
       Toggle Task Completion
       ========================================== */

    /**
     * Find a task by its ID in the global tasks array
     * @param {number} id - The task ID to find
     * @returns {Object|undefined} The task object or undefined if not found
     */
    const findTaskById = (id) => {
        return tasks.find(task => task.id === id);
    };

    /**
     * Toggle the completed status of a task
     * @param {number} id - The task ID to toggle
     */
    const toggleTask = (id) => {
        const task = findTaskById(id);

        if (!task) {
            return;
        }

        // Toggle the completed boolean
        task.completed = !task.completed;

        // Persist the updated state to localStorage
        saveTasks();

        // Re-render the UI to reflect changes
        UI.renderTasks(tasks, currentFilter);
    };

    /* ==========================================
       Add Task - Input Helpers
       ========================================== */

    /**
     * Retrieve the task input DOM element
     * @returns {HTMLInputElement} The task input field
     */
    const getInputElement = () => document.getElementById('task-input');

    /**
     * Get the trimmed value from the task input field
     * @returns {string} Trimmed input text
     */
    const getInputValue = () => {
        const input = getInputElement();
        return input ? input.value.trim() : '';
    };

    /**
     * Validate that the input is not empty after trimming
     * @param {string} text - The trimmed input text
     * @returns {boolean} True if the text is valid (non-empty)
     */
    const isValidInput = (text) => {
        return text.length > 0;
    };

    /* ==========================================
       Add Task - Task Object Factory
       ========================================== */

    /**
     * Create a new task object with a unique id and timestamp
     * @param {string} title - The task title (already trimmed)
     * @returns {Object} New task object
     */
    const createTaskObject = (title) => {
        return {
            id: Date.now(),
            title: title,
            completed: false,
            createdAt: new Date().toISOString()
        };
    };

    /* ==========================================
       Add Task - Core Logic
       ========================================== */

    /**
     * Add a new task to the global array and persist it.
     * This is the main addTask handler called by form submit and keydown events.
     * 
     * Flow:
     *   1. Read and trim input value
     *   2. Validate non-empty
     *   3. Create task object
     *   4. Push to global tasks array
     *   5. Save to localStorage
     *   6. Re-render the task list
     *   7. Clear and refocus the input
     */
    const addTask = () => {
        // Step 1: Get trimmed input
        const inputValue = getInputValue();

        // Step 2: Validate - prevent empty tasks
        if (!isValidInput(inputValue)) {
            return;
        }

        // Step 3: Create the task object
        const newTask = createTaskObject(inputValue);

        // Step 4: Add to global state
        tasks.push(newTask);

        // Step 5: Persist to localStorage
        saveTasks();

        // Step 6: Re-render the UI
        UI.renderTasks(tasks, currentFilter);

        // Step 7: Clear input and refocus
        UI.clearInput(getInputElement());
    };

    /* ==========================================
       Event Handlers
       ========================================== */

    /**
     * Handle the form submission event (Enter key or button click)
     * @param {Event} event - The submit event
     */
    const handleFormSubmit = (event) => {
        // Prevent page reload on form submission
        event.preventDefault();
        addTask();
    };

    /**
     * Handle clicks within the task list using event delegation.
     * Detects checkbox clicks and triggers the toggle action.
     * @param {Event} event - The click event
     */
    const handleTaskListClick = (event) => {
        // Check if the clicked element is a checkbox
        const checkbox = event.target.closest('.task-item__checkbox');

        if (!checkbox) {
            return;
        }

        // Extract the task ID from the data-id attribute
        const taskId = Number(checkbox.getAttribute('data-id'));

        // Toggle the task completion status
        toggleTask(taskId);
    };

    /* ==========================================
       Event Binding
       ========================================== */

    /**
     * Attach event listeners to the task form and task list
     */
    const bindEvents = () => {
        const taskForm = document.getElementById('task-form');
        const taskList = document.getElementById('task-list');

        if (taskForm) {
            // Handle form submission (covers both button click and Enter key)
            taskForm.addEventListener('submit', handleFormSubmit);
        }

        if (taskList) {
            // Handle checkbox clicks using event delegation
            taskList.addEventListener('click', handleTaskListClick);
        }
    };

    /* ==========================================
       Initialization
       ========================================== */

    /**
     * Initialize the application
     * - Sets up UI module
     * - Loads persisted data
     * - Binds event listeners
     * - Renders initial state
     */
    const init = () => {
        // Initialize UI references to DOM elements
        UI.init();

        // Load tasks from localStorage into state
        loadTasks();

        // Bind event listeners for user interaction
        bindEvents();

        // Render the initial task list with loaded data
        UI.renderTasks(tasks, currentFilter);

        // Log successful initialization
        console.log('TaskFlow initialized successfully.');
    };

    /* ==========================================
       Application Bootstrap
       ========================================== */

    /**
     * Start the application when DOM is ready
     */
    const start = () => {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', init);
        } else {
            init();
        }
    };

    /* ==========================================
       Public API
       ========================================== */

    return {
        start,
        addTask,
        getTasks,
        getCurrentFilter,
        setCurrentFilter,
        loadTasks
    };
})();

// Launch the application
App.start();
