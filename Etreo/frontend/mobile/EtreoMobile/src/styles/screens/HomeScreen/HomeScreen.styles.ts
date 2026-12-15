import {StyleSheet} from 'react-native'
import {colors, typography} from "../../global";

export const homeScreenStyle = StyleSheet.create({
    container: {
        flex: 1,
        display: "flex",
        backgroundColor: colors.greyMain,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 0,
    },
    headerContainer: {
        width: '100%',
        paddingTop: 50,
        paddingBottom: 20,
        backgroundColor: colors.greyMain,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
        gap: 30
    },
    headerTitleWrapper: {
        width: '100%',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
        alignSelf: 'stretch'
    },
    headerTitle: {
        textAlign: 'left',
        fontFamily: typography.playfairDisplaySemiBold,
        fontSize: 24,
        color: colors.cream,
    },
    syncStatusText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 11,
        color: colors.beige,
        opacity: 0.8,
    },
    unscheduledDivider: {
        height: 1,
        backgroundColor: colors.cream,
        opacity: 0.15,
        marginVertical: 12,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingTop: 10,
        paddingBottom: 150,
        minWidth: 320,
        width: '100%',
    },
    addItemButton: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 10,
        backgroundColor: colors.greyMain,
        alignItems: "center",
        justifyContent: "center",
        width: '100%',
        borderColor: colors.lightGreyMain,
        borderWidth: 1,
        marginBottom: 20
    },
    addItemButtonText: {
        color: colors.cream,
        fontSize: 14,
        fontFamily: typography.geologicaRegular,
    },
    dayContent: {
        flexDirection: 'column',
        paddingHorizontal: 20,
        justifyContent: "flex-start",
        alignItems: "center",
    }
});