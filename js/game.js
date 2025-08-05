// FrogSwamp Game - Core Game Logic

class FrogSwampGame {
    constructor() {
        this.clusterbucks = 100; // Starting currency
        this.frogs = [];
        this.eggs = [];
        this.charms = [];
        this.maxSwampCapacity = 10;
        this.selectedFrogs = [];
        this.soupIngredients = [];
        this.battleQueue = [];
        
        // Game statistics
        this.stats = {
            frogsHatched: 0,
            frogsBreded: 0,
            frogsSacrificed: 0,
            soupsMade: 0,
            battlesWon: 0,
            setsCompleted: 0
        };
        
        this.init();
    }
    
    init() {
        console.log("Initializing game systems...");
        this.loadGameState();
        console.log("Game state loaded");
        this.setupEventListeners();
        console.log("Event listeners set up");
        this.updateUI();
        console.log("UI updated");
        this.startGameLoop();
        console.log("Game loop started");
        this.logMessage("Welcome to FrogSwamp! 🐸", "success");
        
        // Give player a starter frog
        if (this.frogs.length === 0) {
            console.log("Adding starter frog...");
            this.addStarterFrog();
        }
        console.log("Game initialization complete!");
    }
    
    addStarterFrog() {
        const starterFrog = new Frog({
            id: this.generateId(),
            name: "Swampy",
            set: "Common Bog",
            generation: 1,
            mutations: {
                head: "basic",
                legs: "webbed",
                back: "smooth",
                skinType: "slimy",
                croakSound: "ribbit"
            },
            rarity: "common",
            weirdnessScore: 1
        });
        
        this.frogs.push(starterFrog);
        this.logMessage("🎉 Welcome gift: Swampy the Bog Frog!", "success");
    }
    
    setupEventListeners() {
        // Egg buying
        document.getElementById('buy-egg-btn').addEventListener('click', () => {
            this.buyEgg();
        });
        
        // Breeding
        document.getElementById('breed-btn').addEventListener('click', () => {
            this.openBreedingModal();
        });
        
        // Sacrifice
        document.getElementById('sacrifice-btn').addEventListener('click', () => {
            this.sacrificeSelectedFrogs();
        });
        
        // Soup making
        document.getElementById('soup-btn').addEventListener('click', () => {
            this.addSelectedFrogsToSoup();
        });
        
        document.getElementById('cook-soup-btn').addEventListener('click', () => {
            this.cookSoup();
        });
        
        // Battle
        document.getElementById('start-battle-btn').addEventListener('click', () => {
            this.startBattle();
        });
        
        // Modal close buttons
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.target.closest('.modal').classList.remove('show');
            });
        });
        
        // Click outside modal to close
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('show');
                }
            });
        });
    }
    
    startGameLoop() {
        setInterval(() => {
            this.updateEggs();
            this.updateBattles();
            this.saveGameState();
        }, 1000); // Update every second
    }
    
    generateId() {
        return Date.now() + Math.random().toString(36).substr(2, 9);
    }
    
    buyEgg() {
        const eggType = document.getElementById('egg-type-select').value;
        const eggCosts = {
            common: 10,
            rare: 50,
            epic: 200,
            legendary: 1000,
            exotic: 5000,
            cursed: 100
        };
        
        const cost = eggCosts[eggType];
        
        if (this.clusterbucks < cost) {
            this.logMessage("❌ Not enough Clusterbucks!", "error");
            return;
        }
        
        if (this.eggs.length >= 6) {
            this.logMessage("❌ Hatchery is full!", "error");
            return;
        }
        
        this.clusterbucks -= cost;
        
        const egg = new Egg({
            id: this.generateId(),
            type: eggType,
            hatchTime: this.getHatchTime(eggType),
            createdAt: Date.now()
        });
        
        this.eggs.push(egg);
        this.logMessage(`🥚 Bought ${eggType} egg for ${cost} Clusterbucks!`, "success");
        this.updateUI();
    }
    
    getHatchTime(eggType) {
        const hatchTimes = {
            common: 30000,      // 30 seconds
            rare: 60000,        // 1 minute
            epic: 120000,       // 2 minutes
            legendary: 300000,  // 5 minutes
            exotic: 600000,     // 10 minutes
            cursed: 45000       // 45 seconds
        };
        return hatchTimes[eggType] || 30000;
    }
    
    updateEggs() {
        const now = Date.now();
        const eggsToHatch = [];
        
        this.eggs.forEach((egg, index) => {
            const timeElapsed = now - egg.createdAt;
            if (timeElapsed >= egg.hatchTime) {
                eggsToHatch.push(index);
            }
        });
        
        eggsToHatch.reverse().forEach(index => {
            this.hatchEgg(index);
        });
        
        if (eggsToHatch.length > 0) {
            this.updateUI();
        }
    }
    
    hatchEgg(eggIndex) {
        const egg = this.eggs[eggIndex];
        let newFrog;
        
        if (egg.parentData) {
            // Bred egg - use breeding system
            newFrog = BreedingSystem.generateOffspringFromEgg(egg);
        } else {
            // Regular egg - use standard generation
            newFrog = this.generateFrogFromEgg(egg);
        }
        
        if (this.frogs.length >= this.maxSwampCapacity) {
            this.logMessage("❌ Swamp is full! Egg couldn't hatch.", "error");
            return;
        }
        
        this.frogs.push(newFrog);
        this.eggs.splice(eggIndex, 1);
        this.stats.frogsHatched++;
        
        this.logMessage(`🐣 ${newFrog.name} hatched from ${egg.type} egg!`, "success");
        
        // Check for rare mutations
        if (newFrog.rarity !== "common") {
            this.logMessage(`✨ Rare ${newFrog.rarity} mutation detected!`, "success");
        }
    }
    
    generateFrogFromEgg(egg) {
        const frogData = FrogGenerator.generateFromEgg(egg.type, this.generateId());
        return new Frog(frogData);
    }
    
    selectFrog(frogId) {
        const index = this.selectedFrogs.indexOf(frogId);
        if (index > -1) {
            this.selectedFrogs.splice(index, 1);
        } else {
            this.selectedFrogs.push(frogId);
        }
        this.updateUI();
    }
    
    openBreedingModal() {
        if (this.selectedFrogs.length !== 2) {
            this.logMessage("❌ Select exactly 2 frogs to breed!", "error");
            return;
        }
        
        const modal = document.getElementById('breeding-modal');
        const interface = document.getElementById('breeding-interface');
        
        const frog1 = this.frogs.find(f => f.id === this.selectedFrogs[0]);
        const frog2 = this.frogs.find(f => f.id === this.selectedFrogs[1]);
        
        interface.innerHTML = `
            <div class="breeding-pair">
                <div class="parent-frog">
                    <div class="frog-emoji">${frog1.getEmoji()}</div>
                    <div class="frog-name">${frog1.name}</div>
                    <div class="frog-set">${frog1.set}</div>
                </div>
                <div class="breeding-heart">💕</div>
                <div class="parent-frog">
                    <div class="frog-emoji">${frog2.getEmoji()}</div>
                    <div class="frog-name">${frog2.name}</div>
                    <div class="frog-set">${frog2.set}</div>
                </div>
            </div>
            <div class="breeding-info">
                <p>Generation: ${Math.max(frog1.generation, frog2.generation) + 1}</p>
                <p>Mutation Chance: ${this.calculateMutationChance(frog1, frog2)}%</p>
                <p>Cost: 20 Clusterbucks</p>
            </div>
            <button id="confirm-breed-btn" class="btn primary">Confirm Breeding</button>
        `;
        
        document.getElementById('confirm-breed-btn').addEventListener('click', () => {
            this.breedFrogs(frog1, frog2);
            modal.classList.remove('show');
        });
        
        modal.classList.add('show');
    }
    
    calculateMutationChance(frog1, frog2) {
        const baseChance = 20;
        const generationBonus = Math.max(frog1.generation, frog2.generation) * 5;
        const rarityBonus = (frog1.getRarityValue() + frog2.getRarityValue()) * 2;
        return Math.min(baseChance + generationBonus + rarityBonus, 95);
    }
    
    breedFrogs(frog1, frog2) {
        if (this.clusterbucks < 20) {
            this.logMessage("❌ Not enough Clusterbucks for breeding!", "error");
            return;
        }
        
        if (this.eggs.length >= 6) {
            this.logMessage("❌ Hatchery is full!", "error");
            return;
        }
        
        this.clusterbucks -= 20;
        
        const breedingResult = BreedingSystem.breedFrogs(frog1, frog2, this.generateId());
        this.eggs.push(breedingResult.egg);
        this.stats.frogsBreded++;
        
        this.selectedFrogs = [];
        this.logMessage(`🧬 ${frog1.name} and ${frog2.name} created an egg!`, "success");
        
        if (breedingResult.isUnstable) {
            this.logMessage("⚠️ Unstable breeding detected! Expect chaos...", "warning");
        }
        
        this.updateUI();
    }
    
    sacrificeSelectedFrogs() {
        if (this.selectedFrogs.length === 0) {
            this.logMessage("❌ Select frogs to sacrifice!", "error");
            return;
        }
        
        const frogsToSacrifice = this.selectedFrogs.map(id => 
            this.frogs.find(f => f.id === id)
        );
        
        // Remove frogs from swamp
        this.selectedFrogs.forEach(id => {
            const index = this.frogs.findIndex(f => f.id === id);
            if (index > -1) {
                this.frogs.splice(index, 1);
            }
        });
        
        this.stats.frogsSacrificed += frogsToSacrifice.length;
        
        // Process sacrifice outcomes
        const outcomes = HoleSystem.processSacrifice(frogsToSacrifice);
        outcomes.forEach(outcome => {
            this.processHoleOutcome(outcome);
        });
        
        this.selectedFrogs = [];
        this.logMessage(`🕳️ Sacrificed ${frogsToSacrifice.length} frogs to The Hole!`, "warning");
        this.updateUI();
    }
    
    processHoleOutcome(outcome) {
        switch (outcome.type) {
            case 'cursed_egg':
                if (this.eggs.length < 6) {
                    this.eggs.push(outcome.reward);
                    this.logMessage("🥚 The Hole spat out a Cursed Egg!", "warning");
                }
                break;
            case 'echo_frog':
                if (this.frogs.length < this.maxSwampCapacity) {
                    this.frogs.push(outcome.reward);
                    this.logMessage("👻 An Echo Frog emerged from The Hole!", "warning");
                }
                break;
            case 'clusterbucks':
                this.clusterbucks += outcome.amount;
                this.logMessage(`💰 The Hole rewarded you with ${outcome.amount} Clusterbucks!`, "success");
                break;
            case 'mutation_surge':
                this.logMessage("⚡ Mutation Surge! Next breeding has 100% mutation chance!", "warning");
                // TODO: Implement mutation surge effect
                break;
        }
    }
    
    addSelectedFrogsToSoup() {
        if (this.selectedFrogs.length === 0) {
            this.logMessage("❌ Select frogs to add to soup!", "error");
            return;
        }
        
        if (this.soupIngredients.length + this.selectedFrogs.length > 5) {
            this.logMessage("❌ Soup pot can only hold 5 frogs!", "error");
            return;
        }
        
        this.selectedFrogs.forEach(id => {
            const frog = this.frogs.find(f => f.id === id);
            if (frog) {
                this.soupIngredients.push(frog);
                const index = this.frogs.findIndex(f => f.id === id);
                this.frogs.splice(index, 1);
            }
        });
        
        this.selectedFrogs = [];
        this.logMessage(`🍲 Added frogs to soup pot!`, "success");
        this.updateUI();
    }
    
    cookSoup() {
        if (this.soupIngredients.length < 3) {
            this.logMessage("❌ Need at least 3 frogs to make soup!", "error");
            return;
        }
        
        const soupResult = SoupSystem.cookSoup(this.soupIngredients, this.generateId());
        
        // Clear soup ingredients
        this.soupIngredients = [];
        this.stats.soupsMade++;
        
        // Process soup result
        if (soupResult.type === 'hybrid_frog' && this.frogs.length < this.maxSwampCapacity) {
            this.frogs.push(soupResult.result);
            this.logMessage(`🍲 Soup created ${soupResult.result.name}!`, "success");
        } else if (soupResult.type === 'cursed_egg' && this.eggs.length < 6) {
            this.eggs.push(soupResult.result);
            this.logMessage("🥚 Soup bubbled into a mysterious egg!", "warning");
        } else if (soupResult.type === 'body_part') {
            this.logMessage(`🧬 Soup created a ${soupResult.result} mutation!`, "success");
            // TODO: Store body part for future use
        }
        
        this.updateUI();
    }
    
    startBattle() {
        if (this.selectedFrogs.length === 0) {
            this.logMessage("❌ Select frogs to send into battle!", "error");
            return;
        }
        
        const battleFrogs = this.selectedFrogs.map(id => 
            this.frogs.find(f => f.id === id)
        );
        
        // Remove frogs from swamp (they're fighting)
        this.selectedFrogs.forEach(id => {
            const index = this.frogs.findIndex(f => f.id === id);
            if (index > -1) {
                this.frogs.splice(index, 1);
            }
        });
        
        const battle = BattleSystem.createBattle(battleFrogs, this.generateId());
        this.battleQueue.push(battle);
        
        this.selectedFrogs = [];
        this.logMessage(`⚔️ Sent ${battleFrogs.length} frogs into battle!`, "warning");
        this.updateUI();
    }
    
    updateBattles() {
        this.battleQueue.forEach((battle, index) => {
            if (battle.isComplete()) {
                this.processBattleResult(battle);
                this.battleQueue.splice(index, 1);
            }
        });
    }
    
    processBattleResult(battle) {
        const result = battle.getResult();
        
        if (result.victory) {
            this.stats.battlesWon++;
            this.clusterbucks += result.clusterbucksEarned;
            this.logMessage(`🏆 Victory! Earned ${result.clusterbucksEarned} Clusterbucks!`, "success");
            
            // Return winning frogs
            result.survivors.forEach(frog => {
                if (this.frogs.length < this.maxSwampCapacity) {
                    this.frogs.push(frog);
                }
            });
            
            // Add rewards
            if (result.rewardEgg && this.eggs.length < 6) {
                this.eggs.push(result.rewardEgg);
                this.logMessage("🥚 Victory reward: Special egg!", "success");
            }
        } else {
            this.logMessage("💀 Battle lost! Frogs were defeated.", "error");
        }
    }
    
    updateUI() {
        this.updateResourceDisplay();
        this.updateEggSlots();
        this.updateFrogGrid();
        this.updateSoupPot();
        this.updateBattleQueue();
        this.updateFrogSets();
    }
    
    updateResourceDisplay() {
        document.getElementById('clusterbucks').textContent = this.clusterbucks;
        document.getElementById('swamp-capacity').textContent = 
            `${this.frogs.length}/${this.maxSwampCapacity}`;
    }
    
    updateEggSlots() {
        const container = document.getElementById('egg-slots');
        container.innerHTML = '';
        
        // Show existing eggs
        this.eggs.forEach(egg => {
            const slot = document.createElement('div');
            slot.className = 'egg-slot occupied';
            
            const timeRemaining = Math.max(0, egg.hatchTime - (Date.now() - egg.createdAt));
            const timeDisplay = timeRemaining > 0 ? 
                Math.ceil(timeRemaining / 1000) + 's' : 'Ready!';
            
            slot.innerHTML = `
                <div class="egg">${egg.getEmoji()}</div>
                <div class="hatch-timer">${timeDisplay}</div>
            `;
            
            container.appendChild(slot);
        });
        
        // Show empty slots
        for (let i = this.eggs.length; i < 6; i++) {
            const slot = document.createElement('div');
            slot.className = 'egg-slot';
            slot.innerHTML = '<div style="font-size: 1.5em; color: #666;">+</div>';
            container.appendChild(slot);
        }
    }
    
    updateFrogGrid() {
        const container = document.getElementById('frog-grid');
        container.innerHTML = '';
        
        this.frogs.forEach(frog => {
            const card = document.createElement('div');
            card.className = 'frog-card';
            card.dataset.frogId = frog.id;
            if (this.selectedFrogs.includes(frog.id)) {
                card.classList.add('selected');
            }
            
            card.innerHTML = `
                <div class="frog-emoji">${frog.getEmoji()}</div>
                <div class="frog-name">${frog.name}</div>
                <div class="frog-set">${frog.set}</div>
                <div class="frog-generation">Gen ${frog.generation}</div>
                ${frog.rarity !== 'common' ? `<div class="mutation-indicator">✨</div>` : ''}
            `;
            
            card.addEventListener('click', () => {
                this.selectFrog(frog.id);
            });
            
            // Double-click to show details
            card.addEventListener('dblclick', () => {
                UISystem.showFrogDetails(frog);
            });
            
            container.appendChild(card);
        });
        
        // Update button states
        document.getElementById('breed-btn').disabled = this.selectedFrogs.length !== 2;
        document.getElementById('sacrifice-btn').disabled = this.selectedFrogs.length === 0;
        document.getElementById('soup-btn').disabled = this.selectedFrogs.length === 0;
    }
    
    updateSoupPot() {
        const container = document.getElementById('pot-contents');
        const cookBtn = document.getElementById('cook-soup-btn');
        
        if (this.soupIngredients.length === 0) {
            container.innerHTML = '<p>Add 3-5 frogs to create chaotic hybrid frogs!</p>';
            cookBtn.disabled = true;
        } else {
            container.innerHTML = `
                <p>Soup ingredients (${this.soupIngredients.length}/5):</p>
                <div class="soup-ingredients">
                    ${this.soupIngredients.map(frog => 
                        `<span class="ingredient">${frog.getEmoji()} ${frog.name}</span>`
                    ).join('')}
                </div>
            `;
            cookBtn.disabled = this.soupIngredients.length < 3;
            
            if (this.soupIngredients.length >= 3) {
                container.classList.add('bubbling');
            }
        }
    }
    
    updateBattleQueue() {
        const container = document.getElementById('battle-queue');
        
        if (this.battleQueue.length === 0) {
            container.innerHTML = '<p>No battles in progress</p>';
        } else {
            container.innerHTML = this.battleQueue.map(battle => 
                `<div class="battle-item">
                    Battle ${battle.id.substr(-4)} - ${battle.getTimeRemaining()}s
                </div>`
            ).join('');
        }
    }
    
    updateFrogSets() {
        const container = document.getElementById('sets-list');
        const sets = FrogSets.getAllSets();
        
        container.innerHTML = sets.map(set => {
            const owned = this.frogs.filter(frog => frog.set === set.name).length;
            const progress = (owned / set.requiredCount) * 100;
            
            return `
                <div class="set-item ${progress >= 100 ? 'completed' : ''}">
                    <div class="set-progress">
                        <span class="set-name">${set.name}</span>
                        <span class="set-count">${owned}/${set.requiredCount}</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.min(progress, 100)}%"></div>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    logMessage(message, type = 'info') {
        const container = document.getElementById('log-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `log-message ${type}`;
        messageDiv.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
        
        container.appendChild(messageDiv);
        container.scrollTop = container.scrollHeight;
        
        // Keep only last 50 messages
        while (container.children.length > 50) {
            container.removeChild(container.firstChild);
        }
    }
    
    saveGameState() {
        const gameState = {
            clusterbucks: this.clusterbucks,
            frogs: this.frogs.map(frog => frog.toJSON()),
            eggs: this.eggs.map(egg => egg.toJSON()),
            stats: this.stats,
            maxSwampCapacity: this.maxSwampCapacity
        };
        
        localStorage.setItem('frogswamp_save', JSON.stringify(gameState));
    }
    
    loadGameState() {
        const savedState = localStorage.getItem('frogswamp_save');
        if (savedState) {
            try {
                const state = JSON.parse(savedState);
                this.clusterbucks = state.clusterbucks || 100;
                this.stats = state.stats || this.stats;
                this.maxSwampCapacity = state.maxSwampCapacity || 10;
                
                // Restore frogs
                if (state.frogs) {
                    this.frogs = state.frogs.map(frogData => new Frog(frogData));
                }
                
                // Restore eggs
                if (state.eggs) {
                    this.eggs = state.eggs.map(eggData => new Egg(eggData));
                }
                
                this.logMessage("Game state loaded!", "success");
            } catch (error) {
                console.error("Failed to load game state:", error);
                this.logMessage("Failed to load saved game!", "error");
            }
        }
    }
}

// Initialize game when page loads
let game;
document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM loaded, initializing FrogSwamp game...");
    try {
        game = new FrogSwampGame();
        console.log("FrogSwamp game initialized successfully!");
    } catch (error) {
        console.error("Failed to initialize FrogSwamp game:", error);
        document.body.innerHTML = `
            <div style="padding: 20px; background: #8b1538; color: white; font-family: monospace;">
                <h1>🐸 FrogSwamp - Error</h1>
                <p>Failed to initialize game: ${error.message}</p>
                <p>Check the browser console for more details.</p>
            </div>
        `;
    }
});
