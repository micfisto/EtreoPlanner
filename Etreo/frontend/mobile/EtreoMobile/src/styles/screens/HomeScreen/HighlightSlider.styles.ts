import {StyleSheet} from "react-native";
import {colors, typography} from "../../global";

export const HighlightSliderStyles = StyleSheet.create({
    wrapper: {
        width: "100%",
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20
    },
    card: {
        width: "100%",
        borderRadius: 20,
        paddingHorizontal: 20,
        paddingVertical: 25,
        justifyContent: "space-between",
        minHeight: 125,
    },
    topRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        marginBottom: 8,
    },
    cardTitle: {
        flex: 1,
        fontSize: 18,
        lineHeight: 22,
        color: colors.darkGreyMain,
        fontFamily: typography.geologicaSemibold,
    },
    badgeCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: colors.darkGreyMain,
    },
    description: {
        fontSize: 13,
        lineHeight: 18,
        color: colors.darkGreyMain,
        fontFamily: typography.geologicaRegular,
        marginBottom: 10,
    },
    metaBlock: {
        gap: 3,
    },
    metaLine: {
        fontSize: 13,
        lineHeight: 18,
        color: colors.darkGreyMain,
        fontFamily: typography.geologicaRegular,
    },
    metaBold: {
        fontFamily: typography.geologicaSemibold,
    },
});