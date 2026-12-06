import {StyleSheet} from 'react-native';
import {colors, typography} from "../../global";

export const EmptyDayViewStyles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 110,
        justifyContent: 'flex-start',
        alignItems: 'center',
        gap: 30
    },
    title: {
        color: colors.cream,
        fontSize: 28,
        lineHeight: 34,
        textAlign: 'center',
        fontFamily: typography.playfairDisplaySemiBold,
        includeFontPadding: false
    },
    buttonsContainer: {
        flexDirection: "column",
        gap: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    primaryButton: {
        width: 188,
        backgroundColor: colors.orange,
        padding: 15,
        borderRadius: 999,
        alignItems: 'center',
    },
    secondaryButton: {
        width: 188,
        backgroundColor: colors.blue,
        padding: 15,
        borderRadius: 999,
        alignItems: 'center',
    },
    buttonText: {
        color: colors.cream,
        fontSize: 14,
        fontFamily: typography.geologicaRegular
    },
    orText: {
        color: colors.cream,
        fontSize: 14,
        fontFamily: typography.geologicaRegular
    },
});