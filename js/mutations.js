// Mutation System - Handles all mutation types and breeding mechanics

class MutationSystem {
    static getMutationsForType(type) {
        const mutations = {
            head: [
                'basic', 'bulging', 'crystal', 'multi', 'transparent', 'metallic',
                'glowing', 'spiky', 'flat', 'elongated', 'tiny', 'massive',
                'split', 'rotating', 'phasing', 'holographic'
            ],
            legs: [
                'webbed', 'sticky', 'spring', 'tentacle', 'crystal', 'metallic',
                'transparent', 'extra', 'long', 'stubby', 'flippers',
                'wheels', 'jets', 'magnetic', 'phase', 'void'
            ],
            back: [
                'smooth', 'bumpy', 'spiky', 'crystal', 'shell', 'wings',
                'fins', 'metallic', 'glowing', 'scaled', 'furry',
                'rocky', 'liquid', 'gaseous', 'electric', 'plasma'
            ],
            skinType: [
                'slimy', 'dry', 'crystalline', 'metallic', 'transparent',
                'glowing', 'scaly', 'furry', 'rocky', 'liquid',
                'gaseous', 'electric', 'magnetic', 'phase', 'void', 'prismatic'
            ],
            croakSound: [
                'ribbit', 'squeak', 'roar', 'whistle', 'bell', 'electronic',
                'musical', 'silent', 'echo', 'thunder', 'whisper',
                'harmony', 'discord', 'static', 'dimensional', 'cosmic'
            ]
        };
        
        return mutations[type] || ['basic'];
    }
    
    static isRareMutation(mutation) {
        const rareMutations = [
            'crystal', 'multi', 'transparent', 'metallic', 'glowing', 'phasing',
            'holographic', 'tentacle', 'extra', 'flippers', 'wheels', 'jets',
            'magnetic', 'phase', 'void', 'wings', 'shell', 'liquid', 'gaseous',
            'electric', 'plasma', 'prismatic', 'crystalline', 'roar', 'electronic',
            'musical', 'echo', 'thunder', 'harmony', 'discord', 'static',
            'dimensional', 'cosmic'
        ];
        
        return rareMutations.includes(mutation);
    }
    
    static getMutationRarity(mutation) {
        const rarityMap = {
            // Common mutations
            'basic': 'common',
            'webbed': 'common',
            'smooth': 'common',
            'slimy': 'common',
            'ribbit': 'common',
            'bumpy': 'common',
            'dry': 'common',
            'bulging': 'common',
            'sticky': 'common',
            'squeak': 'common',
            
            // Rare mutations
            'crystal': 'rare',
            'spiky': 'rare',
            'spring': 'rare',
            'scaly': 'rare',
            'bell': 'rare',
            'fins': 'rare',
            'long': 'rare',
            'scaled': 'rare',
            'whistle': 'rare',
            
            // Epic mutations
            'multi': 'epic',
            'metallic': 'epic',
            'tentacle': 'epic',
            'shell': 'epic',
            'crystalline': 'epic',
            'wings': 'epic',
            'extra': 'epic',
            'roar': 'epic',
            'electronic': 'epic',
            'furry': 'epic',
            
            // Legendary mutations
            'transparent': 'legendary',
            'glowing': 'legendary',
            'wheels': 'legendary',
            'liquid': 'legendary',
            'musical': 'legendary',
            'echo': 'legendary',
            'rocky': 'legendary',
            'jets': 'legendary',
            
            // Exotic mutations
            'phasing': 'exotic',
            'magnetic': 'exotic',
            'gaseous': 'exotic',
            'electric': 'exotic',
            'thunder': 'exotic',
            'harmony': 'exotic',
            'discord': 'exotic',
            
            // Eldritch mutations
            'holographic': 'eldritch',
            'phase': 'eldritch',
            'void': 'eldritch',
            'plasma': 'eldritch',
            'prismatic': 'eldritch',
            'static': 'eldritch',
            'dimensional': 'eldritch',
            'cosmic': 'eldritch'
        };
        
        return rarityMap[mutation] || 'common';
    }
    
    static generateRandomMutation(type, rarityBias = 'common') {
        const mutations = this.getMutationsForType(type);
        let availableMutations;
        
        switch (rarityBias) {
            case 'rare':
                availableMutations = mutations.filter(m => 
                    ['common', 'rare'].includes(this.getMutationRarity(m))
                );
                break;
            case 'epic':
                availableMutations = mutations.filter(m => 
                    ['common', 'rare', 'epic'].includes(this.getMutationRarity(m))
                );
                break;
            case 'legendary':
                availableMutations = mutations.filter(m => 
                    ['common', 'rare', 'epic', 'legendary'].includes(this.getMutationRarity(m))
                );
                break;
            case 'exotic':
                availableMutations = mutations.filter(m => 
                    this.getMutationRarity(m) !== 'eldritch'
                );
                break;
            case 'eldritch':
                availableMutations = mutations; // All mutations available
                break;
            default:
                availableMutations = mutations.filter(m => 
                    this.getMutationRarity(m) === 'common'
                );
        }
        
        return availableMutations[Math.floor(Math.random() * availableMutations.length)];
    }
    
    static combineMutations(mutation1, mutation2) {
        // Special combination rules for creating hybrid mutations
        const combinations = {
            'crystal_metallic': 'prismatic',
            'glowing_electric': 'plasma',
            'phase_void': 'dimensional',
            'liquid_gaseous': 'plasma',
            'magnetic_electric': 'electromagnetic',
            'echo_harmony': 'cosmic',
            'transparent_phasing': 'ethereal',
            'wings_jets': 'hyperflight',
            'multi_split': 'fractal',
            'holographic_dimensional': 'reality_shift'
        };
        
        const key1 = `${mutation1}_${mutation2}`;
        const key2 = `${mutation2}_${mutation1}`;
        
        return combinations[key1] || combinations[key2] || null;
    }
    
    static getUnstableMutations() {
        // Mutations that can only occur during unstable breeding
        return [
            'reality_shift', 'fractal', 'ethereal', 'hyperflight',
            'electromagnetic', 'temporal', 'quantum', 'antimatter',
            'sentient', 'omnipresent', 'paradox', 'infinite'
        ];
    }
    
    static triggerMutationSurge(frog, intensity = 1) {
        // Apply multiple random mutations to a frog
        const mutationTypes = ['head', 'legs', 'back', 'skinType', 'croakSound'];
        const surgeMutations = [];
        
        for (let i = 0; i < intensity; i++) {
            const randomType = mutationTypes[Math.floor(Math.random() * mutationTypes.length)];
            const mutation = frog.mutate(randomType);
            surgeMutations.push(mutation);
        }
        
        // Increase weirdness significantly
        frog.weirdnessScore += intensity * 3;
        
        return surgeMutations;
    }
    
    static createEchoMutation(originalMutation) {
        // Echo mutations are ghostly versions of original mutations
        const echoPrefix = 'echo_';
        return echoPrefix + originalMutation;
    }
    
    static createPossessedMutation(originalMutation) {
        // Possessed mutations are dark, chaotic versions
        const possessedMutations = {
            'basic': 'demonic',
            'crystal': 'obsidian',
            'glowing': 'burning',
            'metallic': 'cursed_iron',
            'transparent': 'ghostly',
            'ribbit': 'scream',
            'squeak': 'wail',
            'musical': 'funeral_dirge'
        };
        
        return possessedMutations[originalMutation] || `cursed_${originalMutation}`;
    }
    
    static getMutationDescription(mutation) {
        const descriptions = {
            // Head mutations
            'basic': 'A normal frog head',
            'bulging': 'Eyes that bulge out comically',
            'crystal': 'A head made of living crystal',
            'multi': 'Multiple heads that argue with each other',
            'transparent': 'A completely see-through head',
            'metallic': 'Shiny metallic plating',
            'glowing': 'Emanates a soft, eerie light',
            'phasing': 'Randomly phases in and out of reality',
            'holographic': 'A shifting holographic projection',
            
            // Leg mutations
            'webbed': 'Classic webbed feet for swimming',
            'sticky': 'Can stick to any surface',
            'spring': 'Powerful spring-loaded legs',
            'tentacle': 'Writhing tentacles instead of legs',
            'wheels': 'Mechanical wheels for rapid movement',
            'jets': 'Rocket boosters for flight',
            'magnetic': 'Magnetized legs that attract metal',
            'phase': 'Can phase through solid matter',
            
            // Back mutations
            'smooth': 'Perfectly smooth back',
            'bumpy': 'Covered in small bumps',
            'spiky': 'Sharp defensive spikes',
            'wings': 'Functional wings for flight',
            'shell': 'Protective turtle-like shell',
            'liquid': 'Back appears to be made of liquid',
            'plasma': 'Crackling with plasma energy',
            
            // Skin mutations
            'slimy': 'Classic slimy amphibian skin',
            'crystalline': 'Skin made of living crystal',
            'prismatic': 'Reflects all colors of the rainbow',
            'void': 'Appears to be a hole in reality',
            'electric': 'Crackling with electricity',
            
            // Croak mutations
            'ribbit': 'The classic frog sound',
            'roar': 'A mighty roar like a dragon',
            'electronic': 'Digital beeps and boops',
            'cosmic': 'Sounds like the birth of stars',
            'dimensional': 'Echoes across multiple realities'
        };
        
        return descriptions[mutation] || `A mysterious ${mutation} mutation`;
    }
}
