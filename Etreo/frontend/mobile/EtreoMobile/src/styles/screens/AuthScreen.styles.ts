import {StyleSheet} from 'react-native';
import {colors, typography} from "../global";

export const authScreenStyle = StyleSheet.create({
    container: {
        flex: 1,
        display: "flex",
        backgroundColor: colors.greyMain,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    card: {
        backgroundColor: colors.cream,
        borderRadius: 20,
        paddingHorizontal: 30,
        paddingVertical: 30,
        alignItems: 'center',
        justifyContent: 'center',
        maxWidth: 316,
        width: '100%',
        gap: 15,
    },
    title: {
        fontFamily: typography.playfairDisplayBold,
        fontSize: 28,
        color: colors.greyMain,
    },
    inputContainer: {
        maxWidth: 260,
        width: '100%',
        gap: 10
    },
    inputWrapper: {
        display: 'flex',
        flexDirection: 'column',
        position: 'relative'
    },
    input: {
        borderRadius: 999,
        borderColor: colors.beige,
        borderWidth: 1,
        display: 'flex',
        justifyContent: 'flex-start',
        color: colors.greyMain,
        fontFamily: typography.geologicaExtraLight,
        fontSize: 14,
        width: '100%',
        paddingHorizontal: 16,
    },
    inputError: {
        borderColor: colors.red,
        borderWidth: 2,
    },

    inputWithIcon: {
        paddingRight: 42,
    },

    eyeButton: {
        position: 'absolute',
        right: 14,
        top: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },

    primaryButton: {
        height: 44,
        backgroundColor: colors.orange,
        maxWidth: 260,
        width: '100%',
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center'
    },
    primaryButtonDisabled: {
        backgroundColor: colors.beige,
    },
    primaryButtonText: {
        color: colors.cream,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
    },
    switchHint: {
        color: colors.greyMain,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
    },
    serverError: {
        color: colors.red,
        fontFamily: typography.geologicaRegular,
        fontSize: 13,
        textAlign: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
    },
    modalCard: {
        backgroundColor: colors.cream,
        borderRadius: 20,
        padding: 20,
        gap: 15,
        width: '100%',
        maxWidth: 340,
    },
    modalCloseButton: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 28,
        height: 28,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },
    modalCloseText: {
        color: colors.greyMain,
        fontSize: 18,
        fontFamily: typography.geologicaRegular,
        lineHeight: 20,
    },
    modalTitle: {
        fontFamily: typography.geologicaSemibold,
        fontSize: 18,
        color: colors.greyMain,
        textAlign: 'center',
    },
    modalMessage: {
        fontFamily: typography.geologicaRegular,
        fontSize: 16,
        color: colors.greyMain,
        textAlign: 'center',
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 10,
    },
    modalButtonItem: {
        flex: 1,
    },
    dangerButton: {
        height: 44,
        backgroundColor: colors.red,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dangerButtonDisabled: {
        backgroundColor: colors.beige,
    },
    dangerButtonText: {
        color: colors.cream,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
    },
});