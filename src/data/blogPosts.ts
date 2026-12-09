export type BlogCategory = 'Pédagogie' | 'Langue & Lexique' | 'Histoire littéraire' | 'Poétique';

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  quote?: {
    text: string;
    source: string;
  };
}

export interface BlogPost {
  slug: string;
  title: string;
  category: BlogCategory;
  publishedAt: string;
  readingTimeMinutes: number;
  excerpt: string;
  sections: BlogSection[];
  relatedFableSlugs: string[];
}

export const BLOG_CATEGORIES: readonly BlogCategory[] = [
  'Pédagogie',
  'Langue & Lexique',
  'Histoire littéraire',
  'Poétique',
] as const;

export const blogPosts: BlogPost[] = [
  {
    slug: 'memoriser-fable-durablement',
    title: 'Comment mémoriser une fable de La Fontaine durablement',
    category: 'Pédagogie',
    publishedAt: '2026-10-12',
    readingTimeMinutes: 4,
    excerpt:
      'Découper en quatrains, comprendre chaque mot du XVIIe siècle et passer progressivement du texte visible à la récitation de mémoire.',
    sections: [
      {
        heading: 'Comprendre avant de réciter',
        paragraphs: [
          'La mémoire retient beaucoup mieux une scène qu’elle se représente clairement. Avant même d’apprendre le premier vers, lisez la fable en entier une ou deux fois en consultant les mots anciens annotés en lecture intégrale.',
          'Dès que le sens de « bise », « vermisseau » ou « gentil » (au sens de noble) est éclairci, la logique du récit porte naturellement les vers suivants.',
        ],
      },
      {
        heading: 'Avancer par blocs de quatre vers',
        paragraphs: [
          'Vouloir retenir vingt ou trente vers d’un seul bloc fatigue vite l’attention. En travaillant par sections de quatre vers, votre cerveau identifie les paires de rimes et les changements de rythme sans surcharge.',
          'C’est exactement le découpage utilisé dans la rubrique Réciter : validez un quatrain, relisez-le à voix haute, puis passez au suivant.',
        ],
        quote: {
          text: 'Patience et longueur de temps font plus que force ni que rage.',
          source: 'Jean de La Fontaine — Le Lion et le Rat',
        },
      },
      {
        heading: 'Exploiter les trois niveaux d’aide',
        paragraphs: [
          'Commencez en niveau Facile pour apprivoiser l’orthographe et la cadence, passez au niveau Moyen où seules les initiales restent visibles pour déclencher le rappel actif, puis testez-vous en niveau Difficile de mémoire.',
          'Alterner saisie écrite et récitation vocale renforce deux circuits complémentaires : la mémoire orthographique et la mémoire auditive du rythme.',
        ],
      },
    ],
    relatedFableSlugs: ['le-corbeau-et-le-renard', 'la-cigale-et-la-fourmi', 'le-lievre-et-la-tortue'],
  },
  {
    slug: 'vocabulaire-xviie-siecle-fables',
    title: 'Le vocabulaire du XVIIe siècle dans les Fables',
    category: 'Langue & Lexique',
    publishedAt: '2026-10-28',
    readingTimeMinutes: 5,
    excerpt:
      'Pourquoi certains mots familiers avaient un sens différent en 1668, et comment le lexique de La Fontaine donne sa saveur aux vers.',
    sections: [
      {
        heading: 'Des faux amis du Grand Siècle',
        paragraphs: [
          'Lire La Fontaine réserve quelques surprises : un mot que nous utilisons encore aujourd’hui peut recouvrir une nuance très différente au XVIIe siècle. Ainsi, « chétif » évoque la faiblesse ou la mauvaise qualité, tandis que « industrie » désigne l’habileté ou l’ingéniosité plutôt qu’une usine.',
          'De même, « ennui » porte souvent un sens plus grave, proche du tourment ou de la peine morale, et « gêne » peut encore rappeler la contrainte sévère.',
        ],
      },
      {
        heading: 'Les mots rares au service de la rime et du tableau',
        paragraphs: [
          'La Fontaine puise volontiers dans la langue populaire, les termes de chasse ou les vieux vocables du XVIe siècle (« encor », « choit », « dogue », « escarcelle »). Ce mélange savant donne aux Fables leur ton à la fois élégant et familier.',
          'Dans le mode Lecture intégrale, les termes soulignés en pointillés vous permettent d’afficher instantanément leur définition sans quitter le fil du poème.',
        ],
        quote: {
          text: 'Un Loup n’avait que les os et la peau, tant les chiens faisaient bonne garde.',
          source: 'Jean de La Fontaine — Le Loup et le Chien',
        },
      },
    ],
    relatedFableSlugs: ['le-loup-et-le-chien', 'a-monseigneur-le-dauphin', 'la-mort-et-le-bucheron'],
  },
  {
    slug: 'pourquoi-des-animaux-dans-les-fables',
    title: 'Pourquoi Jean de La Fontaine a choisi les animaux',
    category: 'Histoire littéraire',
    publishedAt: '2026-11-09',
    readingTimeMinutes: 4,
    excerpt:
      'De la tradition d’Ésope à la cour de Louis XIV : comment le détour animalier permet d’instruire et de peindre la société avec finesse.',
    sections: [
      {
        heading: 'Dans la lignée d’Ésope et de Phèdre',
        paragraphs: [
          'Dès la dédicace À Monseigneur le Dauphin qui ouvre le recueil de 1668, La Fontaine revendique l’héritage du fabuliste grec Ésope. Les animaux incarnent depuis l’Antiquité des caractères reconnaissables d’un seul coup d’œil : ruse du renard, puissance du lion, vanité du corbeau ou entêtement de la grenouille.',
          'Mais La Fontaine transforme de courts récits en prose en véritables petites comédies en vers, dotées de dialogues vifs et d’une psychologie nuancée.',
        ],
        quote: {
          text: 'Tout parle en mon ouvrage, et même les poissons : je me sers d’animaux pour instruire les hommes.',
          source: 'Jean de La Fontaine — À Monseigneur le Dauphin',
        },
      },
      {
        heading: 'Dire vrai sous le masque de la fiction',
        paragraphs: [
          'À une époque où la critique directe des puissants comporte des risques, la fable offre un détour précieux. Dans Le Loup et l’Agneau ou La Génisse, la Chèvre, et la Brebis, en société avec le Lion, le rapport de force apparaît dans toute sa crudité, sans jamais nommer un courtisan particulier.',
          'Ce masque animalier explique aussi pourquoi les Fables traversent les siècles : chaque époque y reconnaît ses propres travers.',
        ],
      },
    ],
    relatedFableSlugs: [
      'a-monseigneur-le-dauphin',
      'le-loup-et-lagneau',
      'la-genisse-la-chevre-et-la-brebis-en-societe-avec-le-lion',
    ],
  },
  {
    slug: 'vers-libres-et-musicalite-chez-la-fontaine',
    title: 'Vers libres et musicalité : l’art du rythme chez La Fontaine',
    category: 'Poétique',
    publishedAt: '2026-11-24',
    readingTimeMinutes: 5,
    excerpt:
      'Alexandrins majestueux, octosyllabes nerveux et chutes brèves : comment la longueur des vers épouse le mouvement même du récit.',
    sections: [
      {
        heading: 'Le « vers libre » classique',
        paragraphs: [
          'Contrairement à la tragédie qui s’écrit tout entière en alexandrins de douze syllabes, La Fontaine mêle librement alexandrins, décasyllabes, octosyllabes et vers plus courts. On parle au XVIIe siècle de « vers libres » (toujours rimés, mais de longueurs variées).',
          'Cette liberté n’est jamais gratuite : elle sert l’expressivité. Un vers long installe la solennité ou la lenteur ; un vers court précipite l’action ou claque comme une réplique.',
        ],
      },
      {
        heading: 'Un exemple éclatant : Le Chêne et le Roseau',
        paragraphs: [
          'Dans Le Chêne et le Roseau, les grands alexandrins accompagnent d’abord la majesté du chêne et le souffle grandissant de l’aquilon. Lorsque l’arbre finit par céder, la cadence épouse la chute jusque dans le dernier vers.',
          'À voix haute, respecter cette respiration rend la récitation bien plus naturelle — et beaucoup plus facile à retenir qu’une récitation monotone.',
        ],
        quote: {
          text: 'Je plie, et ne romps pas.',
          source: 'Jean de La Fontaine — Le Chêne et le Roseau',
        },
      },
    ],
    relatedFableSlugs: ['le-chene-et-le-roseau', 'le-lievre-et-la-tortue', 'le-heron'],
  },
];

export function findBlogPostBySlug(slug: string | undefined): BlogPost | undefined {
  if (!slug) return undefined;
  return blogPosts.find((post) => post.slug === slug);
}
