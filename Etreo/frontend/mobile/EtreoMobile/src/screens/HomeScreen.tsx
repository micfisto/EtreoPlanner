import React from "react";
import {authContent, Lang} from "../locales/i18n";
import {AuthFormMode} from "../validation/authValidation";
import {KeyboardAvoidingView} from "react-native";
import {colors} from "../../styles/theme";

interface AuthScreenProps {
    lang?: Lang;
    onAuthSuccess?: (payload: { mode: AuthFormMode; identifier: string }) => void;
}

export const HomeScreen: React.FC<AuthScreenProps> = ({
                                                          lang = 'ru',
                                                          onAuthSuccess,
                                                      }) => {
    const content = authContent;
    return (
        <KeyboardAvoidingView
            style={{backgroundColor: colors.darkGreyMain}}>

        </KeyboardAvoidingView>
    );
}