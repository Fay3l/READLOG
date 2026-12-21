import { Pressable, Text } from "react-native";
import { useInstall } from "@/hooks/useInstall";
import { showInstallBanner } from "@/lib/install";
import { useTheme } from "@/constants/themecontext";

// Lien "Installer l'application" : rouvre le bandeau d'installation, même s'il a été fermé.
// Masqué quand l'app est déjà installée (ouverte depuis l'écran d'accueil).
export function InstallButton() {
    const theme = useTheme()
    const { isInstalled } = useInstall()
    if (isInstalled) return null

    return (
        <Pressable onPress={showInstallBanner} accessibilityRole="button" hitSlop={8}
            style={({ pressed }) => ({ alignSelf: 'center', paddingVertical: 8, opacity: pressed ? 0.6 : 1 })}>
            <Text style={{ fontFamily: theme.fonts.dmSans.medium, fontSize: theme.fontSizes.sm, color: theme.colors.accent.default }}>
                📲  Installer l’application
            </Text>
        </Pressable>
    )
}
