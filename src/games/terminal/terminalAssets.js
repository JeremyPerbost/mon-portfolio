import bullet from "./assets/balle.png";
import tankExplosion from "./assets/new_sprites/explosion_anim.png";
import tankImpact from "./assets/new_sprites/tuile_impact_balle_tank.png";
import fighterPlane from "./assets/new_sprites/plane.png";
import fighterPlaneShell from "./assets/new_sprites/obus_plane.png";
import healthBonus from "./assets/bonus_sante_spritesheet.png";
import tileBlank from "./assets/tile_blank.png";
import decorBarbelerHorizontal from "./assets/decor/barbeler_horizontal.png";
import decorBarbelerVertical from "./assets/decor/barbeler_vertical.png";
import decorBlocAntichar from "./assets/decor/bloc_antichar.png";
import corpse from "./assets/decor/cadavre.png";
import debris from "./assets/decor/debris.png";
import decorFlaque1 from "./assets/decor/flaque1.png";
import decorFlaque2 from "./assets/decor/flaque2.png";
import decorFlaque3 from "./assets/decor/flaque3.png";
import decorMitrailletteDroite from "./assets/decor/mitraillette_droite.png";
import decorMitrailletteGauche from "./assets/decor/mitraillette_gauche.png";
import enemyDown from "./assets/soldat_walk_bas.png";
import enemyLeft from "./assets/soldat_walk_left.png";
import enemyRight from "./assets/soldat_walk_right.png";
import enemyUp from "./assets/soldat_walk_up.png";
import playerDown from "./assets/spritesheet_player/player_down.png";
import playerLeft from "./assets/spritesheet_player/player_left.png";
import playerRight from "./assets/spritesheet_player/player_right.png";
import playerUp from "./assets/spritesheet_player/player_up.png";
import playerShotDown from "./assets/spritesheet_player/player_shot_down.png";
import playerShotLeft from "./assets/spritesheet_player/player_shot_left.png";
import playerShotRight from "./assets/spritesheet_player/player_shot_right.png";
import playerShotUp from "./assets/spritesheet_player/player_shot_up.png";
import playerShotRunDown from "./assets/new_sprites/player_shot_down_run.png";
import playerShotRunLeft from "./assets/new_sprites/player_shot_left_run.png";
import playerShotRunRight from "./assets/new_sprites/player_shot_right_run.png";
import playerShotRunUp from "./assets/new_sprites/player_shot_up_run.png";

const sources = {
  bullet,
  tankExplosion,
  tankImpact,
  fighterPlane,
  fighterPlaneShell,
  healthBonus,
  tileBlank,
  decorBarbelerHorizontal,
  decorBarbelerVertical,
  decorBlocAntichar,
  corpse,
  debris,
  decorFlaque1,
  decorFlaque2,
  decorFlaque3,
  decorMitrailletteDroite,
  decorMitrailletteGauche,
  enemyDown,
  enemyLeft,
  enemyRight,
  enemyUp,
  playerDown,
  playerLeft,
  playerRight,
  playerUp,
  playerShotDown,
  playerShotLeft,
  playerShotRight,
  playerShotUp,
  playerShotRunDown,
  playerShotRunLeft,
  playerShotRunRight,
  playerShotRunUp,
};

export function loadTerminalAssets() {
  return Promise.all(Object.entries(sources).map(([name, source]) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve([name, image]);
    image.onerror = reject;
    image.src = source;
  }))).then((entries) => Object.fromEntries(entries));
}
