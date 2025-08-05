// UI System - Handles all user interface interactions and updates

class UISystem {
    static init() {
        this.setupEventDelegation();
        this.setupModalHandlers();
        this.setupTooltips();
    }
    
    static setupEventDelegation() {
        // Frog selection with visual feedback
        document.addEventListener('click', (e) => {
            if (e.target.closest('.frog-card')) {
                const frogCard = e.target.closest('.frog-card');
                this.handleFrogSelection(frogCard);
            }
        });
        
        // Egg slot interactions
        document.addEventListener('click', (e) => {
            if (e.target.closest('.egg-slot.occupied')) {
                const eggSlot = e.target.closest('.egg-slot');
                this.showEggDetails(eggSlot);
            }
        });
        
        // Hole drop zone
        this.setupHoleDropZone();
        
        // Soup pot drop zone
        this.setupSoupDropZone();
    }
    
    static handleFrogSelection(frogCard) {
        const frogId = frogCard.dataset.frogId;
        if (!frogId) return;
        
        // Add selection animation
        frogCard.classList.add('selecting');
        setTimeout(() => {
            frogCard.classList.remove('selecting');
            game.selectFrog(frogId);
        }, 150);
    }
    
    static setupHoleDropZone() {
        const hole = document.getElementById('the-hole');
        
        hole.addEventListener('dragover', (e) => {
            e.preventDefault();
            hole.classList.add('active');
        });
        
        hole.addEventListener('dragleave', () => {
            hole.classList.remove('active');
        });
        
        hole.addEventListener('drop', (e) => {
            e.preventDefault();
            hole.classList.remove('active');
            
            // Handle frog sacrifice
            if (game.selectedFrogs.length > 0) {
                this.showSacrificeConfirmation();
            }
        });
        
        // Click to sacrifice
        hole.addEventListener('click', () => {
            if (game.selectedFrogs.length > 0) {
                this.showSacrificeConfirmation();
            } else {
                this.showNotification("Select frogs to sacrifice!", "warning");
            }
        });
    }
    
    static setupSoupDropZone() {
        const soupPot = document.getElementById('soup-pot');
        
        soupPot.addEventListener('dragover', (e) => {
            e.preventDefault();
            soupPot.classList.add('active');
        });
        
        soupPot.addEventListener('dragleave', () => {
            soupPot.classList.remove('active');
        });
        
        soupPot.addEventListener('drop', (e) => {
            e.preventDefault();
            soupPot.classList.remove('active');
            
            if (game.selectedFrogs.length > 0) {
                game.addSelectedFrogsToSoup();
            }
        });
    }
    
    static showSacrificeConfirmation() {
        const selectedFrogs = game.selectedFrogs.map(id => 
            game.frogs.find(f => f.id === id)
        );
        
        const modal = this.createModal('Sacrifice Confirmation', `
            <div class="sacrifice-warning">
                <h3>⚠️ Sacrifice to The Hole</h3>
                <p>Are you sure you want to sacrifice these frogs?</p>
                <div class="sacrifice-list">
                    ${selectedFrogs.map(frog => `
                        <div class="sacrifice-item">
                            <span class="frog-emoji">${frog.getEmoji()}</span>
                            <span class="frog-name">${frog.name}</span>
                            <span class="frog-rarity">(${frog.rarity})</span>
                        </div>
                    `).join('')}
                </div>
                <p class="warning-text">This action cannot be undone, but The Hole may reward you...</p>
                <div class="modal-buttons">
                    <button class="btn danger" id="confirm-sacrifice">Sacrifice</button>
                    <button class="btn secondary" id="cancel-sacrifice">Cancel</button>
                </div>
            </div>
        `);
        
        document.getElementById('confirm-sacrifice').addEventListener('click', () => {
            game.sacrificeSelectedFrogs();
            this.closeModal(modal);
        });
        
        document.getElementById('cancel-sacrifice').addEventListener('click', () => {
            this.closeModal(modal);
        });
    }
    
    static showEggDetails(eggSlot) {
        const eggIndex = Array.from(eggSlot.parentNode.children).indexOf(eggSlot);
        const egg = game.eggs[eggIndex];
        
        if (!egg) return;
        
        const timeRemaining = Math.max(0, egg.hatchTime - (Date.now() - egg.createdAt));
        const timeDisplay = timeRemaining > 0 ? 
            this.formatTime(timeRemaining) : 'Ready to hatch!';
        
        const modal = this.createModal('Egg Details', `
            <div class="egg-details">
                <div class="egg-display">
                    <div class="egg-emoji">${egg.getEmoji()}</div>
                    <h3>${egg.type.charAt(0).toUpperCase() + egg.type.slice(1)} Egg</h3>
                </div>
                <div class="egg-info">
                    <p><strong>Hatch Time:</strong> ${timeDisplay}</p>
                    <p><strong>Mutation Chance:</strong> ${Math.round(egg.mutationProbability * 100)}%</p>
                    ${egg.isCursed ? '<p class="cursed">⚠️ This egg is cursed!</p>' : ''}
                    ${egg.isUnstable ? '<p class="unstable">⚡ Unstable breeding detected!</p>' : ''}
                    ${egg.themeBias ? `<p><strong>Theme:</strong> ${egg.themeBias}</p>` : ''}
                </div>
                ${timeRemaining <= 0 ? 
                    '<button class="btn primary" id="hatch-now">Hatch Now!</button>' : 
                    '<p class="patience">Be patient... good things come to those who wait.</p>'
                }
            </div>
        `);
        
        if (timeRemaining <= 0) {
            document.getElementById('hatch-now').addEventListener('click', () => {
                game.hatchEgg(eggIndex);
                this.closeModal(modal);
            });
        }
    }
    
    static showFrogDetails(frog) {
        const modal = this.createModal(`${frog.name} Details`, `
            <div class="frog-details-full">
                <div class="frog-header">
                    <div class="frog-emoji">${frog.getEmoji()}</div>
                    <div class="frog-info">
                        <h3>${frog.name}</h3>
                        <p class="frog-set">${frog.set}</p>
                        <p class="frog-rarity">${frog.rarity.charAt(0).toUpperCase() + frog.rarity.slice(1)}</p>
                    </div>
                </div>
                
                <div class="frog-stats">
                    <div class="stat">
                        <span class="stat-label">Generation:</span>
                        <span class="stat-value">${frog.generation}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Weirdness:</span>
                        <span class="stat-value">${frog.weirdnessScore.toFixed(1)}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Battle Power:</span>
                        <span class="stat-value">${frog.getBattlePower()}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Battles Won:</span>
                        <span class="stat-value">${frog.battlesWon}</span>
                    </div>
                </div>
                
                <div class="mutations-display">
                    <h4>Mutations</h4>
                    ${Object.entries(frog.mutations).map(([type, mutation]) => `
                        <div class="mutation-item ${MutationSystem.isRareMutation(mutation) ? 'rare' : ''}">
                            <span class="mutation-type">${type.charAt(0).toUpperCase() + type.slice(1)}:</span>
                            <span class="mutation-value">${mutation}</span>
                            <div class="mutation-description">${MutationSystem.getMutationDescription(mutation)}</div>
                        </div>
                    `).join('')}
                </div>
                
                ${frog.traits.length > 0 ? `
                    <div class="traits-display">
                        <h4>Special Traits</h4>
                        <div class="traits-list">
                            ${frog.traits.map(trait => `<span class="trait-tag">${trait}</span>`).join('')}
                        </div>
                    </div>
                ` : ''}
                
                ${frog.isEcho ? '<div class="special-status echo">👻 Echo Frog</div>' : ''}
                ${frog.isPossessed ? '<div class="special-status possessed">😈 Possessed</div>' : ''}
                
                <div class="frog-description">
                    <p>${frog.getDescription()}</p>
                </div>
            </div>
        `);
    }
    
    static createModal(title, content) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <span class="close">&times;</span>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        modal.classList.add('show');
        
        modal.querySelector('.close').addEventListener('click', () => {
            this.closeModal(modal);
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal(modal);
            }
        });
        
        return modal;
    }
    
    static closeModal(modal) {
        modal.classList.remove('show');
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        }, 300);
    }
    
    static setupTooltips() {
        // Add tooltips to various elements
        this.addTooltip('#clusterbucks', 'Currency earned from battles and achievements');
        this.addTooltip('#swamp-capacity', 'Current frogs / Maximum capacity');
        this.addTooltip('.hole', 'Sacrifice frogs here for mysterious rewards');
        this.addTooltip('.soup-pot', 'Combine frogs to create hybrid mutations');
    }
    
    static addTooltip(selector, text) {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            element.setAttribute('title', text);
            element.addEventListener('mouseenter', (e) => {
                this.showTooltip(e.target, text);
            });
            element.addEventListener('mouseleave', () => {
                this.hideTooltip();
            });
        });
    }
    
    static showTooltip(element, text) {
        if (this.tooltipElement) {
            this.hideTooltip();
        }
        
        this.tooltipElement = document.createElement('div');
        this.tooltipElement.className = 'tooltip';
        this.tooltipElement.textContent = text;
        document.body.appendChild(this.tooltipElement);
        
        const rect = element.getBoundingClientRect();
        this.tooltipElement.style.left = rect.left + (rect.width / 2) - (this.tooltipElement.offsetWidth / 2) + 'px';
        this.tooltipElement.style.top = rect.top - this.tooltipElement.offsetHeight - 5 + 'px';
        
        setTimeout(() => {
            if (this.tooltipElement) {
                this.tooltipElement.classList.add('show');
            }
        }, 100);
    }
    
    static hideTooltip() {
        if (this.tooltipElement) {
            this.tooltipElement.classList.remove('show');
            setTimeout(() => {
                if (this.tooltipElement && this.tooltipElement.parentNode) {
                    this.tooltipElement.parentNode.removeChild(this.tooltipElement);
                }
                this.tooltipElement = null;
            }, 200);
        }
    }
    
    static showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        const container = document.getElementById('notification-container') || this.createNotificationContainer();
        container.appendChild(notification);
        
        setTimeout(() => notification.classList.add('show'), 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, duration);
    }
    
    static createNotificationContainer() {
        const container = document.createElement('div');
        container.id = 'notification-container';
        container.className = 'notification-container';
        document.body.appendChild(container);
        return container;
    }
    
    static formatTime(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        
        if (hours > 0) {
            return `${hours}h ${minutes % 60}m`;
        } else if (minutes > 0) {
            return `${minutes}m ${seconds % 60}s`;
        } else {
            return `${seconds}s`;
        }
    }
    
    static updateResourceDisplay(clusterbucks, swampCapacity, maxCapacity) {
        document.getElementById('clusterbucks').textContent = clusterbucks;
        document.getElementById('swamp-capacity').textContent = `${swampCapacity}/${maxCapacity}`;
        
        // Add visual feedback for full capacity
        const capacityElement = document.getElementById('swamp-capacity');
        if (swampCapacity >= maxCapacity) {
            capacityElement.classList.add('full');
        } else {
            capacityElement.classList.remove('full');
        }
    }
    
    static animateResourceChange(elementId, oldValue, newValue) {
        const element = document.getElementById(elementId);
        const difference = newValue - oldValue;
        
        if (difference === 0) return;
        
        element.classList.add('changing');
        
        // Show floating number
        const floatingNumber = document.createElement('div');
        floatingNumber.className = `floating-number ${difference > 0 ? 'positive' : 'negative'}`;
        floatingNumber.textContent = difference > 0 ? `+${difference}` : difference;
        
        const rect = element.getBoundingClientRect();
        floatingNumber.style.left = rect.right + 10 + 'px';
        floatingNumber.style.top = rect.top + 'px';
        
        document.body.appendChild(floatingNumber);
        
        setTimeout(() => {
            floatingNumber.classList.add('animate');
            element.classList.remove('changing');
        }, 100);
        
        setTimeout(() => {
            if (floatingNumber.parentNode) {
                floatingNumber.parentNode.removeChild(floatingNumber);
            }
        }, 1000);
    }
    
    static addSparkleEffect(element) {
        element.classList.add('sparkle');
        setTimeout(() => {
            element.classList.remove('sparkle');
        }, 2000);
    }
    
    static addShakeEffect(element) {
        element.classList.add('shake');
        setTimeout(() => {
            element.classList.remove('shake');
        }, 500);
    }
}

// Initialize UI system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    UISystem.init();
});
