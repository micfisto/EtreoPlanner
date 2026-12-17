import {StyleSheet} from 'react-native';
import {colors, typography} from '../global';

export const profileScreenStyle = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.greyMain,
    },
    scrollContent: {
        flexGrow: 1,
        paddingTop: 50,
        paddingBottom: 150,
        paddingHorizontal: 20,
        gap: 20,
    },
    headerTitle: {
        fontFamily: typography.playfairDisplaySemiBold,
        fontSize: 24,
        color: colors.cream,
    },
    card: {
        backgroundColor: colors.cream,
        borderRadius: 20,
        padding: 20,
        gap: 15,
    },
    sectionTitle: {
        fontFamily: typography.playfairDisplaySemiBold,
        fontSize: 18,
        color: colors.greyMain,
    },
    userHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    avatar: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: colors.beige,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontFamily: typography.playfairDisplayBold,
        fontSize: 26,
        color: colors.greyMain,
    },
    userInfo: {
        flex: 1,
        gap: 4,
    },
    userName: {
        fontFamily: typography.geologicaSemibold,
        fontSize: 16,
        color: colors.greyMain,
    },
    userLogin: {
        fontFamily: typography.geologicaRegular,
        fontSize: 13,
        color: colors.lightGrey,
    },
    userEmail: {
        fontFamily: typography.geologicaRegular,
        fontSize: 13,
        color: colors.lightGrey,
    },
    fieldGroup: {
        gap: 8,
    },
    fieldLabel: {
        fontFamily: typography.geologicaRegular,
        fontSize: 13,
        color: colors.greyMain,
    },
    inputWrapper: {
        position: 'relative',
    },
    input: {
        borderRadius: 999,
        borderColor: colors.beige,
        borderWidth: 1,
        color: colors.greyMain,
        fontFamily: typography.geologicaExtraLight,
        fontSize: 14,
        width: '100%',
        paddingHorizontal: 16,
        paddingVertical: 12,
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
    fieldError: {
        fontFamily: typography.geologicaRegular,
        fontSize: 12,
        color: colors.red,
    },
    primaryButton: {
        height: 44,
        backgroundColor: colors.orange,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center',
    },
    primaryButtonDisabled: {
        backgroundColor: colors.beige,
    },
    primaryButtonText: {
        color: colors.cream,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
    },
    secondaryButton: {
        height: 44,
        backgroundColor: 'transparent',
        borderRadius: 999,
        borderColor: colors.beige,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    secondaryButtonText: {
        color: colors.greyMain,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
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
    logoutButton: {
        height: 44,
        backgroundColor: colors.cream,
        borderRadius: 999,
        borderColor: colors.greyMain,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoutButtonDisabled: {
        borderColor: colors.beige,
    },
    logoutButtonText: {
        color: colors.greyMain,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
    },
    deleteAccountButton: {
        height: 44,
        backgroundColor: colors.cream,
        borderRadius: 999,
        borderColor: colors.red,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteAccountButtonDisabled: {
        borderColor: colors.beige,
    },
    deleteAccountButtonText: {
        color: colors.red,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
    },
    buttonRow: {
        flexDirection: 'row',
        gap: 10,
    },
    buttonRowItem: {
        flex: 1,
    },
    messageText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 13,
        textAlign: 'center',
    },
    successText: {
        color: colors.green,
    },
    errorText: {
        color: colors.red,
    },
    settingsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    settingsLabel: {
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
        color: colors.greyMain,
    },
    langOptions: {
        flexDirection: 'row',
        gap: 8,
    },
    langOption: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 999,
        borderColor: colors.beige,
        borderWidth: 1,
    },
    langOptionActive: {
        backgroundColor: colors.orange,
        borderColor: colors.orange,
    },
    langOptionText: {
        fontFamily: typography.geologicaRegular,
        fontSize: 13,
        color: colors.greyMain,
    },
    langOptionTextActive: {
        color: colors.cream,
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
    modalTitle: {
        fontFamily: typography.geologicaSemibold,
        fontSize: 16,
        color: colors.greyMain,
        textAlign: 'center',
    },
    modalMessage: {
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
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
    modalCancelButton: {
        height: 44,
        backgroundColor: 'transparent',
        borderRadius: 999,
        borderColor: colors.beige,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalCancelButtonText: {
        color: colors.greyMain,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
    },
});
