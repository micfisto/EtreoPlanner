import React from "react";
import { Pressable, Text, View } from "react-native";
import { SvgProps } from "react-native-svg";
import { bottomNavBarStyles } from "../../styles/BottomNavBar.styles";
import { colors } from "../../styles/global";
import { Lang } from "../../i18n/i18n";
import { bottomNavBarI18n } from "../../i18n/NavBarBottom.i18n";
import ProfileIcon from "../../../assets/icons/profile.svg";
import ScheduleIcon from "../../../assets/icons/schedule.svg";
import AssistantIcon from "../../../assets/icons/assistant.svg";

export type AppTab = "profile" | "schedule" | "assistant";

interface BottomNavBarProps {
    activeTab: AppTab;
    onSelectTab: (tab: AppTab) => void;
    lang?: Lang;
}

const TAB_ITEMS: { key: AppTab; icon: React.FC<SvgProps> }[] = [
    { key: "profile", icon: ProfileIcon },
    { key: "schedule", icon: ScheduleIcon },
    { key: "assistant", icon: AssistantIcon },
];

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
                                                              activeTab,
                                                              onSelectTab,
                                                              lang = "ru",
                                                          }) => {
    const styles = bottomNavBarStyles;
    const content = bottomNavBarI18n;

    return (
        <View style={styles.wrapper} pointerEvents="box-none">
            <View style={styles.bar}>
                {TAB_ITEMS.map((item) => {
                    const isActive = activeTab === item.key;
                    const Icon = item.icon;
                    const iconColor = isActive ? colors.cream : colors.beige;
                    return (
                        <Pressable
                            key={item.key}
                            onPress={() => onSelectTab(item.key)}
                            style={styles.tabButton}
                            accessibilityRole="button"
                            accessibilityState={{ selected: isActive }}
                        >
                            <Icon width={18} height={16} color={iconColor} />
                            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                                {content[item.key][lang]}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
};