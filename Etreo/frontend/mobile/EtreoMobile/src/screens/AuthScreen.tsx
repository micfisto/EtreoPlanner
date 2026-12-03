import React, {useEffect, useRef, useState} from 'react';
import {
    Animated, Keyboard,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import {colors, typography} from "../../styles/theme";
import {Lang, authContent} from '../locales/i18n';
import {FieldErrorTooltip} from "./components/FieldErrorTooltip";
import {
    AuthFormValues,
    AuthFormMode,
    validateAuthForm
} from "../validation/authValidation";
import VisibilityOnIcon from "../../assets/icons/visibility_on.svg";
import VisibilityOffIcon from "../../assets/icons/visibility_off.svg";

interface AuthScreenProps {
    lang?: Lang;
    onAuthSuccess?: (payload: { mode: AuthFormMode; identifier: string }) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
                                                          lang = 'ru',
                                                          onAuthSuccess,
                                                      }) => {
    const content = authContent;

    const [mode, setMode] = useState<AuthFormMode>('register');

    const [loginOrEmail, setLoginOrEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    const [login, setLogin] = useState('');
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);

    const [showLoginPassword, setShowLoginPassword] = useState(false);
    const [showRegisterPassword, setShowRegisterPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const switchMode = (nextMode: AuthFormMode) => {
        setMode(nextMode);
        allErrorsRef.current = {};
        setErrors({});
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
        try {
            onAuthSuccess?.({
                mode,
                identifier: mode === 'login' ? loginOrEmail.trim() : email.trim(),
            });
        } finally {
            setSubmitting(false);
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

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <Animated.View style={[
                styles.card,
                { transform: [{ translateY: cardTranslateY }] },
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
                                        <VisibilityOnIcon width={20} height={20} color={colors.darkGreyMain} />
                                    ) : (
                                        <VisibilityOffIcon width={20} height={20} color={colors.darkGreyMain} />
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
                            <Text style={styles.primaryButtonText}>{content.loginBtn[lang]}</Text>
                        </Pressable>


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
                                        <VisibilityOnIcon width={20} height={20} color={colors.darkGreyMain} />
                                    ) : (
                                        <VisibilityOffIcon width={20} height={20} color={colors.darkGreyMain} />
                                    )}
                                </Pressable>
                                <FieldErrorTooltip message={errors.password}/>
                            </View>

                            <View style={[styles.inputWrapper,
                                errors.confirmPassword ? {zIndex: 20, elevation: 20} : null]}>
                                <TextInput
                                    key="confirm-passowrd"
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
                                        <VisibilityOnIcon width={20} height={20} color={colors.darkGreyMain} />
                                    ) : (
                                        <VisibilityOffIcon width={20} height={20} color={colors.darkGreyMain} />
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
                            <Text style={styles.primaryButtonText}>
                                {content.registerBtn[lang]}
                            </Text>
                        </Pressable>
                        <Pressable onPress={() => switchMode('login')}>
                            <Text style={styles.switchHint}>{content.loginLink[lang]}</Text>
                        </Pressable>
                    </>
                )}
            </Animated.View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        display: "flex",
        backgroundColor: colors.darkGreyMain,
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
        color: colors.darkGreyMain,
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
        color: colors.darkGreyMain,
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
        color: colors.darkGreyMain,
        fontFamily: typography.geologicaRegular,
        fontSize: 14,
    },
});