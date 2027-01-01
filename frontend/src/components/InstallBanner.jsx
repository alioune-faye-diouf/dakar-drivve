// InstallBanner.jsx — barre d'installation PWA sur la page d'accueil
import { useCallback, useEffect, useRef, useState } from 'react';
import { Apple, CheckCircle2, Download, Monitor, Share, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import {
  clearDeferredPrompt,
  detectBrowser,
  detectPlatform,
  getDeferredPrompt,
  isStandalone,
  subscribeInstall,
} from '../services/pwaInstall';

const AndroidIcon = ({ size = 18, className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={className}
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M6.6 9.6a5.4 5.4 0 0 1 10.8 0H6.6Zm1.5-4.9a.5.5 0 0 1 .9-.5l.8 1.4a6 6 0 0 1 2.4-.5c.9 0 1.7.2 2.4.5l.8-1.4a.5.5 0 1 1 .9.5l-.8 1.4a5.5 5.5 0 0 1 2.7 4.6H5.3c0-1.9 1-3.6 2.7-4.6l-.8-1.4ZM8.2 8.2a.6.6 0 1 0 0-1.2.6.6 0 0 0 0 1.2Zm7.6 0a.6.6 0 1 0 0-1.2.6.6 0 0 0 0 1.2Z" />
    <path d="M5.3 11.2h13.4v6.1a1.4 1.4 0 0 1-1.4 1.4h-.8v2.2a.9.9 0 0 1-1.8 0v-2.2h-.9v2.2a.9.9 0 0 1-1.8 0v-2.2h-1.9v2.2a.9.9 0 0 1-1.8 0v-2.2h-.9v2.2a.9.9 0 0 1-1.8 0v-2.2h-.3a1.4 1.4 0 0 1-1.4-1.4v-6.1Zm-1.5 0c.5 0 .9.4.9.9v4.2a.9.9 0 0 1-1.8 0v-4.2c0-.5.4-.9.9-.9Zm16.4 0c.5 0 .9.4.9.9v4.2a.9.9 0 0 1-1.8 0v-4.2c0-.5.4-.9.9-.9Z" />
  </svg>
);

const getDesktopSteps = (browser) => {
  if (browser === 'firefox') {
    return [
      "Firefox sur ordinateur ne propose pas l'installation des applications web.",
      'Ouvre DAKAR DRIVE dans Chrome ou Edge pour installer l’application.',
      'Tu peux aussi garder cette page en favori pour y revenir en un clic.',
    ];
  }
  if (browser === 'safari') {
    return [
      'Dans Safari sur macOS, ouvre le menu « Fichier ».',
      'Choisis « Ajouter au Dock ».',
      "DAKAR DRIVE s'ouvre ensuite comme une application depuis le Dock.",
    ];
  }
  return [
    "Repère l'icône d'installation dans la barre d'adresse du navigateur.",
    'Ou ouvre le menu du navigateur, puis choisis « Installer DAKAR DRIVE » (Chrome / Edge).',
    "Confirme l'installation : l'application s'ouvre dans sa propre fenêtre.",
  ];
};

const getAndroidSteps = (browser) => {
  if (browser === 'samsung') {
    return [
      'Ouvre le menu « ≡ » de Samsung Internet.',
      'Touche « Ajouter page à », puis « Écran d’accueil ».',
      'Confirme avec « Ajouter ».',
    ];
  }
  if (browser === 'firefox') {
    return [
      'Ouvre le menu « ⋮ » de Firefox.',
      'Touche « Installer » ou « Ajouter à l’écran d’accueil ».',
      'Confirme l’ajout.',
    ];
  }
  return [
    'Ouvre le menu « ⋮ » de Chrome.',
    'Touche « Installer l’application » ou « Ajouter à l’écran d’accueil ».',
    'Confirme avec « Installer » ou « Ajouter ».',
  ];
};

const GUIDE_CONTENT = {
  ios: {
    title: 'Installer sur iPhone ou iPad',
    intro:
      "iOS ne propose pas d'invite d'installation automatique. L'ajout passe par Safari.",
    steps: [
      "Ouvre cette page dans Safari (si elle est ouverte dans un autre navigateur, copie le lien).",
      'Touche le bouton Partager, en bas de l’écran (le carré avec une flèche vers le haut).',
      'Fais défiler le menu et touche « Sur l’écran d’accueil ».',
      'Touche « Ajouter » en haut à droite.',
    ],
    note: 'DAKAR DRIVE apparaît ensuite comme une icône sur l’écran d’accueil et s’ouvre en plein écran.',
  },
  android: {
    title: 'Installer sur Android',
    intro:
      "L'invite native n'est pas disponible dans ce navigateur. Voici la procédure manuelle.",
    steps: [],
    note: 'DAKAR DRIVE s’ouvre ensuite comme une application depuis l’écran d’accueil.',
  },
  desktop: {
    title: 'Installer sur ordinateur',
    intro:
      "L'installation directe n'est pas disponible dans ce contexte. Voici la procédure selon le navigateur.",
    steps: [],
    note: 'Tu peux aussi épingler DAKAR DRIVE à ta barre des tâches ou à ton Dock.',
  },
};

const InstallBanner = () => {
  const platform = detectPlatform();
  const browser = detectBrowser();
  const [installed, setInstalled] = useState(() => isStandalone());
  const [canPrompt, setCanPrompt] = useState(() => Boolean(getDeferredPrompt()));
  const [busy, setBusy] = useState(null);
  const [guide, setGuide] = useState(null); // 'ios' | 'android' | 'desktop'
  const closeButtonRef = useRef(null);

  useEffect(() => {
    const syncPrompt = () => setCanPrompt(Boolean(getDeferredPrompt()));
    const unsubscribe = subscribeInstall(syncPrompt);
    const onInstalled = () => setInstalled(true);
    window.addEventListener('appinstalled', onInstalled);

    const media = window.matchMedia?.('(display-mode: standalone)');
    const onModeChange = (event) => {
      if (event.matches) setInstalled(true);
    };
    media?.addEventListener?.('change', onModeChange);

    return () => {
      unsubscribe();
      window.removeEventListener('appinstalled', onInstalled);
      media?.removeEventListener?.('change', onModeChange);
    };
  }, []);

  // Guide : Échap pour fermer, focus sur le bouton de fermeture, scroll verrouillé.
  useEffect(() => {
    if (!guide) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setGuide(null);
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [guide]);

  const handleInstallClick = useCallback(
    async (target) => {
      // iOS : toujours le guide (pas d'invite native).
      if (target === 'ios') {
        setGuide('ios');
        return;
      }
      const promptEvent = getDeferredPrompt();
      if (!promptEvent) {
        setGuide(target);
        return;
      }
      setBusy(target);
      try {
        promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        clearDeferredPrompt();
        if (choice?.outcome === 'accepted') {
          setInstalled(true);
        }
      } catch {
        setGuide(target);
      } finally {
        setBusy(null);
      }
    },
    [],
  );

  const buttons = [
    {
      key: 'ios',
      label: 'Ajouter sur iPhone',
      icon: <Apple size={18} aria-hidden="true" />,
      recommended: platform === 'ios',
    },
    {
      key: 'android',
      label: 'Ajouter sur Android',
      icon: <AndroidIcon size={18} />,
      recommended: platform === 'android',
    },
    {
      key: 'desktop',
      label: 'Ajouter sur Ordinateur',
      icon: <Monitor size={18} aria-hidden="true" />,
      recommended: platform === 'desktop',
    },
  ];

  const guideContent = guide
    ? {
        ...GUIDE_CONTENT[guide],
        steps:
          guide === 'android'
            ? getAndroidSteps(browser)
            : guide === 'desktop'
              ? getDesktopSteps(browser)
              : GUIDE_CONTENT.ios.steps,
      }
    : null;

  return (
    <section
      id="install"
      aria-labelledby="install-title"
      className="border-t border-white/[0.06] bg-bg py-12 md:py-16"
    >
      <div className="container mx-auto px-6 lg:px-12">
        <div className="flex flex-col gap-8 rounded-2xl border border-white/[0.08] bg-bg-elevated p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          {/* À gauche : logo, titre, sous-titre */}
          <div className="flex items-start gap-4 sm:items-center">
            <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-bg">
              <BrandLogo size={34} showWordmark={false} />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
                Application PWA
              </p>
              <h2
                id="install-title"
                className="mt-1.5 font-display text-xl leading-tight text-ivory sm:text-2xl"
              >
                DAKAR DRIVE sur ton écran d'accueil
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-text-secondary">
                Accède à ton expérience automobile premium comme à une application.
              </p>
            </div>
          </div>

          {/* À droite : état installé ou trois boutons */}
          <div className="lg:shrink-0">
            {installed ? (
              <div
                role="status"
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-lg border border-success/40 bg-success/10 px-4 py-3 text-sm font-medium text-ivory"
              >
                <CheckCircle2 size={18} className="text-success" aria-hidden="true" />
                Application déjà installée
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-3 sm:flex-row">
                  {buttons.map((button) => (
                    <button
                      key={button.key}
                      type="button"
                      onClick={() => handleInstallClick(button.key)}
                      disabled={Boolean(busy)}
                      className={`inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg border bg-bg px-4 py-3 text-sm font-medium text-ivory transition-colors duration-200 hover:border-accent/60 hover:bg-accent/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-60 ${
                        button.recommended ? 'border-accent/40' : 'border-white/10'
                      }`}
                      aria-label={button.label}
                    >
                      <span className="text-accent">{button.icon}</span>
                      {button.label}
                    </button>
                  ))}
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-text-muted">
                  <Download size={13} aria-hidden="true" />
                  {canPrompt
                    ? 'Installation directe disponible sur cet appareil.'
                    : 'Un guide s’affiche si l’installation directe n’est pas disponible.'}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Guide d'installation */}
      {guide && guideContent && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) setGuide(null);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-surface p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-accent/25 bg-bg text-accent">
                  {guide === 'ios' ? (
                    <Apple size={18} aria-hidden="true" />
                  ) : guide === 'android' ? (
                    <AndroidIcon size={18} />
                  ) : (
                    <Monitor size={18} aria-hidden="true" />
                  )}
                </span>
                <h3 id="install-guide-title" className="font-display text-xl text-ivory">
                  {guideContent.title}
                </h3>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setGuide(null)}
                aria-label="Fermer le guide"
                className="-mr-1 inline-flex h-10 w-10 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-white/5 hover:text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-text-secondary">
              {guideContent.intro}
            </p>

            <ol className="mt-5 space-y-3">
              {guideContent.steps.map((step, index) => (
                <li key={index} className="flex gap-3">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-xs font-medium text-accent">
                    {index + 1}
                  </span>
                  <span className="text-sm leading-relaxed text-ivory/85">{step}</span>
                </li>
              ))}
            </ol>

            {guide === 'ios' && (
              <p className="mt-5 flex items-start gap-2 rounded-lg border border-white/[0.08] bg-bg p-3 text-xs leading-relaxed text-text-secondary">
                <Share size={14} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                Le bouton Partager se trouve dans la barre d’outils de Safari (iPhone : en bas ;
                iPad : en haut).
              </p>
            )}

            <p className="mt-5 text-xs leading-relaxed text-text-muted">{guideContent.note}</p>

            <button
              type="button"
              onClick={() => setGuide(null)}
              className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-white/10 px-4 py-2.5 text-sm font-medium text-ivory transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              J'ai compris
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default InstallBanner;
