import { COLORS, createTerminalGame, INITIAL_PLAYER_LIVES, planeBombSize, playerShotAssetName, updateTerminalGame } from "./terminalEngine";

test("crée un monde extensible avec la palette imposée", () => {
  const game = createTerminalGame();
  expect(game.zones.size).toBe(9);
  expect(game.player.lives).toBe(INITIAL_PLAYER_LIVES);
  expect(game.impacts).toEqual([]);
  expect(game.explosions).toEqual([]);
  expect(game.planes).toEqual([]);
  expect(game.planeBombs).toEqual([]);
  expect(COLORS).toEqual({ dark: "#222323", light: "#f0f6f0" });
  const formations = [...game.zones.values()].filter((zone) => zone.formation);
  expect(formations.length).toBeGreaterThan(0);
  expect(formations.every((zone) => zone.enemies.length >= 16 && zone.enemies.length <= 32)).toBe(true);
  const zonesWithEnemies = [...game.zones.values()].filter((zone) => zone.enemies.length > 0);
  expect(zonesWithEnemies).toHaveLength(4);
  expect([...game.zones.values()].filter((zone) => zone.healthBonuses.length > 0)).toHaveLength(4);
  expect([...game.zones.values()].every((zone) => zone.decor.length >= 30)).toBe(true);
  expect([...game.zones.values()].flatMap((zone) => zone.decor).every((item) => item.x % 32 === 0 && item.y % 32 === 0)).toBe(true);
  expect(game.zones.get("0,0").healthBonuses.length).toBe(1);
});

test("le tank peut tirer et traverser une ouverture entre deux zones", () => {
  const game = createTerminalGame();
  game.running = true;
  game.player.x = 950;
  game.player.y = 480;
  updateTerminalGame(game, 0.2, { x: 1, y: 0, shoot: false });
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: true });

  expect(game.player.x).toBeGreaterThan(960);
  expect(game.player.facing).toBe("right");
  expect(game.bullets.some((bullet) => bullet.owner === "player") || game.score === 100).toBe(true);
});

test("refuse les déplacements diagonaux", () => {
  const game = createTerminalGame();
  game.running = true;
  const start = { ...game.player };
  updateTerminalGame(game, 0.1, { x: 1, y: -1, shoot: false });

  expect(game.player.x).toBe(start.x);
  expect(game.player.y).toBeLessThan(start.y);
});

test("les soldats changent de position sur un seul axe", () => {
  const game = createTerminalGame();
  game.running = true;
  const before = new Map();
  game.zones.forEach((zone) => zone.enemies.forEach((enemy) => before.set(enemy.id, { x: enemy.x, y: enemy.y })));
  updateTerminalGame(game, 0.1, { x: 0, y: 0, shoot: false });

  let movingEnemies = 0;
  game.zones.forEach((zone) => zone.enemies.forEach((enemy) => {
    const start = before.get(enemy.id);
    if (!start) return;
    if (enemy.x !== start.x || enemy.y !== start.y) movingEnemies += 1;
    expect(enemy.x !== start.x && enemy.y !== start.y).toBe(false);
  }));
  expect(movingEnemies).toBeGreaterThan(0);
});

test("élimine un soldat lorsque le tank lui roule dessus", () => {
  const game = createTerminalGame();
  const enemy = game.zones.get("0,0").enemies.find((item) => item.alive);
  game.player.x = enemy.x;
  game.player.y = enemy.y;
  game.running = true;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });

  expect(enemy.alive).toBe(false);
  expect(enemy.corpse).toBe(true);
  expect(game.score).toBe(100);
});

test("remplace un élément de décor écrasé par des débris persistants", () => {
  const game = createTerminalGame();
  const decor = game.zones.get("0,0").decor.find((item) => !item.asset.startsWith("decorFlaque"));
  game.player.x = decor.x + 16;
  game.player.y = decor.y + 16;
  game.running = true;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });

  expect(decor.crushed).toBe(true);
});

test("conserve les flaques lorsque le tank roule dessus", () => {
  const game = createTerminalGame();
  const puddle = [...game.zones.values()].flatMap((zone) => zone.decor).find((item) => item.asset.startsWith("decorFlaque"));
  game.player.x = puddle.x + 16;
  game.player.y = puddle.y + 16;
  game.running = true;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });

  expect(puddle.crushed).toBe(false);
});

test("ajoute une vie et retire le bonus de santé ramassé", () => {
  const game = createTerminalGame();
  const bonus = game.zones.get("0,0").healthBonuses[0];
  game.player.x = bonus.x;
  game.player.y = bonus.y;
  game.running = true;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });

  expect(game.player.lives).toBe(INITIAL_PLAYER_LIVES + 1);
  expect(bonus.collected).toBe(true);
});

test("oriente un soldat vers le tank pendant son tir", () => {
  const game = createTerminalGame();
  const enemy = game.zones.get("0,0").enemies.find((item) => item.alive);
  game.player.x = enemy.x + 220;
  game.player.y = enemy.y;
  enemy.cooldown = 0;
  enemy.decisionTimer = 10;
  enemy.moveDirection = "up";
  game.running = true;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });

  expect(enemy.facing).toBe("right");
  expect(enemy.shotAnimation).toBeGreaterThan(0);
  expect(game.bullets.some((bullet) => bullet.owner === "enemy" && bullet.vx > 0 && bullet.vy === 0)).toBe(true);
});

test("un projectile ennemi tue le premier soldat touché sans donner de points au joueur", () => {
  const game = createTerminalGame();
  const [target, shooter] = game.zones.get("0,0").enemies.filter((enemy) => enemy.alive);
  game.player.x = 100;
  game.player.y = 100;
  target.x = 500;
  target.y = 500;
  shooter.x = 400;
  shooter.y = 500;
  game.bullets.push({ owner: "enemy", ownerId: shooter.id, x: 470, y: 500, vx: 430, vy: 0, life: 1 });
  game.running = true;
  updateTerminalGame(game, 0.07, { x: 0, y: 0, shoot: false });

  expect(target.alive).toBe(false);
  expect(target.corpse).toBe(true);
  expect(shooter.alive).toBe(true);
  expect(game.score).toBe(0);
});

test("un soldat attend une ligne de tir libre puis tire quand son allié se décale", () => {
  const game = createTerminalGame();
  const [shooter, blocker] = game.zones.get("0,0").enemies.filter((enemy) => enemy.alive);
  shooter.x = 300;
  shooter.y = 300;
  shooter.cooldown = 0;
  shooter.decisionTimer = 10;
  blocker.x = 380;
  blocker.y = 300;
  blocker.decisionTimer = 10;
  game.player.x = 500;
  game.player.y = 300;
  game.running = true;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });

  expect(shooter.blockedShot).toBe(true);
  expect(game.bullets.some((bullet) => bullet.ownerId === shooter.id)).toBe(false);

  blocker.y += 100;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });
  expect(game.bullets.some((bullet) => bullet.ownerId === shooter.id)).toBe(true);
});

test("une formation se réorganise en soldats autonomes après de lourdes pertes", () => {
  const game = createTerminalGame();
  const zone = [...game.zones.values()].find((item) => item.formation);
  const [zoneX, zoneY] = [zone.x, zone.y];
  game.player.x = zoneX * 960 + 480;
  game.player.y = zoneY * 960 + 480;
  zone.enemies.slice(0, Math.ceil(zone.enemies.length / 2)).forEach((enemy) => { enemy.alive = false; });
  game.running = true;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });

  expect(zone.formation).toBeNull();
  expect(zone.enemies.filter((enemy) => enemy.alive).every((enemy) => enemy.formation === false)).toBe(true);
});

test("un soldat esquive latéralement une balle du tank qui approche", () => {
  const game = createTerminalGame();
  const enemy = game.zones.get("0,0").enemies.find((item) => item.alive);
  enemy.x = 400;
  enemy.y = 300;
  enemy.decisionTimer = 10;
  game.player.x = 600;
  game.player.y = 300;
  game.bullets.push({ owner: "player", x: 300, y: 300, vx: 430, vy: 0, life: 1 });
  game.running = true;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });

  expect(enemy.behavior).toBe("dodge");
  expect(enemy.x).toBe(400);
  expect(enemy.y).not.toBe(300);
});

test("un obus du tank s'écrase au sol après une portée limitée", () => {
  const game = createTerminalGame();
  game.zones.forEach((zone) => zone.enemies.forEach((enemy) => { enemy.alive = false; }));
  game.player.facing = "right";
  game.running = true;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: true });
  for (let step = 0; step < 9; step += 1) updateTerminalGame(game, 0.1, { x: 0, y: 0, shoot: false });

  expect(game.bullets.some((bullet) => bullet.owner === "player")).toBe(false);
  expect(game.impacts).toHaveLength(0);
  expect(game.explosions).toHaveLength(1);
  expect((game.explosions[0].x - 16) % 32).toBe(0);
  expect((game.explosions[0].y - 16) % 32).toBe(0);
  expect(game.explosions[0].pendingImpact).toEqual({
    x: game.explosions[0].x - 16,
    y: game.explosions[0].y - 16,
  });
});

test("un soldat touché laisse son cadavre sans tuile d'impact concurrente", () => {
  const game = createTerminalGame();
  game.zones.forEach((zone) => zone.enemies.forEach((enemy) => { enemy.alive = false; }));
  const enemy = game.zones.get("0,0").enemies[0];
  enemy.alive = true;
  enemy.formation = true;
  enemy.x = game.player.x + 100;
  enemy.y = game.player.y;
  game.player.facing = "right";
  game.running = true;
  updateTerminalGame(game, 0.25, { x: 0, y: 0, shoot: true });

  expect(enemy.alive).toBe(false);
  expect(enemy.corpse).toBe(true);
  expect(game.impacts).toHaveLength(0);
  expect(game.explosions).toHaveLength(1);
  expect(game.explosions[0].x).toBe(enemy.x);
  expect(game.explosions[0].y).toBe(enemy.y);
  expect(game.explosions[0].pendingImpact).toBeNull();
  updateTerminalGame(game, 0.5, { x: 0, y: 0, shoot: false });
  expect(game.explosions).toHaveLength(0);
  expect(game.impacts).toHaveLength(0);
});

test("l'animation d'explosion disparaît après ses six images", () => {
  const game = createTerminalGame();
  game.zones.forEach((zone) => zone.enemies.forEach((enemy) => { enemy.alive = false; }));
  game.player.facing = "right";
  game.running = true;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: true });
  for (let step = 0; step < 9; step += 1) updateTerminalGame(game, 0.1, { x: 0, y: 0, shoot: false });
  expect(game.explosions).toHaveLength(1);
  expect(game.impacts).toHaveLength(0);
  const pendingImpact = { ...game.explosions[0].pendingImpact };
  updateTerminalGame(game, 0.5, { x: 0, y: 0, shoot: false });
  expect(game.explosions).toHaveLength(0);
  expect(game.impacts).toHaveLength(1);
  expect(game.impacts[0]).toEqual(pendingImpact);
});

test("utilise l'animation de tir roulé seulement pendant un déplacement", () => {
  const game = createTerminalGame();
  game.running = true;
  updateTerminalGame(game, 0.01, { x: 1, y: 0, shoot: true });

  expect(game.player.moving).toBe(true);
  expect(playerShotAssetName(game.player)).toBe("playerShotRunRight");

  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: true });
  expect(game.player.moving).toBe(false);
  expect(playerShotAssetName(game.player)).toBe("playerShotRight");
});

test("les avions peuvent arriver des quatre côtés à vitesse constante", () => {
  const directions = new Set();
  for (let raid = 0; raid < 20; raid += 1) {
    const game = createTerminalGame();
    game.running = true;
    game.airRaidCount = raid;
    game.airRaidTimer = 0;
    updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });
    const plane = game.planes[0];
    directions.add(plane.direction);
    expect(Math.hypot(plane.vx, plane.vy)).toBe(500);
    const before = { x: plane.x, y: plane.y };
    updateTerminalGame(game, 0.1, { x: 0, y: 0, shoot: false });
    expect(Math.hypot(plane.x - before.x, plane.y - before.y)).toBeCloseTo(50, 5);
  }
  expect(directions).toEqual(new Set(["up", "right", "down", "left"]));
});

test("l'obus de l'avion rétrécit puis déclenche une explosion au sol", () => {
  const game = createTerminalGame();
  game.running = true;
  game.airRaidTimer = 0;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });
  game.planes[0].dropTimer = 0;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });
  expect(game.planeBombs).toHaveLength(1);
  const firstSize = planeBombSize(game.planeBombs[0]);

  updateTerminalGame(game, 0.35, { x: 0, y: 0, shoot: false });
  expect(planeBombSize(game.planeBombs[0])).toBeLessThan(firstSize);
  updateTerminalGame(game, 0.6, { x: 0, y: 0, shoot: false });
  expect(game.planeBombs).toHaveLength(0);
  expect(game.explosions).toHaveLength(1);
  expect(game.impacts).toHaveLength(0);
  updateTerminalGame(game, 0.5, { x: 0, y: 0, shoot: false });
  expect(game.explosions).toHaveLength(0);
  expect(game.impacts).toHaveLength(1);
});
