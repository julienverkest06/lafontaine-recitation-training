import { fables } from './fables';

export type StaticPageSlug = 'a-propos' | 'mentions-legales' | 'confidentialite' | 'credits';

const FABLE_COUNT = fables.length;
const VERSE_COUNT = fables.reduce((total, fable) => total + fable.content.length, 0);
const FORMATTED_VERSE_COUNT = new Intl.NumberFormat('fr-FR')
  .format(VERSE_COUNT)
  .replace(/\u202f|\u00a0/g, ' ');

export interface StaticPageSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface StaticPageData {
  slug: StaticPageSlug;
  navLabel: string;
  title: string;
  subtitle: string;
  eyebrow: string;
  updatedAt: string;
  sections: StaticPageSection[];
}

export const staticPages: readonly StaticPageData[] = [
  {
    slug: 'a-propos',
    navLabel: 'À propos',
    title: 'À propos des Fables de La Fontaine',
    subtitle:
      'Un espace d’entraînement autonome, gratuit et sans inscription pour lire, comprendre et réciter les Fables de Jean de La Fontaine.',
    eyebrow: 'Le projet',
    updatedAt: 'Avril 2026',
    sections: [
      {
        heading: 'Une vocation pédagogique et patrimoniale',
        paragraphs: [
          'Les Fables de La Fontaine est une application web éducative conçue pour accompagner les élèves, les parents, les enseignants et tous les curieux de littérature classique dans la découverte et la mémorisation active des fables du XVIIe siècle.',
          `Le corpus actuel rassemble ${FABLE_COUNT} fables — soit ${FORMATTED_VERSE_COUNT} vers issus des recueils de 1668, 1678 et 1694 — organisées par Livre, accessibles par recherche plein texte et pensées pour des séances courtes et régulières.`,
        ],
      },
      {
        heading: 'Lire, réciter et progresser à son rythme',
        paragraphs: [
          'Chaque rubrique de l’application répond à une étape complémentaire de l’apprentissage, avec la récitation active au cœur de l’expérience :',
        ],
        bullets: [
          'Récitation écrite et vocale : mémorisation vers par vers sur trois niveaux de difficulté (Facile, Moyen avec initiales, Difficile de mémoire), au clavier ou à voix haute grâce à la dictée vocale.',
          'Lecture intégrale annotée : consultation d’une fable isolée ou du recueil complet, enrichie de définitions accessibles au clic et au clavier pour éclairer le vocabulaire du XVIIe siècle.',
          'Culture et prolongements ludiques : galerie des grands illustrateurs historiques, carnets de lecture et mini-jeu interactif inspiré du Corbeau et le Renard.',
          'Suivi de progression : décompte des vers récités, reprise automatique au dernier vers validé et badge « Maîtrisée » pour chaque fable achevée.',
        ],
      },
      {
        heading: 'Un outil sobre, ouvert et autonome',
        paragraphs: [
          'L’application fonctionne entièrement dans le navigateur, sans création de compte, sans publicité et sans serveur applicatif. Vos révisions restent privées et disponibles immédiatement depuis un ordinateur, une tablette ou un téléphone.',
        ],
      },
    ],
  },
  {
    slug: 'mentions-legales',
    navLabel: 'Mentions légales',
    title: 'Mentions légales',
    subtitle:
      'Informations relatives à l’édition, à l’hébergement et au statut juridique des textes et contenus proposés sur ce site.',
    eyebrow: 'Informations légales',
    updatedAt: 'Avril 2026',
    sections: [
      {
        heading: 'Édition du site',
        paragraphs: [
          'Le site « Les Fables de La Fontaine » est un projet personnel et éducatif à but strictement non commercial, dédié à la lecture et à l’entraînement à la récitation de la poésie classique française.',
          'Il est mis à disposition gratuitement, sans publicité, sans abonnement ni monétisation des contenus ou des données des visiteurs.',
        ],
      },
      {
        heading: 'Hébergement',
        paragraphs: [
          'L’application est une application web statique hébergée par GitHub Pages, service fourni par GitHub, Inc. (88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis).',
          'Aucune base de données distante ni aucun serveur applicatif ne traite les actions effectuées lors de votre navigation.',
        ],
      },
      {
        heading: 'Propriété intellectuelle et domaine public',
        paragraphs: [
          'Les textes des Fables de Jean de La Fontaine (1621–1695), publiés entre 1668 et 1694, appartiennent au domaine public. Ils sont reproduits à des fins culturelles et pédagogiques dans le respect de la versification classique.',
          'Les textes éditoriaux originaux (notes lexicales, fiches biographiques, articles du blog), ainsi que le code source et les éléments d’interface de l’application, sont publiés dans le cadre de ce projet éducatif ouvert. Les bibliothèques tierces utilisées demeurent la propriété de leurs auteurs respectifs sous leurs licences open source.',
        ],
      },
      {
        heading: 'Responsabilité',
        paragraphs: [
          'Un soin particulier est apporté à l’exactitude des textes, des notes du XVIIe siècle et du fonctionnement de l’outil. Toutefois, ce site étant fourni en l’état à titre pédagogique, son éditeur ne saurait être tenu responsable d’éventuelles coquilles, interruptions temporaires d’accès ou incompatibilités liées à un navigateur ancien.',
        ],
      },
    ],
  },
  {
    slug: 'confidentialite',
    navLabel: 'Confidentialité',
    title: 'Politique de confidentialité',
    subtitle:
      'Une application pensée dès l’origine pour respecter la vie privée : aucun compte, aucun traceur publicitaire et un stockage exclusivement local.',
    eyebrow: 'Vie privée & données',
    updatedAt: 'Avril 2026',
    sections: [
      {
        heading: 'Zéro compte, zéro traceur, zéro revente de données',
        paragraphs: [
          'Vous pouvez utiliser l’ensemble des fonctionnalités de l’application sans jamais créer de compte ni renseigner d’adresse électronique ou d’identité.',
          'Le site ne dépose aucun cookie publicitaire, n’embarque aucun outil de suivi comportemental et ne collecte ni ne revend aucune donnée personnelle.',
        ],
      },
      {
        heading: 'Stockage local dans votre navigateur',
        paragraphs: [
          'Pour conserver votre avancement d’une séance à l’autre, certaines informations sont enregistrées uniquement sur votre appareil, dans l’espace localStorage de votre navigateur :',
        ],
        bullets: [
          'Votre progression de récitation (vers validés, historique par fable et fables maîtrisées).',
          'Vos préférences de lecture (taille du texte, affichage des numéros de vers, vue fable ou recueil).',
          'Vos meilleurs scores dans les mini-jeux des Fables.',
        ],
      },
      {
        heading: 'Reconnaissance vocale et microphone',
        paragraphs: [
          'La dictée vocale n’est activée qu’à votre demande explicite et nécessite l’autorisation du microphone délivrée par votre navigateur. Deux moteurs de reconnaissance sont proposés selon vos préférences :',
        ],
        bullets: [
          'Web Speech API (par défaut) : repose sur le service vocal natif de votre navigateur pour un démarrage immédiat sans téléchargement.',
          'Whisper Local (IA) via WebGPU / WebAssembly : le modèle est téléchargé une fois puis mis en cache localement (Cache API) ; l’analyse audio s’effectue intégralement sur votre appareil, hors ligne, sans qu’aucun enregistrement ne quitte votre navigateur.',
        ],
      },
      {
        heading: 'Maîtrise et suppression de vos données',
        paragraphs: [
          'Vous gardez un contrôle total sur vos données locales : vous pouvez réinitialiser votre progression à tout moment depuis la rubrique « Ma progression » ou vider les données du site dans les paramètres de votre navigateur.',
        ],
      },
    ],
  },
  {
    slug: 'credits',
    navLabel: 'Crédits & sources',
    title: 'Crédits & sources',
    subtitle:
      'Patrimoine littéraire, illustrateurs historiques et technologies open source qui rendent cette bibliothèque interactive possible.',
    eyebrow: 'Sources & remerciements',
    updatedAt: 'Avril 2026',
    sections: [
      {
        heading: 'Sources littéraires',
        paragraphs: [
          'Les poèmes présentés sont tirés des Fables choisies, mises en vers par M. de La Fontaine (Livres I à XII, éditions originales de 1668, 1678–1679 et 1694), œuvres du domaine public.',
          'Les annotations lexicales du XVIIe siècle s’appuient sur les dictionnaires historiques de référence (Furetière, Richelet, Dictionnaire de l’Académie française) pour éclairer les tournures et termes classiques sans dénaturer le texte original.',
        ],
      },
      {
        heading: 'Illustrateurs historiques mis à l’honneur',
        paragraphs: [
          'La rubrique « Illustrateurs » rend hommage à six artistes majeurs qui ont façonné l’imaginaire visuel des Fables du XVIIe au XXe siècle :',
        ],
        bullets: [
          'François Chauveau (1613–1676) — vignettes gravées sur cuivre de l’édition originale de 1668.',
          'Jean-Baptiste Oudry (1686–1755) — suite monumentale in-folio des Lumières (1755–1759).',
          'J. J. Grandville (1803–1847) — gravures satiriques et anthropomorphes de 1838.',
          'Gustave Doré (1832–1883) — grandes planches romantiques en clair-obscur (1867–1868).',
          'Benjamin Rabier (1864–1939) — ligne claire expressive et saynètes humoristiques de 1906.',
          'Marc Chagall (1887–1985) — cent eaux-fortes poétiques et oniriques (1927–1952).',
        ],
      },
      {
        heading: 'Technologies open source et typographie',
        paragraphs: [
          'L’application repose sur un socle moderne, léger et ouvert :',
        ],
        bullets: [
          'Interface et logique : React, TypeScript, Vite et Tailwind CSS.',
          'Iconographie : Lucide (icônes vectorielles open source).',
          'Reconnaissance vocale embarquée : Transformers.js (Whisper en WebGPU / WebAssembly) et Web Speech API.',
          'Typographie éditoriale : Cormorant Garamond, Lora et Inter.',
        ],
      },
    ],
  },
] as const;

export function findStaticPageBySlug(slug?: string): StaticPageData | undefined {
  if (!slug) return undefined;
  return staticPages.find((page) => page.slug === slug);
}
