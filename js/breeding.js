// Breeding System - Handles frog breeding mechanics and offspring generation

class BreedingSystem {
    static breedFrogs(parent1, parent2, eggId) {
        if (!parent1.canBreedWith(parent2)) {
            throw new Error("These frogs cannot breed together!");
        }
        
        const breedingResult = this.calculateBreedingOutcome(parent1, parent2);
        const egg = this.createOffspringEgg(parent1, parent2, eggId, breedingResult);
        
        return {
            egg: egg,
            isUnstable: breedingResult.isUnstable,
            mutationChance: breedingResult.mutationChance,
            generation: breedingResult.generation
        };
    }
    
    static calculateBreedingOutcome(parent1, parent2) {
        const maxGeneration = Math.max(parent1.generation, parent2.generation);
        const generation = maxGeneration + 1;
        
        // Base mutation chance
        let mutationChance = 20; // 20% base
        
        // Generation bonus (higher generations = more mutations)
        mutationChance += generation * 5;
        
        // Rarity bonus
        mutationChance += (parent1.getRarityValue() + parent2.getRarityValue()) * 3;
        
        // Weirdness bonus
        mutationChance += (parent1.weirdnessScore + parent2.weirdnessScore) * 2;
        
        // Echo/Possessed breeding bonuses
        if (parent1.isEcho || parent2.isEcho) {
            mutationChance += 25;
        }
        if (parent1.isPossessed || parent2.isPossessed) {
            mutationChance += 35;
        }
        
        // Set compatibility
        const setCompatibility = this.calculateSetCompatibility(parent1.set, parent2.set);
        mutationChance += setCompatibility.mutationBonus;
        
        // Cap at 95%
        mutationChance = Math.min(mutationChance, 95);
        
        // Check for unstable breeding (5% chance, higher with exotic parents)
        let unstableChance = 5;
        if (parent1.rarity === 'exotic' || parent2.rarity === 'exotic') unstableChance += 10;
        if (parent1.rarity === 'eldritch' || parent2.rarity === 'eldritch') unstableChance += 20;
        
        const isUnstable = Math.random() * 100 < unstableChance;
        
        return {
            generation: generation,
            mutationChance: mutationChance,
            isUnstable: isUnstable,
            setCompatibility: setCompatibility
        };
    }
    
    static calculateSetCompatibility(set1, set2) {
        const setRelations = {
            'Common Bog': {
                'Toxic Slime': { compatible: true, mutationBonus: 10, outcome: 'Swamp hybrid' },
                'Ancient Croaker': { compatible: true, mutationBonus: 5, outcome: 'Elder bog' }
            },
            'Toxic Slime': {
                'Fire Belly': { compatible: true, mutationBonus: 15, outcome: 'Acid burn' },
                'Cyberhop': { compatible: false, mutationBonus: -5, outcome: 'System error' }
            },
            'Cyberhop': {
                'Ice Crystal': { compatible: true, mutationBonus: 12, outcome: 'Quantum freeze' },
                'Shadow Marsh': { compatible: false, mutationBonus: 20, outcome: 'Digital ghost' }
            },
            'Fire Belly': {
                'Ice Crystal': { compatible: false, mutationBonus: 25, outcome: 'Steam explosion' },
                'Shadow Marsh': { compatible: true, mutationBonus: 15, outcome: 'Flame shadow' }
            },
            'Void Walker': {
                '*': { compatible: true, mutationBonus: 30, outcome: 'Reality breach' }
            },
            'Prismatic': {
                '*': { compatible: true, mutationBonus: 25, outcome: 'Spectrum fusion' }
            }
        };
        
        // Check direct relationship
        if (setRelations[set1] && setRelations[set1][set2]) {
            return setRelations[set1][set2];
        }
        
        // Check reverse relationship
        if (setRelations[set2] && setRelations[set2][set1]) {
            return setRelations[set2][set1];
        }
        
        // Check wildcard relationships
        if (setRelations[set1] && setRelations[set1]['*']) {
            return setRelations[set1]['*'];
        }
        if (setRelations[set2] && setRelations[set2]['*']) {
            return setRelations[set2]['*'];
        }
        
        // Same set breeding
        if (set1 === set2) {
            return { compatible: true, mutationBonus: 0, outcome: 'Pure line' };
        }
        
        // Default compatibility
        return { compatible: true, mutationBonus: 0, outcome: 'Cross breed' };
    }
    
    static createOffspringEgg(parent1, parent2, eggId, breedingResult) {
        // Determine egg type based on parent rarities
        const parentRarities = [parent1.rarity, parent2.rarity];
        const maxRarity = this.getHighestRarity(parentRarities);
        
        let eggType = 'common';
        
        if (breedingResult.isUnstable) {
            eggType = 'cursed';
        } else {
            switch (maxRarity) {
                case 'rare':
                    eggType = Math.random() < 0.7 ? 'rare' : 'common';
                    break;
                case 'epic':
                    eggType = Math.random() < 0.6 ? 'epic' : 'rare';
                    break;
                case 'legendary':
                    eggType = Math.random() < 0.5 ? 'legendary' : 'epic';
                    break;
                case 'exotic':
                    eggType = Math.random() < 0.4 ? 'exotic' : 'legendary';
                    break;
                case 'eldritch':
                    eggType = Math.random() < 0.3 ? 'exotic' : 'legendary';
                    break;
            }
        }
        
        // Calculate hatch time (better parents = longer hatch time but better results)
        const baseHatchTime = {
            common: 30000,
            rare: 45000,
            epic: 60000,
            legendary: 90000,
            exotic: 120000,
            cursed: 75000
        }[eggType];
        
        // Determine inherited set
        const inheritedSet = this.determineInheritedSet(parent1, parent2, breedingResult);
        
        const egg = new Egg({
            id: eggId,
            type: eggType,
            hatchTime: baseHatchTime,
            createdAt: Date.now(),
            mutationProbability: breedingResult.mutationChance / 100,
            isUnstable: breedingResult.isUnstable,
            isCursed: eggType === 'cursed',
            parentData: {
                parent1: parent1.toJSON(),
                parent2: parent2.toJSON(),
                generation: breedingResult.generation,
                targetSet: inheritedSet
            }
        });
        
        return egg;
    }
    
    static determineInheritedSet(parent1, parent2, breedingResult) {
        // Same set = guaranteed inheritance
        if (parent1.set === parent2.set) {
            return parent1.set;
        }
        
        // Random inheritance with bias toward rarer set
        const parent1Rarity = FrogSets.getSetByName(parent1.set)?.rarity || 'common';
        const parent2Rarity = FrogSets.getSetByName(parent2.set)?.rarity || 'common';
        
        const rarityValues = {
            common: 1,
            rare: 2,
            epic: 3,
            legendary: 4,
            exotic: 5,
            eldritch: 6
        };
        
        const parent1Value = rarityValues[parent1Rarity];
        const parent2Value = rarityValues[parent2Rarity];
        
        // Higher rarity has better chance of inheritance
        const totalValue = parent1Value + parent2Value;
        const parent1Chance = parent1Value / totalValue;
        
        if (Math.random() < parent1Chance) {
            return parent1.set;
        } else {
            return parent2.set;
        }
    }
    
    static getHighestRarity(rarities) {
        const rarityOrder = ['common', 'rare', 'epic', 'legendary', 'exotic', 'eldritch'];
        
        let highest = 'common';
        rarities.forEach(rarity => {
            if (rarityOrder.indexOf(rarity) > rarityOrder.indexOf(highest)) {
                highest = rarity;
            }
        });
        
        return highest;
    }
    
    static generateOffspringFromEgg(egg) {
        const parentData = egg.parentData;
        if (!parentData) {
            // Fallback to normal egg generation
            return FrogGenerator.generateFromEgg(egg.type, egg.id);
        }
        
        const parent1 = new Frog(parentData.parent1);
        const parent2 = new Frog(parentData.parent2);
        
        // Generate base offspring
        const offspring = new Frog({
            id: egg.id,
            name: this.generateOffspringName(parent1, parent2),
            set: parentData.targetSet,
            generation: parentData.generation,
            mutations: this.inheritMutations(parent1, parent2, egg),
            rarity: 'common',
            weirdnessScore: this.calculateInheritedWeirdness(parent1, parent2),
            isEcho: this.inheritEchoTrait(parent1, parent2),
            isPossessed: this.inheritPossessedTrait(parent1, parent2)
        });
        
        // Apply mutations based on egg mutation probability
        if (Math.random() < egg.mutationProbability) {
            this.applyBreedingMutations(offspring, egg);
        }
        
        // Handle unstable breeding
        if (egg.isUnstable) {
            this.applyUnstableBreedingEffects(offspring);
        }
        
        offspring.updateRarity();
        return offspring;
    }
    
    static generateOffspringName(parent1, parent2) {
        // Combine parent names or generate new hybrid name
        const combinations = [
            parent1.name.substring(0, Math.ceil(parent1.name.length / 2)) + 
            parent2.name.substring(Math.floor(parent2.name.length / 2)),
            
            parent2.name.substring(0, Math.ceil(parent2.name.length / 2)) + 
            parent1.name.substring(Math.floor(parent1.name.length / 2))
        ];
        
        // 30% chance to use combination, 70% chance for new name
        if (Math.random() < 0.3) {
            return combinations[Math.floor(Math.random() * combinations.length)];
        } else {
            return FrogGenerator.generateName();
        }
    }
    
    static inheritMutations(parent1, parent2, egg) {
        const mutations = {
            head: 'basic',
            legs: 'webbed',
            back: 'smooth',
            skinType: 'slimy',
            croakSound: 'ribbit'
        };
        
        Object.keys(mutations).forEach(type => {
            // 50% chance to inherit from each parent
            const inheritFromParent1 = Math.random() < 0.5;
            const sourceParent = inheritFromParent1 ? parent1 : parent2;
            
            mutations[type] = sourceParent.mutations[type];
            
            // Small chance for spontaneous mutation
            if (Math.random() < 0.1) {
                const availableMutations = MutationSystem.getMutationsForType(type);
                mutations[type] = availableMutations[Math.floor(Math.random() * availableMutations.length)];
            }
        });
        
        return mutations;
    }
    
    static calculateInheritedWeirdness(parent1, parent2) {
        const averageWeirdness = (parent1.weirdnessScore + parent2.weirdnessScore) / 2;
        const variance = Math.random() * 2 - 1; // -1 to +1
        return Math.max(1, averageWeirdness + variance);
    }
    
    static inheritEchoTrait(parent1, parent2) {
        if (parent1.isEcho && parent2.isEcho) {
            return false; // Two echoes cancel out
        }
        if (parent1.isEcho || parent2.isEcho) {
            return Math.random() < 0.3; // 30% chance to inherit
        }
        return false;
    }
    
    static inheritPossessedTrait(parent1, parent2) {
        if (parent1.isPossessed || parent2.isPossessed) {
            return Math.random() < 0.25; // 25% chance to inherit
        }
        return false;
    }
    
    static applyBreedingMutations(offspring, egg) {
        const mutationCount = Math.floor(Math.random() * 3) + 1; // 1-3 mutations
        
        for (let i = 0; i < mutationCount; i++) {
            const mutationType = ['head', 'legs', 'back', 'skinType', 'croakSound'][
                Math.floor(Math.random() * 5)
            ];
            
            offspring.mutate(mutationType);
        }
    }
    
    static applyUnstableBreedingEffects(offspring) {
        // Unstable breeding causes chaotic mutations
        offspring.weirdnessScore += Math.random() * 10;
        
        // Apply multiple random mutations
        for (let i = 0; i < 3; i++) {
            const mutationType = ['head', 'legs', 'back', 'skinType', 'croakSound'][
                Math.floor(Math.random() * 5)
            ];
            offspring.mutate(mutationType);
        }
        
        // Chance for unstable-only mutations
        if (Math.random() < 0.3) {
            const unstableMutations = MutationSystem.getUnstableMutations();
            const randomMutation = unstableMutations[Math.floor(Math.random() * unstableMutations.length)];
            const mutationType = ['head', 'legs', 'back', 'skinType', 'croakSound'][
                Math.floor(Math.random() * 5)
            ];
            offspring.mutations[mutationType] = randomMutation;
        }
        
        // Small chance to become possessed
        if (Math.random() < 0.1) {
            offspring.isPossessed = true;
        }
    }
}
