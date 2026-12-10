export type IllustratorCentury = 'XVIIe' | 'XVIIIe' | 'XIXe' | 'XXe';

export interface Illustrator {
  slug: string;
  name: string;
  lifespan: string;
  century: IllustratorCentury;
  editionYear: string;
  editionTitle: string;
  technique: string;
  summary: string;
  biography: string[];
  signatureTraits: string[];
  notableFableSlugs: string[];
}

export const ILLUSTRATOR_CENTURIES: readonly IllustratorCentury[] = [
  'XVIIe',
  'XVIIIe',
  'XIXe',
  'XXe',
] as const;

export const illustrators: Illustrator[] = [
  {
    slug: 'francois-chauveau',
    name: 'François Chauveau',
    lifespan: '1613–1676',
    century: 'XVIIe',
    editionYear: '1668',
    editionTitle: 'Édition originale — Claude Barbin & Denys Thierry',
    technique: 'Gravure sur cuivre (eau-forte et burin)',
    summary:
      'Le tout premier illustrateur des Fables, choisi du vivant même de Jean de La Fontaine pour orner les six premiers livres de 1668.',
    biography: [
      'Lorsque les six premiers livres des Fables choisies paraissent en mars 1668 chez Claude Barbin et Denys Thierry, chaque fable s’ouvre sur une vignette gravée sur cuivre par François Chauveau. Graveur fécond du Grand Siècle, il conçoit 118 vignettes qui ancrent immédiatement le texte dans un théâtre visuel précis.',
      'Son format horizontal, inséré en tête de poème, condense en une seule image le nœud dramatique du récit : le Corbeau perché au-dessus du Renard, le Loup dominant l’Agneau au bord du ruisseau, ou le Chêne brisé par la tempête devant le Roseau intact.',
      'Ces vignettes ont fixé pour des siècles l’iconographie de base des Fables : la plupart des illustrateurs suivants reprendront ou réinterpréteront les cadrages inventés par Chauveau.',
    ],
    signatureTraits: [
      'Vignettes rectangulaires placées directement en ouverture de chaque fable',
      'Compositions synthétiques réunissant décor naturel et instant décisif',
      'Trait vif à l’eau-forte adapté aux éditions in-quarto et in-douze du XVIIe siècle',
    ],
    notableFableSlugs: [
      'le-corbeau-et-le-renard',
      'la-cigale-et-la-fourmi',
      'le-loup-et-lagneau',
      'le-chene-et-le-roseau',
    ],
  },
  {
    slug: 'jean-baptiste-oudry',
    name: 'Jean-Baptiste Oudry',
    lifespan: '1686–1755',
    century: 'XVIIIe',
    editionYear: '1755–1759',
    editionTitle: 'Édition monumentale — Desaint & Saillant (4 volumes in-folio)',
    technique: 'Dessins à la pierre noire rehaussés de blanc, gravés à l’eau-forte et au burin',
    summary:
      'Peintre animalier de Louis XV, Oudry signe 275 planches d’une précision naturaliste qui font de l’édition de 1755 un chef-d’œuvre du livre illustré.',
    biography: [
      'Entre 1729 et 1734, Jean-Baptiste Oudry exécute de sa propre initiative 275 dessins illustrant l’ensemble des Fables. Peintre officiel des chasses royales et directeur de la manufacture de Beauvais, il observe les animaux d’après nature à la ménagerie de Versailles.',
      'Vingt ans plus tard, les libraires Desaint et Saillant acquièrent la suite et confient la gravure à Charles-Nicolas Cochin et aux meilleurs burinistes parisiens. Les quatre volumes in-folio publiés entre 1755 et 1759 constituent l’un des sommets de l’édition française des Lumières.',
      'Contrairement à Chauveau, Oudry refuse la miniature : ses animaux évoluent à pleine page dans des paysages d’Île-de-France, des fermes et des sous-bois baignés d’une lumière théâtrale.',
    ],
    signatureTraits: [
      'Anatomie animale rigoureuse issue de l’observation directe',
      'Grands paysages classiques de forêts, cours d’eau et métairies françaises',
      'Mise en scène pleine page d’une grande ampleur décorative',
    ],
    notableFableSlugs: [
      'le-loup-et-le-chien',
      'le-heron',
      'la-mort-et-le-bucheron',
      'le-lievre-et-la-tortue',
    ],
  },
  {
    slug: 'j-j-grandville',
    name: 'J. J. Grandville',
    lifespan: '1803–1847',
    century: 'XIXe',
    editionYear: '1838',
    editionTitle: 'Fables de La Fontaine — H. Fournier aîné',
    technique: 'Gravure sur bois de bout',
    summary:
      'Maître de la caricature et de l’anthropomorphisme, Grandville habille les animaux de La Fontaine en bourgeois, juges et courtisans de son époque.',
    biography: [
      'Né Jean Ignace Isidore Gérard, Grandville bouleverse la tradition animalière en 1838 avec son édition publiée chez Fournier. Là où Oudry peignait des bêtes fidèles à la nature, Grandville prend La Fontaine au mot : « Je me sers d’animaux pour instruire les hommes. »',
      'Ses personnages portent redingotes, lunettes, tabliers et chapeaux hauts-de-forme. La Cigale devient une chanteuse ambulante à guitare devant une Fourmi ménagère au pas de sa porte ; le Rat de ville reçoit son cousin des champs dans un salon bourgeois illuminé aux chandelles.',
      'Par cette satire de la monarchie de Juillet, Grandville redonne aux Fables leur mordant politique et social, influençant durablement l’illustration populaire et la presse satirique.',
    ],
    signatureTraits: [
      'Animaux vêtus et dotés de postures humaines expressives',
      'Satire sociale des mœurs bourgeoises du XIXe siècle',
      'Sens aigu du détail comique dans les accessoires et décors d’intérieur',
    ],
    notableFableSlugs: [
      'le-rat-de-ville-et-le-rat-des-champs',
      'la-cigale-et-la-fourmi',
      'le-geai-pare-des-plumes-du-paon',
      'la-grenouille-qui-se-veut-faire-aussi-grosse-que-le-boeuf',
    ],
  },
  {
    slug: 'gustave-dore',
    name: 'Gustave Doré',
    lifespan: '1832–1883',
    century: 'XIXe',
    editionYear: '1867–1868',
    editionTitle: 'Fables de La Fontaine — Librairie de L. Hachette',
    technique: 'Gravure sur bois (80 grandes planches et 250 vignettes)',
    summary:
      'Avec ses clairs-obscurs romantiques et ses forêts monumentales, Gustave Doré donne aux Fables une dimension épique et dramatique inédite.',
    biography: [
      'Au sommet de sa renommée après la Bible et la Divine Comédie, Gustave Doré s’attaque aux Fables de La Fontaine pour les éditions Hachette en 1867–1868. L’ouvrage réunit 80 grandes compositions hors texte et près de 250 têtes de chapitre et culs-de-lampe.',
      'Doré alterne deux registres avec brio : des scènes nocturnes ou crépusculaires d’une intensité tragique (comme La Mort et le Bûcheron ou Le Chêne et le Roseau) et des vignettes pleines d’esprit où perce un humour tendre.',
      'Ses gravures sur bois, taillées par une équipe de graveurs virtuoses d’après ses lavis sur bloc, restent aujourd’hui parmi les images les plus célèbres de l’édition française.',
    ],
    signatureTraits: [
      'Contrastes dramatiques de lumière et d’ombre (clair-obscur romantique)',
      'Échelle monumentale des arbres, falaises et ciels tourmentés',
      'Alternance entre grandes planches dramatiques et vignettes espiègles',
    ],
    notableFableSlugs: [
      'la-mort-et-le-bucheron',
      'le-chene-et-le-roseau',
      'le-loup-et-lagneau',
      'le-corbeau-et-le-renard',
    ],
  },
  {
    slug: 'benjamin-rabier',
    name: 'Benjamin Rabier',
    lifespan: '1864–1939',
    century: 'XXe',
    editionYear: '1906',
    editionTitle: 'Fables de La Fontaine — Librairie Jules Tallandier',
    technique: 'Dessin au trait et chromolithographie',
    summary:
      'Pionnier du dessin animé et de la bande dessinée française, Benjamin Rabier fait rire les animaux et transforme chaque fable en saynète vivante.',
    biography: [
      'Célèbre pour son canard Gédéon et pour avoir créé l’emblème de La Vache qui rit, Benjamin Rabier illustre les Fables en 1906 pour Tallandier dans une édition devenue culte auprès des familles et des écoles.',
      'Là où ses prédécesseurs figeaient une scène unique, Rabier multiplie les séquences en mouvement autour du texte, anticipant la narration séquentielle de la bande dessinée. Un seul regard sur ses corbeaux vaniteux ou ses grenouilles gonflées suffit à déclencher le sourire.',
      'Sa ligne claire, souple et expressive, a profondément marqué l’imaginaire enfantin du XXe siècle et rendu les Fables immédiatement accessibles aux plus jeunes lecteurs.',
    ],
    signatureTraits: [
      'Ligne claire expressive et silhouettes immédiatement lisibles',
      'Séquences dynamiques décomposant l’action comique autour des vers',
      'Humour visuel chaleureux tourné vers le jeune public',
    ],
    notableFableSlugs: [
      'le-lievre-et-la-tortue',
      'le-corbeau-et-le-renard',
      'la-grenouille-qui-se-veut-faire-aussi-grosse-que-le-boeuf',
      'le-loup-et-la-cigogne',
    ],
  },
  {
    slug: 'marc-chagall',
    name: 'Marc Chagall',
    lifespan: '1887–1985',
    century: 'XXe',
    editionYear: '1927–1952',
    editionTitle: 'Les Fables de La Fontaine — Commande Ambroise Vollard / Éditions Tériade',
    technique: 'Eau-forte et pointe sèche (100 planches gravées)',
    summary:
      'Commandées par le marchand d’art Ambroise Vollard, les cent eaux-fortes de Chagall réinventent La Fontaine dans un univers poétique et onirique.',
    biography: [
      'En 1926, Ambroise Vollard propose à Marc Chagall d’illustrer les Fables de La Fontaine. D’abord réalisées en gouaches colorées puis gravées à l’eau-forte entre 1927 et 1930, les cent planches ne paraissent finalement qu’en 1952 chez l’éditeur Tériade, après la mort de Vollard.',
      'Chagall s’affranchit complètement du réalisme académique et de la caricature morale. Ses animaux flottent dans un espace souple, dense en hachures veloutées, où le conte russe rencontre la grâce classique française.',
      'Cette suite gravée témoigne de l’universalité des Fables : au XXe siècle encore, les vers du XVIIe siècle inspirent l’avant-garde picturale internationale.',
    ],
    signatureTraits: [
      'Eaux-fortes aux noirs profonds et aux textures veloutées',
      'Poésie onirique affranchie des proportions réalistes',
      'Dialogue libre entre folklore d’Europe de l’Est et classicisme français',
    ],
    notableFableSlugs: [
      'le-pot-de-terre-et-le-pot-de-fer',
      'la-poule-aux-oeufs-dor',
      'le-loup-et-la-cigogne',
      'le-heron',
    ],
  },
];

export function findIllustratorBySlug(slug: string | undefined): Illustrator | undefined {
  if (!slug) return undefined;
  return illustrators.find((item) => item.slug === slug);
}
