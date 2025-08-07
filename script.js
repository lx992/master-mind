class MastermindGame {
    constructor() {
        this.colors = ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'teal'];
        this.colorMap = {
            'red': '#dc3545',
            'blue': '#0d6efd',
            'green': '#198754',
            'yellow': '#ffc107',
            'purple': '#6f42c1',
            'orange': '#fd7e14',
            'pink': '#e83e8c',
            'teal': '#20c997'
        };
        this.secretCode = [];
        this.currentRow = 0;
        this.maxAttempts = 10;
        this.attempts = 0;
        this.gameStartTime = null;
        this.timerInterval = null;
        this.selectedColor = null;
        this.gameActive = false;
        
        this.initializeGame();
        this.setupEventListeners();
    }

    initializeGame() {
        this.generateSecretCode();
        this.createGuessRows();
        this.updateStats();
        this.startTimer();
        this.gameActive = true;
        this.showToast('بازی جدید شروع شد! کد مخفی را حدس بزنید.', 'success');
    }

    generateSecretCode() {
        this.secretCode = [];
        for (let i = 0; i < 4; i++) {
            const randomColor = this.colors[Math.floor(Math.random() * this.colors.length)];
            this.secretCode.push(randomColor);
        }
        console.log('Secret code:', this.secretCode); // For debugging
    }

    createGuessRows() {
        const container = document.getElementById('guessesContainer');
        container.innerHTML = '';
        
        for (let i = 0; i < this.maxAttempts; i++) {
            const row = document.createElement('div');
            row.className = `guess-row ${i === 0 ? 'active' : ''}`;
            row.dataset.row = i;
            
            row.innerHTML = `
                <div class="guess-pegs">
                    <div class="guess-peg" data-position="0"></div>
                    <div class="guess-peg" data-position="1"></div>
                    <div class="guess-peg" data-position="2"></div>
                    <div class="guess-peg" data-position="3"></div>
                </div>
                <div class="feedback-pegs">
                    <div class="feedback-peg"></div>
                    <div class="feedback-peg"></div>
                    <div class="feedback-peg"></div>
                    <div class="feedback-peg"></div>
                </div>
            `;
            
            container.appendChild(row);
        }
    }

    setupEventListeners() {
        // Color palette selection
        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', (e) => {
                this.selectColor(e.target.dataset.color);
            });
        });

        // Guess peg clicks
        document.getElementById('guessesContainer').addEventListener('click', (e) => {
            if (e.target.classList.contains('guess-peg') && this.selectedColor) {
                this.fillPeg(e.target);
            }
        });

        // Control buttons
        document.getElementById('checkBtn').addEventListener('click', () => {
            this.checkGuess();
        });

        document.getElementById('clearBtn').addEventListener('click', () => {
            this.clearCurrentRow();
        });

        document.getElementById('newGameBtn').addEventListener('click', () => {
            this.confirmNewGame();
        });

        document.getElementById('showSecretBtn').addEventListener('click', () => {
            this.toggleSecretCode();
        });

        document.getElementById('playAgainBtn').addEventListener('click', () => {
            this.newGame();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.checkGuess();
            } else if (e.key === 'Escape') {
                this.clearCurrentRow();
            }
        });
    }

    selectColor(color) {
        this.selectedColor = color;
        
        // Update visual selection
        document.querySelectorAll('.color-option').forEach(option => {
            option.classList.remove('selected');
        });
        document.querySelector(`[data-color="${color}"]`).classList.add('selected');
        
        this.showToast(`رنگ ${this.getColorName(color)} انتخاب شد`, 'info');
    }

    getColorName(color) {
        const names = {
            'red': 'قرمز',
            'blue': 'آبی',
            'green': 'سبز',
            'yellow': 'زرد',
            'purple': 'بنفش',
            'orange': 'نارنجی',
            'pink': 'صورتی',
            'teal': 'فیروزه‌ای'
        };
        return names[color] || color;
    }

    fillPeg(peg) {
        if (!this.selectedColor || peg.classList.contains('filled')) return;
        
        peg.style.backgroundColor = this.colorMap[this.selectedColor];
        peg.classList.add('filled');
        peg.dataset.color = this.selectedColor;
        peg.classList.add('bounce');
        
        setTimeout(() => {
            peg.classList.remove('bounce');
        }, 600);
        
        this.updateCheckButton();
    }

    updateCheckButton() {
        const currentRow = document.querySelector('.guess-row.active');
        const filledPegs = currentRow.querySelectorAll('.guess-peg.filled');
        const checkBtn = document.getElementById('checkBtn');
        
        checkBtn.disabled = filledPegs.length !== 4;
    }

    checkGuess() {
        const currentRow = document.querySelector('.guess-row.active');
        const filledPegs = currentRow.querySelectorAll('.guess-peg.filled');
        
        if (filledPegs.length !== 4) {
            this.showToast('لطفاً تمام 4 رنگ را انتخاب کنید', 'warning');
            return;
        }

        const guess = Array.from(filledPegs).map(peg => peg.dataset.color);
        const feedback = this.evaluateGuess(guess);
        
        this.displayFeedback(currentRow, feedback);
        this.attempts++;
        this.updateStats();
        
        if (feedback.correct === 4) {
            this.gameWon();
        } else if (this.attempts >= this.maxAttempts) {
            this.gameLost();
        } else {
            this.moveToNextRow();
        }
    }

    evaluateGuess(guess) {
        let correct = 0;
        let partial = 0;
        const secretCopy = [...this.secretCode];
        const guessCopy = [...guess];
        
        // Check for correct positions
        for (let i = 0; i < 4; i++) {
            if (guessCopy[i] === secretCopy[i]) {
                correct++;
                secretCopy[i] = null;
                guessCopy[i] = null;
            }
        }
        
        // Check for partial matches
        for (let i = 0; i < 4; i++) {
            if (guessCopy[i] !== null) {
                const index = secretCopy.indexOf(guessCopy[i]);
                if (index !== -1) {
                    partial++;
                    secretCopy[index] = null;
                }
            }
        }
        
        return { correct, partial, incorrect: 4 - correct - partial };
    }

    displayFeedback(row, feedback) {
        const feedbackPegs = row.querySelectorAll('.feedback-peg');
        let pegIndex = 0;
        
        // Add correct feedback
        for (let i = 0; i < feedback.correct; i++) {
            feedbackPegs[pegIndex].classList.add('correct');
            pegIndex++;
        }
        
        // Add partial feedback
        for (let i = 0; i < feedback.partial; i++) {
            feedbackPegs[pegIndex].classList.add('partial');
            pegIndex++;
        }
        
        // Add incorrect feedback
        for (let i = 0; i < feedback.incorrect; i++) {
            feedbackPegs[pegIndex].classList.add('incorrect');
            pegIndex++;
        }
    }

    moveToNextRow() {
        const currentRow = document.querySelector('.guess-row.active');
        currentRow.classList.remove('active');
        
        const nextRow = document.querySelector(`[data-row="${this.currentRow + 1}"]`);
        if (nextRow) {
            nextRow.classList.add('active');
            this.currentRow++;
        }
        
        this.showToast(`تلاش ${this.attempts} از ${this.maxAttempts}`, 'info');
    }

    clearCurrentRow() {
        const currentRow = document.querySelector('.guess-row.active');
        const pegs = currentRow.querySelectorAll('.guess-peg');
        
        pegs.forEach(peg => {
            peg.style.backgroundColor = '';
            peg.classList.remove('filled');
            delete peg.dataset.color;
        });
        
        const feedbackPegs = currentRow.querySelectorAll('.feedback-peg');
        feedbackPegs.forEach(peg => {
            peg.classList.remove('correct', 'partial', 'incorrect');
        });
        
        this.updateCheckButton();
        this.showToast('ردیف فعلی پاک شد', 'info');
    }

    gameWon() {
        this.stopTimer();
        this.gameActive = false;
        
        const timeElapsed = this.getTimeElapsed();
        
        Swal.fire({
            title: '🎉 تبریک!',
            text: `شما کد مخفی را در ${this.attempts} تلاش و ${timeElapsed} حدس زدید!`,
            icon: 'success',
            confirmButtonText: 'بازی دوباره',
            showCancelButton: true,
            cancelButtonText: 'خروج',
            customClass: {
                popup: 'swal2-rtl'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                this.newGame();
            }
        });
        
        this.showToast('🎉 شما برنده شدید!', 'success');
    }

    gameLost() {
        this.stopTimer();
        this.gameActive = false;
        
        const timeElapsed = this.getTimeElapsed();
        
        Swal.fire({
            title: '😔 متأسفانه باختید',
            text: `کد مخفی: ${this.secretCode.map(color => this.getColorName(color)).join(' - ')}`,
            icon: 'error',
            confirmButtonText: 'بازی دوباره',
            showCancelButton: true,
            cancelButtonText: 'خروج',
            customClass: {
                popup: 'swal2-rtl'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                this.newGame();
            }
        });
        
        this.showToast('😔 متأسفانه باختید', 'error');
    }

    confirmNewGame() {
        if (!this.gameActive) {
            this.newGame();
            return;
        }
        
        Swal.fire({
            title: 'بازی جدید',
            text: 'آیا مطمئن هستید که می‌خواهید بازی جدیدی شروع کنید؟',
            icon: 'question',
            confirmButtonText: 'بله',
            cancelButtonText: 'خیر',
            showCancelButton: true,
            customClass: {
                popup: 'swal2-rtl'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                this.newGame();
            }
        });
    }

    newGame() {
        this.resetGame();
        this.initializeGame();
    }

    resetGame() {
        this.secretCode = [];
        this.currentRow = 0;
        this.attempts = 0;
        this.selectedColor = null;
        this.gameActive = false;
        
        this.stopTimer();
        this.createGuessRows();
        this.updateStats();
        
        // Reset color selection
        document.querySelectorAll('.color-option').forEach(option => {
            option.classList.remove('selected');
        });
        
        // Hide secret code
        this.hideSecretCode();
    }

    toggleSecretCode() {
        const secretPegs = document.querySelectorAll('#secretCode .code-peg');
        const showBtn = document.getElementById('showSecretBtn');
        
        if (secretPegs[0].classList.contains('hidden')) {
            this.revealSecretCode();
            showBtn.innerHTML = '<i class="fas fa-eye-slash me-1"></i>مخفی کردن کد';
        } else {
            this.hideSecretCode();
            showBtn.innerHTML = '<i class="fas fa-eye me-1"></i>نمایش کد';
        }
    }

    revealSecretCode() {
        const secretPegs = document.querySelectorAll('#secretCode .code-peg');
        secretPegs.forEach((peg, index) => {
            peg.style.backgroundColor = this.colorMap[this.secretCode[index]];
            peg.classList.remove('hidden');
            peg.classList.add('revealed');
        });
    }

    hideSecretCode() {
        const secretPegs = document.querySelectorAll('#secretCode .code-peg');
        secretPegs.forEach(peg => {
            peg.style.backgroundColor = '';
            peg.classList.add('hidden');
            peg.classList.remove('revealed');
        });
        
        const showBtn = document.getElementById('showSecretBtn');
        showBtn.innerHTML = '<i class="fas fa-eye me-1"></i>نمایش کد';
    }

    startTimer() {
        this.gameStartTime = Date.now();
        this.timerInterval = setInterval(() => {
            this.updateTimer();
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    updateTimer() {
        const timeElapsed = this.getTimeElapsed();
        document.getElementById('timer').textContent = timeElapsed;
    }

    getTimeElapsed() {
        if (!this.gameStartTime) return '00:00';
        
        const elapsed = Math.floor((Date.now() - this.gameStartTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    updateStats() {
        document.getElementById('attempts').textContent = this.attempts;
    }

    showToast(message, type = 'info') {
        const backgroundColor = {
            'success': '#198754',
            'error': '#dc3545',
            'warning': '#ffc107',
            'info': '#0d6efd'
        }[type] || '#0d6efd';
        
        Toastify({
            text: message,
            duration: 3000,
            gravity: "top",
            position: "center",
            backgroundColor: backgroundColor,
            stopOnFocus: true,
            className: "toast-rtl"
        }).showToast();
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MastermindGame();
}); 