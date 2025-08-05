// Battle System - Handles frog-offs and combat mechanics

class BattleSystem {
    static createBattle(participantFrogs, battleId) {
        const battle = new Battle({
            id: battleId,
            participants: participantFrogs.map(frog => frog.clone()),
            startTime: Date.now(),
            duration: this.calculateBattleDuration(participantFrogs),
            battleType: this.determineBattleType(participantFrogs)
        });
        
        return battle;
    }
    
    static calculateBattleDuration(frogs) {
        // Battle duration based on frog count and power level
        const baseDuration = 30000; // 30 seconds
        const frogCountMultiplier = frogs.length * 5000; // 5 seconds per frog
        const powerMultiplier = Math.max(...frogs.map(f => f.getBattlePower())) * 1000;
        
        return baseDuration + frogCountMultiplier + powerMultiplier;
    }
    
    static determineBattleType(frogs) {
        const totalWeirdness = frogs.reduce((sum, frog) => sum + frog.weirdnessScore, 0);
        const averageGeneration = frogs.reduce((sum, frog) => sum + frog.generation, 0) / frogs.length;
        const hasSpecialFrogs = frogs.some(frog => frog.isEcho || frog.isPossessed);
        
        if (hasSpecialFrogs || totalWeirdness > 50) {
            return 'chaos_battle';
        } else if (averageGeneration > 5) {
            return 'veteran_battle';
        } else if (frogs.length === 1) {
            return 'solo_challenge';
        } else {
            return 'standard_battle';
        }
    }
}

class Battle {
    constructor(data) {
        this.id = data.id;
        this.participants = data.participants || [];
        this.startTime = data.startTime || Date.now();
        this.duration = data.duration || 30000;
        this.battleType = data.battleType || 'standard_battle';
        this.isCompleted = false;
        this.result = null;
    }
    
    isComplete() {
        if (this.isCompleted) return true;
        
        const elapsed = Date.now() - this.startTime;
        if (elapsed >= this.duration) {
            this.processBattleResult();
            return true;
        }
        
        return false;
    }
    
    getTimeRemaining() {
        const elapsed = Date.now() - this.startTime;
        return Math.max(0, Math.ceil((this.duration - elapsed) / 1000));
    }
    
    processBattleResult() {
        if (this.isCompleted) return;
        
        this.result = this.simulateBattle();
        this.isCompleted = true;
    }
    
    simulateBattle() {
        const battleStats = this.calculateBattleStats();
        const opponents = this.generateOpponents();
        
        const ourTotalPower = battleStats.totalPower;
        const enemyTotalPower = opponents.reduce((sum, enemy) => sum + enemy.power, 0);
        
        // Base victory chance calculation
        let victoryChance = 50; // 50% base
        
        // Power difference adjustment
        const powerRatio = ourTotalPower / enemyTotalPower;
        if (powerRatio > 1) {
            victoryChance += Math.min(30, (powerRatio - 1) * 20);
        } else {
            victoryChance -= Math.min(30, (1 - powerRatio) * 20);
        }
        
        // Battle type modifiers
        victoryChance += this.getBattleTypeModifier();
        
        // Special frog bonuses
        victoryChance += battleStats.specialBonuses;
        
        // Randomness factor
        victoryChance += (Math.random() - 0.5) * 20;
        
        // Clamp between 5% and 95%
        victoryChance = Math.max(5, Math.min(95, victoryChance));
        
        const victory = Math.random() * 100 < victoryChance;
        
        return this.generateBattleResult(victory, battleStats, opponents);
    }
    
    calculateBattleStats() {
        let totalPower = 0;
        let specialBonuses = 0;
        const setTypes = {};
        let echoCount = 0;
        let possessedCount = 0;
        
        this.participants.forEach(frog => {
            totalPower += frog.getBattlePower();
            
            // Set synergies
            setTypes[frog.set] = (setTypes[frog.set] || 0) + 1;
            
            // Special frog bonuses
            if (frog.isEcho) {
                echoCount++;
                specialBonuses += 5;
            }
            if (frog.isPossessed) {
                possessedCount++;
                specialBonuses += 8;
            }
            
            // Rarity bonuses
            if (frog.rarity === 'exotic') specialBonuses += 10;
            if (frog.rarity === 'eldritch') specialBonuses += 20;
        });
        
        // Set synergy bonuses
        Object.values(setTypes).forEach(count => {
            if (count >= 2) specialBonuses += count * 5;
        });
        
        return {
            totalPower,
            specialBonuses,
            setTypes,
            echoCount,
            possessedCount
        };
    }
    
    generateOpponents() {
        // Generate AI opponents based on battle type and our frog power
        const ourAveragePower = this.participants.reduce((sum, frog) => 
            sum + frog.getBattlePower(), 0) / this.participants.length;
        
        const opponents = [];
        const opponentCount = Math.floor(Math.random() * 3) + 1; // 1-3 opponents
        
        for (let i = 0; i < opponentCount; i++) {
            opponents.push(this.generateOpponent(ourAveragePower));
        }
        
        return opponents;
    }
    
    generateOpponent(basePower) {
        const powerVariation = 0.5 + Math.random(); // 50%-150% of base power
        const opponentPower = Math.floor(basePower * powerVariation);
        
        const opponentTypes = [
            'Wild Swamp Beast', 'Ancient Guardian', 'Shadow Stalker',
            'Crystal Golem', 'Toxic Sludge Monster', 'Cyber Drone',
            'Fire Salamander', 'Ice Wraith', 'Void Horror',
            'Prismatic Entity', 'Echo Phantom', 'Chaos Spawn'
        ];
        
        const name = opponentTypes[Math.floor(Math.random() * opponentTypes.length)];
        
        return {
            name: name,
            power: opponentPower,
            type: this.getOpponentType(name)
        };
    }
    
    getOpponentType(name) {
        if (name.includes('Shadow') || name.includes('Void') || name.includes('Echo')) {
            return 'supernatural';
        } else if (name.includes('Cyber') || name.includes('Drone')) {
            return 'mechanical';
        } else if (name.includes('Crystal') || name.includes('Prismatic')) {
            return 'crystalline';
        } else {
            return 'beast';
        }
    }
    
    getBattleTypeModifier() {
        switch (this.battleType) {
            case 'chaos_battle':
                return 10; // Chaos favors weird frogs
            case 'veteran_battle':
                return 5; // Experience helps
            case 'solo_challenge':
                return -5; // Harder alone
            default:
                return 0;
        }
    }
    
    generateBattleResult(victory, stats, opponents) {
        const result = {
            victory: victory,
            survivors: [],
            clusterbucksEarned: 0,
            rewardEgg: null,
            battleLog: [],
            defeatedEnemies: [],
            gainedDNA: []
        };
        
        if (victory) {
            // Calculate survivors (not all frogs may survive even in victory)
            this.participants.forEach(frog => {
                const survivalChance = 70 + (frog.getBattlePower() * 2);
                if (Math.random() * 100 < survivalChance) {
                    frog.battlesWon++;
                    result.survivors.push(frog);
                }
            });
            
            // Calculate rewards
            result.clusterbucksEarned = this.calculateClusterbucksReward(stats, opponents);
            result.rewardEgg = this.generateRewardEgg();
            result.defeatedEnemies = opponents.map(enemy => enemy.name);
            result.gainedDNA = this.generateDNARewards(opponents);
            
            result.battleLog.push("🏆 Victory achieved!");
            result.battleLog.push(`💰 Earned ${result.clusterbucksEarned} Clusterbucks`);
            if (result.rewardEgg) {
                result.battleLog.push(`🥚 Received ${result.rewardEgg.type} egg reward`);
            }
            
        } else {
            // Defeat - small chance for survivors
            this.participants.forEach(frog => {
                if (Math.random() < 0.2) { // 20% survival chance
                    result.survivors.push(frog);
                }
            });
            
            result.battleLog.push("💀 Defeat... The frogs fought bravely.");
            if (result.survivors.length > 0) {
                result.battleLog.push(`${result.survivors.length} frogs managed to escape.`);
            }
        }
        
        return result;
    }
    
    calculateClusterbucksReward(stats, opponents) {
        let baseReward = 20;
        
        // Power bonus
        baseReward += Math.floor(stats.totalPower / 2);
        
        // Battle type bonus
        switch (this.battleType) {
            case 'chaos_battle':
                baseReward *= 2;
                break;
            case 'veteran_battle':
                baseReward *= 1.5;
                break;
            case 'solo_challenge':
                baseReward *= 1.3;
                break;
        }
        
        // Opponent difficulty bonus
        const avgOpponentPower = opponents.reduce((sum, op) => sum + op.power, 0) / opponents.length;
        baseReward += Math.floor(avgOpponentPower / 3);
        
        // Random variation
        baseReward += Math.floor(Math.random() * baseReward * 0.3);
        
        return Math.floor(baseReward);
    }
    
    generateRewardEgg() {
        // 40% chance for reward egg
        if (Math.random() > 0.4) return null;
        
        let eggType = 'common';
        const rand = Math.random();
        
        if (this.battleType === 'chaos_battle') {
            if (rand < 0.1) eggType = 'cursed';
            else if (rand < 0.3) eggType = 'exotic';
            else if (rand < 0.6) eggType = 'legendary';
            else eggType = 'epic';
        } else if (this.battleType === 'veteran_battle') {
            if (rand < 0.2) eggType = 'legendary';
            else if (rand < 0.5) eggType = 'epic';
            else eggType = 'rare';
        } else {
            if (rand < 0.1) eggType = 'epic';
            else if (rand < 0.3) eggType = 'rare';
            else eggType = 'common';
        }
        
        return new Egg({
            id: 'battle_reward_' + Date.now(),
            type: eggType,
            hatchTime: this.getHatchTimeForEggType(eggType),
            createdAt: Date.now(),
            themeBias: 'battle_hardened'
        });
    }
    
    getHatchTimeForEggType(eggType) {
        const times = {
            common: 30000,
            rare: 60000,
            epic: 120000,
            legendary: 300000,
            exotic: 600000,
            cursed: 75000
        };
        return times[eggType] || 30000;
    }
    
    generateDNARewards(opponents) {
        const dnaRewards = [];
        
        opponents.forEach(opponent => {
            if (Math.random() < 0.3) { // 30% chance per defeated enemy
                const dnaType = this.getDNATypeFromOpponent(opponent);
                dnaRewards.push({
                    type: dnaType,
                    source: opponent.name,
                    uses: Math.floor(Math.random() * 3) + 1
                });
            }
        });
        
        return dnaRewards;
    }
    
    getDNATypeFromOpponent(opponent) {
        const dnaTypes = {
            'supernatural': ['echo_essence', 'shadow_fragment', 'void_particle'],
            'mechanical': ['cyber_core', 'neural_chip', 'quantum_processor'],
            'crystalline': ['crystal_shard', 'prismatic_core', 'light_refractor'],
            'beast': ['wild_instinct', 'primal_fury', 'natural_armor']
        };
        
        const typeArray = dnaTypes[opponent.type] || dnaTypes.beast;
        return typeArray[Math.floor(Math.random() * typeArray.length)];
    }
    
    getResult() {
        return this.result;
    }
}

// Hole System - Handles sacrifice mechanics and cursed events
class HoleSystem {
    static processSacrifice(sacrificedFrogs) {
        const outcomes = [];
        
        sacrificedFrogs.forEach(frog => {
            const outcome = this.determineSacrificeOutcome(frog);
            outcomes.push(outcome);
        });
        
        // Chance for collective outcome if multiple frogs
        if (sacrificedFrogs.length >= 3) {
            const collectiveOutcome = this.processCollectiveSacrifice(sacrificedFrogs);
            if (collectiveOutcome) {
                outcomes.push(collectiveOutcome);
            }
        }
        
        return outcomes;
    }
    
    static determineSacrificeOutcome(frog) {
        const outcomeWeights = [
            { type: 'cursed_egg', weight: 25 },
            { type: 'echo_frog', weight: 20 },
            { type: 'clusterbucks', weight: 30 },
            { type: 'mutation_surge', weight: 15 },
            { type: 'nothing', weight: 10 }
        ];
        
        // Adjust weights based on frog properties
        if (frog.rarity === 'exotic' || frog.rarity === 'eldritch') {
            outcomeWeights[0].weight += 20; // More likely cursed egg
            outcomeWeights[1].weight += 15; // More likely echo frog
        }
        
        if (frog.isEcho) {
            outcomeWeights[1].weight += 30; // Echo creates echo
            outcomeWeights[3].weight += 20; // More mutation surge
        }
        
        if (frog.isPossessed) {
            outcomeWeights[0].weight += 25; // Cursed outcomes
            outcomeWeights[2].weight -= 10; // Less clusterbucks
        }
        
        const selectedOutcome = this.weightedChoice(outcomeWeights);
        return this.generateOutcome(selectedOutcome.type, frog);
    }
    
    static generateOutcome(type, frog) {
        switch (type) {
            case 'cursed_egg':
                return {
                    type: 'cursed_egg',
                    reward: new Egg({
                        id: 'hole_cursed_' + Date.now(),
                        type: 'cursed',
                        hatchTime: 60000,
                        createdAt: Date.now(),
                        isCursed: true,
                        mutationProbability: 0.9,
                        sourceData: frog.toJSON()
                    })
                };
                
            case 'echo_frog':
                return {
                    type: 'echo_frog',
                    reward: this.createEchoFrog(frog)
                };
                
            case 'clusterbucks':
                const amount = Math.floor(frog.getBattlePower() * 5 + Math.random() * 50);
                return {
                    type: 'clusterbucks',
                    amount: amount
                };
                
            case 'mutation_surge':
                return {
                    type: 'mutation_surge',
                    intensity: Math.floor(frog.weirdnessScore / 10) + 1
                };
                
            default:
                return {
                    type: 'nothing',
                    message: 'The Hole consumed the frog without a trace...'
                };
        }
    }
    
    static createEchoFrog(originalFrog) {
        const echoFrog = originalFrog.clone();
        echoFrog.id = 'echo_' + Date.now();
        echoFrog.name = 'Echo ' + originalFrog.name;
        echoFrog.isEcho = true;
        echoFrog.weirdnessScore += 5;
        echoFrog.rarity = this.upgradeRarity(originalFrog.rarity);
        
        // Apply echo mutations
        Object.keys(echoFrog.mutations).forEach(type => {
            const originalMutation = echoFrog.mutations[type];
            echoFrog.mutations[type] = MutationSystem.createEchoMutation(originalMutation);
        });
        
        echoFrog.addTrait('echoed_from_hole');
        
        return echoFrog;
    }
    
    static processCollectiveSacrifice(frogs) {
        const totalWeirdness = frogs.reduce((sum, frog) => sum + frog.weirdnessScore, 0);
        const totalRarityValue = frogs.reduce((sum, frog) => sum + frog.getRarityValue(), 0);
        
        // Special collective outcomes
        if (totalWeirdness > 50 && frogs.length >= 5) {
            return {
                type: 'void_rift',
                reward: this.createVoidFrog(frogs)
            };
        }
        
        if (totalRarityValue > 15) {
            return {
                type: 'possessed_emergence',
                reward: this.createPossessedFrog(frogs)
            };
        }
        
        if (frogs.every(frog => frog.set === frogs[0].set) && frogs.length >= 3) {
            return {
                type: 'set_ascension',
                reward: this.createAscendedFrog(frogs)
            };
        }
        
        return null;
    }
    
    static createVoidFrog(frogs) {
        const voidFrog = new Frog({
            id: 'void_spawn_' + Date.now(),
            name: 'Void Spawn',
            set: 'Void Walker',
            generation: Math.max(...frogs.map(f => f.generation)) + 1,
            mutations: {
                head: 'void',
                legs: 'phase',
                back: 'void',
                skinType: 'void',
                croakSound: 'dimensional'
            },
            rarity: 'eldritch',
            weirdnessScore: frogs.reduce((sum, f) => sum + f.weirdnessScore, 0),
            traits: ['void_born', 'reality_touched']
        });
        
        return voidFrog;
    }
    
    static createPossessedFrog(frogs) {
        const baseFrog = frogs[Math.floor(Math.random() * frogs.length)];
        const possessedFrog = baseFrog.clone();
        
        possessedFrog.id = 'possessed_' + Date.now();
        possessedFrog.name = 'Possessed ' + baseFrog.name;
        possessedFrog.isPossessed = true;
        possessedFrog.rarity = this.upgradeRarity(possessedFrog.rarity);
        possessedFrog.weirdnessScore += 10;
        
        // Apply possessed mutations
        Object.keys(possessedFrog.mutations).forEach(type => {
            possessedFrog.mutations[type] = MutationSystem.createPossessedMutation(
                possessedFrog.mutations[type]
            );
        });
        
        possessedFrog.addTrait('hole_possessed');
        
        return possessedFrog;
    }
    
    static createAscendedFrog(frogs) {
        const setName = frogs[0].set;
        const ascendedFrog = new Frog({
            id: 'ascended_' + Date.now(),
            name: 'Ascended ' + setName,
            set: setName,
            generation: Math.max(...frogs.map(f => f.generation)) + 2,
            mutations: this.combineSetMutations(frogs),
            rarity: 'eldritch',
            weirdnessScore: frogs.reduce((sum, f) => sum + f.weirdnessScore, 0) / frogs.length + 15,
            traits: ['set_ascended', 'hole_blessed']
        });
        
        return ascendedFrog;
    }
    
    static combineSetMutations(frogs) {
        const mutations = { head: 'basic', legs: 'webbed', back: 'smooth', skinType: 'slimy', croakSound: 'ribbit' };
        
        Object.keys(mutations).forEach(type => {
            const frogMutations = frogs.map(frog => frog.mutations[type]);
            const rareMutations = frogMutations.filter(m => MutationSystem.isRareMutation(m));
            
            if (rareMutations.length > 0) {
                mutations[type] = rareMutations[0]; // Take the first rare mutation
            } else {
                mutations[type] = frogMutations[0]; // Take any mutation
            }
        });
        
        return mutations;
    }
    
    static upgradeRarity(currentRarity) {
        const rarityOrder = ['common', 'rare', 'epic', 'legendary', 'exotic', 'eldritch'];
        const currentIndex = rarityOrder.indexOf(currentRarity);
        const nextIndex = Math.min(currentIndex + 1, rarityOrder.length - 1);
        return rarityOrder[nextIndex];
    }
    
    static weightedChoice(choices) {
        const totalWeight = choices.reduce((sum, choice) => sum + choice.weight, 0);
        let random = Math.random() * totalWeight;
        
        for (const choice of choices) {
            random -= choice.weight;
            if (random <= 0) {
                return choice;
            }
        }
        
        return choices[choices.length - 1]; // Fallback
    }
}
