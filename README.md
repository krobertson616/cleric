# The Mercy Bell
A short first-person fantasy RPG prototype made with Three.js. Travel to Lowmere, treat Nell and Tomas, explore a drowned foundry and sever the Drowner's hold on the village.

## Run
Serve the repository root as a static website. For example, run `python3 -m http.server 8000` here and open http://localhost:8000 in a WebGL 2 browser. No build, external assets, account or API keys are needed. Browser storage holds a single local checkpoint.

## Controls
Use WASD to move and the mouse to look. If your browser won't capture the pointer, drag to look or use the arrow keys. E interacts, Q rings, left click or Space strikes, and R spends Grace to heal. Shift runs. Escape pauses the game. Touch controls are available too.

Three.js, Cinzel and DM Sans are distributed with their respective licenses in vendor. The AI-generated cover, actor, material and scenery sheets are in art/. The game samples them into native-resolution sprites and repeating surfaces. Three.js renders the world and the weapon view separately. Web Audio handles the sound effects.

## Rebuilding the Gothic stonework
The packaged meshes already work. To change the arch or clustered column, edit tools/carve.py and run Blender from the project root.

```
blender -b -t 2 --factory-startup --python tools/carve.py -- art/carvings.json
```

The export stores indexed geometry in millimeters. The game generates face UVs at load time.
