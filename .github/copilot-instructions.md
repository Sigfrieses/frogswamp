<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# FrogSwamp Game Development Instructions

This is a browser-based HTML5/JavaScript game called "FrogSwamp - a Clusterfrog" - a chaotic mutation-driven frog collecting and battling game.

## Project Structure
- `index.html` - Main game interface
- `styles.css` - Game styling with swamp/nature theme
- `js/game.js` - Core game logic and state management
- `js/frog.js` - Frog and Egg classes, generation system
- `js/mutations.js` - Mutation system and trait management
- `js/breeding.js` - Breeding mechanics and offspring generation
- `js/soup.js` - Soup system for hybrid creation
- `js/battles.js` - Battle system and hole mechanics
- `js/ui.js` - User interface and interaction handling

## Game Design Principles
- **Chaos-driven**: Embrace randomness and unexpected outcomes
- **Mutation-focused**: Every action should potentially create unique variations
- **Collection-based**: Players collect and complete themed frog sets
- **Progressive complexity**: Simple start with deep strategic elements
- **Visual feedback**: Heavy use of emojis and animations for game state

## Code Style Guidelines
- Use ES6+ features (classes, arrow functions, destructuring)
- Prefer composition over inheritance for game systems
- Keep mutation chances balanced but allow for chaos
- Always provide user feedback for actions
- Save game state frequently to localStorage
- Use semantic CSS classes and meaningful variable names

## Game Mechanics Focus
- **Breeding**: Complex inheritance with mutation chances
- **Sacrifice**: Risk/reward mechanics through "The Hole"
- **Soup Making**: Recipe discovery and hybrid creation
- **Battles**: Power calculation based on mutations and rarity
- **Sets**: Collection completion bonuses and progression

## Technical Considerations
- Pure vanilla JavaScript (no frameworks)
- Browser-based with localStorage persistence
- Mobile-friendly responsive design
- Performance optimization for large frog collections
- Extensible system for adding new mutations/features

## When adding new features:
1. Consider how it affects game balance
2. Ensure it fits the chaotic/swamp theme
3. Add appropriate visual feedback
4. Update save/load system if needed
5. Test with various frog combinations
6. Maintain the humor and weirdness factor
