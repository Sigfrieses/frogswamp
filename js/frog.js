// Frog Class - Represents individual frogs with mutations and traits

class Frog {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.set = data.set;
        this.generation = data.generation || 1;
        this.mutations = data.mutations || {};
        this.rarity = data.rarity || 'common';
        this.weirdnessScore = data.weirdnessScore || 1;
        this.battlesWon = data.battlesWon || 0;
        this.isEcho = data.isEcho || false;
        this.isPossessed = data.isPossessed || false;
        this.createdAt = data.createdAt || Date.now();
        this.traits = data.traits || [];
        
        // Ensure mutations object has all properties
        this.mutations = {
            head: this.mutations.head || 'basic',
            legs: this.mutations.legs || 'webbed',
            back: this.mutations.back || 'smooth',
            skinType: this.mutations.skinType || 'slimy',
            croakSound: this.mutations.croakSound || 'ribbit',
            ...this.mutations
        };
    }
    
    getEmoji() {
        // Base frog emoji selection based on mutations and set
        const baseEmojis = {
            'Common Bog': '🐸',
            'Toxic Slime': '🟢',
            'Cyberhop': '🤖',
            'Ancient Croaker': '🏺',
            'Fire Belly': '🔥',
            'Ice Crystal': '❄️',
            'Shadow Marsh': '🌑',
            'Golden Lily': '🟡',
            'Void Walker': '⚫',
            'Prismatic': '🌈'
        };
        
        let emoji = baseEmojis[this.set] || '🐸';
        
        // Modify based on mutations
        if (this.mutations.skinType === 'crystalline') emoji = '💎';
        if (this.mutations.skinType === 'metallic') emoji = '🔩';
        if (this.mutations.head === 'multi') emoji = '👹';
        if (this.isEcho) emoji = '👻';
        if (this.isPossessed) emoji = '😈';
        
        return emoji;
    }
    
    getBattlePower() {
        let power = this.weirdnessScore;
        
        // Generation bonus
        power += this.generation * 2;
        
        // Rarity bonus
        const rarityMultipliers = {
            common: 1,
            rare: 1.5,
            epic: 2,
            legendary: 3,
            exotic: 4,
            eldritch: 5
        };
        power *= rarityMultipliers[this.rarity] || 1;
        
        // Mutation bonuses
        Object.values(this.mutations).forEach(mutation => {
            if (mutation !== 'basic' && mutation !== 'normal') {
                power += 1;
            }
        });
        
        // Special trait bonuses
        if (this.isEcho) power += 5;
        if (this.isPossessed) power += 10;
        
        // Battle experience
        power += this.battlesWon * 0.5;
        
        return Math.round(power);
    }
    
    getRarityValue() {
        const rarityValues = {
            common: 1,
            rare: 2,
            epic: 3,
            legendary: 4,
            exotic: 5,
            eldritch: 6
        };
        return rarityValues[this.rarity] || 1;
    }
    
    getMutationCount() {
        return Object.values(this.mutations).filter(mutation => 
            mutation !== 'basic' && mutation !== 'normal' && mutation !== 'ribbit'
        ).length;
    }
    
    getDescription() {
        let description = `${this.name} is a ${this.rarity} frog from the ${this.set} set. `;
        description += `Generation ${this.generation} with a weirdness score of ${this.weirdnessScore}. `;
        
        if (this.isEcho) {
            description += "This is an Echo Frog, haunted by The Hole. ";
        }
        
        if (this.isPossessed) {
            description += "This frog is possessed by dark forces! ";
        }
        
        const mutationCount = this.getMutationCount();
        if (mutationCount > 0) {
            description += `Has ${mutationCount} unique mutations. `;
        }
        
        return description;
    }
    
    canBreedWith(otherFrog) {
        // Basic breeding rules
        if (this.id === otherFrog.id) return false;
        if (this.generation > 10 || otherFrog.generation > 10) return false;
        
        // Echo frogs have special breeding rules
        if (this.isEcho && otherFrog.isEcho) return false; // Two echoes can't breed
        
        return true;
    }
    
    mutate(mutationType = null) {
        const mutationTypes = ['head', 'legs', 'back', 'skinType', 'croakSound'];
        const targetMutation = mutationType || mutationTypes[Math.floor(Math.random() * mutationTypes.length)];
        
        const mutations = MutationSystem.getMutationsForType(targetMutation);
        const newMutation = mutations[Math.floor(Math.random() * mutations.length)];
        
        const oldMutation = this.mutations[targetMutation];
        this.mutations[targetMutation] = newMutation;
        
        // Update rarity if necessary
        this.updateRarity();
        
        // Increase weirdness score
        this.weirdnessScore += Math.random() * 2;
        
        return {
            type: targetMutation,
            from: oldMutation,
            to: newMutation
        };
    }
    
    updateRarity() {
        const mutationCount = this.getMutationCount();
        const rareMutations = Object.values(this.mutations).filter(mutation => 
            MutationSystem.isRareMutation(mutation)
        ).length;
        
        if (rareMutations >= 3 || mutationCount >= 4) {
            this.rarity = 'eldritch';
        } else if (rareMutations >= 2 || mutationCount >= 3) {
            this.rarity = 'exotic';
        } else if (rareMutations >= 1 || mutationCount >= 2) {
            this.rarity = 'legendary';
        } else if (mutationCount >= 1) {
            this.rarity = 'epic';
        }
    }
    
    addTrait(trait) {
        if (!this.traits.includes(trait)) {
            this.traits.push(trait);
        }
    }
    
    hasTrait(trait) {
        return this.traits.includes(trait);
    }
    
    clone() {
        return new Frog(this.toJSON());
    }
    
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            set: this.set,
            generation: this.generation,
            mutations: { ...this.mutations },
            rarity: this.rarity,
            weirdnessScore: this.weirdnessScore,
            battlesWon: this.battlesWon,
            isEcho: this.isEcho,
            isPossessed: this.isPossessed,
            createdAt: this.createdAt,
            traits: [...this.traits]
        };
    }
}

// Egg Class - Represents eggs that hatch into frogs
class Egg {
    constructor(data) {
        this.id = data.id;
        this.type = data.type || 'common';
        this.hatchTime = data.hatchTime || 30000;
        this.createdAt = data.createdAt || Date.now();
        this.themeBias = data.themeBias || null;
        this.mutationProbability = data.mutationProbability || this.getBaseMutationProbability();
        this.isUnstable = data.isUnstable || false;
        this.isCursed = data.isCursed || false;
    }
    
    getBaseMutationProbability() {
        const probabilities = {
            common: 0.1,
            rare: 0.25,
            epic: 0.4,
            legendary: 0.6,
            exotic: 0.8,
            cursed: 0.9
        };
        return probabilities[this.type] || 0.1;
    }
    
    getEmoji() {
        const eggEmojis = {
            common: '🥚',
            rare: '🔵',
            epic: '🟣',
            legendary: '🟡',
            exotic: '🌈',
            cursed: '🖤'
        };
        return eggEmojis[this.type] || '🥚';
    }
    
    getTimeRemaining() {
        const elapsed = Date.now() - this.createdAt;
        return Math.max(0, this.hatchTime - elapsed);
    }
    
    isReadyToHatch() {
        return this.getTimeRemaining() <= 0;
    }
    
    toJSON() {
        return {
            id: this.id,
            type: this.type,
            hatchTime: this.hatchTime,
            createdAt: this.createdAt,
            themeBias: this.themeBias,
            mutationProbability: this.mutationProbability,
            isUnstable: this.isUnstable,
            isCursed: this.isCursed
        };
    }
}

// Frog Generator - Creates frogs from eggs or breeding
class FrogGenerator {
    static generateFromEgg(eggType, id) {
        const sets = this.getAvailableSets(eggType);
        const selectedSet = sets[Math.floor(Math.random() * sets.length)];
        
        const frogData = {
            id: id,
            name: this.generateName(),
            set: selectedSet.name,
            generation: 1,
            mutations: this.generateMutations(eggType),
            rarity: 'common',
            weirdnessScore: Math.random() * 3 + 1
        };
        
        // Apply egg-specific effects
        if (eggType === 'cursed') {
            frogData.isCursed = true;
            frogData.weirdnessScore += Math.random() * 5;
        }
        
        const frog = new Frog(frogData);
        frog.updateRarity();
        
        return frog;
    }
    
    static getAvailableSets(eggType) {
        const allSets = [
            { name: 'Common Bog', weight: 10 },
            { name: 'Toxic Slime', weight: 5 },
            { name: 'Cyberhop', weight: 3 },
            { name: 'Ancient Croaker', weight: 4 },
            { name: 'Fire Belly', weight: 3 },
            { name: 'Ice Crystal', weight: 3 },
            { name: 'Shadow Marsh', weight: 2 },
            { name: 'Golden Lily', weight: 2 },
            { name: 'Void Walker', weight: 1 },
            { name: 'Prismatic', weight: 1 }
        ];
        
        // Filter sets based on egg type
        let availableSets = allSets;
        
        if (eggType === 'common') {
            availableSets = allSets.filter(set => set.weight >= 5);
        } else if (eggType === 'rare') {
            availableSets = allSets.filter(set => set.weight >= 3);
        } else if (eggType === 'epic') {
            availableSets = allSets.filter(set => set.weight >= 2);
        }
        
        return availableSets;
    }
    
    static generateMutations(eggType) {
        const mutations = {
            head: 'basic',
            legs: 'webbed',
            back: 'smooth',
            skinType: 'slimy',
            croakSound: 'ribbit'
        };
        
        const mutationChance = {
            common: 0.1,
            rare: 0.3,
            epic: 0.5,
            legendary: 0.7,
            exotic: 0.9,
            cursed: 1.0
        }[eggType] || 0.1;
        
        Object.keys(mutations).forEach(type => {
            if (Math.random() < mutationChance) {
                const availableMutations = MutationSystem.getMutationsForType(type);
                mutations[type] = availableMutations[Math.floor(Math.random() * availableMutations.length)];
            }
        });
        
        return mutations;
    }
    
    static generateName() {
        const prefixes = [
            'Bog', 'Swamp', 'Marsh', 'Pond', 'Lily', 'Moss', 'Slime', 'Croak',
            'Hop', 'Jump', 'Bubble', 'Splash', 'Wet', 'Gloop', 'Murk', 'Mist',
            'Echo', 'Shadow', 'Void', 'Crystal', 'Fire', 'Ice', 'Storm', 'Chaos'
        ];
        
        const suffixes = [
            'ling', 'kin', 'let', 'ton', 'wick', 'ford', 'by', 'ham',
            'bert', 'fred', 'ald', 'wig', 'rick', 'mund', 'helm', 'ward',
            'y', 'ie', 'er', 'o', 'us', 'ix', 'ax', 'ex'
        ];
        
        const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
        const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
        
        return prefix + suffix;
    }
}

// Frog Sets System
class FrogSets {
    static getAllSets() {
        return [
            {
                name: 'Common Bog',
                requiredCount: 5,
                rarity: 'common',
                bonus: 'Breeding cost reduced by 25%',
                unlocks: ['Bog Charm']
            },
            {
                name: 'Toxic Slime',
                requiredCount: 4,
                rarity: 'rare',
                bonus: 'Mutation chance increased by 15%',
                unlocks: ['Toxic Vial', 'Slime Recipe']
            },
            {
                name: 'Cyberhop',
                requiredCount: 3,
                rarity: 'epic',
                bonus: 'Frog-off victories give double rewards',
                unlocks: ['Cyber Implant', 'Digital Recipe']
            },
            {
                name: 'Ancient Croaker',
                requiredCount: 4,
                rarity: 'epic',
                bonus: 'Echo Frogs appear more frequently',
                unlocks: ['Ancient Rune', 'Ancestor Recipe']
            },
            {
                name: 'Fire Belly',
                requiredCount: 3,
                rarity: 'legendary',
                bonus: 'Soup cooking time reduced by 50%',
                unlocks: ['Fire Essence', 'Inferno Recipe']
            },
            {
                name: 'Ice Crystal',
                requiredCount: 3,
                rarity: 'legendary',
                bonus: 'Eggs hatch 30% faster',
                unlocks: ['Frost Shard', 'Frozen Recipe']
            },
            {
                name: 'Shadow Marsh',
                requiredCount: 2,
                rarity: 'exotic',
                bonus: 'Hole events always positive',
                unlocks: ['Shadow Essence', 'Void Recipe']
            },
            {
                name: 'Golden Lily',
                requiredCount: 2,
                rarity: 'exotic',
                bonus: 'All rewards doubled',
                unlocks: ['Golden Petal', 'Prosperity Recipe']
            },
            {
                name: 'Void Walker',
                requiredCount: 1,
                rarity: 'eldritch',
                bonus: 'Can sacrifice frogs to create custom mutations',
                unlocks: ['Void Gate', 'Reality Recipe']
            },
            {
                name: 'Prismatic',
                requiredCount: 1,
                rarity: 'eldritch',
                bonus: 'Unlocks rainbow mutations and chaos breeding',
                unlocks: ['Prismatic Core', 'Spectrum Recipe']
            }
        ];
    }
    
    static getSetByName(name) {
        return this.getAllSets().find(set => set.name === name);
    }
}
