import React, {useEffect, useState} from 'react';
import {
    ActivityIndicator,
    Modal,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import {colors} from '../styles/global';
import {profileScreenStyle as styles} from '../styles/screens/ProfileScreen.styles';
import {Lang, SUPPORTED_LANGS} from '../i18n/i18n';
import {profileScreen as content} from '../i18n/ProfileScreen.i18n';
import {UserResponseDto} from '../dto/User.dto';
import {ApiError} from '../api/client';
import {changePassword, deactivateAccount, deleteAccount, logout, updateProfile} from '../services/profileService';
import {
    PasswordChangeErrors,
    PasswordChangeValues,
    ProfileFormErrors,
    ProfileFormValues,
    validatePasswordChange,
    validateProfileForm,
} from '../utils/validation/profileValidation';
import VisibilityOnIcon from '../../assets/icons/visibility_on.svg';
import VisibilityOffIcon from '../../assets/icons/visibility_off.svg';

interface ProfileScreenProps {
    user?: UserResponseDto | null;
    lang?: Lang;
    onUserUpdate?: (user: UserResponseDto) => void;
    onLangChange?: (lang: Lang) => void;
    onLogout?: () => void;
    onAccountDeleted?: () => void;
}

type Feedback = { type: 'success' | 'error'; text: string } | null;

const SERVER_ERROR_MAP = content.serverErrors as Record<
    string,
    { ru: string; en: string }
>;

function resolveServerError(error: unknown, lang: Lang): string {
    const code = error instanceof ApiError ? error.message : '';
    const mapped = SERVER_ERROR_MAP[code];
    return mapped ? mapped[lang] : content.serverError[lang];
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
    user,
    lang = 'ru',
    onUserUpdate,
    onLangChange,
    onLogout,
    onAccountDeleted,
}) => {
    const [currentUser, setCurrentUser] = useState<UserResponseDto | null>(
        user ?? null
    );

    useEffect(() => {
        setCurrentUser(user ?? null);
    }, [user]);

    const [editing, setEditing] = useState(false);
    const [editValues, setEditValues] = useState<ProfileFormValues>({
        username: '',
        login: '',
        email: '',
    });
    const [editErrors, setEditErrors] = useState<ProfileFormErrors>({});
    const [editSaving, setEditSaving] = useState(false);
    const [editFeedback, setEditFeedback] = useState<Feedback>(null);

    const [pwValues, setPwValues] = useState<PasswordChangeValues>({
        oldPassword: '',
        newPassword: '',
        confirmNewPassword: '',
    });
    const [pwErrors, setPwErrors] = useState<PasswordChangeErrors>({});
    const [pwSaving, setPwSaving] = useState(false);
    const [pwFeedback, setPwFeedback] = useState<Feedback>(null);

    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [logoutLoading, setLogoutLoading] = useState(false);
    const [logoutModalVisible, setLogoutModalVisible] = useState(false);
    const [logoutFeedback, setLogoutFeedback] = useState<Feedback>(null);

    const [deleteLoading, setDeleteLoading] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [deleteFeedback, setDeleteFeedback] = useState<Feedback>(null);

    const startEditing = () => {
        if (!currentUser) return;
        setEditValues({
            username: currentUser.username,
            login: currentUser.login,
            email: currentUser.email,
        });
        setEditErrors({});
        setEditFeedback(null);
        setEditing(true);
    };

    const cancelEditing = () => {
        setEditing(false);
        setEditErrors({});
        setEditFeedback(null);
    };

    const handleSaveProfile = async () => {
        const errors = validateProfileForm(editValues, lang);
        setEditErrors(errors);
        if (Object.keys(errors).length > 0) return;

        setEditSaving(true);
        setEditFeedback(null);
        try {
            const updated = await updateProfile({
                username: editValues.username.trim().replace(/\s+/g, ' '),
                login: editValues.login.trim().toLowerCase(),
                email: editValues.email.trim().toLowerCase(),
            });
            setCurrentUser(updated);
            onUserUpdate?.(updated);
            setEditing(false);
            setEditFeedback({ type: 'success', text: content.profileUpdated[lang] });
        } catch (error) {
            setEditFeedback({ type: 'error', text: resolveServerError(error, lang) });
        } finally {
            setEditSaving(false);
        }
    };

    const handleChangePassword = async () => {
        const errors = validatePasswordChange(pwValues, lang);
        setPwErrors(errors);
        if (Object.keys(errors).length > 0) return;

        setPwSaving(true);
        setPwFeedback(null);
        try {
            const updated = await changePassword({
                oldPassword: pwValues.oldPassword,
                newPassword: pwValues.newPassword,
            });
            setCurrentUser(updated);
            onUserUpdate?.(updated);
            setPwValues({ oldPassword: '', newPassword: '', confirmNewPassword: '' });
            setPwFeedback({ type: 'success', text: content.passwordChanged[lang] });
        } catch (error) {
            setPwFeedback({ type: 'error', text: resolveServerError(error, lang) });
        } finally {
            setPwSaving(false);
        }
    };

    const handleLogout = () => {
        setLogoutFeedback(null);
        setLogoutModalVisible(true);
    };

    const handleConfirmLogout = async () => {
        setLogoutLoading(true);
        setLogoutFeedback(null);
        try {
            await logout();
            setLogoutModalVisible(false);
            onLogout?.();
        } catch (error) {
            console.error('Logout request failed', error);
            setLogoutModalVisible(false);
            setLogoutFeedback({ type: 'error', text: content.logoutError[lang] });
        } finally {
            setLogoutLoading(false);
        }
    };

    const handleDeleteAccount = () => {
        setDeleteFeedback(null);
        setDeleteModalVisible(true);
    };

    const handleConfirmDelete = async () => {
        setDeleteLoading(true);
        setDeleteFeedback(null);
        try {
            await deleteAccount();
            setDeleteModalVisible(false);
            onAccountDeleted?.();
        } catch (error) {
            console.error('Delete account failed', error);
            setDeleteModalVisible(false);
            setDeleteFeedback({ type: 'error', text: content.deleteAccountError[lang] });
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleConfirmDeactivate = async () => {
        setDeleteLoading(true);
        setDeleteFeedback(null);
        try {
            await deactivateAccount();
            setDeleteModalVisible(false);
            onAccountDeleted?.();
        } catch (error) {
            console.error('Deactivate account failed', error);
            setDeleteModalVisible(false);
            setDeleteFeedback({ type: 'error', text: content.deactivateAccountError[lang] });
        } finally {
            setDeleteLoading(false);
        }
    };

    const renderFeedback = (feedback: Feedback) => {
        if (!feedback) return null;
        return (
            <Text
                style={[
                    styles.messageText,
                    feedback.type === 'success' ? styles.successText : styles.errorText,
                ]}
            >
                {feedback.text}
            </Text>
        );
    };

    const renderPasswordInput = (
        value: string,
        onChangeText: (text: string) => void,
        placeholder: string,
        error?: string,
        visible?: boolean,
        onToggleVisible?: () => void
    ) => (
        <View style={[styles.inputWrapper, error ? { zIndex: 20, elevation: 20 } : null]}>
            <TextInput
                style={[
                    styles.input,
                    styles.inputWithIcon,
                    error ? styles.inputError : null,
                ]}
                placeholder={placeholder}
                placeholderTextColor={colors.beige}
                value={value}
                secureTextEntry={!visible}
                onChangeText={onChangeText}
            />
            {onToggleVisible && (
                <Pressable
                    style={styles.eyeButton}
                    onPress={onToggleVisible}
                    hitSlop={8}
                >
                    {visible ? (
                        <VisibilityOnIcon width={20} height={20} color={colors.beige} />
                    ) : (
                        <VisibilityOffIcon width={20} height={20} color={colors.beige} />
                    )}
                </Pressable>
            )}
            {error ? <Text style={styles.fieldError}>{error}</Text> : null}
        </View>
    );

    const avatarLetter = (currentUser?.username || currentUser?.login || '?')
        .trim()
        .charAt(0)
        .toUpperCase();

    return (
        <>
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
        >
            <Text style={styles.headerTitle}>{content.title[lang]}</Text>

            <View style={styles.card}>
                <View style={styles.userHeader}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{avatarLetter}</Text>
                    </View>
                    <View style={styles.userInfo}>
                        <Text style={styles.userName}>
                            {currentUser?.username ?? '—'}
                        </Text>
                        <Text style={styles.userLogin}>
                            @{currentUser?.login ?? '—'}
                        </Text>
                        <Text style={styles.userEmail}>{currentUser?.email ?? '—'}</Text>
                    </View>
                </View>

                {!editing ? (
                    <Pressable style={styles.primaryButton} onPress={startEditing}>
                        <Text style={styles.primaryButtonText}>
                            {content.editProfile[lang]}
                        </Text>
                    </Pressable>
                ) : (
                    <>
                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>{content.usernameLabel[lang]}</Text>
                            <TextInput
                                style={[
                                    styles.input,
                                    editErrors.username ? styles.inputError : null,
                                ]}
                                placeholder={content.usernameLabel[lang]}
                                placeholderTextColor={colors.beige}
                                value={editValues.username}
                                onChangeText={(val) =>
                                    setEditValues((prev) => ({ ...prev, username: val }))
                                }
                            />
                            {editErrors.username ? (
                                <Text style={styles.fieldError}>{editErrors.username}</Text>
                            ) : null}
                        </View>

                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>{content.loginLabel[lang]}</Text>
                            <TextInput
                                style={[
                                    styles.input,
                                    editErrors.login ? styles.inputError : null,
                                ]}
                                placeholder={content.loginLabel[lang]}
                                placeholderTextColor={colors.beige}
                                value={editValues.login}
                                autoCapitalize="none"
                                onChangeText={(val) =>
                                    setEditValues((prev) => ({ ...prev, login: val }))
                                }
                            />
                            {editErrors.login ? (
                                <Text style={styles.fieldError}>{editErrors.login}</Text>
                            ) : null}
                        </View>

                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>{content.emailLabel[lang]}</Text>
                            <TextInput
                                style={[
                                    styles.input,
                                    editErrors.email ? styles.inputError : null,
                                ]}
                                placeholder={content.emailLabel[lang]}
                                placeholderTextColor={colors.beige}
                                value={editValues.email}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                onChangeText={(val) =>
                                    setEditValues((prev) => ({ ...prev, email: val }))
                                }
                            />
                            {editErrors.email ? (
                                <Text style={styles.fieldError}>{editErrors.email}</Text>
                            ) : null}
                        </View>

                        <View style={styles.buttonRow}>
                            <View style={styles.buttonRowItem}>
                                <Pressable
                                    style={[
                                        styles.secondaryButton,
                                        editSaving && styles.primaryButtonDisabled,
                                    ]}
                                    disabled={editSaving}
                                    onPress={cancelEditing}
                                >
                                    <Text style={styles.secondaryButtonText}>
                                        {content.cancel[lang]}
                                    </Text>
                                </Pressable>
                            </View>
                            <View style={styles.buttonRowItem}>
                                <Pressable
                                    style={[
                                        styles.primaryButton,
                                        editSaving && styles.primaryButtonDisabled,
                                    ]}
                                    disabled={editSaving}
                                    onPress={handleSaveProfile}
                                >
                                    {editSaving ? (
                                        <ActivityIndicator color={colors.cream} size="small" />
                                    ) : (
                                        <Text style={styles.primaryButtonText}>
                                            {content.save[lang]}
                                        </Text>
                                    )}
                                </Pressable>
                            </View>
                        </View>
                    </>
                )}

                {renderFeedback(editFeedback)}
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{content.changePasswordTitle[lang]}</Text>

                {renderPasswordInput(
                    pwValues.oldPassword,
                    (val) => setPwValues((prev) => ({ ...prev, oldPassword: val })),
                    content.currentPasswordPlaceholder[lang],
                    pwErrors.oldPassword,
                    showOldPassword,
                    () => setShowOldPassword((prev) => !prev)
                )}
                {renderPasswordInput(
                    pwValues.newPassword,
                    (val) => setPwValues((prev) => ({ ...prev, newPassword: val })),
                    content.newPasswordPlaceholder[lang],
                    pwErrors.newPassword,
                    showNewPassword,
                    () => setShowNewPassword((prev) => !prev)
                )}
                {renderPasswordInput(
                    pwValues.confirmNewPassword,
                    (val) => setPwValues((prev) => ({ ...prev, confirmNewPassword: val })),
                    content.confirmNewPasswordPlaceholder[lang],
                    pwErrors.confirmNewPassword,
                    showConfirmPassword,
                    () => setShowConfirmPassword((prev) => !prev)
                )}

                <Pressable
                    style={[
                        styles.primaryButton,
                        pwSaving && styles.primaryButtonDisabled,
                    ]}
                    disabled={pwSaving}
                    onPress={handleChangePassword}
                >
                    {pwSaving ? (
                        <ActivityIndicator color={colors.cream} size="small" />
                    ) : (
                        <Text style={styles.primaryButtonText}>
                            {content.changePasswordTitle[lang]}
                        </Text>
                    )}
                </Pressable>

                {renderFeedback(pwFeedback)}
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{content.settingsTitle[lang]}</Text>

                <View style={styles.settingsRow}>
                    <Text style={styles.settingsLabel}>{content.languageLabel[lang]}</Text>
                    <View style={styles.langOptions}>
                        {SUPPORTED_LANGS.map((supportedLang) => (
                            <Pressable
                                key={supportedLang}
                                style={[
                                    styles.langOption,
                                    lang === supportedLang && styles.langOptionActive,
                                ]}
                                onPress={() => onLangChange?.(supportedLang)}
                            >
                                <Text
                                    style={[
                                        styles.langOptionText,
                                        lang === supportedLang && styles.langOptionTextActive,
                                    ]}
                                >
                                    {supportedLang.toUpperCase()}
                                </Text>
                            </Pressable>
                        ))}
                    </View>
                </View>

                {renderFeedback(logoutFeedback)}

                <Pressable
                    style={[
                        styles.logoutButton,
                        logoutLoading && styles.logoutButtonDisabled,
                    ]}
                    disabled={logoutLoading}
                    onPress={handleLogout}
                >
                    {logoutLoading ? (
                        <ActivityIndicator color={colors.greyMain} size="small" />
                    ) : (
                        <Text style={styles.logoutButtonText}>{content.logout[lang]}</Text>
                    )}
                </Pressable>

                {renderFeedback(deleteFeedback)}

                <Pressable
                    style={[
                        styles.deleteAccountButton,
                        deleteLoading && styles.deleteAccountButtonDisabled,
                    ]}
                    disabled={deleteLoading}
                    onPress={handleDeleteAccount}
                >
                    {deleteLoading ? (
                        <ActivityIndicator color={colors.red} size="small" />
                    ) : (
                        <Text style={styles.deleteAccountButtonText}>{content.deleteAccount[lang]}</Text>
                    )}
                </Pressable>
            </View>
        </ScrollView>

        <Modal
            visible={logoutModalVisible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={() => setLogoutModalVisible(false)}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalCard}>
                    <Text style={styles.modalTitle}>
                        {content.logoutConfirmTitle[lang]}
                    </Text>
                    <Text style={styles.modalMessage}>
                        {content.logoutConfirmMessage[lang]}
                    </Text>
                    <View style={styles.modalButtons}>
                        <View style={styles.modalButtonItem}>
                            <Pressable
                                style={styles.secondaryButton}
                                disabled={logoutLoading}
                                onPress={() => setLogoutModalVisible(false)}
                            >
                                <Text style={styles.secondaryButtonText}>
                                    {content.logoutCancel[lang]}
                                </Text>
                            </Pressable>
                        </View>
                        <View style={styles.modalButtonItem}>
                            <Pressable
                                style={[
                                    styles.dangerButton,
                                    logoutLoading && styles.dangerButtonDisabled,
                                ]}
                                disabled={logoutLoading}
                                onPress={handleConfirmLogout}
                            >
                                {logoutLoading ? (
                                    <ActivityIndicator color={colors.cream} size="small" />
                                ) : (
                                    <Text style={styles.dangerButtonText}>
                                        {content.logoutConfirm[lang]}
                                    </Text>
                                )}
                            </Pressable>
                        </View>
                    </View>
                </View>
            </View>
        </Modal>

        <Modal
            visible={deleteModalVisible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={() => setDeleteModalVisible(false)}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalCard}>
                    <Text style={styles.modalTitle}>
                        {content.deleteAccountConfirmTitle[lang]}
                    </Text>
                    <Text style={styles.modalMessage}>
                        {content.deleteAccountConfirmMessage[lang]}
                    </Text>
                    <View style={styles.modalButtons}>
                        <View style={styles.modalButtonItem}>
                            <Pressable
                                style={styles.secondaryButton}
                                disabled={deleteLoading}
                                onPress={handleConfirmDeactivate}
                            >
                                <Text style={styles.secondaryButtonText}>
                                    {content.deactivateAccount[lang]}
                                </Text>
                            </Pressable>
                        </View>
                        <View style={styles.modalButtonItem}>
                            <Pressable
                                style={[
                                    styles.dangerButton,
                                    deleteLoading && styles.dangerButtonDisabled,
                                ]}
                                disabled={deleteLoading}
                                onPress={handleConfirmDelete}
                            >
                                {deleteLoading ? (
                                    <ActivityIndicator color={colors.cream} size="small" />
                                ) : (
                                    <Text style={styles.dangerButtonText}>
                                        {content.deletePermanently[lang]}
                                    </Text>
                                )}
                            </Pressable>
                        </View>
                    </View>
                    <Pressable
                        style={styles.modalCancelButton}
                        disabled={deleteLoading}
                        onPress={() => setDeleteModalVisible(false)}
                    >
                        <Text style={styles.modalCancelButtonText}>
                            {content.cancel[lang]}
                        </Text>
                    </Pressable>
                </View>
            </View>
        </Modal>
        </>
    );
};