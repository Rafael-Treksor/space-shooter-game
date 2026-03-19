# Retro 2D Space Shooter — Game Spec

## Overview

A vertical-scrolling retro space shooter built with **Phaser 3**. The player pilots a spaceship through three increasingly difficult stages, each ending with a boss fight. Collect power-ups, rack up a high score, and survive waves of alien enemies.

---

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | Phaser 3 (latest) |
| Language | JavaScript (ES modules) |
| Renderer | WebGL with Canvas fallback |
| Build tool | Vite |
| Target | Browser (desktop) |

---

## Core Requirements

### Gameplay
- **Vertical scrolling** top-down perspective; background scrolls downward continuously
- **Player ship** moves freely in all 8 directions within the screen bounds
- **Auto-fire** with held spacebar or mouse button; tap for single shot
- **Lives system** — 3 lives, respawn on death, game over when all lives lost
- **Score** — awarded for each enemy killed; multiplier increases with consecutive kills
- **High score** — top 5 scores stored in `localStorage`, name entry on game over

### Enemies
- **Small enemies** — fast, low health, fly in formation patterns
- **Medium enemies** — moderate speed and health, shoot back
- **Large enemies** — slow, high health, fire spreads
- Each milestone introduces at least one new enemy type

### Boss Fights
- Each milestone ends with a boss
- Boss has a visible health bar
- Boss has multiple attack phases based on remaining HP
- Defeating the boss completes the milestone

### Power-ups
- Drop randomly from destroyed enemies (15% chance)
- 4 types: **Spread shot**, **Shield**, **Speed boost**, **Score multiplier**
- Power-ups are timed (10s) except Shield which absorbs one hit

### Audio
- Retro chiptune background music per stage (Web Audio API or Phaser Sound)
- SFX: shoot, enemy hit, explosion, power-up collect, player death, boss intro

### UI
- HUD: score (top-left), lives (top-right), boss health bar (bottom, visible during boss fight)
- Main menu: title, Start, High Scores
- Pause screen: Resume, Quit to Menu
- Game Over screen: final score, name entry if top 5, leaderboard

---

## Asset Base Path

All assets live under:
```
Legacy Collection/Assets/
```

Paths below are relative to that base.

---

## Milestone 1 — Core Loop (Playable)

**Goal:** A complete, playable game loop — scrolling background, player ship, basic enemies, shooting, explosions, lives, and score.

### What's in Milestone 1
- Scrolling parallax space background
- Player ship with thrust animation
- Single fire weapon (laser bolt)
- 2 enemy types (small, medium) in simple wave patterns
- Explosion on enemy/player death
- HUD: score + lives
- Main menu and Game Over screen
- No boss yet — ends after 3 waves

### Assets — Milestone 1

#### Player Ship
| Asset | Path |
|---|---|
| Ship spritesheet (10 variants) | `Packs/SpaceShipShooter/spritesheets/ship.png` |
| Ship individual frames | `Packs/SpaceShipShooter/Sprites/Ship/ship1.png` … `ship10.png` |
| Thrust animation | `Misc/spaceship-unit/Spritesheets/separated sprites/thrust.png` |
| Ship + thrust combined | `Misc/spaceship-unit/Spritesheets/Spritesheet.png` |
| Alt ship (fast/agile) | `Misc/Warped Fast Ship Files/Sprites/ship-sprites/ship-01.png` … `ship-05.png` |
| Alt ship spritesheet (fly) | `Misc/Warped Fast Ship Files/Spritesheets/ship-fly-preview.png` |

#### Background
| Asset | Path |
|---|---|
| Stars layer (parallax back) | `Environments/space_background_pack/Blue Version/layered/blue-stars.png` |
| Deep space layer | `Environments/space_background_pack/Blue Version/layered/blue-back.png` |
| Planet (mid layer) | `Environments/space_background_pack/Blue Version/layered/prop-planet-big.png` |
| Small planet | `Environments/space_background_pack/Blue Version/layered/prop-planet-small.png` |
| Classic parallax bg | `Environments/space_background_pack/Old Version/layers/parallax-space-backgound.png` |
| Far planets | `Environments/space_background_pack/Old Version/layers/parallax-space-far-planets.png` |
| Ring planet | `Environments/space_background_pack/Old Version/layers/parallax-space-ring-planet.png` |
| Stars (old) | `Environments/space_background_pack/Old Version/layers/parallax-space-stars.png` |
| Top-down space stage back | `Environments/top-down-space-environment/PNG/layers/stage-back.png` |
| Top-down space sprites | `Environments/top-down-space-environment/PNG/layers/sprites.png` |

#### Enemies (Milestone 1)
| Asset | Path |
|---|---|
| Small enemy spritesheet | `Packs/SpaceShipShooter/spritesheets/enemy-small.png` |
| Small enemy frames | `Packs/SpaceShipShooter/Sprites/EnemySmall/enemy-small1.png`, `enemy-small2.png` |
| Medium enemy spritesheet | `Packs/SpaceShipShooter/spritesheets/enemy-medium.png` |
| Medium enemy frames | `Packs/SpaceShipShooter/Sprites/Enemy Medium/enemy-medium1.png`, `enemy-medium2.png` |
| Shooter enemy spritesheet | `Packs/SpaceShooter/Space Shooter files/enemy/spritesheet.png` |
| Shooter enemy frames | `Packs/SpaceShooter/Space Shooter files/enemy/sprites/enemy1.png` … `enemy5.png` |

#### Weapons & Projectiles
| Asset | Path |
|---|---|
| Player laser bolts spritesheet | `Packs/SpaceShipShooter/spritesheets/laser-bolts.png` |
| Laser bolt frames | `Packs/SpaceShipShooter/Sprites/Laser Bolts/laser-bolts1.png` … `laser-bolts4.png` |
| Player shoot frames | `Packs/SpaceShooter/Space Shooter files/shoot/shoot1.png`, `shoot2.png` |
| Enemy projectile spritesheet | `Misc/EnemyProjectile/spritesheet.png` |
| Enemy projectile frames | `Misc/EnemyProjectile/Sprites/frame1.png`, `frame2.png` |
| Bolt FX spritesheet | `Misc/Warped shooting fx/Bolt/spritesheet.png` |
| Bolt FX frames | `Misc/Warped shooting fx/Bolt/Sprites/bolt1.png` … `bolt4.png` |

#### Explosions & Hit Effects
| Asset | Path |
|---|---|
| Explosion spritesheet (main) | `Misc/Explosion/spritesheet/explosion-animation.png` |
| Explosion frames | `Misc/Explosion/sprites/explosion-animation1.png` … `explosion-animation9.png` |
| Explosion variant A spritesheet | `Misc/Explosions pack/explosion-1-a/spritesheet.png` |
| Explosion variant B spritesheet | `Misc/Explosions pack/explosion-1-b/spritesheet.png` |
| Explosion variant C spritesheet | `Misc/Explosions pack/explosion-1-c/spritesheet.png` |
| Hit flash | `Packs/SpaceShooter/Space Shooter files/flash/flash.png` |
| Hit effect spritesheet | `Packs/SpaceShooter/Space Shooter files/Hit/hit.png` |
| Hit frames | `Packs/SpaceShooter/Space Shooter files/Hit/sprites/hit1.png` … `hit4.png` |
| Hit impact frames | `Misc/Hit/Sprites/hit1.png`, `hit2.png`, `hit3.png` |
| Hit FX spritesheet (set 1) | `Misc/Warped shooting fx/hits/Hits-1/spritesheet.png` |
| Spark FX spritesheet | `Misc/Warped shooting fx/spark/spritesheet.png` |

#### Enemy Death
| Asset | Path |
|---|---|
| Enemy death spritesheet | `Misc/EnemyDeath/spritesheet.png` |
| Enemy death frames | `Misc/EnemyDeath/Sprites/enemy-death1.png` … `enemy-death8.png` |
| Enemy explosion spritesheet | `Characters/top-down-shooter-enemies/spritesheets/enemy-explosion.png` |

---

## Milestone 2 — Enemies, Power-ups & High Score (Playable)

**Goal:** Expanded gameplay with 3 enemy types, flying alien enemies, asteroids as hazards, 4 power-up types, and a persistent local leaderboard.

### What's in Milestone 2
- Everything from Milestone 1
- 3 wave formations per run, each with harder enemy compositions
- 2 new enemy types: alien flyer, top-down shooter enemy
- Asteroids as destructible/passthrough hazards
- 4 power-ups dropping from enemies
- Spread shot weapon variant
- High score screen with name entry
- Pause menu

### Assets — Milestone 2

#### New Enemies
| Asset | Path |
|---|---|
| Top-down shooter enemy 01 spritesheet | `Characters/top-down-shooter-enemies/spritesheets/enemy-01.png` |
| Top-down shooter enemy 02 spritesheet | `Characters/top-down-shooter-enemies/spritesheets/enemy-02.png` |
| Top-down shooter enemy 03 spritesheet | `Characters/top-down-shooter-enemies/spritesheets/enemy-03.png` |
| Enemy 01 frames | `Characters/top-down-shooter-enemies/sprites/enemy-01/_0000_Layer-1.png` … `_0004_5.png` |
| Enemy 02 frames | `Characters/top-down-shooter-enemies/sprites/enemy-02/_0000_Layer-1.png` … `_0003_Layer-4.png` |
| Enemy 03 frames | `Characters/top-down-shooter-enemies/sprites/enemy-03/_0000_Layer-1.png` … `_0003_Layer-4.png` |
| Alien flying enemy spritesheet | `Characters/alien-flying-enemy/spritesheet.png` |
| Alien flying enemy frames | `Characters/alien-flying-enemy/sprites/alien-enemy-flying1.png` … `alien-enemy-flying8.png` |
| Big enemy spritesheet | `Packs/SpaceShipShooter/spritesheets/enemy-big.png` |
| Big enemy frames | `Packs/SpaceShipShooter/Sprites/EnemyBig/enemy-big1.png`, `enemy-big2.png` |

#### Asteroids
| Asset | Path |
|---|---|
| Asteroid (large) | `Packs/SpaceShooter/Space Shooter files/asteroids/asteroid.png` |
| Asteroid (small) | `Packs/SpaceShooter/Space Shooter files/asteroids/asteroid-small.png` |
| Asteroid pack 1–5 | `Packs/asteroid-fighter/PNG/asteroids/asteroid-1.png` … `asteroid-5.png` |
| Space env asteroid 01–05 | `Environments/top-down-space-environment/PNG/layers/cut-out-sprites/asteroid-01.png` … `asteroid-05.png` |
| Space env asteroids (bg pack) | `Environments/space_background_pack/Blue Version/layered/asteroid-1.png`, `asteroid-2.png` |

#### Power-ups
| Asset | Path |
|---|---|
| Power-up spritesheet | `Packs/SpaceShipShooter/spritesheets/power-up.png` |
| Power-up frames (4 types) | `Packs/SpaceShipShooter/Sprites/PowerUps/power-up1.png` … `power-up4.png` |

#### New Weapons
| Asset | Path |
|---|---|
| Charged shot spritesheet | `Misc/Warped shooting fx/charged/spritesheet.png` |
| Charged shot frames | `Misc/Warped shooting fx/charged/Sprites/charged1.png` … `charged6.png` |
| Crossed/spread shot spritesheet | `Misc/Warped shooting fx/crossed/spritesheet.png` |
| Crossed shot frames | `Misc/Warped shooting fx/crossed/Sprites/crossed1.png` … `crossed6.png` |
| Waveform shot spritesheet | `Misc/Warped shooting fx/waveform/spritesheet.png` |
| Waveform shot frames | `Misc/Warped shooting fx/waveform/Sprites/waveform1.png` … `waveform4.png` |
| Pulse shot frames | `Misc/Warped shooting fx/Pulse/Sprites/pulse1.png` … `pulse4.png` |

#### More Hit Effects
| Asset | Path |
|---|---|
| Hit FX set 2 spritesheet | `Misc/Warped shooting fx/hits/Hits-2/spritesheet.png` |
| Hit FX set 3 spritesheet | `Misc/Warped shooting fx/hits/Hits-3/spritesheet.png` |
| Explosion variant D spritesheet | `Misc/Explosions pack/explosion-1-d/spritesheet.png` |
| Explosion variant E spritesheet | `Misc/Explosions pack/explosion-1-e/spritesheet.png` |

---

## Milestone 3 — Boss Fight, Full Game & Polish (Playable)

**Goal:** A complete, polished game with a boss fight, full audio, a refined parallax background, alt player ship, and a proper title screen.

### What's in Milestone 3
- Everything from Milestones 1 & 2
- Full boss fight with 3 phases, health bar, multi-cannon attacks
- Mech/bipedal unit as a mini-boss mid-stage
- Alt player ship selectable from main menu
- Planets/eclipse as decorative background elements
- Chiptune BGM + full SFX integration
- Game Over → leaderboard → play again full loop
- Screen shake on boss hit and player death

### Assets — Milestone 3

#### Boss
| Asset | Path |
|---|---|
| Boss spritesheet | `Misc/top-down-boss/PNG/spritesheets/boss.png` |
| Boss thrust spritesheet | `Misc/top-down-boss/PNG/spritesheets/boss-thrust.png` |
| Boss cannon left | `Misc/top-down-boss/PNG/spritesheets/cannon-left.png` |
| Boss cannon right | `Misc/top-down-boss/PNG/spritesheets/cannon-right.png` |
| Boss rays attack spritesheet | `Misc/top-down-boss/PNG/spritesheets/rays.png` |
| Boss bolt attack spritesheet | `Misc/top-down-boss/PNG/spritesheets/bolt.png` |
| Boss helmet | `Misc/top-down-boss/PNG/spritesheets/helmet.png` |
| Boss body frames | `Misc/top-down-boss/PNG/sprites/boss/_0000_Layer-1.png` … `_0004_Layer-5.png` |
| Boss ray frames | `Misc/top-down-boss/PNG/sprites/rays/_0000_Layer-1.png` … `_0010_Layer-11.png` |
| Boss bolt frames | `Misc/top-down-boss/PNG/sprites/bolt/_0000_Layer-2.png`, `_0001_Layer-1.png` |
| Boss thrust frames | `Misc/top-down-boss/PNG/sprites/thrust/_0000_Layer-2.png`, `_0001_Layer-1.png` |

#### Mini-Boss / Elite Enemies
| Asset | Path |
|---|---|
| Mech unit spritesheet | `Characters/mech-unit/spritesheet/mech-unit.png` |
| Mech unit frames | `Characters/mech-unit/sprites/mech-unit-export1.png` … `mech-unit-export10.png` |
| Bipedal unit spritesheet | `Characters/bipedal-Unit/spritesheet.png` |
| Bipedal unit frames | `Characters/bipedal-Unit/sprites/bipedal-unit1.png` … `bipedal-unit7.png` |

#### Alt Player Ship
| Asset | Path |
|---|---|
| Ship 01 spritesheet (red) | `Characters/top-down-shooter-ship/spritesheets/red/ship-01.png` |
| Ship 02 spritesheet (red) | `Characters/top-down-shooter-ship/spritesheets/red/ship-02.png` |
| Ship 03 spritesheet (red) | `Characters/top-down-shooter-ship/spritesheets/red/ship-03.png` |
| Ship 04 spritesheet (red) | `Characters/top-down-shooter-ship/spritesheets/red/ship-04.png` |
| Ship 01 spritesheet (yellow) | `Characters/top-down-shooter-ship/spritesheets/yellow/ship-01.png` |
| Ship 02 spritesheet (yellow) | `Characters/top-down-shooter-ship/spritesheets/yellow/ship-02.png` |
| Ship thrust 01 | `Characters/top-down-shooter-ship/spritesheets/thrust/ship-01.png` |
| Ship thrust 03 | `Characters/top-down-shooter-ship/spritesheets/thrust/ship-03.png` |

#### Enhanced Background
| Asset | Path |
|---|---|
| Big planet (old parallax) | `Environments/space_background_pack/Old Version/layers/parallax-space-big-planet.png` |
| Eclipse 1 | `Environments/top-down-space-environment/PNG/layers/cut-out-sprites/eclipse-1.png` |
| Eclipse 2 | `Environments/top-down-space-environment/PNG/layers/cut-out-sprites/eclipse-2.png` |
| Planet (top-down env) | `Environments/top-down-space-environment/PNG/layers/cut-out-sprites/planet.png` |
| Asteroid fighter background | `Packs/asteroid-fighter/PNG/background.png` |
| Asteroid fighter planet | `Packs/asteroid-fighter/PNG/planet.png` |

#### Final Explosion Variants
| Asset | Path |
|---|---|
| Explosion variant F spritesheet | `Misc/Explosions pack/explosion-1-f/Sprites.png` |
| Explosion variant G spritesheet | `Misc/Explosions pack/explosion-1-g/spritesheet.png` |
| Hit FX set 4 spritesheet | `Misc/Warped shooting fx/hits/Hits-4/spritesheet.png` |
| Hit FX set 5 spritesheet | `Misc/Warped shooting fx/hits/Hits-5/spritesheet.png` |
| Hit FX set 6 spritesheet | `Misc/Warped shooting fx/hits/Hits-6/spritesheet.png` |

---

## Milestone Summary

| Milestone | Playable? | Key Deliverable |
|---|---|---|
| **M1 — Core Loop** | Yes | Ship, enemies, shooting, scrolling bg, lives, score, game over |
| **M2 — Depth** | Yes | +3 enemy types, asteroids, 4 power-ups, high score leaderboard |
| **M3 — Full Game** | Yes | Boss fight, mini-boss, alt ships, audio, polished full game loop |

---

## Scene Structure (Phaser 3)

```
BootScene        → preload all assets
MenuScene        → title, start, high scores
GameScene        → main game loop (M1+)
  ├── Stage 1    → waves + no boss (M1)
  ├── Stage 2    → waves + boss (M3)
HUDScene         → overlaid score/lives HUD
PauseScene       → pause overlay (M2+)
GameOverScene    → score entry + leaderboard
LeaderboardScene → top 5 scores (M2+)
```

---

## Controls

| Input | Action |
|---|---|
| Arrow keys / WASD | Move ship |
| Spacebar (hold) | Shoot |
| P / Esc | Pause |
| Enter | Confirm (menus) |
