import React, {useEffect, useRef, useState} from 'react';
import {
    ActivityIndicator,
    Animated, Keyboard,
    KeyboardAvoidingView,
    Modal, Platform, Pressable,
    Text, TextInput,
    View
} from 'react-native';
import {colors} from "../styles/global";
import {authScreenStyle} from "../styles/screens/AuthScreen.styles";
import {Lang} from '../i18n/i18n';
import {authScreenI18n} from "../i18n/AuthScreen.i18n";
import {FieldErrorTooltip} from "./components/FieldErrorTooltip";
import {
    AuthFormValues,
    AuthFormMode,
    validateAuthForm
} from "../utils/validation/authValidation";
import VisibilityOnIcon from "../../assets/icons/visibility_on.svg";
import VisibilityOffIcon from "../../assets/icons/visibility_off.svg";
import {
    localDeleteByCredentials,
    localLogin,
    localRecoverByCredentials,
    localRegister,
} from '../services/localAuth';
import {ApiError} from '../api/client';
import {saveAuthToken} from '../storage/authStorage';
import {AuthResponseDto} from '../dto/User.dto';

interface AuthScreenProps {
    lang?: Lang;
    onAuthSuccess?: (response: AuthResponseDto) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
                                                          lang = 'ru',
                                                          onAuthSuccess
                                                      }) => {
    const content = authScreenI18n;

    const [mode, setMode] = useState<AuthFormMode>('login');

    const [loginOrEmail, setLoginOrEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    const [login, setLogin] = useState('');
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [serverError, setServerError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const [showLoginPassword, setShowLoginPassword] = useState(false);
    const [showRegisterPassword, setShowRegisterPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [deactivatedModalVisible, setDeactivatedModalVisible] = useState(false);
    const [deactivatedActionLoading, setDeactivatedActionLoading] = useState(false);
    const [deactivatedError, setDeactivatedError] = useState<string | null>(null);

    const switchMode = (nextMode: AuthFormMode) => {
        setMode(nextMode);
        allErrorsRef.current = {};
        setErrors({});
        setServerError(null);
        setShowLoginPassword(false);
        setShowRegisterPassword(false);
        setShowConfirmPassword(false);
    };

    const allErrorsRef = useRef<Record<string, string>>({});
    const hasValidationErrors = Object.keys(errors).length > 0;

    const handleSubmit = async () => {
        const values: AuthFormValues = {
            loginOrEmail, loginPassword,
            login, name, password, confirmPassword, email
        };

        const nextErrors = validateAuthForm(mode, values, lang);
        allErrorsRef.current = nextErrors;

        const firstError = getFirstError(mode, nextErrors);
        setErrors(firstError);
        if (Object.keys(firstError).length > 0) return;

        setSubmitting(true);
        setServerError(null);
        try {
            const response = mode === 'login'
                ? await localLogin({
                    loginOrEmail: loginOrEmail.trim(),
                    password: loginPassword,
                })
                : await localRegister({
                    login: login.trim(),
                    username: name.trim().replace(/\s+/g, ' '),
                    password,
                    email: email.trim().toLowerCase(),
                });

            await saveAuthToken(response.accessToken, response.refreshToken);
            onAuthSuccess?.(response);
        } catch (error) {
            if (error instanceof ApiError && error.message === 'user.deactivated') {
                setDeactivatedError(null);
                setDeactivatedModalVisible(true);
            } else {
                setServerError(resolveServerErrorMessage(error, lang));
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleRestoreAccount = async () => {
        setDeactivatedActionLoading(true);
        setDeactivatedError(null);
        try {
            const response = await localRecoverByCredentials(loginOrEmail, loginPassword);
            await saveAuthToken(response.accessToken, response.refreshToken);
            setDeactivatedModalVisible(false);
            onAuthSuccess?.(response);
        } catch (error) {
            setDeactivatedError(resolveServerErrorMessage(error, lang));
        } finally {
            setDeactivatedActionLoading(false);
        }
    };

    const handleDeleteDeactivatedAccount = async () => {
        setDeactivatedActionLoading(true);
        setDeactivatedError(null);
        try {
            await localDeleteByCredentials(loginOrEmail, loginPassword);
            setDeactivatedModalVisible(false);
            setServerError(content.accountDeleted[lang]);
        } catch (error) {
            setDeactivatedError(resolveServerErrorMessage(error, lang));
        } finally {
            setDeactivatedActionLoading(false);
        }
    };

    const clearFieldError = (field: string) => {
        if (!allErrorsRef.current[field]) return;

        const updated = {...allErrorsRef.current};
        delete updated[field];
        allErrorsRef.current = updated;

        setErrors(getFirstError(mode, updated));
    };

    const FIELD_ORDER: Record<AuthFormMode, string[]> = {
        login: ['loginOrEmail', 'loginPassword'],
        register: ['login', 'email', 'name', 'password', 'confirmPassword'],
    };

    const getFirstError = (
        currentMode: AuthFormMode,
        allErrors: Record<string, string>
    ): Record<string, string> => {
        for (const field of FIELD_ORDER[currentMode]) {
            if (allErrors[field]) {
                return {[field]: allErrors[field]};
            }
        }
        return {};
    };

    const cardTranslateY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
        const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

        const animateTo = (toValue: number) => {
            Animated.timing(cardTranslateY, {
                toValue,
                duration: 180,
                useNativeDriver: true,
            }).start();
        };

        const showSub = Keyboard.addListener(showEvent, () => animateTo(-75));
        const hideSub = Keyboard.addListener(hideEvent, () => animateTo(0));

        return () => {
            showSub.remove();
            hideSub.remove();
        };
    }, [cardTranslateY]);

    const styles = authScreenStyle;

    const resolveServerErrorMessage = (error: unknown, currentLang: Lang): string => {
        const code = error instanceof ApiError ? error.message : '';
        const mapped = (authScreenI18n.serverErrors as Record<string, { ru: string; en: string }>)[code];
        return mapped ? mapped[currentLang] : authScreenI18n.serverError[currentLang];
    };

    const renderServerError = () =>
        serverError ? <Text style={styles.serverError}>{serverError}</Text> : null;

    const renderButtonContent = (text: string) =>
        submitting
            ? <ActivityIndicator color={colors.cream} size="small"/>
            : <Text style={styles.primaryButtonText}>{text}</Text>;

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <Animated.View style={[
                styles.card,
                {transform: [{translateY: cardTranslateY}]},
            ]}>
                <Text style={styles.title}>
                    {mode === 'login' ? content.loginTitle[lang] : content.registerTitle[lang]}
                </Text>

                {mode === 'login' ? (
                    <>
                        <View style={styles.inputContainer}>
                            <View style={[styles.inputWrapper,
                                errors.loginOrEmail ? {zIndex: 20, elevation: 20} : null]}>
                                <TextInput
                                    key="login-identifier"
                                    style={[
                                        styles.input,
                                        errors.loginOrEmail ? styles.inputError : null,
                                    ]}
                                    placeholder={content.loginOrEmailPlaceholder[lang]}
                                    placeholderTextColor={colors.beige}
                                    value={loginOrEmail}
                                    autoCapitalize="none"
                                    onChangeText={(val) => {
                                        setLoginOrEmail(val);
                                        clearFieldError('loginOrEmail');
                                    }}
                                />
                                <FieldErrorTooltip message={errors.loginOrEmail}/>
                            </View>

                            <View style={[styles.inputWrapper,
                                errors.loginPassword ? {zIndex: 20, elevation: 20} : null]}>
                                <TextInput
                                    key="login-password"
                                    style={[
                                        styles.input,
                                        errors.loginPassword ? styles.inputError : null,
                                    ]}
                                    placeholder={content.passwordPlaceholder[lang]}
                                    placeholderTextColor={colors.beige}
                                    value={loginPassword}
                                    secureTextEntry={!showLoginPassword}
                                    onChangeText={(val) => {
                                        setLoginPassword(val);
                                        clearFieldError('loginPassword');
                                    }}/>

                                <Pressable
                                    style={styles.eyeButton}
                                    onPress={() => setShowLoginPassword((prev) => !prev)}
                                    hitSlop={8}
                                >
                                    {showLoginPassword ? (
                                        <VisibilityOnIcon width={20} height={20} color={colors.beige}/>
                                    ) : (
                                        <VisibilityOffIcon width={20} height={20} color={colors.beige}/>
                                    )}
                                </Pressable>
                                <FieldErrorTooltip message={errors.loginPassword}/>
                            </View>
                        </View>

                        <Pressable
                            style={[
                                styles.primaryButton,
                                (submitting || hasValidationErrors) &&
                                styles.primaryButtonDisabled,
                            ]}
                            disabled={submitting}
                            onPress={handleSubmit}
                        >
                            {renderButtonContent(content.loginBtn[lang])}
                        </Pressable>

                        {renderServerError()}

                        <Pressable onPress={() => switchMode('register')}>
                            <Text style={styles.switchHint}>{content.registerLink[lang]}</Text>
                        </Pressable>
                    </>
                ) : (
                    <>
                        <View style={styles.inputContainer}>
                            <View style={[styles.inputWrapper,
                                errors.login ? {zIndex: 20, elevation: 20} : null]}>
                                <TextInput
                                    key="login"
                                    style={[
                                        styles.input,
                                        errors.login ? styles.inputError : null,
                                    ]}
                                    placeholder={content.loginPlaceholder[lang]}
                                    placeholderTextColor={colors.beige}
                                    value={login}
                                    autoCapitalize="none"
                                    onChangeText={(val) => {
                                        setLogin(val);
                                        clearFieldError('login');
                                    }}
                                />
                                <FieldErrorTooltip message={errors.login}/>
                            </View>

                            <View style={[styles.inputWrapper,
                                errors.email ? {zIndex: 20, elevation: 20} : null]}>
                                <TextInput
                                    key="email"
                                    style={[
                                        styles.input,
                                        errors.email ? styles.inputError : null,
                                    ]}
                                    placeholder={content.emailPlaceholder[lang]}
                                    placeholderTextColor={colors.beige}
                                    value={email}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    onChangeText={(val) => {
                                        setEmail(val);
                                        clearFieldError('email');
                                    }}
                                />
                                <FieldErrorTooltip message={errors.email}/>
                            </View>

                            <View style={[styles.inputWrapper,
                                errors.name ? {zIndex: 20, elevation: 20} : null]}>
                                <TextInput
                                    key="name"
                                    style={[
                                        styles.input,
                                        errors.name ? styles.inputError : null,
                                    ]}
                                    placeholder={content.namePlaceholder[lang]}
                                    placeholderTextColor={colors.beige}
                                    value={name}
                                    onChangeText={(val) => {
                                        setName(val);
                                        clearFieldError('name');
                                    }}
                                />
                                <FieldErrorTooltip message={errors.name}/>
                            </View>

                            <View style={[styles.inputWrapper,
                                errors.password ? {zIndex: 20, elevation: 20} : null]}>
                                <TextInput
                                    key="password"
                                    style={[
                                        styles.input,
                                        errors.password ? styles.inputError : null,
                                    ]}
                                    placeholder={content.passwordPlaceholder[lang]}
                                    placeholderTextColor={colors.beige}
                                    value={password}
                                    secureTextEntry={!showRegisterPassword}
                                    onChangeText={(val) => {
                                        setPassword(val);
                                        clearFieldError('password');
                                    }}
                                />
                                <Pressable
                                    style={styles.eyeButton}
                                    onPress={() => setShowRegisterPassword((prev) => !prev)}
                                    hitSlop={8}
                                >
                                    {showRegisterPassword ? (
                                        <VisibilityOnIcon width={20} height={20} color={colors.beige}/>
                                    ) : (
                                        <VisibilityOffIcon width={20} height={20} color={colors.beige}/>
                                    )}
                                </Pressable>
                                <FieldErrorTooltip message={errors.password}/>
                            </View>

                            <View style={[styles.inputWrapper,
                                errors.confirmPassword ? {zIndex: 20, elevation: 20} : null]}>
                                <TextInput
                                    key="confirm-password"
                                    style={[
                                        styles.input,
                                        errors.confirmPassword ? styles.inputError : null,
                                    ]}
                                    placeholder={content.confirmPasswordPlaceholder[lang]}
                                    placeholderTextColor={colors.beige}
                                    value={confirmPassword}
                                    secureTextEntry={!showConfirmPassword}
                                    onChangeText={(val) => {
                                        setConfirmPassword(val);
                                        clearFieldError('confirmPassword');
                                    }}
                                />
                                <Pressable
                                    style={styles.eyeButton}
                                    onPress={() => setShowConfirmPassword((prev) => !prev)}
                                    hitSlop={8}
                                >
                                    {showConfirmPassword ? (
                                        <VisibilityOnIcon width={20} height={20} color={colors.beige}/>
                                    ) : (
                                        <VisibilityOffIcon width={20} height={20} color={colors.beige}/>
                                    )}
                                </Pressable>
                                <FieldErrorTooltip message={errors.confirmPassword}/>
                            </View>
                        </View>
                        <Pressable
                            style={[
                                styles.primaryButton,
                                (submitting || hasValidationErrors) &&
                                styles.primaryButtonDisabled,
                            ]}
                            disabled={submitting}
                            onPress={handleSubmit}
                        >
                            {renderButtonContent(content.registerBtn[lang])}
                        </Pressable>

                        {renderServerError()}

                        <Pressable onPress={() => switchMode('login')}>
                            <Text style={styles.switchHint}>{content.loginLink[lang]}</Text>
                        </Pressable>
                    </>
                )}
            </Animated.View>

            <Modal
                visible={deactivatedModalVisible}
                transparent
                animationType="fade"
                statusBarTranslucent
                onRequestClose={() => setDeactivatedModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Pressable
                            style={styles.modalCloseButton}
                            onPress={() => setDeactivatedModalVisible(false)}
                            hitSlop={8}
                        >
                            <Text style={styles.modalCloseText}>✕</Text>
                        </Pressable>
                        <Text style={styles.modalTitle}>
                            {content.deactivatedTitle[lang]}
                        </Text>
                        <Text style={styles.modalMessage}>
                            {content.deactivatedMessage[lang]}
                        </Text>
                        {deactivatedError ? (
                            <Text style={styles.serverError}>{deactivatedError}</Text>
                        ) : null}
                        <View style={styles.modalButtons}>
                            <View style={styles.modalButtonItem}>
                                <Pressable
                                    style={[
                                        styles.primaryButton,
                                        deactivatedActionLoading && styles.primaryButtonDisabled,
                                    ]}
                                    disabled={deactivatedActionLoading}
                                    onPress={handleRestoreAccount}
                                >
                                    {deactivatedActionLoading ? (
                                        <ActivityIndicator color={colors.cream} size="small" />
                                    ) : (
                                        <Text style={styles.primaryButtonText}>
                                            {content.restoreAccount[lang]}
                                        </Text>
                                    )}
                                </Pressable>
                            </View>
                            <View style={styles.modalButtonItem}>
                                <Pressable
                                    style={[
                                        styles.dangerButton,
                                        deactivatedActionLoading && styles.dangerButtonDisabled,
                                    ]}
                                    disabled={deactivatedActionLoading}
                                    onPress={handleDeleteDeactivatedAccount}
                                >
                                    <Text style={styles.dangerButtonText}>
                                        {content.deleteAccount[lang]}
                                    </Text>
                                </Pressable>
                            </View>
                        </View>
                    </View>
                </View>
            </Modal>
        </KeyboardAvoidingView>
    );
};