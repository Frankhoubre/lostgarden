# Fiches Lost Garden dans les bases de référence

Dossiers de soumission prêts à coller. Chaque section reprend les champs réels du formulaire de la base concernée.

Je ne peux pas créer les comptes ni envoyer les formulaires à ta place : ce sont des inscriptions et des publications en ton nom. Tout le reste est fait ici, il te reste le copier-coller et le bouton d'envoi.

## État des lieux, revérifié le 20 décembre 2026

| Base | État | Identifiant | Ce qu'il reste à faire |
|---|---|---|---|
| IMDb | **Validé (20/12/2026)** : genres, liens TheTVDB/FilmFreeway & synopsis Ep 1/Ep 2 en ligne. Autres films **validés** : *VOIDBORN* (`tt39131154`), *Ronces* (`tt53736691`), *The Seam* (`tt53736710`). *OUT OF FRAME* soumis (`#261220-124427-703000`, `16/12/2026`). | `tt43459291` (Ep 1 `tt43459679`, Ep 2 `tt46043260`) | Récupérer le `tt...` d'*OUT OF FRAME* dès validation |
| TMDB | À jour (19/12/2026) : synopsis EN, 2 épisodes, 4 genres, IMDb, Wikidata & TheTVDB `486592` | `325287` | Ajouter un backdrop / bande-annonce si souhaité (épisodes complets interdits en Videos) |
| Wikidata | À jour (19/12/2026) : `P1113 = 2`, Ep 1 & 2, IMDb, TMDB, TheTVDB (`P4835`), YouTube (`P11245`), IG (`P2003`), TikTok (`P7085`) | `Q140266760` | Ajouter d'autres bases quand créées (ANN / SensCritique) |
| Anime News Network | Soumise le 4 septembre 2026 | | Toujours dans la file publique (1 136 titres en attente au 19/12/2026) |
| TheTVDB | Supprimée par modération (20/12/2026, `REF-3005113` : « Web Series minimum requirements have not been met »). Retirée du `sameAs`. | | Seuls *The Seam* (`378141`) et *OUT OF FRAME* (`378142`) sont approuvés sur TheTVDB |
| SensCritique | Absente | | À créer via le Wiki (connexion requise) |
| Trakt | Vérification Cloudflare (`403`) | | À ouvrir manuellement pour récupérer l'URL importée depuis TMDB `325287` |
| AniList | Inéligible | | Ne pas soumettre |
| MyAnimeList | Inéligible | | Ne pas soumettre |

Frank Houbre a aussi son propre élément Wikidata, `Q139094807`, décrit comme « French entrepreneur and AI-assisted animation filmmaker », déjà rattaché à Lost Garden comme créateur, réalisateur et scénariste. Sur IMDb, les crédits sont complets : réalisation, scénario, production, musique, image et montage, tous à son nom.

TMDB n'était donc pas bloqué, contrairement à ce que la règle « amateur content » laissait craindre. Les sélections en festival, notamment le Seoul International AI Film Festival et la finale du AI London Festival, ont fait le travail.

### Les deux points litigieux sont tranchés

**Le nom du chevalier est Lanterne.** Jamais Sol. Le site a été corrigé le 4 septembre 2026 : fiches personnages, page Vision, page Process et nouveaux articles, dans les quatre langues, translittérations japonaise et coréenne comprises. Les clés internes et le nom du fichier image restent inchangés, ils ne sont pas visibles.

**La date de sortie est le 29 mai 2026.** La page YouTube de l'épisode donne une mise en ligne au 29 mai 2026 à 14h05, ce qui confirme IMDb, TMDB et Wikidata contre le site. Les données structurées du site ont été corrigées et lisent maintenant cette date depuis `EPISODE_ONE.publishedAt`. Le texte affiché annonce toujours une première au 2 juin, ce qui reste un choix éditorial : si le 2 juin correspond à autre chose, une annonce ou un lancement de site, garde-le, mais ne le mets dans aucune fiche.

## AniList et MyAnimeList sont fermés, et ce n'est pas négociable

Vérifié le 4 septembre 2026, dans leurs règles officielles.

**AniList** n'accepte que trois catégories : anime, avec un contrôle créatif significatif de studios japonais ; aeni, studios sud-coréens ; donghua, studios chinois ou taïwanais. Leur propre exemple de refus est RWBY, qui a pourtant un doublage japonais et une diffusion à la télévision japonaise, mais dont la production et l'équipe principale sont américaines. C'est aussi pour ça que leur formulaire ne propose que quatre pays d'origine, Chine, Japon, Corée du Sud, Taïwan, avec Japon par défaut et aucun moyen de vider le champ.

J'ai rempli leur formulaire jusqu'à ce point puis je me suis arrêté. Soumettre revenait à déclarer une production française comme japonaise dans une base publique, sous ton compte. Ça ne se fait pas, et une soumission refusée abîme la réputation du compte pour les suivantes.

**MyAnimeList** applique la même logique : l'œuvre doit être produite professionnellement au Japon et destinée au marché japonais. RWBY y est refusé pour les mêmes raisons.

Ce n'est pas une question de qualité de la fiche ni de notoriété du projet. Ces deux bases définissent l'animé par son pays de production, et Lost Garden est français. Aucun dossier, aussi bien préparé soit-il, ne passera.

**Anime News Network est la seule des trois qui accepte l'animation non japonaise**, ce qui en fait la seule qui comptait vraiment. La soumission est partie.

### Où récupérer cette visibilité à la place

Puisque les deux bases communautaires sont fermées, le poids se reporte sur ce qui existe déjà et sur ce qui est ouvert :

- enrichir Wikidata, qui n'a aucune restriction de pays et qui alimente le Knowledge Graph
- compléter IMDb et TMDB, tous deux déjà en ligne et sans contrainte régionale
- viser les bases de cinéma d'animation et de festivals plutôt que les bases d'anime japonais, puisque c'est là que se range réellement une production française primée en festival

## Bloc de données commun

À réutiliser tel quel partout.

- Titre principal : `Lost Garden`
- Titre de l'épisode 1 : `The Awakening of the Lantern Knight`
- Titre de l'épisode 2 : `The King Beneath the Vault`
- Protagoniste : `Lanterne`, le 12e Chevalier. Second rôle : `Rose`
- Type : ONA (Original Net Animation)
- Format : série, 2 épisodes diffusés
- Durée : 17 min pour l'épisode 1, 21 min pour l'épisode 2
- Première diffusion : 29 mai 2026. Épisode 2 : 15 septembre 2026
- Pays : France
- Studio / production : indépendant, Frank Houbre (studio d'une personne)
- Source : original
- Genres : Fantasy, Adventure, Drama. Thèmes : dark fantasy, post-apocalyptique, monde souterrain
- Langue audio : anglais. Sous-titres et site : anglais, français, japonais, coréen
- Classification : tous publics à partir de 12 ans, pas de contenu explicite
- Site officiel : `https://lostgarden.world`
- Épisode 1 : `https://youtu.be/eZ_JlaLDJ-8`
- Épisode 2 : `https://youtu.be/z-YRrutXaFE`
- Chaîne officielle : `https://www.youtube.com/@lostgardenanime`
- Kit presse : `https://lostgarden.world/en/press`
- Notes de production : `https://lostgarden.world/en/process`
- Contact : `lostgarden.world@gmail.com`

Équipe, à recopier dans chaque champ de rôle :

- Original creator, writer, director, editor : Frank Houbre
- Production : Frank Houbre (independent)

Synopsis court, 40 mots, pour les champs limités :

> Lanterne, a hollow knight, wakes alone beneath the earth with no memory and no voice. Guided by a glowing medallion, he sets out to protect Rose, a mysterious child, across a buried world of blue forests and forgotten machines.

Synopsis long, pour les champs de description :

> Lost Garden is an independent dark fantasy series set in a vast underground world of blue forests, ancient ruins, forgotten machines and ghostly presences.
>
> The first episode follows Lanterne, a silent knight who wakes alone on an altar with no memory of what he has become. He cannot speak. Only hollow metallic sounds and quiet gestures reveal what he feels. A glowing medallion guides him toward Rose, a mysterious child whose memory seems bound to his own existence.
>
> The episode lays the foundations of a series about memory, transmission, sacrifice, and the possibility of still loving in a world almost entirely lost.
>
> Written, directed, animated and edited by one person, Frank Houbre, using an AI-assisted production workflow under human direction.

Note pour les modérateurs, à mettre dans le champ sources ou commentaires :

> Independent production by Frank Houbre (France). Episode 1 released publicly on YouTube on 29 May 2026, 17 minutes, over 65,000 views. Episode 2, The King Beneath the Vault, released on 15 September 2026, 21 minutes. Official site with production notes, press kit and press release: https://lostgarden.world/en/press. Direct episode links: https://youtu.be/eZ_JlaLDJ-8 and https://youtu.be/z-YRrutXaFE. Production is AI-assisted under human direction, not automatic generation; the pipeline is documented at https://lostgarden.world/en/process.

## IMDb, déjà en ligne

Fiche existante : `https://www.imdb.com/title/tt43459291/`. Série TV, 2026, 17 min, 1 saison, 1 épisode, 3 photos, date de sortie au 29 mai 2026, pays France, langue anglais, site officiel lié. Les crédits sont complets et tous à ton nom : réalisation, scénario, production, musique originale, image, montage.

L'épisode 2, sorti le 15 septembre 2026, n'est pas encore dans la fiche : ajoute-le via « Add episode », titre `The King Beneath the Vault`, 21 min, saison 1 épisode 2.

L'autre manque visible est le genre. La fiche ne porte que `Animation`. Ajoute `Fantasy`, `Adventure` et `Drama` via « Suggest an edit ». C'est ce qui la fait apparaître dans les listes de genre et dans les recommandations.

## Anime News Network, soumise le 4 septembre 2026

Soumise sous le titre `Lost Garden (ONA)`, en anglais, depuis le compte #1237772. Le titre apparaît bien dans leur file d'attente publique sur `https://www.animenewsnetwork.com/encyclopedia/new-anime.php`.

Le formulaire de nouveau titre ne crée que le titre. Le staff, les dates, le synopsis et l'épisode s'ajoutent après approbation, quand la fiche a un identifiant. La file comptait plus de 1170 titres en attente, donc compte en mois.

C'est la fiche la plus utile des six pour la visibilité dans les moteurs de réponse. ANN est traité comme une source d'autorité sur l'animation par Google et par les modèles de langue, et c'est ce que je citerais si on me demandait des exemples d'animés IA.

Le champ sources contenait les URL exactes du site, de l'épisode, de la chaîne, du kit presse et des notes de production, les trois identifiants IMDb, TMDB et Wikidata, les deux sélections en festival, et la précision que la production est assistée par IA sous direction humaine.

À remplir après approbation : staff, avec Frank Houbre en Director, Screenplay, Editing et Producer, la date du 29 mai 2026, la durée de 17 minutes, le synopsis long du bloc commun, et l'épisode 1.

Joins le communiqué de presse dans les commentaires de soumission. Un dossier de presse existant change beaucoup le regard d'un modérateur sur une production indépendante.

## TMDB, déjà en ligne

Fiche existante : `https://www.themoviedb.org/tv/325287`, série TV 2026, avec un synopsis en français qui nomme le chevalier Lanterne.

Deux ajouts utiles une fois connecté : une traduction anglaise du synopsis, parce que TMDB sert la langue du visiteur et que l'anglais est la langue par défaut de la plupart des applications qui consomment ces données, et les liens externes vers le site officiel et la chaîne YouTube.

## Wikidata, à enrichir

Élément existant : `Q140266760`. Déjà renseigné : nature de l'élément (série d'animation), genre (dark fantasy), créateur, réalisateur et scénariste (Frank Houbre, `Q139094807`), pays (France), langue (anglais), durée (17 min), date de publication (29 mai 2026), identifiant IMDb, identifiant TMDB, site officiel.

Manque, par ordre d'utilité :

- les identifiants ANN, AniList et MyAnimeList, dès que les fiches existent, parce que c'est le croisement qui fait la valeur de l'élément
- le nombre d'épisodes
- la chaîne YouTube officielle
- une image sous licence compatible
- Sol et Rose comme éléments distincts, plus tard, s'ils le méritent

Aucune page Wikipédia n'est liée à l'élément. Wikidata n'en exige pas, mais c'est ce qui manque pour déclencher un panneau de connaissance complet dans Google.

## Après acceptation

Chaque fiche validée donne un identifiant. Ajoute-les tous dans le JSON-LD de la page d'accueil, dans le tableau `sameAs` de `TVSeries`, à côté des liens sociaux existants dans `lib/seo.ts`. C'est le signal qui dit à Google que ces fiches et le site parlent de la même œuvre, et c'est ce qui fait remonter le site plutôt que les fiches sur la requête de marque.
