# Terminal

Jeu de tir Canvas dans une arène ouverte infinie pavée de tuiles 32×32. Le tank avance dans un monde sans murs et affronte des soldats seuls ou organisés en formations.

- `TerminalGame.js` : composant React, chargement des images et contrôles clavier, souris et tactiles.
- `terminalEngine.js` : génération infinie, caméra, patrouilles, ennemis, projectiles et rendu.
- `terminalAssets.js` : imports et préchargement des sprites utilisés.
- `TerminalGame.css` : interface responsive limitée à `#222323` et `#f0f6f0`.
- `assets/` : copie locale de tous les sprites fournis.

Commandes : flèches ou ZQSD pour se déplacer, Espace ou clic pour tirer. Sur mobile, les commandes sont affichées sous le Canvas.

Chaque zone génère un décor reproductible et des soldats indépendants ou une formation de 8×2, 8×3 ou 8×4 soldats. Un décor solide écrasé devient un tas de débris, tandis que les flaques restent intactes. Un soldat éliminé laisse un cadavre persistant. Les soldats sont affichés en 16×16 pixels et animés dans les quatre directions avec neuf images horizontalement et trois verticalement. Leurs projectiles mesurent 7×7 pixels. Ils avancent vers le tank, tirent et tentent de l'atteindre au contact, toujours sur un seul axe à la fois. Le tank écrase les soldats lorsqu'il roule suffisamment vite. Sa vitesse diminue sous les tirs et lors des contacts à faible allure ; elle peut tomber à zéro sans terminer la partie. Il peut encore tirer ou recommencer. Les bonus animés augmentent la vitesse. Le Canvas conserve toujours son ratio 16:9.
