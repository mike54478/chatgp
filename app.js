// ========================================
// FlowDo - Smart Todo Application
// ========================================

class FlowDoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('flowdo-todos')) || [];
        this.completedToday = JSON.parse(localStorage.getItem('flowdo-completed')) || [];
        this.userPatterns = JSON.parse(localStorage.getItem('flowdo-patterns')) || {
            completedTasks: [],
            preferredTimes: {},
            categories: {}
        };

        this.init();
    }

    init() {
        this.cacheElements();
        this.bindEvents();
        this.updateGreeting();
        this.updateDate();
        this.renderTodos();
        this.renderCompleted();
        this.generateSuggestions();
        this.updateStats();
        this.checkDayReset();

        // Update time-based suggestions every minute
        setInterval(() => this.generateSuggestions(), 60000);
    }

    cacheElements() {
        this.form = document.getElementById('todo-form');
        this.input = document.getElementById('todo-input');
        this.todoList = document.getElementById('todo-list');
        this.emptyState = document.getElementById('empty-state');
        this.completedSection = document.getElementById('completed-section');
        this.completedList = document.getElementById('completed-list');
        this.completedHeader = document.getElementById('completed-header');
        this.suggestionsContainer = document.getElementById('suggestions-container');
        this.suggestionsList = document.getElementById('suggestions-list');
        this.greetingText = document.getElementById('greeting-text');
        this.dateText = document.getElementById('date-text');
        this.completedCount = document.getElementById('completed-count');
        this.pendingCount = document.getElementById('pending-count');
        this.progressCircle = document.getElementById('progress-ring-circle');
        this.progressPercent = document.getElementById('progress-percent');
        this.celebration = document.getElementById('celebration');
    }

    bindEvents() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.completedHeader.addEventListener('click', () => this.toggleCompleted());
        this.suggestionsList.addEventListener('click', (e) => this.handleSuggestionClick(e));
    }

    handleSubmit(e) {
        e.preventDefault();
        const text = this.input.value.trim();
        if (!text) return;

        this.addTodo(text);
        this.input.value = '';
        this.input.focus();
    }

    addTodo(text, fromSuggestion = false) {
        const todo = {
            id: Date.now(),
            text: text,
            createdAt: new Date().toISOString(),
            priority: this.detectPriority(text)
        };

        this.todos.unshift(todo);
        this.save();
        this.renderTodos();
        this.updateStats();

        // Learn from user input
        this.learnFromTask(text);

        // Refresh suggestions if one was used
        if (fromSuggestion) {
            this.generateSuggestions();
        }
    }

    detectPriority(text) {
        const lowercaseText = text.toLowerCase();
        if (lowercaseText.includes('urgent') || lowercaseText.includes('asap') || lowercaseText.includes('important')) {
            return 'high';
        }
        if (lowercaseText.includes('maybe') || lowercaseText.includes('eventually') || lowercaseText.includes('later')) {
            return 'low';
        }
        return 'medium';
    }

    completeTodo(id) {
        const todoIndex = this.todos.findIndex(t => t.id === id);
        if (todoIndex === -1) return;

        const todo = this.todos[todoIndex];
        const todoElement = document.querySelector(`[data-id="${id}"]`);

        // Add completing animation
        if (todoElement) {
            todoElement.classList.add('completing');

            // Wait for animation to complete
            setTimeout(() => {
                this.todos.splice(todoIndex, 1);
                this.completedToday.unshift({
                    ...todo,
                    completedAt: new Date().toISOString()
                });

                // Update patterns
                this.userPatterns.completedTasks.push({
                    text: todo.text,
                    hour: new Date().getHours(),
                    day: new Date().getDay()
                });

                this.save();
                this.renderTodos();
                this.renderCompleted();
                this.updateStats();
                this.generateSuggestions();

                // Celebrate milestones
                if (this.completedToday.length === 5 || this.completedToday.length === 10) {
                    this.celebrate();
                }
            }, 700);
        }
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(t => t.id !== id);
        this.save();
        this.renderTodos();
        this.updateStats();
    }

    renderTodos() {
        if (this.todos.length === 0) {
            this.todoList.innerHTML = '';
            this.emptyState.classList.remove('hidden');
            return;
        }

        this.emptyState.classList.add('hidden');
        this.todoList.innerHTML = this.todos.map(todo => this.createTodoHTML(todo)).join('');

        // Bind events to new elements
        this.todoList.querySelectorAll('.checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const id = parseInt(e.target.closest('.todo-item').dataset.id);
                this.completeTodo(id);
            });
        });

        this.todoList.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.closest('.todo-item').dataset.id);
                this.deleteTodo(id);
            });
        });
    }

    createTodoHTML(todo) {
        const timeAgo = this.getRelativeTime(todo.createdAt);
        return `
            <li class="todo-item priority-${todo.priority}" data-id="${todo.id}">
                <div class="checkbox-wrapper">
                    <input type="checkbox" class="checkbox" id="todo-${todo.id}">
                    <div class="checkbox-custom"></div>
                </div>
                <span class="todo-text">${this.escapeHTML(todo.text)}</span>
                <span class="todo-time">${timeAgo}</span>
                <button class="delete-btn" aria-label="Delete todo">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M18 6L6 18M6 6l12 12"></path>
                    </svg>
                </button>
            </li>
        `;
    }

    renderCompleted() {
        if (this.completedToday.length === 0) {
            this.completedSection.classList.add('hidden');
            return;
        }

        this.completedSection.classList.remove('hidden');
        this.completedList.innerHTML = this.completedToday.map(todo => `
            <li class="completed-item">
                <div class="completed-icon">✓</div>
                <span class="completed-text">${this.escapeHTML(todo.text)}</span>
            </li>
        `).join('');
    }

    toggleCompleted() {
        this.completedSection.classList.toggle('collapsed');
    }

    updateStats() {
        const completed = this.completedToday.length;
        const pending = this.todos.length;
        const total = completed + pending;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

        this.completedCount.textContent = completed;
        this.pendingCount.textContent = pending;

        // Animate progress ring
        const circumference = 2 * Math.PI * 52;
        const offset = circumference - (percent / 100) * circumference;
        this.progressCircle.style.strokeDashoffset = offset;

        // Animate percentage
        this.animateValue(this.progressPercent, parseInt(this.progressPercent.textContent), percent, 500);
    }

    animateValue(element, start, end, duration) {
        const range = end - start;
        const startTime = performance.now();

        const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(start + range * easeOut);

            element.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        };

        requestAnimationFrame(update);
    }

    updateGreeting() {
        const hour = new Date().getHours();
        let greeting = 'Good evening';

        if (hour >= 5 && hour < 12) {
            greeting = 'Good morning';
        } else if (hour >= 12 && hour < 17) {
            greeting = 'Good afternoon';
        } else if (hour >= 17 && hour < 21) {
            greeting = 'Good evening';
        } else {
            greeting = 'Working late?';
        }

        this.greetingText.textContent = greeting;
    }

    updateDate() {
        const options = { weekday: 'long', month: 'long', day: 'numeric' };
        this.dateText.textContent = new Date().toLocaleDateString('en-US', options);
    }

    // ========================================
    // AI Suggestions System
    // ========================================

    generateSuggestions() {
        const suggestions = [];
        const hour = new Date().getHours();
        const day = new Date().getDay();

        // Time-based suggestions
        const timeSuggestions = this.getTimeSuggestions(hour);
        suggestions.push(...timeSuggestions);

        // Day-based suggestions
        const daySuggestions = this.getDaySuggestions(day);
        suggestions.push(...daySuggestions);

        // Pattern-based suggestions (from user history)
        const patternSuggestions = this.getPatternSuggestions(hour, day);
        suggestions.push(...patternSuggestions);

        // Wellness suggestions
        const wellnessSuggestions = this.getWellnessSuggestions(hour);
        suggestions.push(...wellnessSuggestions);

        // Filter out already added todos
        const currentTodoTexts = this.todos.map(t => t.text.toLowerCase());
        const filteredSuggestions = suggestions.filter(s =>
            !currentTodoTexts.some(t => t.includes(s.text.toLowerCase()) || s.text.toLowerCase().includes(t))
        );

        // Shuffle and limit
        const shuffled = filteredSuggestions.sort(() => Math.random() - 0.5);
        const limited = shuffled.slice(0, 5);

        this.renderSuggestions(limited);
    }

    getTimeSuggestions(hour) {
        const suggestions = [];

        // Early morning (5-8)
        if (hour >= 5 && hour < 8) {
            suggestions.push(
                { icon: '🧘', text: 'Morning meditation' },
                { icon: '💧', text: 'Drink a glass of water' },
                { icon: '📰', text: 'Read the news' },
                { icon: '🏃', text: 'Morning workout' },
                { icon: '📝', text: 'Plan today\'s priorities' }
            );
        }

        // Morning work hours (8-12)
        if (hour >= 8 && hour < 12) {
            suggestions.push(
                { icon: '📧', text: 'Check and respond to emails' },
                { icon: '💻', text: 'Deep work session' },
                { icon: '📞', text: 'Schedule important calls' },
                { icon: '📊', text: 'Review project status' },
                { icon: '🎯', text: 'Focus on top priority task' }
            );
        }

        // Lunch time (12-14)
        if (hour >= 12 && hour < 14) {
            suggestions.push(
                { icon: '🥗', text: 'Take a lunch break' },
                { icon: '🚶', text: 'Go for a short walk' },
                { icon: '🧠', text: 'Do a brain dump' },
                { icon: '📱', text: 'Catch up with a friend' }
            );
        }

        // Afternoon (14-17)
        if (hour >= 14 && hour < 17) {
            suggestions.push(
                { icon: '☕', text: 'Afternoon coffee break' },
                { icon: '📋', text: 'Review morning progress' },
                { icon: '🤝', text: 'Team collaboration time' },
                { icon: '📚', text: 'Learning & skill building' },
                { icon: '✅', text: 'Wrap up pending items' }
            );
        }

        // Evening (17-21)
        if (hour >= 17 && hour < 21) {
            suggestions.push(
                { icon: '🏠', text: 'Prepare dinner' },
                { icon: '🎮', text: 'Leisure time' },
                { icon: '📖', text: 'Read a book' },
                { icon: '👨‍👩‍👧', text: 'Family time' },
                { icon: '🧹', text: 'Quick home cleanup' }
            );
        }

        // Night (21+)
        if (hour >= 21 || hour < 5) {
            suggestions.push(
                { icon: '📝', text: 'Plan tomorrow' },
                { icon: '🛁', text: 'Evening routine' },
                { icon: '📵', text: 'Digital detox' },
                { icon: '🌙', text: 'Prepare for bed' },
                { icon: '🙏', text: 'Gratitude journaling' }
            );
        }

        return suggestions;
    }

    getDaySuggestions(day) {
        const suggestions = [];

        // Monday - Fresh start
        if (day === 1) {
            suggestions.push(
                { icon: '📅', text: 'Review weekly goals' },
                { icon: '🎯', text: 'Set 3 focus areas' }
            );
        }

        // Friday - Wrap up
        if (day === 5) {
            suggestions.push(
                { icon: '📊', text: 'Weekly review' },
                { icon: '🧹', text: 'Clear inbox to zero' },
                { icon: '🎉', text: 'Celebrate wins' }
            );
        }

        // Weekend
        if (day === 0 || day === 6) {
            suggestions.push(
                { icon: '🏡', text: 'Home organization' },
                { icon: '🌳', text: 'Outdoor activity' },
                { icon: '🛒', text: 'Grocery shopping' },
                { icon: '👥', text: 'Social plans' },
                { icon: '💆', text: 'Self-care time' }
            );
        }

        return suggestions;
    }

    getPatternSuggestions(hour, day) {
        const suggestions = [];

        // Analyze past completed tasks at similar times
        const relevantTasks = this.userPatterns.completedTasks.filter(task => {
            const hourMatch = Math.abs(task.hour - hour) <= 2;
            const dayMatch = task.day === day;
            return hourMatch || dayMatch;
        });

        // Get unique task patterns
        const taskCounts = {};
        relevantTasks.forEach(task => {
            const simplified = this.simplifyTaskText(task.text);
            taskCounts[simplified] = (taskCounts[simplified] || 0) + 1;
        });

        // Get most common patterns
        const sortedTasks = Object.entries(taskCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);

        sortedTasks.forEach(([text]) => {
            suggestions.push({ icon: '🔄', text: text });
        });

        return suggestions;
    }

    getWellnessSuggestions(hour) {
        const suggestions = [];
        const completedCount = this.completedToday.length;

        // Suggest breaks after completing several tasks
        if (completedCount >= 3 && completedCount % 3 === 0) {
            suggestions.push(
                { icon: '🧘', text: 'Take a mindful break' },
                { icon: '👁️', text: 'Rest your eyes for 5 min' }
            );
        }

        // Hydration reminders
        if (hour >= 9 && hour <= 18 && hour % 2 === 0) {
            suggestions.push({ icon: '💧', text: 'Hydration check' });
        }

        // Movement suggestions
        if (this.todos.length > 5) {
            suggestions.push({ icon: '🚶', text: 'Stretch break' });
        }

        return suggestions;
    }

    simplifyTaskText(text) {
        // Remove common words and simplify
        const stopWords = ['the', 'a', 'an', 'to', 'for', 'my', 'and', 'or', 'with'];
        const words = text.toLowerCase().split(' ');
        const filtered = words.filter(w => !stopWords.includes(w) && w.length > 2);
        return filtered.slice(0, 4).join(' ');
    }

    renderSuggestions(suggestions) {
        this.suggestionsList.innerHTML = suggestions.map(s => `
            <button class="suggestion-chip" data-text="${this.escapeHTML(s.text)}">
                <span class="icon">${s.icon}</span>
                ${this.escapeHTML(s.text)}
            </button>
        `).join('');
    }

    handleSuggestionClick(e) {
        const chip = e.target.closest('.suggestion-chip');
        if (!chip) return;

        const text = chip.dataset.text;
        this.addTodo(text, true);
    }

    learnFromTask(text) {
        // Extract potential categories
        const categories = ['work', 'health', 'personal', 'home', 'social', 'learning'];
        const lowercaseText = text.toLowerCase();

        categories.forEach(cat => {
            if (lowercaseText.includes(cat)) {
                this.userPatterns.categories[cat] = (this.userPatterns.categories[cat] || 0) + 1;
            }
        });

        this.savePatterns();
    }

    // ========================================
    // Celebration Effects
    // ========================================

    celebrate() {
        this.celebration.classList.remove('hidden');
        this.createConfetti();

        setTimeout(() => {
            this.celebration.classList.add('hidden');
            this.celebration.innerHTML = '<div class="confetti"></div>';
        }, 3000);
    }

    createConfetti() {
        const colors = ['#6366f1', '#f472b6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
        const confettiContainer = this.celebration.querySelector('.confetti');

        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.style.cssText = `
                position: absolute;
                width: ${Math.random() * 10 + 5}px;
                height: ${Math.random() * 10 + 5}px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                left: ${Math.random() * 100}%;
                top: -20px;
                border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
                animation: fall ${Math.random() * 2 + 2}s linear forwards;
                transform: rotate(${Math.random() * 360}deg);
            `;
            confettiContainer.appendChild(confetti);
        }

        // Add keyframes dynamically
        if (!document.querySelector('#confetti-styles')) {
            const style = document.createElement('style');
            style.id = 'confetti-styles';
            style.textContent = `
                @keyframes fall {
                    to {
                        transform: translateY(100vh) rotate(720deg);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // ========================================
    // Utility Methods
    // ========================================

    save() {
        localStorage.setItem('flowdo-todos', JSON.stringify(this.todos));
        localStorage.setItem('flowdo-completed', JSON.stringify(this.completedToday));
    }

    savePatterns() {
        localStorage.setItem('flowdo-patterns', JSON.stringify(this.userPatterns));
    }

    checkDayReset() {
        const lastVisit = localStorage.getItem('flowdo-last-visit');
        const today = new Date().toDateString();

        if (lastVisit !== today) {
            // New day - reset completed but keep todos
            this.completedToday = [];
            localStorage.setItem('flowdo-completed', JSON.stringify([]));
            localStorage.setItem('flowdo-last-visit', today);
        }
    }

    getRelativeTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        return date.toLocaleDateString();
    }

    escapeHTML(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    new FlowDoApp();
});
