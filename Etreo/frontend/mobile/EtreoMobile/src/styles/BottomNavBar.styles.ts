import {StyleSheet} from "react-native";
import {colors, typography} from "./global";

export const bottomNavBarStyles = StyleSheet.create({
    wrapper: {
        position: "absolute",
        alignSelf: "center",
        bottom: 68,
        zIndex: 999,
        elevation: 8,
        left: 0,
        right: 0,
        paddingHorizontal: 20,
    },
    bar: {
        width: "100%",
        maxWidth: 360,
        height: 64,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: colors.greyMain,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: colors.lightGreyMain,
        paddingVertical: 8,
        paddingHorizontal: 10,
        shadowColor: colors.darkGreyMain,
        shadowOffset: {width: 0, height: 3},
        shadowOpacity: 0.5,
        shadowRadius: 6,
        elevation: 6,
    },
    tabButton: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 6,
        borderRadius: 999,
        gap: 4,
    },
    iconDot: {
        width: 16,
        height: 16,
        borderRadius: 10,
        backgroundColor: colors.beige,
    },
    tabLabel: {
        fontFamily: typography.geologicaExtraLight,
        fontSize: 12,
        lineHeight: 14,
        color: colors.beige,
    },
    iconDotActive: {
        backgroundColor: colors.cream,
    },
    tabLabelActive: {
        color: colors.cream,
    },
});