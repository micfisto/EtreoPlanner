import {StyleSheet} from 'react-native'
import {colors, typography} from "../../global";

export const homeScreenStyle = StyleSheet.create({
    container: {
        flex: 1,
        display: "flex",
        backgroundColor: colors.darkGreyMain,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
        gap: 30
    }
});