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
        paddingVertical: 20,
        justifyContent: "space-between",
        minHeight: 125,
        gap: 10
    },
    topRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
    },
    cardTitle: {
        flex: 1,
        fontSize: 18,
        lineHeight: 22,
        color: colors.darkGreyMain,
        fontFamily: typography.geologicaSemibold,
    },
    description: {
        fontSize: 14,
        lineHeight: 18,
        color: colors.darkGreyMain,
        fontFamily: typography.geologicaRegular,
    },
    metaBlock: {
        gap: 5,
    },
    metaLine: {
        fontSize: 14,
        lineHeight: 18,
        color: colors.darkGreyMain,
        fontFamily: typography.geologicaRegular,
    },
    metaBold: {
        fontFamily: typography.geologicaSemibold,
    },
});