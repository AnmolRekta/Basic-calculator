/* * Professional Calculator v6.0 - Logic
 * Features: Modular Class, Memory, History, Robust Error Handling
 */

class Calculator {
    constructor(prevOperandElement, currOperandElement, notificationElement) {
        this.prevOperandElement = prevOperandElement;
        this.currOperandElement = currOperandElement;
        this.notificationElement = notificationElement;
        this.memory = 0;
        this.history = [];
        this.clear();
    }

    // --- State Management ---
    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
        this.updateDisplay();
        this.clearNotification();
    }

    delete() {
        if (this.shouldResetScreen) {
            this.clear();
            return;
        }
        if (this.currentOperand === 'Error') {
            this.clear();
            return;
        }
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        if (this.currentOperand === '' || this.currentOperand === '-') {
            this.currentOperand = '0';
        }
        this.updateDisplay();
    }

    appendNumber(number) {
        if (this.currentOperand === 'Error' || this.shouldResetScreen) {
            this.currentOperand = '';
            this.shouldResetScreen = false;
        }
        // Prevent multiple decimals
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        // Handle leading zeros
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
        this.updateDisplay();
    }

    chooseOperation(operation) {
        if (this.currentOperand === 'Error') return;
        if (this.currentOperand === '') return;
        
        if (this.previousOperand !== '') {
            this.compute();
        }
        
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '0'; // Visual clear, but logically holding prev
        this.updateDisplay();
    }

    // --- Core Logic ---
    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+': computation = prev + current; break;
            case '−': computation = prev - current; break;
            case '×': computation = prev * current; break;
            case '÷':
                if (current === 0) {
                    this.showNotification("Cannot divide by zero");
                    this.currentOperand = 'Error';
                    this.operation = undefined;
                    this.previousOperand = '';
                    this.updateDisplay();
                    return;
                }
                computation = prev / current;
                break;
            default: return;
        }

        // Floating point precision fix
        computation = Math.round(computation * 10000000000) / 10000000000;

        this.addToHistory(`${prev} ${this.operation} ${current}`, computation);
        
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
        this.updateDisplay();
    }

    // --- Advanced Math ---
    sqrt() {
        const current = parseFloat(this.currentOperand);
        if (current < 0) {
            this.showNotification("Invalid Input");
            return;
        }
        this.currentOperand = Math.sqrt(current).toString();
        this.shouldResetScreen = true;
        this.updateDisplay();
    }

    percentage() {
        const current = parseFloat(this.currentOperand);
        this.currentOperand = (current / 100).toString();
        this.shouldResetScreen = true;
        this.updateDisplay();
    }

    // --- Memory Functions ---
    memoryOperation(action) {
        const current = parseFloat(this.currentOperand);
        const badge = document.getElementById('memoryBadge');
        
        switch (action) {
            case 'mem-clear': 
                this.memory = 0; 
                this.showNotification("Memory Cleared");
                break;
            case 'mem-recall': 
                this.currentOperand = this.memory.toString(); 
                this.shouldResetScreen = true;
                break;
            case 'mem-add': 
                if (!isNaN(current)) this.memory += current;
                this.shouldResetScreen = true;
                break;
            case 'mem-sub': 
                if (!isNaN(current)) this.memory -= current;
                this.shouldResetScreen = true;
                break;
        }
        
        // Update UI Badge
        if (this.memory !== 0) badge.classList.add('visible');
        else badge.classList.remove('visible');
        
        this.updateDisplay();
    }

    // --- UI Updates ---
    updateDisplay() {
        this.currOperandElement.innerText = this.formatNumber(this.currentOperand);
        if (this.operation != null) {
            this.prevOperandElement.innerText = `${this.formatNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.prevOperandElement.innerText = '';
        }
    }

    formatNumber(number) {
        if (number === 'Error') return 'Error';
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    showNotification(msg) {
        this.notificationElement.innerText = msg;
        this.notificationElement.classList.add('show');
        setTimeout(() => {
            this.clearNotification();
        }, 3000);
    }

    clearNotification() {
        this.notificationElement.classList.remove('show');
    }

    // --- History Management ---
    addToHistory(expression, result) {
        this.history.unshift({ expression, result });
        if (this.history.length > 25) this.history.pop();
        this.renderHistory();
    }

    renderHistory() {
        const list = document.getElementById('historyList');
        if (this.history.length === 0) {
            list.innerHTML = `<div class="empty-state"><span class="empty-icon">🕑</span><p>No calculations yet</p></div>`;
            return;
        }
        
        list.innerHTML = this.history.map(item => `
            <div class="history-item" onclick="calc.loadHistory('${item.result}')">
                <div class="hist-exp">${item.expression}</div>
                <div class="hist-res">= ${this.formatNumber(item.result)}</div>
            </div>
        `).join('');
    }

    loadHistory(result) {
        this.currentOperand = result.toString();
        this.shouldResetScreen = true;
        this.updateDisplay();
        // Close history panel logic handled in event listeners
    }
}

// --- Initialization ---
const prevOperand = document.getElementById('prevOperand');
const currOperand = document.getElementById('currOperand');
const notification = document.getElementById('notificationText');
const calc = new Calculator(prevOperand, currOperand, notification);

// --- Event Listeners ---

// 1. Buttons (Delegation)
document.querySelector('.calc-keypad').addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;

    createRipple(e, btn);
    playClickSound();

    const action = btn.dataset.action;
    const val = btn.dataset.val;

    if (val !== undefined) {
        calc.appendNumber(val);
    } else if (action) {
        handleAction(action);
    }
});

function handleAction(action) {
    switch (action) {
        case 'clear': calc.clear(); break;
        case 'delete': calc.delete(); break;
        case 'compute': calc.compute(); break;
        case 'sqrt': calc.sqrt(); break;
        case 'percent': calc.percentage(); break;
        case 'add': calc.chooseOperation('+'); break;
        case 'subtract': calc.chooseOperation('−'); break;
        case 'multiply': calc.chooseOperation('×'); break;
        case 'divide': calc.chooseOperation('÷'); break;
        case 'mem-clear': 
        case 'mem-recall': 
        case 'mem-add': 
        case 'mem-sub': 
            calc.memoryOperation(action);
            break;
    }
}

// 2. Keyboard Support
document.addEventListener('keydown', e => {
    if ((e.key >= 0 && e.key <= 9) || e.key === '.') calc.appendNumber(e.key);
    if (e.key === 'Enter' || e.key === '=') calc.compute();
    if (e.key === 'Backspace') calc.delete();
    if (e.key === 'Escape') calc.clear();
    if (e.key === '+') calc.chooseOperation('+');
    if (e.key === '-') calc.chooseOperation('−');
    if (e.key === '*') calc.chooseOperation('×');
    if (e.key === '/') { e.preventDefault(); calc.chooseOperation('÷'); }
});

// 3. Time Machine Hover Logic (Full Screen Overlay)
const historyTrigger = document.getElementById('historyTrigger');
const historyOverlay = document.getElementById('historyOverlay');

// Show on Hover
historyTrigger.addEventListener('mouseenter', () => {
    historyOverlay.classList.add('active');
});

// Hide when Mouse Leaves the Overlay
historyOverlay.addEventListener('mouseleave', () => {
    historyOverlay.classList.remove('active');
});

document.getElementById('clearHistoryBtn').addEventListener('click', () => {
    calc.history = [];
    calc.renderHistory();
});

// 4. Theme Toggle
document.getElementById('themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
});

// --- Utilities ---
function createRipple(event, button) {
    const circle = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;
    
    // Calculate click position relative to button
    const rect = button.getBoundingClientRect();
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - rect.left - radius}px`;
    circle.style.top = `${event.clientY - rect.top - radius}px`;
    circle.classList.add('ripple');
    
    const ripple = button.getElementsByClassName('ripple')[0];
    if (ripple) {
        ripple.remove();
    }
    
    button.appendChild(circle);
}

// Simple Audio Context for clicks
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playClickSound() {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.frequency.value = 600; // High pitch blip
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.1);
}