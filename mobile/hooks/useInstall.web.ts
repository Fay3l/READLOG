import { useCallback, useEffect, useState } from 'react'

// Traduction React du composable Vue useInstall :
//   ref / shallowRef   → useState
//   computed           → valeur calculée à chaque rendu
//   onMounted/Unmounted → useEffect + sa fonction de nettoyage

// Événement envoyé par Chrome / Edge (Android, ordinateur) quand l'app peut s'installer.
// Il n'existe pas dans les types TypeScript standard, on le décrit ici.
interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

// Événement capté par le petit script de public/index.html, dès le chargement de la page
type InstallWindow = Window & { __readlogInstallPrompt?: BeforeInstallPromptEvent | null }
const savedPrompt = () => (window as InstallWindow).__readlogInstallPrompt ?? null

// Lu une seule fois au démarrage (l'app web n'est pas rendue côté serveur : window existe déjà)
function detectEnvironment() {
    const ua = navigator.userAgent
    return {
        isIos: /iphone|ipad|ipod/i.test(ua)
            || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1), // iPad récent (se présente comme un Mac)
        isAndroid: /android/i.test(ua),
        isInstalled: window.matchMedia('(display-mode: standalone)').matches
            || (navigator as Navigator & { standalone?: boolean }).standalone === true, // propriété propre à Safari iOS
        isSecure: window.isSecureContext,
    }
}

export function useInstall() {
    // Si Chrome a déjà proposé l'installation avant le démarrage de React, on la récupère
    const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(savedPrompt)
    // Fonction passée à useState : exécutée au premier rendu seulement (pas besoin d'un useEffect)
    const [env, setEnv] = useState(detectEnvironment)

    useEffect(() => {
        // l'événement est intercepté par public/index.html, qui nous prévient ensuite
        const onInstallable = () => setDeferred(savedPrompt())
        const onInstalled = () => {
            setEnv(prev => ({ ...prev, isInstalled: true }))
            ;(window as InstallWindow).__readlogInstallPrompt = null
            setDeferred(null)
        }
        window.addEventListener('readlog:installable', onInstallable)
        window.addEventListener('appinstalled', onInstalled)
        return () => {
            window.removeEventListener('readlog:installable', onInstallable)
            window.removeEventListener('appinstalled', onInstalled)
        }
    }, [])

    const install = useCallback(async (): Promise<boolean> => {
        if (!deferred) return false
        await deferred.prompt()
        const { outcome } = await deferred.userChoice
        ;(window as InstallWindow).__readlogInstallPrompt = null
        setDeferred(null) // l'événement ne peut servir qu'une fois
        return outcome === 'accepted'
    }, [deferred])

    return { canPrompt: deferred !== null, ...env, install }
}
