# Energenie MiHome

Pilotez vos prises, adaptateurs et interrupteurs Energenie MiHome depuis Gladys via le cloud MiHome.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Energenie MiHome** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et renseignez :

- **E-mail MiHome** : l'e-mail de votre compte sur [mihome4u.co.uk](https://mihome4u.co.uk/) ;
- **Clé d'API** : affichée dans les paramètres de votre compte MiHome (gardée secrète par Gladys) ;
- **Intervalle de rafraîchissement** : fréquence de lecture du cloud, une minute au minimum.

Enregistrez, puis utilisez **Tester la connexion** : l'intégration indique le nombre d'appareils trouvés. Le service passe uniquement par le cloud : Gladys doit avoir accès à Internet.

## Utilisation

Chaque prise (_control_), prise avec mesure (_monitor_) et interrupteur d'éclairage (_light_) de votre compte est découvert ; les autres types d'appareils MiHome sont ignorés. Ajoutez-les depuis l'onglet Découverte : chacun reçoit un interrupteur Marche/Arrêt, et les prises avec mesure remontent aussi leur puissance instantanée en watts. Les états sont lus à l'intervalle configuré ; une commande depuis Gladys part immédiatement vers le cloud.

## Scènes et tableaux de bord

- **Déclencheur : Prise commutée** : émis quand une prise change d'état hors de Gladys (bouton, appli MiHome). Filtrez sur une prise et sur le nouvel état ; variables : nom de la prise et état.
- **Action : Commuter une prise** : allumer, éteindre ou inverser. Sortie : l'état obtenu.
- **Action : Actualiser les prises** : lit le cloud immédiatement. Sortie : nombre d'appareils.
- **Widget : Prises MiHome** : état de chaque prise, avec des boutons pour tout éteindre ou actualiser.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-energenie-mihome/issues).
