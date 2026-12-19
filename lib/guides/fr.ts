import type { Guide, GuideSlug } from "@/lib/guide-article";

const howToMakeAiAnime: Guide = {
  article: {
    byline:
      "Le pipeline derrière l'épisode 1 de Lost Garden, dix-sept minutes d'animation faites par une seule personne. Écrit pour ceux qui veulent essayer, pas pour ceux à qui on veut vendre un outil.",
    sections: [
      {
        paragraphs: [
          "La plupart des guides sur le sujet sont des tests d'outils déguisés en tutoriels. Celui-ci est l'ordre des opérations qui a réellement produit un épisode fini, y compris les étapes qui font perdre le plus de temps.",
          "En une phrase : la contrainte, c'est le scénario, pas le modèle. Tout le reste en découle.",
        ],
      },
      {
        heading: "1. Écrire le scénario avant d'ouvrir le moindre générateur",
        paragraphs: [
          "La tentation est de générer un beau plan d'abord, puis de bâtir une histoire autour. Ce chemin produit une bande d'ambiance, jamais un épisode. Un plan qui existe avant la scène ne sert rien, et vous le garderez par attachement plutôt que par utilité.",
          "Écrivez des scènes avec une intention. Qu'est-ce que cette scène change. Que sait le spectateur à la fin qu'il ne savait pas au début. Si une scène rate ce test sur le papier, aucune génération ne la sauvera.",
          "Sur Lost Garden, le scénario est écrit à la main dans ScreenWeaver, qui garde le texte comme unique source de vérité pour tout ce qui suit.",
        ],
      },
      {
        heading: "2. Construire la bible du monde avant la première image",
        paragraphs: [
          "Une bible est un document court qui fixe ce qui ne peut pas changer : la lumière, la palette, les matières, les règles du lieu. Pour le monde souterrain de Lost Garden, ça veut dire des forêts bleues, de la brume cyan, de la pierre humide, et jamais de soleil.",
          "Ce n'est pas du worldbuilding pour le plaisir. C'est la référence contre laquelle vous vérifiez un plan généré, et c'est ce qui vous permet de refuser une image qui est belle mais qui appartient à un autre film.",
        ],
        callouts: [
          "Une bible est un outil de refus. Sa valeur se mesure aux plans que vous jetez.",
        ],
      },
      {
        heading: "3. Storyboarder à partir du scénario, scène par scène",
        paragraphs: [
          "Le storyboard est le moment où vous découvrez que la moitié de vos scènes n'ont pas de caméra. Une page de dialogue ne devient une séquence que quand quelqu'un décide où se placer.",
          "Des planches générées suffisent à ce stade, puisque vous décidez du cadre et du rythme, pas de l'image finale. Ce qui compte, c'est que chaque plan ait une raison : ce qu'il montre, pourquoi il vient après le précédent, combien de temps il doit durer.",
        ],
      },
      {
        heading: "4. Verrouiller les personnages avant de générer un seul plan",
        paragraphs: [
          "C'est l'étape que tout le monde saute, et c'est elle qui décide si votre épisode se regarde comme un film ou comme un diaporama d'inconnus qui se ressemblent.",
          "Constituez un jeu de références par personnage : visage, corps entier, silhouette, et les deux ou trois angles que vous utiliserez vraiment. Gardez ces références à côté des plans qui les utilisent, pas dans un dossier que vous oublierez. La cohérence est un problème de pipeline, pas de prompt, et elle a son propre guide.",
        ],
      },
      {
        heading: "5. Générer les plans, et s'attendre à en jeter la plupart",
        paragraphs: [
          "Le ratio réel est inconfortable. Beaucoup de plans demandent plusieurs tentatives, certains une douzaine, et certaines scènes finissent réécrites parce que le plan dont elles ont besoin n'existe encore à aucune qualité.",
          "Deux habitudes font gagner le plus de temps. Générer à la durée dont le montage a besoin plutôt qu'à celle que propose le modèle, parce qu'un plan généré long dérive et que vous le couperez de toute façon. Et juger une prise contre la bible avant de la juger contre votre goût.",
          "Sur Lost Garden, la génération image et vidéo tourne sur Imaginode, qui réunit un large catalogue de modèles derrière un seul canvas. L'enjeu n'est pas le choix du modèle, c'est de pouvoir tester le même plan sur plusieurs modèles sans tout reconstruire à chaque fois.",
        ],
      },
      {
        heading: "6. Monter en monteur, pas en prompteur",
        paragraphs: [
          "Le montage est l'endroit où un film assisté par IA devient un film, ou reste une collection de clips. Le rythme, les temps de pause, quand rester sur un visage, quand couper avant que le spectateur remarque un défaut : rien de tout ça ne sort d'un modèle.",
          "Couper sur le mouvement masque beaucoup de dérive. Faire confiance à un plan plus court aussi. L'envie de tenir sur une belle image générée est presque toujours une mauvaise idée.",
        ],
      },
      {
        heading: "7. Le son fait la moitié du film, et c'est la moitié qu'on saute",
        paragraphs: [
          "Des pas sur la pierre humide, le grincement d'une armure vide, la distance dans une caverne. Le son est ce qui convainc le spectateur que l'espace existe, et il y contribue davantage que n'importe quel gain de résolution.",
          "La musique en dernier, et en moins grande quantité que vous ne le pensez. Une nappe générée sous chaque scène aplatit l'épisode en bande-annonce.",
        ],
      },
      {
        heading: "Ce que ça coûte vraiment",
        paragraphs: [
          "Du temps, essentiellement. L'épisode 1 de Lost Garden dure dix-sept minutes et a été écrit, réalisé, généré, monté et fini par une seule personne. C'est possible aujourd'hui et ça ne l'était pas il y a trois ans, et c'est ça la vraie nouveauté.",
          "Ce n'est pas rapide. Quiconque promet un épisode fini en un week-end vend une démo.",
        ],
      },
    ],
  },
  faq: [
    {
      question: "Quel est le minimum pour commencer ?",
      answer:
        "Un scénario, une bible du monde, et un jeu de références par personnage. Les outils de génération comptent beaucoup moins que ces trois documents, et démarrer sans eux est la raison la plus fréquente pour laquelle un projet s'enlise.",
    },
    {
      question: "Quel modèle d'IA utiliser pour de l'animé ?",
      answer:
        "Celui qui tient le mieux vos références de personnages, et le classement change tous les quelques mois. Choisissez un dispositif qui permet de tester le même plan sur plusieurs modèles plutôt que de vous enfermer dans un seul, et jugez sur la cohérence plutôt que sur la plus jolie image isolée.",
    },
    {
      question: "Combien de temps prend un épisode d'animé IA ?",
      answer:
        "Pour dix-sept minutes faites par une seule personne, comptez en mois, pas en week-ends. L'essentiel du temps passe dans les plans refusés et dans le montage, pas dans les prompts.",
    },
    {
      question: "Faut-il savoir dessiner ?",
      answer:
        "Non, mais il faut savoir regarder. La compétence qui compte est de savoir dire ce qui ne va pas dans un plan et pourquoi, ce qui relève de la réalisation et du montage bien plus que du dessin.",
    },
  ],
  related: [
    { label: "Un animé fait par IA est-il un vrai animé ?", href: "/is-ai-anime-real-anime" },
    { label: "Animé IA contre animation traditionnelle", href: "/ai-anime-vs-traditional-animation" },
    { label: "Garder un personnage cohérent d'un plan à l'autre", href: "/ai-character-consistency" },
    { label: "Le top 6 des animés créés par IA", href: "/best-ai-anime" },
    { label: "Notes de production de Lost Garden", href: "/process" },
    { label: "Imaginode, la plateforme de génération utilisée", href: "https://imaginode.ai" },
  ],
};

const characterConsistency: Guide = {
  article: {
    byline:
      "Pourquoi les personnages générés dérivent d'un plan à l'autre, et les méthodes de travail qui gardent un visage reconnaissable sur dix-sept minutes.",
    sections: [
      {
        paragraphs: [
          "C'est le problème qui arrête la plupart des projets d'animation IA. Un plan isolé est superbe. Deux plans côte à côte donnent deux personnes différentes dans le même costume, et l'illusion s'effondre.",
          "Aucun réglage ne règle ça. Il existe des habitudes qui le réduisent à quelque chose qu'un montage peut absorber.",
        ],
      },
      {
        heading: "Pourquoi les prompts seuls échouent toujours",
        paragraphs: [
          "Une description écrite est un moyen à très faible débit de spécifier un visage. Cheveux argentés, yeux verts et une cicatrice décrit des milliers de personnes différentes, et un modèle vous en donnera volontiers une nouvelle à chaque fois.",
          "Ajouter des adjectifs aggrave la situation au lieu de l'améliorer. Les prompts longs dérivent davantage, parce que chaque terme supplémentaire est une chose de plus que le modèle peut pondérer autrement d'une génération à l'autre.",
        ],
        callouts: [
          "Chaque détail que vous spécifiez en mots plutôt qu'en image est un détail qui changera d'un plan à l'autre.",
        ],
      },
      {
        heading: "Les images de référence battent les descriptions, toujours",
        paragraphs: [
          "Constituez un jeu de références par personnage et réutilisez-le partout : un visage net à hauteur d'œil, un corps entier, une silhouette, et les angles précis que votre storyboard demande. Le trois quarts et le profil valent l'effort, parce que c'est là que la dérive se voit le plus.",
          "Gardez ces références dans le même espace de travail que les plans qui les utilisent. Sur Lost Garden, c'est le rôle d'Imaginode dans le pipeline : un canvas à nodes où la référence d'un personnage est posée à côté de chaque plan qu'elle alimente, plutôt que dans un dossier que personne ne rouvre.",
        ],
      },
      {
        heading: "Concevoir le personnage pour la cohérence dès le départ",
        paragraphs: [
          "Les personnages qui survivent à la génération sont ceux qui ont une silhouette lisible et un petit nombre de traits durs. Lanterne est une armure vide avec une lanterne à la place de la tête. Cette forme se reconnaît à n'importe quelle taille, sous n'importe quelle lumière, sous n'importe quel angle, même quand les détails en dessous changent.",
          "Si votre personnage repose sur un visage subtil, vous avez choisi le problème le plus difficile qui soit. Donnez-lui une forme, une couleur et un objet. C'est ce que l'œil suit réellement.",
        ],
      },
      {
        heading: "Accepter la dérive là où personne ne regarde",
        paragraphs: [
          "Les rivets, les plis, les accessoires de fond, le motif exact sur une manche : les spectateurs ne les suivent pas et ne les ont jamais suivis. L'animation traditionnelle les simplifie depuis toujours pour la même raison.",
          "Concentrez votre attention sur les trois ou quatre éléments qui portent l'identité, et laissez le reste bouger. Vouloir tout verrouiller revient à ne rien verrouiller, parce que vous serez à court de patience avant d'être à court de plans.",
        ],
      },
      {
        heading: "Les plans courts cachent davantage",
        paragraphs: [
          "La dérive est fonction de la durée. Un plan de deux secondes a rarement le temps de se trahir. Un maintien de huit secondes sur un visage se trahira, quoi que vous fassiez.",
          "Ce n'est pas un compromis, c'est ainsi qu'on monte l'action de toute façon. Si un plan doit être long, trouvez une raison pour que la caméra bouge ou pour que le personnage se détourne.",
        ],
      },
      {
        heading: "Corriger au montage, pas au générateur",
        paragraphs: [
          "Couper sur le mouvement masque un changement comme ça l'a toujours fait. Passer en plan large aussi, ou mettre le personnage dans l'ombre, ou couper sur ce qu'il regarde plutôt que sur lui.",
          "Régénérez quand un plan est faux. Contournez au montage quand un plan est seulement imparfait. Savoir distinguer vite ces deux cas est l'essentiel du métier, et la principale raison pour laquelle un épisode fini existe.",
        ],
      },
    ],
  },
  faq: [
    {
      question: "Pourquoi mes personnages IA changent-ils d'un plan à l'autre ?",
      answer:
        "Parce qu'un prompt texte ne peut pas spécifier un visage avec assez de précision. Chaque génération est une nouvelle interprétation de votre description. Des images de référence, réutilisées sur tous les plans, sont la seule correction fiable.",
    },
    {
      question: "Combien d'images de référence par personnage ?",
      answer:
        "Quatre à six, couvrant le visage, le corps entier, la silhouette et les angles dont votre storyboard a besoin. Au-delà, elles cessent d'aider et commencent à se contredire.",
    },
    {
      question: "La cohérence dépend-elle du modèle ?",
      answer:
        "En partie. Les modèles tiennent une référence plus ou moins bien, et le classement change tous les quelques mois. Mais un personnage bien conçu, à silhouette claire, survit à un modèle faible, alors qu'un visage subtil échoue même sur un modèle fort.",
    },
    {
      question: "Peut-on tenir un personnage sur toute une série ?",
      answer:
        "Oui, à condition que le jeu de références soit versionné et réutilisé plutôt que refait à chaque épisode. Refaire les références, c'est ainsi qu'un personnage devient lentement quelqu'un d'autre entre l'épisode 1 et l'épisode 3.",
    },
  ],
  related: [
    { label: "Un animé fait par IA est-il un vrai animé ?", href: "/is-ai-anime-real-anime" },
    { label: "Animé IA contre animation traditionnelle", href: "/ai-anime-vs-traditional-animation" },
    { label: "Comment faire un animé avec l'IA, étape par étape", href: "/how-to-make-ai-anime" },
    { label: "Le top 6 des animés créés par IA", href: "/best-ai-anime" },
    { label: "Notes de production de Lost Garden", href: "/process" },
    { label: "Imaginode, la plateforme de génération utilisée", href: "https://imaginode.ai" },
  ],
};

const isAiAnimeRealAnime: Guide = {
  article: {
    byline:
      "La question revient sous chaque vidéo d'animation IA. Les grandes bases de données d'animés y répondent déjà, et leur réponse n'a presque rien à voir avec l'IA.",
    sections: [
      {
        paragraphs: [
          "Version courte : les bases qui cataloguent l'animé le définissent par son lieu de production, pas par sa technique de dessin. Selon cette définition, une série assistée par IA faite au Japon est un animé, et une série dessinée à la main faite en France n'en est pas un. La technique n'entre jamais en ligne de compte.",
          "Ça vaut la peine de le savoir avant d'en débattre, parce que l'essentiel des disputes en ligne vient de gens qui utilisent deux définitions différentes en même temps.",
        ],
      },
      {
        heading: "Ce qu'exige réellement AniList",
        paragraphs: [
          "AniList accepte trois catégories régionales et rien d'autre. Anime demande un contrôle créatif significatif de studios japonais. Aeni demande des studios sud-coréens. Donghua demande des studios chinois ou taïwanais.",
          "Leur propre exemple est RWBY. La série a un doublage japonais. Elle a été diffusée à la télévision japonaise. Elle est refusée quand même, parce que la société de production et l'équipe principale sont américaines. Leur formulaire va plus loin et ne propose que quatre pays d'origine, sans moyen de laisser le champ vide.",
        ],
        callouts: [
          "Un doublage japonais et une diffusion japonaise ne suffisent pas. Le contrôle créatif doit être japonais.",
        ],
      },
      {
        heading: "Ce qu'exige MyAnimeList",
        paragraphs: [
          "La même règle sous une autre forme. L'œuvre doit être animée en tant qu'œuvre d'animation, produite professionnellement au Japon, et destinée au marché japonais, avec une tolérance étroite pour les coproductions. RWBY y échoue aussi, pour la même raison.",
          "Anime News Network est l'exception des trois. Son encyclopédie est plus large et catalogue bien de l'animation non japonaise, ce qui en fait la seule base qu'une production occidentale indépendante peut réellement rejoindre.",
        ],
      },
      {
        heading: "Où se situe l'IA là-dedans",
        paragraphs: [
          "Nulle part dans ces règles. Aucune ne mentionne la façon dont les images sont fabriquées.",
          "Twins Hinahima tranche la question en pratique. Produite par Frontier Works et KaKa Creation, diffusée sur Tokyo MX en mars 2025, avec de l'IA générative sur environ 95 % de ses plans d'animation. Selon tous les critères ci-dessus, c'est un animé sans la moindre ambiguïté. Pendant ce temps, une série française dessinée entièrement à la main pendant dix ans par deux cents personnes n'en serait pas un.",
          "Quoi qu'on pense de l'IA en animation, ce n'est pas la ligne que tracent ces bases.",
        ],
      },
      {
        heading: "L'autre définition, celle que tout le monde utilise vraiment",
        paragraphs: [
          "Dans le langage courant, animé désigne une tradition visuelle et narrative : le design des personnages, le découpage, le registre d'émotion, le rapport à l'immobilité. Selon cette définition, beaucoup d'œuvres non japonaises qualifient, et les spectateurs l'appliquent sans hésiter.",
          "Au Japon, le mot est encore plus large. Anime veut simplement dire animation, toute l'animation, Pixar compris.",
          "Il y a donc au moins trois définitions en circulation : celle des bases, fondée sur l'origine de production, celle des spectateurs, fondée sur le style, et celle du Japon, littérale. Un débat qui ne dit pas laquelle il emploie ne peut pas être tranché.",
        ],
      },
      {
        heading: "Ce que ça donne pour Lost Garden",
        paragraphs: [
          "Lost Garden est une série d'animation indépendante faite en France, dans la tradition de l'animé, avec un pipeline assisté par IA sous direction humaine. C'est un animé selon la définition stylistique et ça n'en est pas un selon celle des bases, et les deux affirmations servent à quelque chose.",
          "Être précis là-dessus n'est pas de la modestie, c'est pratique. C'est ce qui explique que le projet a sa place dans l'encyclopédie d'Anime News Network, sur IMDb et sur TMDB, et pas sur AniList ni MyAnimeList. Soumettre au mauvais endroit fait perdre du temps à tout le monde et vous vaut un refus sur une règle qui n'a rien à voir avec votre travail.",
        ],
      },
    ],
  },
  faq: [
    {
      question: "Un animé fait par IA est-il un vrai animé ?",
      answer:
        "Ça dépend de la définition. AniList et MyAnimeList définissent l'animé par sa production japonaise, donc une série japonaise assistée par IA qualifie et une série occidentale dessinée à la main non. Selon la définition stylistique employée par la plupart des spectateurs, une œuvre assistée par IA dans la tradition de l'animé compte.",
    },
    {
      question: "Un animé IA a-t-il déjà été accepté comme animé par l'industrie ?",
      answer:
        "Oui. Twins Hinahima, produite par Frontier Works et KaKa Creation, a été diffusée sur Tokyo MX en mars 2025 avec de l'IA générative sur environ 95 % de ses plans. Elle remplit tous les critères des bases de données.",
    },
    {
      question: "Pourquoi AniList et MyAnimeList refusent-ils l'animation occidentale ?",
      answer:
        "Parce que les deux définissent l'animé par son origine de production. L'exemple d'AniList est RWBY, refusée malgré un doublage et une diffusion au Japon, parce que la production et l'équipe principale sont américaines. MyAnimeList exige une production professionnelle au Japon pour le marché japonais.",
    },
    {
      question: "Quelle base accepte l'animation occidentale indépendante ?",
      answer:
        "L'encyclopédie d'Anime News Network est plus large qu'AniList et MyAnimeList et catalogue de l'animation non japonaise. IMDb, TMDB et Wikidata n'ont aucune restriction régionale.",
    },
  ],
  related: [
    { label: "Le top 6 des animés créés par IA", href: "/best-ai-anime" },
    { label: "Animé IA contre animation traditionnelle", href: "/ai-anime-vs-traditional-animation" },
    { label: "Comment faire un animé avec l'IA, étape par étape", href: "/how-to-make-ai-anime" },
    { label: "Notes de production de Lost Garden", href: "/process" },
  ],
};

const aiVsTraditional: Guide = {
  article: {
    byline:
      "Une comparaison écrite de l'intérieur, après avoir fini seul un épisode de dix-sept minutes. Ce qu'un pipeline assisté par IA change vraiment, ce qu'il laisse exactement en l'état, et là où il reste moins bon.",
    sections: [
      {
        paragraphs: [
          "La plupart des comparaisons sur le sujet sont écrites par des gens qui vendent un camp. Celle-ci vient d'avoir produit un épisode avec le pipeline assisté par IA, et d'avoir observé ce qu'il a résolu et ce qu'il n'a pas résolu.",
        ],
      },
      {
        heading: "Ce qui change vraiment : le plancher",
        paragraphs: [
          "Dix-sept minutes d'animation demandaient un studio, un planning et une masse salariale. Il faut maintenant une personne et un an. C'est toute l'histoire, et tout le reste de ce qu'on raconte sur l'animation IA est plus petit que ça.",
          "Ça ne rend pas l'animation bon marché. Ça la rend possible à l'échelle d'une seule personne, ce qui est autre chose, et plus intéressant.",
        ],
      },
      {
        heading: "Ce qui change : l'itération, et donc le goût",
        paragraphs: [
          "Dans un pipeline traditionnel, un plan coûte assez cher pour qu'on s'y engage dès le storyboard. Dans un pipeline génératif, on peut regarder quarante versions du même plan avant de choisir.",
          "Ça sonne comme un pur avantage et ça n'en est pas un. Choisir parmi quarante options est une compétence, et sans bible du monde à laquelle se référer, vous prendrez le plus joli plutôt que le juste. Le goulot d'étranglement se déplace de la fabrication des images vers leur jugement.",
        ],
        callouts: [
          "La ressource rare cesse d'être la capacité de production et devient le jugement.",
        ],
      },
      {
        heading: "Ce qui ne change pas du tout",
        list: [
          "L'écriture. Une scène faible est faible à n'importe quelle résolution.",
          "L'intention de storyboard. Quelqu'un décide toujours où se place la caméra et pourquoi.",
          "Le montage. Le rythme, les temps de pause et les coupes font toujours la différence entre un film et une bande d'images.",
          "Le son. Toujours la moitié du résultat, toujours la moitié qu'on saute.",
          "Le taux de réussite. La plupart des prises sont mauvaises dans les deux pipelines. Seul le coût d'une mauvaise prise a changé.",
        ],
      },
      {
        heading: "Là où l'IA est clairement moins bonne",
        paragraphs: [
          "La cohérence des personnages d'un plan à l'autre est l'évidence, et c'est un problème de pipeline plutôt que de prompt. Les mains et les petits accessoires restent peu fiables. Un maintien long sur un visage trahit une dérive qu'un plan de deux secondes masque.",
          "Le timing délibéré est l'écart le plus profond. Un animateur traditionnel décide qu'un geste dure onze images parce que onze est plus drôle que douze. Le mouvement généré n'offre pas ce contrôle, et la différence se voit dans la comédie et dans la chorégraphie de combat plus que partout ailleurs.",
        ],
      },
      {
        heading: "Là où l'IA est clairement meilleure",
        paragraphs: [
          "Explorer une direction visuelle avant de s'engager. Les décors, la lumière, l'atmosphère, la matière d'un monde : tout ça revient plus vite et plus riche qu'une petite équipe ne pourrait le dessiner.",
          "Le volume de tentatives est l'autre point. Pouvoir échouer quarante fois sur un plan qui compte est un luxe qu'une production planifiée n'a pas.",
        ],
      },
      {
        heading: "Le verdict honnête",
        paragraphs: [
          "Ce n'est pas un pipeline de remplacement, c'est un autre jeu de contraintes. Un studio fait toujours un jeu d'acteur et une chorégraphie qu'aucun plan généré n'atteint. Une seule personne peut désormais finir un épisode cohérent avec un monde à elle, ce qu'aucune personne seule ne pouvait faire avant.",
          "Les deux sont vrais en même temps, et quiconque ne vous en dit qu'un seul vous vend quelque chose.",
        ],
      },
    ],
  },
  faq: [
    {
      question: "L'animation IA coûte-t-elle moins cher que l'animation traditionnelle ?",
      answer:
        "Moins cher en salaires, pas en temps. Le coût se déplace d'une équipe vers les mois d'une seule personne. Ce qui change réellement, c'est qu'une production de cette durée devient possible pour une personne seule, ce qui n'était pas le cas il y a quelques années.",
    },
    {
      question: "L'animation IA est-elle plus rapide ?",
      answer:
        "Les plans pris un par un sont plus rapides. Le projet non, parce que l'essentiel du temps passe dans les prises refusées et dans le montage. Un épisode de dix-sept minutes fait seul se compte toujours en mois.",
    },
    {
      question: "Que fait encore mieux l'animation traditionnelle ?",
      answer:
        "Le timing délibéré et le jeu des personnages. Un animateur qui décide qu'un geste dure onze images plutôt que douze a un contrôle que le mouvement généré n'offre pas, et ça se voit surtout dans la comédie et la chorégraphie de combat.",
    },
    {
      question: "L'IA va-t-elle remplacer les animateurs ?",
      answer:
        "Elle n'a pas remplacé les parties du travail qui décident si une scène fonctionne : l'écriture, la mise en scène, le montage, le timing. Elle a abaissé la barrière pour des gens qui ne pouvaient pas produire d'animation du tout. Ce sont deux effets différents et les deux ont lieu.",
    },
  ],
  related: [
    { label: "Comment faire un animé avec l'IA, étape par étape", href: "/how-to-make-ai-anime" },
    { label: "Garder un personnage cohérent d'un plan à l'autre", href: "/ai-character-consistency" },
    { label: "Un animé fait par IA est-il un vrai animé ?", href: "/is-ai-anime-real-anime" },
    { label: "Animé IA contre animation traditionnelle", href: "/ai-anime-vs-traditional-animation" },
    { label: "Le top 6 des animés créés par IA", href: "/best-ai-anime" },
  ],
};

const publicDomainFantasy: Guide = {
  article: {
    byline:
      "Partir d'un roman de fantasy déjà libre de droits pour faire un animé IA : ce que le domaine public vous laisse prendre, et ce qu'il ne vous donne pas.",
    sections: [
      {
        paragraphs: [
          "Lost Garden a commencé par une bible du monde : forêts bleues, brume cyan, pierre humide, jamais de soleil. L'écrire a pris plus de temps que n'importe quelle scène. Si vous voulez faire un animé avec l'IA sans avoir encore de monde à vous, il existe une autre porte d'entrée. Partez d'un roman de fantasy tombé dans le domaine public, et laissez son auteur faire le worldbuilding à votre place.",
          "Tout tient dans ce que recouvre vraiment « domaine public ». L'histoire est libre. Une bonne partie de ce qui s'est construit autour depuis ne l'est pas.",
        ],
      },
      {
        heading: "La fantasy n'a pas attendu Tolkien",
        paragraphs: [
          "La fantasy moderne n'est pas née en 1954. William Morris, designer et écrivain anglais mort en 1896, écrivait des décennies plus tôt des romans situés dans des mondes inventés. Le Bois au-delà du monde (1894) envoie un jeune marchand dans une forêt gouvernée par une enchanteresse. La Maison des Wolfings (1889) oppose des tribus gothes à Rome, dans une prose entrecoupée de chants. Tolkien cite Morris parmi ses sources dans ses lettres.",
          "Ces livres sont libres partout, puisque Morris est mort depuis plus d'un siècle. Beaucoup d'autres romans de fantasy et de fantastique de la même époque, signés David Lindsay, Algernon Blackwood ou C. J. Cutcliffe Hyne, sont libres aux États-Unis, au Royaume-Uni et dans l'Union européenne. Chacun arrive avec sa géographie et ses règles, et on les adapte bien moins souvent que Dracula.",
        ],
      },
      {
        heading: "Ce que le domaine public vous donne",
        paragraphs: [
          "Quand un roman est dans le domaine public, vous pouvez prendre :",
        ],
        list: [
          "L'intrigue, en entier ou en partie, et la modifier.",
          "Les personnages, leurs noms et tout ce que l'auteur dit d'eux.",
          "Le monde, avec ses lieux, ses règles et son histoire.",
          "Les descriptions de l'auteur, qui sont la matière première de votre bible : à quoi ressemble la lumière, ce que portent les gens, de quoi sont faits les bâtiments.",
          "Les illustrations anciennes, si l'illustrateur est lui aussi mort depuis assez longtemps. Vérifiez l'illustrateur séparément de l'auteur.",
        ],
        trailingParagraphs: [
          "Pour un animé IA, ce sont les descriptions qui comptent le plus. Lisez le roman un carnet à la main et recopiez chaque phrase qui décrit quelque chose de visible. Classez-les par lieu et par personnage. Vous tenez le premier jet d'une bible, cohérent dès le départ, puisqu'une seule personne l'a écrit.",
        ],
      },
      {
        heading: "Ce qu'il ne vous donne pas",
        paragraphs: [
          "Les adaptations précédentes. Si un studio a déjà tiré un animé ou un film du livre, ses designs de personnages, sa musique et les scènes qu'il a ajoutées lui appartiennent. Travaillez à partir du roman lui-même, et ne donnez pas d'images d'une adaptation antérieure à un modèle comme références.",
          "Le style d'un studio. Le droit d'auteur protège en général des œuvres précises, pas un style dans l'abstrait. Ce n'est pas pour autant une bonne idée de mettre le nom d'un studio ou d'un artiste dans un prompt. Vous obtenez des images très proches du travail de quelqu'un d'autre, et certains festivals et plateformes demandent comment une œuvre IA a été faite. Construisez votre propre esthétique à partir des descriptions du livre, comme la bible de Lost Garden fixe sa propre palette.",
          "Les traductions récentes. Le texte original est libre. Une traduction est une œuvre à part, protégée dans l'Union européenne pendant 70 ans après la mort du traducteur. Une traduction française récente d'un roman anglais n'est donc pas libre, même quand le roman l'est. Travaillez sur le texte original, ou écrivez vos propres dialogues.",
          "Les marques. Certaines sociétés déposent des noms de personnages célèbres comme marques pour des films et des jouets, longtemps après que les livres sont devenus libres. Avant de mettre un nom dans votre titre, cherchez-le dans [la base de marques de l'USPTO](https://tmsearch.uspto.gov/) et dans [EUIPO eSearch](https://euipo.europa.eu/eSearch/).",
          "Tous les pays à la fois. Un épisode sur YouTube se regarde partout. L'Union européenne protège les œuvres 70 ans après la mort de l'auteur, le Mexique 100 ans, et l'Espagne 80 ans quand l'auteur est mort avant le 7 décembre 1987. Morris est libre dans tous ces pays. Un écrivain mort en 1951, comme Blackwood, est encore protégé au Mexique et en Espagne. Vérifiez les pays où votre épisode sera vu avant de commencer.",
          "Rien de tout cela ne remplace un avocat. Pour une sortie commerciale, montrez vos notes à un spécialiste du droit d'auteur.",
        ],
      },
      {
        heading: "Du roman au premier épisode",
        paragraphs: [
          "Une fois les droits vérifiés, le pipeline est le même que pour une série originale, à une différence près : le scénario est une adaptation. Réduisez le roman à un fil par épisode, écrivez des scènes avec une intention, puis construisez la bible et les références des personnages avant de générer le moindre plan. L'ordre des opérations est détaillé dans [comment faire un animé avec l'IA, étape par étape](/how-to-make-ai-anime), et les jeux de références qui gardent les visages stables dans [garder un personnage cohérent d'un plan à l'autre](/ai-character-consistency).",
          "Gardez le texte de l'auteur sous la main. Quand un plan généré est beau mais contredit la description du livre, c'est le livre qui gagne. C'est en s'y tenant qu'une adaptation ressemble à un seul monde, et pas à une suite de belles images sans lien entre elles.",
        ],
      },
      {
        heading: "Où lire les livres",
        paragraphs: [
          "Les textes anglais des romans de Morris se trouvent dans des bibliothèques du domaine public comme le Projet Gutenberg. En français, les éditions Relume ont traduit les deux romans en intégralité, Le Bois au-delà du monde et La Maison des Wolfings : la [page de William Morris chez Relume](https://relume-editions.com/auteurs/william-morris/) les présente. Ces traductions sont protégées. Lisez-les pour découvrir les histoires, et adaptez à partir du texte anglais.",
        ],
      },
    ],
  },
  faq: [
    {
      question: "Peut-on faire un animé à partir d'un roman du domaine public et le publier sur YouTube ?",
      answer:
        "Oui, si le roman est libre dans les pays où votre épisode sera vu, et si vous adaptez le texte original ou une traduction elle-même libre. Votre animé est une œuvre nouvelle et il vous appartient. Créditez l'auteur.",
    },
    {
      question: "Peut-on reprendre le style d'un grand studio d'animation ?",
      answer:
        "Un style seul n'est en général pas protégé, mais citer un studio dans un prompt donne des images proches d'œuvres protégées et peut faire refuser votre projet. Construisez votre propre esthétique à partir du livre.",
    },
    {
      question: "Les illustrations d'origine d'un vieux roman sont-elles libres aussi ?",
      answer:
        "Seulement si l'illustrateur est mort depuis assez longtemps. La durée se compte à partir de la mort de l'illustrateur, pas de celle de l'auteur.",
    },
    {
      question: "Quel roman de fantasy du domaine public est le plus simple à animer ?",
      answer:
        "Un roman avec peu de personnages et peu de lieux. Le Bois au-delà du monde suit trois personnages principaux, et une grande partie de l'histoire se passe dans une seule forêt, ce qui aide à garder visages et décors cohérents.",
    },
  ],
  related: [
    { label: "Comment faire un animé avec l'IA, étape par étape", href: "/how-to-make-ai-anime" },
    { label: "Garder un personnage cohérent d'un plan à l'autre", href: "/ai-character-consistency" },
    { label: "Un animé fait par IA est-il un vrai animé ?", href: "/is-ai-anime-real-anime" },
    { label: "Le top 6 des animés créés par IA", href: "/best-ai-anime" },
    { label: "Notes de production de Lost Garden", href: "/process" },
  ],
};

const makingOfEpisode1: Guide = {
  article: {
    byline:
      "Carnet de fabrication de l'épisode 1 de Lost Garden (17 minutes, sorti le 29 mai 2026), produit seul. Pas de démo sélectionnée pour briller, uniquement les choix qui ont permis de boucler l'épisode.",
    sections: [
      {
        paragraphs: [
          "La plupart des articles de coulisses sur la vidéo IA montrent un plan flatteur posé à côté d'un prompt. Cela n'apprend presque rien sur la façon de tenir dix-sept minutes de récit cohérent où le même chevalier creux et la même enfant doivent porter une caverne, un silence et une fin.",
          "L'épisode 1 de Lost Garden a été mené en solo de la page blanche à la mise en ligne sur YouTube le 29 mai 2026, suivi de l'épisode 2 (Le Roi sous la Voûte, environ 21 minutes) le 15 septembre 2026. L'ensemble représente près de 38 minutes de dark fantasy terminées. Voici ce qui s'est réellement passé sur le premier épisode.",
        ],
      },
      {
        heading: "Ce que raconte la première minute",
        paragraphs: [
          "Quand on démonte la minute d'ouverture de l'épisode 1 (de 0:00 à 1:04, adaptée ensuite case par case dans le [webtoon vertical](/webtoon/ep1-opening)), on compte vingt-deux plans et une seule réplique parlée : « Trouve-moi. » à 17,9 secondes.",
          "Cette retenue est volontaire. Les modèles vidéo IA peinent encore dès qu'il faut tenir un dialogue long où synchronisation labiale, direction du regard et justesse émotionnelle s'enchaînent. Écrire une ouverture bâtie sur le découpage, l'immobilité, la pierre humide et une unique voix permet de s'appuyer sur la force première de l'animation : la tension visuelle avant l'explication.",
        ],
        callouts: [
          "Dans les 64 premières secondes de l'épisode 1 : 22 plans, deux fondus au noir assumés, un choc métallique sec (« KLANG ») et une seule réplique.",
        ],
      },
      {
        heading: "La vraie chaîne d'outils, du scénario au montage",
        paragraphs: [
          "Rien ne démarre dans un générateur d'images. Le scénario reste dans [ScreenWeaver](https://screenweaver.ai), où scènes, temps forts et intentions restent lisibles sans prompts parasites. Avant le premier plan, la bible d'univers fixe les règles souterraines : forêts bleues, brume cyan, pierre mouillée, et aucune lumière solaire.",
          "La génération d'images et de vidéos tourne dans [Imaginode](https://imaginode.ai). Rassembler plusieurs modèles sur un même espace sert moins à courir après la nouveauté qu'à sauver un plan précis : quand un modèle déforme une cape ou efface la fente d'un heaume pendant un lent travelling avant, on relance la même image clé sur un autre moteur sans reconstruire le contexte.",
          "Une fois les plans produits, le montage et le son portent le film. Couper tôt masque la dérive. Les bruitages (articulations d'armure, pas sur la roche humide, profondeur de grotte) font croire l'oreille au volume du décor bien mieux qu'une hausse de définition.",
        ],
      },
      {
        heading: "La leçon honnête sur la cohérence des personnages",
        paragraphs: [
          "Les Chevaliers avaient leurs planches modèles dès le départ : Lanterne (Sol), Serrure, Bourdon, Barrik, le Roi Voûte, le Décrocheur, le Chevalier Sombre, le Colosse et le Reptilien disposaient de références structurées. Leurs silhouettes restaient identifiables même dans l'ombre.",
          "Pour Rose, le constat a été plus rude. Au début, elle ne disposait pas de planche multi-angles formelle, seulement de deux images fortes tirées du film (un visage en gros plan et une silhouette en pied). Dès qu'un angle de caméra ou un contre-jour cyan changeait, le modèle reprenait de la liberté sur ses proportions. Nous le notons franchement parce qu'une vraie planche évite des heures de prises refaites. Le détail complet est dans notre guide sur la [cohérence des personnages IA](/ai-character-consistency).",
        ],
      },
      {
        heading: "Jeter des prises fait partie du métier",
        paragraphs: [
          "On me demande souvent combien de temps il faut pour générer un épisode. Ce n'est pas la bonne question. Générer prend quelques secondes ou quelques minutes ; réaliser demande des arbitrages. Sur Lost Garden, une grande partie des plans générés finissent écartés parce qu'ils sortent de la palette, dérivent au bout de deux secondes, bougent le mauvais bras ou ressemblent à un bel extrait d'un autre film.",
          "Deux règles simples évitent de s'épuiser. D'abord, ne jamais générer huit secondes quand le montage n'a besoin que de deux secondes et demie. Ensuite, noter la raison d'un rejet : si trois essais échouent pour le même défaut (par exemple un décor trop chargé qui mange la silhouette), on change le cadrage au lieu de relancer dix fois.",
        ],
      },
      {
        heading: "Passer de l'épisode 1 au webtoon vertical",
        paragraphs: [
          "Une fois l'épisode 1 monté, la minute d'ouverture a servi de banc d'essai pour notre moteur d'adaptation verticale (devenu [Frametoon](https://frametoon.com)). Reconstruire 0:00 à 1:04 oblige à repenser la mise en scène : un cadre 16:9 ne s'empile pas tel quel sur téléphone. Un grand plan de caverne devient un 9:16 vertigineux, un gros plan s'ouvre à l'horizontale et un fondu au noir de deux secondes se transforme en respiration de 900 pixels.",
          "Comparer l'[épisode 1](/episode-1) et le [lecteur webtoon](/webtoon) montre concrètement comment un studio solo réutilise une même colonne vertébrale narrative sur plusieurs formats. Pour approfondir toute la méthode en français, le [catalogue des formations Frank Houbre](https://formations.frankhoubre.com/catalogue) détaille le flux de travail complet.",
        ],
      },
      {
        heading: "Ce que je changerais avant l'épisode 3",
        paragraphs: [
          "Préparer une planche multi-angles pour chaque personnage récurrent avant de verrouiller la moindre scène, y compris les rôles secondaires qui n'apparaissent que deux fois. Et garder des plans sobres : moins de mouvements de caméra démonstratifs, davantage de cadres fixes tenus par la lumière et le son. La tension immobile résiste mieux au montage, coûte moins cher en essais et colle davantage à la dark fantasy classique.",
        ],
      },
    ],
  },
  faq: [
    {
      question: "Combien de temps dure l'épisode 1 de Lost Garden ?",
      answer:
        "L'épisode 1 dure environ 17 minutes et a été mis en ligne gratuitement sur YouTube le 29 mai 2026. L'épisode 2 (Le Roi sous la Voûte) dure environ 21 minutes et est sorti le 15 septembre 2026.",
    },
    {
      question: "Lost Garden a-t-il été réalisé par une équipe ou en solo ?",
      answer:
        "Il a été écrit, réalisé, généré, monté et finalisé par une seule personne, Frank Houbre, avec un flux assisté par IA où chaque plan et chaque coupe restent décidés à la main.",
    },
    {
      question: "Quels outils servent à produire la série ?",
      answer:
        "Le scénario est rédigé dans ScreenWeaver, la génération d'images et de vidéos passe par plusieurs modèles réunis dans Imaginode, et l'adaptation en webtoon vertical repose sur Frametoon.",
    },
    {
      question: "Faut-il beaucoup de mouvements de caméra sur chaque plan ?",
      answer:
        "Non. Des plans tenus, une parallaxe discrète, des silhouettes nettes et un travail sonore soigné installent souvent mieux l'ambiance que des mouvements brusques qui déforment la géométrie.",
    },
    {
      question: "Où voir l'épisode 1 et lire l'ouverture en webtoon ?",
      answer:
        "L'épisode complet est visible gratuitement depuis la page Épisode 1 (via YouTube), et la séquence d'ouverture adaptée est lisible directement dans la rubrique Webtoon.",
    },
  ],
  related: [
    { label: "Regarder Lost Garden épisode 1", href: "/episode-1" },
    { label: "Lire l'ouverture en webtoon", href: "/webtoon/ep1-opening" },
    { label: "Comment faire un animé avec l'IA, étape par étape", href: "/how-to-make-ai-anime" },
    { label: "Garder un personnage cohérent d'un plan à l'autre", href: "/ai-character-consistency" },
    { label: "Modèles vidéo IA pour l'animé : 6 tests réels", href: "/ai-video-models-for-anime" },
  ],
};

const aiVideoModelsForAnime: Guide = {
  article: {
    byline:
      "Les classements changent toutes les trois semaines. Voici la grille de six tests concrets que nous utilisons pour vérifier si un modèle vidéo IA tient vraiment une scène d'animé.",
    sections: [
      {
        paragraphs: [
          "Tapez « meilleur modèle vidéo IA pour animé » et vous tombez sur dix articles illustrés par les trois mêmes démos : une rue au néon, un visage sous des fleurs de cerisier, un coup d'épée au ralenti. Aucun de ces extraits ne dit si le modèle survivra à vingt plans consécutifs dans une caverne sombre.",
          "Les moteurs évoluent plus vite que les articles. Plutôt qu'un palmarès périmé le mois prochain, ce guide rassemble le protocole de test que nous rejouons sur chaque nouveau modèle dans [Imaginode](https://imaginode.ai) avant de l'intégrer à une vraie scène de Lost Garden.",
        ],
      },
      {
        heading: "1. Stabilité du trait et des aplats d'une image à l'autre",
        paragraphs: [
          "La majorité des modèles vidéo restent entraînés pour la prise de vue réelle. Donnez-leur une image clé d'animé et observez les contours noirs entre la 12e et la 48e image. Les moteurs faibles font frémir le trait, déplacent les ombres au hasard ou glissent vers un rendu 3D plastique.",
          "Test : un plan poitrine calme avec une respiration et un léger mouvement de cheveux. Si l'encrage reste propre et si la frontière des ombres ne rampe pas, le modèle passe l'étape.",
        ],
      },
      {
        heading: "2. Travelling avant lent sans fondre le décor",
        paragraphs: [
          "L'animé dramatique vit sur la pression calme : une avancée lente vers une porte, un chevalier immobile dans la brume, une ruine qui prend du volume. Les modèles trop fragiles transforment les colonnes en matière molle dès que la parallaxe bouge.",
          "Test : une image clé avec des lignes droites d'architecture (arches, marches, plaques d'armure) et une poussée lente vers l'avant. Écartez tout moteur qui tord les verticales ou invente des arches derrière le sujet.",
        ],
      },
      {
        heading: "3. Tenue des visages en plan large",
        paragraphs: [
          "Produire un beau portrait quand la tête remplit la moitié du cadre est devenu facile. Un épisode a besoin de plans larges où le personnage n'occupe que dix à quinze pour cent de l'écran. C'est là que les yeux fusionnent, que les heaumes perdent leur symétrie et que les silhouettes se brouillent.",
          "Test : placez votre personnage en pied dans un décor large et demandez-lui cinq pas. Regardez à 100 % sur écran, pas sur miniature téléphone. Un bon modèle préserve le ratio tête/corps et une lecture claire du visage pendant la marche.",
        ],
      },
      {
        heading: "4. Lisibilité des silhouettes dans les scènes sombres",
        paragraphs: [
          "Les clips promotionnels adorent le plein soleil parce que la lumière forte cache les défauts de compression. La dark fantasy vit dans l'ombre, le contre-jour, la brume cyan et la roche mouillée. Certains modèles écrasent les noirs en taches qui bouillent ou délavent tout en gris dès la première seconde.",
          "Test : une image clé sombre avec une seule lumière de contour. Vérifiez le dégradé entre haute lumière et ombre. Si du grain instable envahit la zone sombre, l'étalonnage deviendra un cauchemar.",
        ],
      },
      {
        heading: "5. Prévisibilité du mouvement plutôt que spectacle",
        paragraphs: [
          "Un réalisateur n'a pas besoin d'un accident génial de temps en temps. Il lui faut un outil qui exécute un ordre simple : tourner la tête à gauche, tenir une seconde, avancer d'un pas, s'arrêter. Les moteurs qui ajoutent des étincelles ou des coups de fouet de caméra non demandés plaisent en boucle sociale mais ruinent un montage.",
          "Donnez la même consigne sobre à deux modèles. Celui qui réussit le petit geste et s'arrête où prévu bat celui qui improvise une bande-annonce.",
        ],
      },
      {
        heading: "6. Coût réel par seconde gardée (rejets inclus)",
        paragraphs: [
          "Une grille tarifaire cache toujours le vrai coût d'un plan. Un modèle bon marché qui demande huit essais coûte plus cher en crédits et en heures qu'un moteur plus onéreux qui livre le bon cadre dès la deuxième prise.",
          "Suivez un indicateur simple sur une scène : le nombre de secondes gardées au montage divisé par le nombre de générations lancées. Ce chiffre pèse plus lourd que n'importe quelle démo marketing.",
        ],
        callouts: [
          "Ne comparez jamais deux modèles au prix affiché par clip. Comparez-les au coût total en crédits et en temps pour obtenir un plan réellement montable.",
        ],
      },
      {
        heading: "Pourquoi nous combinons plusieurs modèles sur un épisode",
        paragraphs: [
          "Aucun modèle vidéo ne maîtrise en même temps les grands cadres atmosphériques, les micro-expressions calmes, les silhouettes d'action rapide et le dialogue. S'enfermer dans un seul moteur oblige à subir son point faible sur toute la durée du récit.",
          "Sur Lost Garden, l'image clé fixe d'abord le style d'après la bible et les planches personnages. Le plan part ensuite sur le moteur vidéo le plus fiable pour ce mouvement précis dans [Imaginode](https://imaginode.ai), avant d'être unifié au montage par le rythme, le son et l'étalonnage. Pour structurer cette approche en production, retrouvez notre [guide complet animé IA](/how-to-make-ai-anime), nos [notes de production](/process) et les [formations Studio Frank Houbre](https://formations.frankhoubre.com/catalogue).",
        ],
      },
    ],
  },
  faq: [
    {
      question: "Existe-t-il un seul meilleur modèle vidéo IA pour l'animé ?",
      answer:
        "Non. Un moteur est souvent meilleur sur les émotions discrètes pendant qu'un autre tient mieux la parallaxe architecturale ou le mouvement rapide. Combiner deux ou trois forces donne une série plus régulière.",
    },
    {
      question: "Pourquoi mes plans d'animé deviennent-ils 3D ou plastiques à l'animation ?",
      answer:
        "La plupart des moteurs vidéo généralistes tirent vers un éclairage photo lorsqu'ils reconstruisent la profondeur. Des références nettes, des ombres franches et des plans courts limitent fortement cette dérive.",
    },
    {
      question: "Vaut-il mieux générer des plans longs de 10 s ou courts de 3 à 5 s ?",
      answer:
        "Les plans courts l'emportent presque toujours. Les générations longues dérivent sur le dessin du personnage et brûlent des crédits sur des secondes coupées au montage.",
    },
    {
      question: "Quel jeu de test garder pour comparer un nouveau modèle ?",
      answer:
        "Conservez trois images clés fixes issues de votre propre projet : un gros plan pour le trait, un plan large architectural en poussée lente et une silhouette sombre en contre-jour.",
    },
    {
      question: "Comment garder une unité visuelle en mélangeant plusieurs modèles ?",
      answer:
        "Verrouillez toutes les images clés sur la même bible avant d'animer, puis unifiez température de couleur, niveau des noirs, grain et ambiance sonore au montage.",
    },
  ],
  related: [
    { label: "Making-of de Lost Garden épisode 1", href: "/making-of-lost-garden-episode-1" },
    { label: "Comment faire un animé avec l'IA, étape par étape", href: "/how-to-make-ai-anime" },
    { label: "Garder un personnage cohérent d'un plan à l'autre", href: "/ai-character-consistency" },
    { label: "Le top 6 des animés créés par IA", href: "/best-ai-anime" },
    { label: "Notes de production de Lost Garden", href: "/process" },
  ],
};

export const guidesFr: Record<GuideSlug, Guide> = {
  "/how-to-make-ai-anime": howToMakeAiAnime,
  "/ai-character-consistency": characterConsistency,
  "/is-ai-anime-real-anime": isAiAnimeRealAnime,
  "/ai-anime-vs-traditional-animation": aiVsTraditional,
  "/public-domain-fantasy-ai-anime": publicDomainFantasy,
  "/making-of-lost-garden-episode-1": makingOfEpisode1,
  "/ai-video-models-for-anime": aiVideoModelsForAnime,
};
