// Rouvre le bandeau d'installation (components/installbanner.web.tsx) depuis n'importe quel écran.
// On passe par un événement du navigateur : le bouton et le bandeau n'ont pas besoin de se connaître.
export const SHOW_INSTALL_EVENT = 'readlog:show-install'

export function showInstallBanner() {
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(SHOW_INSTALL_EVENT))
}
