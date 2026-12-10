# Architecture technique — Reconnaissance vocale locale Whisper WebGPU

Ce document décrit l'implémentation de la reconnaissance vocale **100 % navigateur et hors-ligne** intégrée sur `main` (moteur **Whisper Local (IA)**), basée sur **Whisper ONNX** via `@huggingface/transformers`, un **Web Worker**, un **AudioWorklet** de capture PCM 16 kHz et un **VAD** (détection d'activité vocale) léger, le tout branché sur le même pipeline de nettoyage d'hésitations et d'alignement phonétique La Fontaine que le moteur Web Speech API.

---

## 1. Objectifs & contraintes d'architecture

| Critère | Exigence | Réponse technique retenue |
| --- | --- | --- |
| **Hébergement** | 100 % statique sur GitHub Pages (aucun serveur, aucune clé API) | Exécution 100 % client-side dans un Web Worker |
| **Confidentialité** | Aucun flux audio envoyé vers un serveur tiers en mode Whisper Local | Capture locale via Web Audio API + inférence ONNX locale |
| **Fluidité UI** | Zéro gel du thread principal pendant l'inférence | `AudioWorklet` (thread audio) + `Worker` (thread IA) |
| **Poids du bundle principal** | Ne pas alourdir le chargement initial pour les utilisateurs clavier/Web Speech | Worker ESM chargé paresseusement uniquement à la sélection de *Whisper Local (IA)* |
| **Vocabulaire XVIIe** | Reconnaître *l'Oût*, *nenni*, *vermisseau*, *gabelle*, *Ésope*… | Post-traitement lexical & phonétique (`lafontaineLexicon` + `phoneticAligner`) ; `buildWhisperInitialPrompt` prêt pour l'activation amont de `prompt_ids` |
| **Hésitations & reprises** | Filtrer *« euh »*, *« oh non je recommence, je me suis trompé »* | `SpeechSegmenter` (VAD) + `cleanSpokenTranscript` + `alignTranscriptToPoem` |

---

## 2. Architecture globale & flux de données

```mermaid
sequenceDiagram
    participant UI as VoiceRecitation (Main Thread)
    participant Engine as WhisperWebGPUEngine
    participant Audio as AudioWorklet + SpeechSegmenter (VAD)
    participant Worker as whisper.worker.ts (WebGPU / WASM)
    participant Align as speechCleaner + phoneticAligner

    UI->>Engine: start({ lang: 'fr-FR', vadThreshold })
    Engine->>Worker: postMessage({ type: 'load', model })
    Worker-->>Engine: progress (0..100%) [1re visite, puis Cache API]
    Worker-->>Engine: ready ({ device: 'webgpu' | 'wasm', model })
    Engine->>Audio: getUserMedia + AudioWorklet (PCM 16 kHz)

    loop Pendant la récitation
        Audio->>Audio: Downsample 48k→16k + RMS VAD
        Audio->>Engine: Segment parole complet (Float32Array)
        Engine->>Worker: postMessage({ type: 'transcribe', audio, language }) [Transferable]
        Worker-->>Engine: result({ text, durationMs, audioSeconds })
        Engine-->>UI: onTranscript({ text, alternatives })
        UI->>Align: alignTranscriptToPoem(alternatives, poem, lineIndex, difficulty)
        Align-->>UI: vers validés / mots reconnus / reprise détectée
    end
```

---

## 3. Détail des composants clés

### 3.1. Capture audio & VAD (`src/services/speech/audioCapture.ts`)
- **`AudioWorkletNode` (`pcm-capture-processor`)** : injecté via un `Blob` URL pour éviter toute configuration spécifique au `base` GitHub Pages. Contrairement à l'ancien `ScriptProcessorNode`, la capture s'exécute hors du thread principal. `WhisperWebGPUEngine.isSupported()` vérifie explicitement la présence de `AudioWorkletNode`.
- **Rééchantillonnage linéaire 16 kHz (`downsampleTo16kHz`)** : Whisper attend du PCM mono 16 kHz (`TARGET_SAMPLE_RATE = 16000`, `Float32Array`). Le micro navigateur capture généralement à 44,1 kHz ou 48 kHz ; les échantillons sont moyennés par fenêtre vers 16 kHz.
- **Détection d'activité vocale (`SpeechSegmenter`)** :
  - Calcule l'énergie RMS (`computeRms`) de chaque trame.
  - Conserve un **pre-roll de 8 trames** (~340 ms) pour ne jamais couper la consonne initiale d'un vers.
  - Émet un segment audio vers Whisper dès qu'un silence de **750 ms** suit au moins **300 ms** de parole (ou au bout de **12 s** max lors d'une récitation continue longue).
  - À l'arrêt manuel (`engine.stop()`), le buffer en cours est flushé vers Whisper avant la désactivation de l'écoute.
  - *Pourquoi un VAD RMS pur TypeScript plutôt que Silero VAD ONNX dès le départ ?* Zéro asset `.onnx`/`.wasm` supplémentaire à copier dans `public/`, 100 % testable unitairement sous Vitest, latence nulle.

### 3.2. Inférence Whisper dans un Web Worker (`src/workers/whisper.worker.ts`)
- **Protocole partagé** : `WhisperWorkerRequest` et `WhisperWorkerResponse` sont centralisés dans `src/services/speech/types.ts`, et la fréquence `TARGET_SAMPLE_RATE` est importée depuis `src/services/speech/audioCapture.ts`.
- **Détection matérielle automatique** :
  1. Teste `'gpu' in navigator && Boolean(await navigator.gpu.requestAdapter())`.
  2. Si WebGPU est disponible : charge le modèle avec `device: 'webgpu'` et quantification hybride `{ encoder_model: 'fp32', decoder_model_merged: 'q4' }`.
  3. En cas d'absence de WebGPU ou d'échec d'initialisation GPU : bascule automatiquement en `device: 'wasm'`, `dtype: 'q8'` (CPU WebAssembly mono-thread compatible GitHub Pages sans COOP/COEP).
- **Mise en cache persistante** : `env.useBrowserCache = true` stocke les poids ONNX dans la Cache API du navigateur. Après le premier téléchargement, les démarrages suivants sont quasi instantanés et fonctionnent hors-ligne.
- **Transfert mémoire zéro-copie** : le buffer audio `Float32Array` est transféré au Worker via `[pcm16k.buffer]` (Transferable Object), évitant toute duplication mémoire.

### 3.3. Choix des modèles (`WhisperModelVariant`)

| Modèle | ID Hugging Face | Taille téléchargée (approx.) | Vitesse WebGPU | Précision français littéraire | Usage recommandé |
| --- | --- | --- | --- | --- | --- |
| **`base`** (défaut) | `onnx-community/whisper-base` | ~85 Mo | Très rapide (< 0,5 s / vers) | Bonne (renforcée par `phoneticAligner`) | Utilisation courante, PC portables & mobiles |
| **`small`** | `onnx-community/whisper-small` | ~240 Mo | Rapide (~0,6–1,2 s / vers) | Très bonne sur le lexique XVIIe | Desktop avec GPU dédié ou Apple Silicon |

---

## 4. Biais lexical La Fontaine & prévention des hallucinations

### Stratégie active (`lafontaineLexicon.ts` + `phoneticAligner.ts`)
- **`applyContextualLexicon`** corrige les confusions phonétiques typiques du français du XVIIe siècle (*l'Oût*, *nenni*, *vermisseau*, *Ésope*, *gabelle*, *Phénix*, *alléché*…) uniquement lorsque le terme canonique apparaît dans le vers cible.
- **`toFrenchPhonetic` & `alignTranscriptToPoem`** regroupent les homophones (*encor/encore*, *paierai/payerai*, *ver/vers*) et alignent plusieurs vers en continu tout en filtrant les disfluences (`speechCleaner.ts`).

### Préparation pour `prompt_ids` côté décodeur
Dans `@huggingface/transformers` `4.3.x`, `WhisperForConditionalGeneration.generate()` ne consomme pas encore l'option `prompt_ids` en amont. Les fonctions `extractFableGlossary` et `buildWhisperInitialPrompt` restent testées dans `src/data/lafontaineLexicon.ts` afin d'être branchées dès que Transformers.js supportera `prompt_ids`, en respectant la règle anti-hallucination : **ne jamais injecter de vers futurs non encore validés** dans un prompt de décodeur.

---

## 5. Spécificités de déploiement sur GitHub Pages

| Point technique | Comportement sur GitHub Pages |
| --- | --- |
| **Headers COOP / COEP (`SharedArrayBuffer`)** | GitHub Pages ne permet pas de configurer des en-têtes HTTP personnalisés. **WebGPU** n'en a pas besoin, et le fallback **WASM mono-thread** d'ONNX Runtime fonctionne nativement sans COOP/COEP. |
| **Origine des poids ONNX** | Téléchargés directement depuis `huggingface.co` (CORS autorisé) puis mis en cache dans le navigateur de l'utilisateur. |
| **Vite 8 + Web Worker** | Déclaré via `new Worker(new URL('../../workers/whisper.worker.ts', import.meta.url), { type: 'module' })` pour que Vite génère un chunk worker séparé respectant `base: '/lafontaine-recitation-training/'`. |
| **HTTPS obligatoire** | `navigator.mediaDevices.getUserMedia` et `AudioWorklet` exigent un contexte sécurisé (`https://` sur GitHub Pages ou `http://localhost` en dev). |

---

## 6. Console de diagnostic vocal intégrée

Un panneau **Console de diagnostic vocal** (`src/components/recitation-area/modes/voice/VoiceDebugPanel.tsx`) est intégré dans la récitation vocale :

- **Activation** : bouton **Diagnostic** dans la zone vocale, ou directement via l'URL (`?debug=voice` ou `#/reciter/<slug>?debug=voice`, préservé lors de la navigation entre fables).
- **Diagnostic d'environnement** : vérifie `isSecureContext`, `Web Speech API`, `getUserMedia`, `AudioWorklet`, `Web Worker`, `WebGPU`, le statut moteur et le backend actif (`WEBGPU` / `WASM` / `NAVIGATEUR`).
- **Test matériel micro (`Tester le micro`)** : sonde `getUserMedia` + `AnalyserNode` pendant 1,5 s sans charger Whisper pour confirmer la réception du signal (RMS max & crête).
- **VU-mètre temps réel & réglage VAD** : affiche le niveau RMS en direct face au seuil VAD (défaut `0.006`), avec curseur (`0.001` à `0.050`) et bouton **« Transcrire maintenant »**.
- **Simulateur de dictée** : injecte des transcriptions synthétiques (vers exact, hésitation + reprise, 2 vers en continu) pour valider le pipeline complet sans micro.
- **Journal horodaté & export JSON** : conserve les 100 derniers événements (`engine`, `audio`, `vad`, `whisper`, `aligner`, `ui`) avec copie JSON et bouton **Effacer le journal**.

---

## 7. Pistes d'évolution ultérieures

1. **VAD neuronal (Silero VAD)** : remplacer `SpeechSegmenter` par `@ricky0123/vad-web` pour les environnements bruyants.
2. **Inférence streaming intermédiaire** : envoyer des fenêtres glissantes pendant une longue tirade pour afficher les mots validés avant la pause de 750 ms.
3. **Activation de `prompt_ids`** dans `whisper.worker.ts` dès prise en charge par `@huggingface/transformers`.
