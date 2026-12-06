import React from "react";
import {Pressable, Text, View} from "react-native";
import {bottomNavBarStyles} from "../../styles/BottomNavBar.styles";
import {Lang} from "../../i18n/i18n";

export type AppTab = "profile" | "schedule" | "assistant";

interface BottomNavBarProps {
    activeTab: AppTab;
    onSelectTab: (tab: AppTab) => void;
    lang?: Lang;
}

const TAB_ITEMS: { key: AppTab; ru: string; en: string }[] = [
    {key: "profile", ru: "Профиль", en: "Profile"},
    {key: "schedule", ru: "Расписание", en: "Schedule"},
    {key: "assistant", ru: "Ассистент", en: "Assistant"},
];

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
                                                              activeTab,
                                                              onSelectTab,
                                                              lang = "ru",
                                                          }) => {
    const styles = bottomNavBarStyles;

    return (
        <View style={styles.wrapper} pointerEvents="box-none">
            <View style={styles.bar}>
                {TAB_ITEMS.map((item) => {
                    const isActive = activeTab === item.key;

                    return (
                        <Pressable
                            key={item.key}
                            onPress={() => onSelectTab(item.key)}
                            style={[styles.tabButton]}
                            accessibilityRole="button"
                            accessibilityState={{selected: isActive}}
                        >
                            {/* Сюда потом подставить свои SVG-иконки  color={isActive ? colors.orange : colors.beige}  */}
                            <View style={[styles.iconDot, isActive && styles.iconDotActive]}/>
                            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                                {item[lang]}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
};