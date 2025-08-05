// Soup System - Handles frog soup creation and chaotic hybrid generation

class SoupSystem {
    static cookSoup(ingredients, resultId) {
        if (ingredients.length < 3 || ingredients.length > 5) {
            throw new Error("Soup requires 3-5 frog ingredients!");
        }
        
        const soupAnalysis = this.analyzeSoupIngredients(ingredients);
        const recipeMatch = this.checkForKnownRecipe(soupAnalysis);
        
        if (recipeMatch) {
            return this.executeKnownRecipe(recipeMatch, ingredients, resultId);
        } else {
            return this.createRandomSoupResult(ingredients, soupAnalysis, resultId);
        }
    }
    
    static analyzeSoupIngredients(ingredients) {
        const analysis = {
            totalWeirdness: 0,
            setTypes: {},
            rarityTypes: {},
            mutations: {},
            traits: [],
            totalGeneration: 0,
            hasEcho: false,
            hasPossessed: false,
            averageWeirdness: 0
        };
        
        ingredients.forEach(frog => {
            analysis.totalWeirdness += frog.weirdnessScore;
            analysis.totalGeneration += frog.generation;
            
            // Count set types
            analysis.setTypes[frog.set] = (analysis.setTypes[frog.set] || 0) + 1;
            
            // Count rarity types
            analysis.rarityTypes[frog.rarity] = (analysis.rarityTypes[frog.rarity] || 0) + 1;
            
            // Collect mutations
            Object.entries(frog.mutations).forEach(([type, mutation]) => {
                if (!analysis.mutations[type]) analysis.mutations[type] = {};
                analysis.mutations[type][mutation] = (analysis.mutations[type][mutation] || 0) + 1;
            });
            
            // Check for special traits
            if (frog.isEcho) analysis.hasEcho = true;
            if (frog.isPossessed) analysis.hasPossessed = true;
            
            analysis.traits.push(...frog.traits);
        });
        
        analysis.averageWeirdness = analysis.totalWeirdness / ingredients.length;
        analysis.averageGeneration = analysis.totalGeneration / ingredients.length;
        
        return analysis;
    }
    
    static checkForKnownRecipe(analysis) {
        const recipes = this.getKnownRecipes();
        
        for (const recipe of recipes) {
            if (this.matchesRecipe(analysis, recipe)) {
                return recipe;
            }
        }
        
        return null;
    }
    
    static getKnownRecipes() {
        return [
            {
                name: "Toxic Fusion",
                requirements: {
                    setTypes: { "Toxic Slime": 3 }
                },
                result: {
                    type: "hybrid_frog",
                    setOverride: "Toxic Slime",
                    mutations: { skinType: "toxic", croakSound: "hiss" },
                    rarityBonus: 1
                }
            },
            {
                name: "Crystal Harmony",
                requirements: {
                    mutations: { skinType: { "crystalline": 2 } }
                },
                result: {
                    type: "hybrid_frog",
                    setOverride: "Ice Crystal",
                    mutations: { back: "crystal", head: "crystal" },
                    rarityBonus: 2
                }
            },
            {
                name: "Shadow Blend",
                requirements: {
                    setTypes: { "Shadow Marsh": 2 },
                    hasEcho: true
                },
                result: {
                    type: "hybrid_frog",
                    setOverride: "Void Walker",
                    traits: ["shadow_touched"],
                    rarityBonus: 3
                }
            },
            {
                name: "Chaos Brew",
                requirements: {
                    rarityTypes: { "eldritch": 1 },
                    totalWeirdness: 50
                },
                result: {
                    type: "cursed_egg",
                    eggType: "cursed",
                    chaosLevel: 5
                }
            },
            {
                name: "Prismatic Explosion",
                requirements: {
                    setTypes: { "Prismatic": 1 },
                    ingredientCount: 5
                },
                result: {
                    type: "body_part",
                    partType: "prismatic_core",
                    uses: 3
                }
            },
            {
                name: "Ancient Ritual",
                requirements: {
                    setTypes: { "Ancient Croaker": 3 },
                    averageGeneration: 5
                },
                result: {
                    type: "hybrid_frog",
                    setOverride: "Ancient Croaker",
                    mutations: { head: "ancient", croakSound: "incantation" },
                    traits: ["time_touched"]
                }
            },
            {
                name: "Digital Synthesis",
                requirements: {
                    setTypes: { "Cyberhop": 2 },
                    mutations: { skinType: { "metallic": 2 } }
                },
                result: {
                    type: "hybrid_frog",
                    setOverride: "Cyberhop",
                    mutations: { head: "holographic", legs: "jets" },
                    traits: ["synthetic"]
                }
            },
            {
                name: "Void Consumption",
                requirements: {
                    hasPossessed: true,
                    totalWeirdness: 30
                },
                result: {
                    type: "hybrid_frog",
                    setOverride: "Void Walker",
                    mutations: { skinType: "void", croakSound: "dimensional" },
                    isPossessed: true
                }
            }
        ];
    }
    
    static matchesRecipe(analysis, recipe) {
        const req = recipe.requirements;
        
        // Check set type requirements
        if (req.setTypes) {
            for (const [set, count] of Object.entries(req.setTypes)) {
                if ((analysis.setTypes[set] || 0) < count) {
                    return false;
                }
            }
        }
        
        // Check rarity requirements
        if (req.rarityTypes) {
            for (const [rarity, count] of Object.entries(req.rarityTypes)) {
                if ((analysis.rarityTypes[rarity] || 0) < count) {
                    return false;
                }
            }
        }
        
        // Check mutation requirements
        if (req.mutations) {
            for (const [type, mutations] of Object.entries(req.mutations)) {
                for (const [mutation, count] of Object.entries(mutations)) {
                    if ((analysis.mutations[type]?.[mutation] || 0) < count) {
                        return false;
                    }
                }
            }
        }
        
        // Check trait requirements
        if (req.hasEcho && !analysis.hasEcho) return false;
        if (req.hasPossessed && !analysis.hasPossessed) return false;
        
        // Check numeric requirements
        if (req.totalWeirdness && analysis.totalWeirdness < req.totalWeirdness) return false;
        if (req.averageGeneration && analysis.averageGeneration < req.averageGeneration) return false;
        if (req.ingredientCount && analysis.ingredientCount !== req.ingredientCount) return false;
        
        return true;
    }
    
    static executeKnownRecipe(recipe, ingredients, resultId) {
        const result = recipe.result;
        
        switch (result.type) {
            case "hybrid_frog":
                return {
                    type: "hybrid_frog",
                    result: this.createHybridFrog(ingredients, result, resultId),
                    recipeName: recipe.name
                };
                
            case "cursed_egg":
                return {
                    type: "cursed_egg",
                    result: this.createCursedEgg(result, resultId),
                    recipeName: recipe.name
                };
                
            case "body_part":
                return {
                    type: "body_part",
                    result: result.partType,
                    uses: result.uses || 1,
                    recipeName: recipe.name
                };
                
            default:
                return this.createRandomSoupResult(ingredients, this.analyzeSoupIngredients(ingredients), resultId);
        }
    }
    
    static createRandomSoupResult(ingredients, analysis, resultId) {
        const outcomes = [
            { type: "hybrid_frog", weight: 50 },
            { type: "cursed_egg", weight: 25 },
            { type: "body_part", weight: 20 },
            { type: "nothing", weight: 5 }
        ];
        
        // Adjust weights based on ingredients
        if (analysis.averageWeirdness > 10) {
            outcomes[1].weight += 15; // More likely to get cursed egg
        }
        
        if (analysis.hasEcho || analysis.hasPossessed) {
            outcomes[0].weight += 20; // More likely to get hybrid
        }
        
        const selectedOutcome = this.weightedRandomChoice(outcomes);
        
        switch (selectedOutcome.type) {
            case "hybrid_frog":
                return {
                    type: "hybrid_frog",
                    result: this.createChaosHybrid(ingredients, analysis, resultId)
                };
                
            case "cursed_egg":
                return {
                    type: "cursed_egg",
                    result: this.createRandomCursedEgg(analysis, resultId)
                };
                
            case "body_part":
                return {
                    type: "body_part",
                    result: this.createRandomBodyPart(analysis)
                };
                
            case "nothing":
                return {
                    type: "nothing",
                    result: "The soup bubbled away into nothingness..."
                };
        }
    }
    
    static createHybridFrog(ingredients, recipeResult, resultId) {
        // Create a hybrid frog based on the recipe
        const baseSet = recipeResult.setOverride || this.selectDominantSet(ingredients);
        const averageGeneration = Math.ceil(ingredients.reduce((sum, f) => sum + f.generation, 0) / ingredients.length);
        
        const hybridFrog = new Frog({
            id: resultId,
            name: this.generateHybridName(ingredients),
            set: baseSet,
            generation: averageGeneration + 1,
            mutations: this.combineIngredientMutations(ingredients, recipeResult.mutations),
            rarity: this.calculateHybridRarity(ingredients, recipeResult.rarityBonus),
            weirdnessScore: this.calculateHybridWeirdness(ingredients),
            traits: recipeResult.traits || [],
            isEcho: recipeResult.isEcho || false,
            isPossessed: recipeResult.isPossessed || false
        });
        
        return hybridFrog;
    }
    
    static createChaosHybrid(ingredients, analysis, resultId) {
        // Create a chaotic hybrid from random soup
        const sets = Object.keys(analysis.setTypes);
        const randomSet = sets[Math.floor(Math.random() * sets.length)];
        
        const chaosFrog = new Frog({
            id: resultId,
            name: this.generateChaosName(),
            set: randomSet,
            generation: Math.ceil(analysis.averageGeneration) + 1,
            mutations: this.createChaosMutations(ingredients),
            rarity: 'rare',
            weirdnessScore: analysis.averageWeirdness + Math.random() * 5,
            traits: ['soup_born', 'chaotic']
        });
        
        // Apply random chaos effects
        this.applyChaosEffects(chaosFrog, analysis);
        
        return chaosFrog;
    }
    
    static createCursedEgg(recipeResult, resultId) {
        return new Egg({
            id: resultId,
            type: recipeResult.eggType || 'cursed',
            hatchTime: 60000 + (Math.random() * 60000), // 1-2 minutes
            createdAt: Date.now(),
            isCursed: true,
            mutationProbability: 0.9,
            chaosLevel: recipeResult.chaosLevel || 1
        });
    }
    
    static createRandomCursedEgg(analysis, resultId) {
        const chaosLevel = Math.min(Math.floor(analysis.averageWeirdness / 10), 5);
        
        return new Egg({
            id: resultId,
            type: 'cursed',
            hatchTime: 45000 + (Math.random() * 30000),
            createdAt: Date.now(),
            isCursed: true,
            mutationProbability: 0.8 + (chaosLevel * 0.02),
            chaosLevel: chaosLevel
        });
    }
    
    static createRandomBodyPart(analysis) {
        const bodyParts = [
            'crystal_core', 'void_essence', 'echo_membrane', 'chaos_spark',
            'mutation_catalyst', 'temporal_fragment', 'prismatic_shard',
            'shadow_ink', 'life_force', 'dream_dust'
        ];
        
        const weights = bodyParts.map((part, index) => {
            let weight = 1;
            
            // Increase weight based on analysis
            if (part.includes('crystal') && analysis.mutations.skinType?.crystalline) weight += 2;
            if (part.includes('void') && analysis.hasPossessed) weight += 3;
            if (part.includes('echo') && analysis.hasEcho) weight += 2;
            if (part.includes('chaos') && analysis.averageWeirdness > 15) weight += 2;
            
            return { item: part, weight: weight };
        });
        
        return this.weightedRandomChoice(weights).item;
    }
    
    static combineIngredientMutations(ingredients, recipeMutations = {}) {
        const combinedMutations = {
            head: 'basic',
            legs: 'webbed',
            back: 'smooth',
            skinType: 'slimy',
            croakSound: 'ribbit'
        };
        
        // Collect all mutations from ingredients
        const mutationPool = { head: [], legs: [], back: [], skinType: [], croakSound: [] };
        
        ingredients.forEach(frog => {
            Object.entries(frog.mutations).forEach(([type, mutation]) => {
                mutationPool[type].push(mutation);
            });
        });
        
        // Select mutations (favor unique/rare ones)
        Object.keys(combinedMutations).forEach(type => {
            const mutations = mutationPool[type];
            if (mutations.length > 0) {
                // Prefer rare mutations
                const rareMutations = mutations.filter(m => MutationSystem.isRareMutation(m));
                if (rareMutations.length > 0) {
                    combinedMutations[type] = rareMutations[Math.floor(Math.random() * rareMutations.length)];
                } else {
                    combinedMutations[type] = mutations[Math.floor(Math.random() * mutations.length)];
                }
            }
        });
        
        // Apply recipe-specific mutations
        Object.assign(combinedMutations, recipeMutations);
        
        return combinedMutations;
    }
    
    static createChaosMutations(ingredients) {
        const mutations = {
            head: 'basic',
            legs: 'webbed',
            back: 'smooth',
            skinType: 'slimy',
            croakSound: 'ribbit'
        };
        
        // Randomly combine mutations from all ingredients
        Object.keys(mutations).forEach(type => {
            const allMutations = ingredients.map(frog => frog.mutations[type]);
            
            // 30% chance for completely random mutation
            if (Math.random() < 0.3) {
                const availableMutations = MutationSystem.getMutationsForType(type);
                mutations[type] = availableMutations[Math.floor(Math.random() * availableMutations.length)];
            } else {
                // Pick from ingredient mutations
                mutations[type] = allMutations[Math.floor(Math.random() * allMutations.length)];
            }
        });
        
        return mutations;
    }
    
    static applyChaosEffects(frog, analysis) {
        // Random chaos effects based on soup analysis
        if (analysis.hasEcho && Math.random() < 0.3) {
            frog.isEcho = true;
        }
        
        if (analysis.hasPossessed && Math.random() < 0.2) {
            frog.isPossessed = true;
        }
        
        // Random additional mutations
        if (Math.random() < 0.4) {
            MutationSystem.triggerMutationSurge(frog, 1);
        }
        
        // Weirdness fluctuation
        frog.weirdnessScore += (Math.random() - 0.5) * 10;
        frog.weirdnessScore = Math.max(1, frog.weirdnessScore);
    }
    
    static selectDominantSet(ingredients) {
        const setCounts = {};
        ingredients.forEach(frog => {
            setCounts[frog.set] = (setCounts[frog.set] || 0) + 1;
        });
        
        // Return set with highest count, or random if tied
        const maxCount = Math.max(...Object.values(setCounts));
        const dominantSets = Object.keys(setCounts).filter(set => setCounts[set] === maxCount);
        
        return dominantSets[Math.floor(Math.random() * dominantSets.length)];
    }
    
    static calculateHybridRarity(ingredients, rarityBonus = 0) {
        const rarities = ingredients.map(frog => frog.getRarityValue());
        const averageRarity = rarities.reduce((sum, r) => sum + r, 0) / rarities.length;
        const finalRarity = Math.min(6, Math.floor(averageRarity) + rarityBonus);
        
        const rarityNames = ['common', 'common', 'rare', 'epic', 'legendary', 'exotic', 'eldritch'];
        return rarityNames[finalRarity];
    }
    
    static calculateHybridWeirdness(ingredients) {
        const totalWeirdness = ingredients.reduce((sum, frog) => sum + frog.weirdnessScore, 0);
        const bonus = Math.random() * 5; // Random bonus from soup process
        return totalWeirdness + bonus;
    }
    
    static generateHybridName(ingredients) {
        const nameParts = ingredients.map(frog => frog.name);
        
        // Create hybrid names by combining parts
        if (nameParts.length >= 2) {
            const first = nameParts[0];
            const second = nameParts[1];
            
            return first.substring(0, Math.ceil(first.length / 2)) + 
                   second.substring(Math.floor(second.length / 2));
        }
        
        return FrogGenerator.generateName();
    }
    
    static generateChaosName() {
        const chaosNames = [
            'Bubblux', 'Soupster', 'Brewling', 'Mixoid', 'Chaosfrog',
            'Potling', 'Stirry', 'Blendius', 'Fuseling', 'Brewbert',
            'Mashling', 'Goopster', 'Slurpoid', 'Mixtape', 'Chaoskin'
        ];
        
        return chaosNames[Math.floor(Math.random() * chaosNames.length)];
    }
    
    static weightedRandomChoice(choices) {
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
