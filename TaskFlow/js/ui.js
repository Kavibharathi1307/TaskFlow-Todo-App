/**
 * TaskFlow - UI Module
 * 
 * Handles all DOM manipulation and user interface rendering.
 * Uses pure DOM API (createElement, appendChild, textContent) — no innerHTML.
 */

const UI = (() => {
    'use strict';

    /* ==========================================
       DOM Element Cache
       ========================================== */

    /**
     * Cached references to frequently accessed DOM elements.
     * Populated once during initialization to avoid repeated queries.
     */
    const elements = {
        taskList: null,
        emptyState: null,
        statsTotal: null,
        statsActive: null,
        statsCompleted: null
    };

    /* ==========================================
       Initialization
       ========================================== */

    /**
     * Initialize UI by caching DOM element references
     */
    const init = () => {
        elements.taskList = document.getElementById('task-list');
        elements.emptyState = document.getElementById('empty-state');
        elements.statsTotal = document.getElementById('stats-total');
        elements.statsActive = document.getElementById('stats-active');
        elements.statsCompleted = document.getElementById('stats-completed');
    };

    /* ==========================================
       Task Element Factory (Pure DOM API)
       ========================================== */

    /**
     * Create the checkbox input for a task
     * @param {Object} task - Task object
     * @returns {HTMLInputElement} Checkbox element
     */
    const createCheckbox = (task) => {
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-item__checkbox';
        checkbox.checked = task.completed;
        checkbox.setAttribute('data-id', task.id);
        checkbox.setAttribute('aria-label',
            task.completed ? 'Mark as incomplete' : 'Mark as complete'
        );
        return checkbox;
    };

    /**
     * Create the task title span
     * @param {Object} task - Task object
     * @returns {HTMLSpanElement} Title span element
     */
    const createTitleSpan = (task) => {
        const titleSpan = document.createElement('span');
        titleSpan.className = 'task-item__text';
        titleSpan.textContent = task.title;
        return titleSpan;
    };

    /**
     * Create the edit button for a task
     * @param {Object} task - Task object
     * @returns {HTMLButtonElement} Edit button element
     */
    const createEditButton = (task) => {
        const editBtn = document.createElement('button');
        editBtn.className = 'task-item__edit';
        editBtn.setAttribute('aria-label', 'Edit task');
        editBtn.setAttribute('data-id', task.id);
        editBtn.textContent = '\u270E'; // Pencil unicode
        return editBtn;
    };

    /**
     * Create the delete button for a task
     * @param {Object} task - Task object
     * @returns {HTMLButtonElement} Delete button element
     */
    const createDeleteButton = (task) => {
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-item__delete';
        deleteBtn.setAttribute('aria-label', 'Delete task');
        deleteBtn.setAttribute('data-id', task.id);
        deleteBtn.textContent = '\u00D7'; // Multiplication sign (×)
        return deleteBtn;
    };

    /**
     * Create a complete task list item element from a task object.
     * Builds the entire <li> using pure DOM API.
     * 
     * @param {Object} task - Task object with { id, title, completed, createdAt }
     * @returns {HTMLLIElement} Fully assembled task list item
     */
    const createTaskElement = (task) => {
        // Create the list item container
        const listItem = document.createElement('li');
        listItem.className = 'task-item';
        listItem.setAttribute('data-id', task.id);

        // Apply completed styling if task is done
        if (task.completed) {
            listItem.classList.add('task-item--completed');
        }

        // Assemble child elements and append in order
        listItem.appendChild(createCheckbox(task));
        listItem.appendChild(createTitleSpan(task));
        listItem.appendChild(createEditButton(task));
        listItem.appendChild(createDeleteButton(task));

        return listItem;
    };

    /* ==========================================
       Task List Rendering
       ========================================== */

    /**
     * Clear all children from the task list element
     */
    const clearTaskList = () => {
        while (elements.taskList.firstChild) {
            elements.taskList.removeChild(elements.taskList.firstChild);
        }
    };

    /**
     * Render the full task list and update statistics.
     * Uses pure DOM API — no innerHTML.
     * 
     * @param {Array} tasks - Complete array of all tasks
     * @param {string} currentFilter - The active filter value
     */
    const renderTasks = (tasks, currentFilter) => {
        // Step 1: Determine which tasks to display based on filter
        const filteredTasks = getFilteredTasks(tasks, currentFilter);

        // Step 2: Clear existing task list children
        clearTaskList();

        // Step 3: Build and append each task element
        filteredTasks.forEach((task) => {
            const taskElement = createTaskElement(task);
            elements.taskList.appendChild(taskElement);
        });

        // Step 4: Toggle empty state visibility
        toggleEmptyState(filteredTasks.length === 0);

        // Step 5: Update the statistics counters
        updateStats(tasks);
    };

    /* ==========================================
       Filter Helper
       ========================================== */

    /**
     * Filter tasks based on the provided filter type
     * @param {Array} tasks - All tasks
     * @param {string} filter - Filter type: 'all', 'active', 'completed'
     * @returns {Array} Filtered array of tasks
     */
    const getFilteredTasks = (tasks, filter) => {
        switch (filter) {
            case 'active':
                return tasks.filter(task => !task.completed);
            case 'completed':
                return tasks.filter(task => task.completed);
            default:
                return tasks;
        }
    };

    /* ==========================================
       Statistics
       ========================================== */

    /**
     * Update the statistics display with current task counts
     * @param {Array} tasks - All tasks
     */
    const updateStats = (tasks) => {
        const total = tasks.length;
        const active = tasks.filter(task => !task.completed).length;
        const completed = tasks.filter(task => task.completed).length;

        elements.statsTotal.textContent = total;
        elements.statsActive.textContent = active;
        elements.statsCompleted.textContent = completed;
    };

    /* ==========================================
       UI State Helpers
       ========================================== */

    /**
     * Show or hide the empty state message
     * @param {boolean} isEmpty - Whether the task list is empty
     */
    const toggleEmptyState = (isEmpty) => {
        elements.emptyState.style.display = isEmpty ? 'flex' : 'none';
        elements.taskList.style.display = isEmpty ? 'none' : 'flex';
    };

    /**
     * Clear the task input field and refocus it
     * @param {HTMLInputElement} input - The input element to clear
     */
    const clearInput = (input) => {
        if (input) {
            input.value = '';
            input.focus();
        }
    };

    /* ==========================================
       Public API
       ========================================== */

    return {
        init,
        renderTasks,
        createTaskElement,
        clearInput,
        toggleEmptyState,
        updateStats
    };
})();
