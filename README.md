# OpenRubik

OpenRubik is a website for solving, scrambling and learning twisty puzzles. It has 33 puzzles, from the 2×2 and 3×3 to Megaminx, Curvy Copter and Rubik's Clock, and Rem-Level, a colour memory game. Every puzzle has its own page and its own address. The application runs entirely in your browser. It needs no server-side processing and no external libraries.

**Online Version:** [openrubik.com](https://openrubik.com/)

## Features

- Solver for every puzzle: colour the stickers on a flat net, or enter moves, and get a full solution
- Validation of the entered state: wrong colour counts, mirrored colour order, duplicated pieces, twisted corners, flipped edges. Piece names in the message are buttons that highlight the piece on the net and turn the 3D model to it
- Step-by-step solution player with adjustable speed. Every move is shown as a tile that marks the part of the puzzle about to turn
- Long solutions are split into parts of 300 moves
- Scramble pages at `/mix/`: a random scramble of a chosen length, or your own sequence, shown move by move with a progress bar
- Play section: a 3D model you can rotate with the mouse, move buttons that highlight the layer about to turn, and a switch for instant moves with a turn speed slider
- Move history for every solve: the number of moves, the average time per move, the time so far and what is left to finish
- Shared timer with records per puzzle: best, worst, mean, ao5, ao12, recent times
- Settings page at `/settings/`: ten languages named in their own language, light, dark or system theme, accent colour, switches to remove parts of the interface, extra puzzles for the menu, a colour set for every puzzle, instant moves and turn speed defaults
- Auto save for the settings, or a manual Apply with a warning when you leave without saving
- Documentation at `/docs/` and `/<puzzle>/docs/`: inventor, year, number of positions, God's number, average solution length on this site and the world records
- Rem-Level memory game: 2 to 10 colours, adjustable speed, mistake limit, answer time limit, statistics that can be copied or downloaded
- Favicon that changes with the selected puzzle
- Responsive interface for desktop and mobile
- Web Workers for background computation

## Puzzles

The menu shows 2×2, 3×3, Mirror, Pyraminx, Skewb and Rem-Level. All other puzzles are added to the menu in Settings, under Extra puzzles, and stay reachable by their address.

| Puzzle | Solver | Scramble | Docs |
| --- | --- | --- | --- |
| 3x3 | `/` | `/mix/` | `/3x3/docs/` |
| 2x2 | `/2x2/` | `/2x2/mix/` | `/2x2/docs/` |
| 4x4 | `/4x4/` | `/4x4/mix/` | `/4x4/docs/` |
| 5x5 | `/5x5/` | `/5x5/mix/` | `/5x5/docs/` |
| 6x6 | `/6x6/` | `/6x6/mix/` | `/6x6/docs/` |
| 7x7 | `/7x7/` | `/7x7/mix/` | `/7x7/docs/` |
| Mirror Cube | `/mirror/` | `/mirror/mix/` | `/mirror/docs/` |
| Pyraminx | `/pyraminx/` | `/pyraminx/mix/` | `/pyraminx/docs/` |
| Skewb | `/skewb/` | `/skewb/mix/` | `/skewb/docs/` |
| Kilominx | `/kilominx/` | `/kilominx/mix/` | `/kilominx/docs/` |
| Megaminx | `/megaminx/` | `/megaminx/mix/` | `/megaminx/docs/` |
| FTO | `/fto/` | none | `/fto/docs/` |
| Floppy Cube | `/floppy/` | `/floppy/mix/` | `/floppy/docs/` |
| Domino Cube | `/domino/` | `/domino/mix/` | `/domino/docs/` |
| 2x2x3 Tower | `/2x2x3/` | `/2x2x3/mix/` | `/2x2x3/docs/` |
| 2x2x4 Tower | `/2x2x4/` | `/2x2x4/mix/` | `/2x2x4/docs/` |
| 3x3x4 Cuboid | `/3x3x4/` | `/3x3x4/mix/` | `/3x3x4/docs/` |
| Void Cube | `/void/` | `/void/mix/` | `/void/docs/` |
| Ghost Cube | `/ghost/` | `/ghost/mix/` | `/ghost/docs/` |
| Picture Cube | `/picture/` | `/picture/mix/` | `/picture/docs/` |
| Dino Cube | `/dino/` | `/dino/mix/` | `/dino/docs/` |
| Skewb Diamond | `/skewb-diamond/` | `/skewb-diamond/mix/` | `/skewb-diamond/docs/` |
| Pyramorphix | `/pyramorphix/` | `/pyramorphix/mix/` | `/pyramorphix/docs/` |
| Skewb Ultimate | `/skewb-ultimate/` | `/skewb-ultimate/mix/` | `/skewb-ultimate/docs/` |
| Pyraminx Crystal | `/pyraminx-crystal/` | `/pyraminx-crystal/mix/` | `/pyraminx-crystal/docs/` |
| Starminx | `/starminx/` | `/starminx/mix/` | `/starminx/docs/` |
| Redi Cube | `/redi/` | `/redi/mix/` | `/redi/docs/` |
| Helicopter Cube | `/helicopter/` | `/helicopter/mix/` | `/helicopter/docs/` |
| Curvy Copter | `/curvy-copter/` | `/curvy-copter/mix/` | `/curvy-copter/docs/` |
| Master Pyraminx | `/master-pyraminx/` | `/master-pyraminx/mix/` | `/master-pyraminx/docs/` |
| Sliding 15 | `/sliding-15/` | none | `/sliding-15/docs/` |
| Hungarian Rings | `/hungarian-rings/` | none | `/hungarian-rings/docs/` |
| Rubik's Clock | `/rubiks-clock/` | none | `/rubiks-clock/docs/` |
| Rem-Level | `/rem-level/` | none | none |

## Usage

### Solver

1. Pick a puzzle in the top menu.
2. Colour the stickers on the net, or enter moves in the input field.
3. Use the move buttons to turn the model.
4. Click **Solve**.
5. Step through the solution with the player controls. **Back** returns to editing.

Cube moves: `U`, `D`, `L`, `R`, `F`, `B`, with `'` and `2` (for example `R'`, `R2`). On 4×4 wide moves are written `Rw`, `Uw` and so on. Pyraminx uses `U`, `L`, `R`, `B` for a tip with its middle layer and `u`, `l`, `r`, `b` for a tip only. Skewb uses `U`, `R`, `L`, `B`, each turning around the named corner.

The solver expects the cube held with white on top, green in front and red on the right.

### Scramble

1. Open the Scramble page of a puzzle, for example `/2x2/mix/`.
2. Choose the number of moves, or type your own sequence.
3. Click **Scramble** and follow the moves shown under the model.

### Play

1. Click **Scramble** to mix the puzzle, or turn layers with the move buttons.
2. Drag the model to rotate it.
3. Click **To solver** to send the current state to the Solver section.

The timer starts with the first move. Click **Instant** to make every move without animation.

### Timer

Click the timer or press Space to start and stop. Records are stored in the browser separately for every puzzle.

### Rem-Level

Press the logo in the centre to start. Repeat the growing colour sequence; every new colour is a new level. A click outside the statistics returns to the settings.

## Privacy

Settings, timer records and puzzle colours are stored in the browser only. The site can send anonymous usage statistics through Google Analytics. Nothing is sent while no measurement ID is set in the code, and the visitor can switch the statistics off under Settings, Privacy.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Web Workers
- CSS 3D transforms and SVG
- GitHub Pages
- GitHub Actions

No external libraries are used. The solvers, the puzzle engines, state validation and scramble generation are in the files of the [`js`](js) folder.

## Running Locally

Clone the repository:

```bash
git clone https://github.com/Mavox-ID/OpenRubik.git
cd OpenRubik
```

Start a static server in the repository folder:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Project Structure

```text
.
├── .github/workflows/static.yml
├── css/                   shared stylesheets
├── js/                    shared scripts: engines, interface, translations
├── icons/                 favicon and one icon for every puzzle
├── img/                   default picture for Sliding 15
├── docs/                  documentation hub
├── settings/              settings page
├── 2x2/ ... rubiks-clock/ one folder for every puzzle
│   ├── index.html         solver and play
│   ├── mix/               scramble page
│   └── docs/              facts and records
├── index.html             3x3, the home page
├── mix/                   scramble page of the 3x3
├── 404.html
├── manifest.webmanifest
├── robots.txt
├── sitemap.xml
├── og.png
└── .gitignore
```

## Browser Support

A current version of Chrome, Firefox, Edge or Safari is recommended.
