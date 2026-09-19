import { COLORS, createTerminalGame, INITIAL_TANK_SPEED, updateTerminalGame } from "./terminalEngine";

test("crée un monde extensible avec la palette imposée", () => {
  const game = createTerminalGame();
  expect(game.zones.size).toBe(9);
  expect(game.player.speed).toBe(INITIAL_TANK_SPEED);
  expect(COLORS).toEqual({ dark: "#222323", light: "#f0f6f0" });
  const formations = [...game.zones.values()].filter((zone) => zone.formation);
  expect(formations.length).toBeGreaterThan(0);
  expect(formations.every((zone) => zone.enemies.length >= 16 && zone.enemies.length <= 32)).toBe(true);
  expect([...game.zones.values()].every((zone) => zone.decor.length >= 30)).toBe(true);
  expect([...game.zones.values()].flatMap((zone) => zone.decor).every((item) => item.x % 32 === 0 && item.y % 32 === 0)).toBe(true);
  expect(game.zones.get("0,0").speedBonuses.length).toBe(1);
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
  game.player.x = enemy.x - 10;
  game.player.y = enemy.y;
  game.running = true;
  updateTerminalGame(game, 0.01, { x: 1, y: 0, shoot: false });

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

test("augmente la vitesse et retire le bonus ramassé", () => {
  const game = createTerminalGame();
  const bonus = game.zones.get("0,0").speedBonuses[0];
  game.player.x = bonus.x;
  game.player.y = bonus.y;
  game.running = true;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });

  expect(game.player.speed).toBe(INITIAL_TANK_SPEED + 40);
  expect(bonus.collected).toBe(true);
});

test("les tirs ralentissent le tank sans terminer la partie à vitesse zéro", () => {
  const game = createTerminalGame();
  game.running = true;
  game.player.speed = 10;
  game.bullets.push({ owner: "enemy", x: game.player.x, y: game.player.y, vx: 0, vy: 0, life: 1 });
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });
  expect(game.player.speed).toBe(0);
  expect(game.running).toBe(true);

  const initialX = game.player.x;
  updateTerminalGame(game, 0.5, { x: 1, y: 0, shoot: true });
  expect(game.player.x).toBe(initialX);
  expect(game.bullets.some((bullet) => bullet.owner === "player")).toBe(true);
});

test("un soldat au contact ralentit un tank immobile au lieu d'être écrasé", () => {
  const game = createTerminalGame();
  const enemy = game.zones.get("0,0").enemies.find((item) => item.alive);
  game.player.x = enemy.x;
  game.player.y = enemy.y;
  game.running = true;
  updateTerminalGame(game, 0.01, { x: 0, y: 0, shoot: false });

  expect(enemy.alive).toBe(true);
  expect(game.player.speed).toBe(INITIAL_TANK_SPEED - 45);
  expect(game.running).toBe(true);
});

test("un soldat proche poursuit le tank même à courte distance", () => {
  const game = createTerminalGame();
  const enemy = game.zones.get("0,0").enemies.find((item) => item.alive);
  game.player.x = enemy.x + 80;
  game.player.y = enemy.y;
  const before = Math.abs(game.player.x - enemy.x);
  game.running = true;
  updateTerminalGame(game, 0.1, { x: 0, y: 0, shoot: false });

  expect(enemy.x).toBeGreaterThan(game.player.x - before);
  expect(enemy.y).toBe(game.player.y);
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
