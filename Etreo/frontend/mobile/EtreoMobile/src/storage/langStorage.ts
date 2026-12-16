import * as SecureStore from "expo-secure-store";
import { DEFAULT_LANG, Lang, SUPPORTED_LANGS } from "../i18n/i18n";

const LANG_KEY = 'etreo-lang';

function isSupportedLang(value: unknown): value is Lang {
    return typeof value === 'string' && (SUPPORTED_LANGS as readonly string[]).includes(value);
}

export async function getStoredLang(): Promise<Lang> {
    try {
        const raw = await SecureStore.getItemAsync(LANG_KEY);
        if (raw && isSupportedLang(raw)) {
            return raw;
        }
    } catch (error) {
        console.error("Failed to read stored language", error);
    }
    return DEFAULT_LANG;
}

export async function saveLang(lang: Lang): Promise<void> {
    try {
        await SecureStore.setItemAsync(LANG_KEY, lang);
    } catch (error) {
        console.error("Failed to save language", error);
    }
}
