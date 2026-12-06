import { Lang } from "./i18n";

export const bottomNavBarI18n: Record<"profile" | "schedule" | "assistant", Record<Lang, string>> = {
    profile: {
        ru: "Профиль",
        en: "Profile",
    },
    schedule: {
        ru: "Расписание",
        en: "Schedule",
    },
    assistant: {
        ru: "Ассистент",
        en: "Assistant",
    },
};