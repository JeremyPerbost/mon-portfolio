# Terminal

Jeu de tir Canvas dans une arène ouverte infinie pavée de tuiles 32×32. Le tank avance dans un monde sans murs et affronte des soldats seuls ou organisés en formations.

- `TerminalGame.js` : composant React, chargement des images et contrôles clavier, souris et tactiles.
- `terminalEngine.js` : génération infinie, caméra, patrouilles, ennemis, projectiles et rendu.
- `terminalAssets.js` : imports et préchargement des sprites utilisés.
- `TerminalGame.css` : interface responsive limitée à `#222323` et `#f0f6f0`.
- `assets/` : copie locale de tous les sprites fournis.

Commandes : flèches ou ZQSD pour se déplacer, Espace ou clic pour tirer. Sur mobile, les commandes sont affichées sous le Canvas.

Le tank commence avec six vies. Chaque zone génère un décor reproductible, mais seule environ une zone sur quatre accueille des soldats indépendants ou une patrouille structurée en grille de 8×2, 8×3 ou 8×4 soldats. Un décor solide écrasé devient un tas de débris, tandis que les flaques restent intactes. Un soldat éliminé laisse un cadavre persistant. Les soldats sont affichés en 16×16 pixels et animés dans les quatre directions avec neuf images horizontalement et trois verticalement. Leurs projectiles mesurent 7×7 pixels. Les soldats coordonnent leur approche, prennent des positions de flanc, esquivent les balles proches et se décalent si un allié bloque leur tir. Les formations avancent vers le tank et se dispersent après de lourdes pertes. Une balle ennemie peut tuer un autre soldat, sans rapporter de points au joueur. Chaque déplacement reste limité à un seul axe. Les obus du tank ont une portée de 320 pixels. Au sol, l'explosion de six images est centrée sur la future tuile et la trace apparaît seulement après l'animation. Sur un soldat, l'explosion est centrée sur sa position et seul le cadavre reste ensuite. Le tank utilise une animation de tir dédiée lorsque ses roues tournent et conserve l'animation classique lorsqu'il tire à l'arrêt. Des avions de chasse traversent aléatoirement la zone depuis les quatre côtés à vitesse constante. Ils larguent un obus qui rétrécit pour simuler sa chute, déclenche l'explosion au sol puis laisse une trace. Les bonus de santé apparaissent dans environ une zone sur deux et ajoutent une vie lorsqu’ils sont ramassés. Le Canvas conserve toujours son ratio 16:9.
