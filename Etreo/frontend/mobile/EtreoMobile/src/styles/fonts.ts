import { useFonts } from 'expo-font';

export function useAppFonts() {
    return useFonts({
        'PlayfairDisplay-Bold': require('../../assets/fonts/PlayfairDisplay-Bold.ttf'),
        'PlayfairDisplay-SemiBold': require('../../assets/fonts/PlayfairDisplay-SemiBold.ttf'),
        'Geologica-ExtraLight': require('../../assets/fonts/Geologica-ExtraLight.ttf'),
        'Geologica-Regular': require('../../assets/fonts/Geologica-Regular.ttf'),
        'Geologica-Semibold': require('../../assets/fonts/Geologica-SemiBold.ttf'),
    });
}