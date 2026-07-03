import { Ionicons } from "@expo/vector-icons";
import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../theme/colors";

type Tab = "candidate" | "recruiter" | "company" | "chat";

type AppShellProps = {
  activeTab: Tab;
  onChangeTab: (tab: Tab) => void;
  children: ReactNode;
  user?: { name?: string; role?: string };
};

const candidateTabs: Array<{
  key: Tab;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { key: "candidate", label: "Vagas", icon: "briefcase-outline" },
  { key: "chat", label: "Chat", icon: "chatbubbles-outline" },
];

const recruiterTabs: Array<{
  key: Tab;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { key: "recruiter", label: "Talentos", icon: "people-outline" },
  { key: "company", label: "Empresa", icon: "business-outline" },
  { key: "chat", label: "Chat", icon: "chatbubbles-outline" },
];

export function AppShell({
  activeTab,
  onChangeTab,
  children,
  user,
}: AppShellProps) {
  const tabs = user?.role === "recruiter" ? recruiterTabs : candidateTabs;
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <View style={styles.logoMark}>
            <Ionicons name="people" size={20} color={colors.text} />
          </View>
          <Text style={styles.logoWork}>Work</Text>
          <Text style={styles.logoOu}>ou</Text>
        </View>
        {user?.name && (
          <View style={styles.userBadge}>
            <Text style={styles.userName}>{user.name.split(" ")[0]}</Text>
            <View
              style={[
                styles.roleDot,
                {
                  backgroundColor:
                    user.role === "recruiter"
                      ? colors.primary
                      : colors.secondary,
                },
              ]}
            />
          </View>
        )}
      </View>
      <View style={styles.content}>{children}</View>
      <View style={styles.tabBar}>
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              style={[styles.tab, active && styles.tabActive]}
              onPress={() => onChangeTab(tab.key)}
            >
              <Ionicons
                name={tab.icon}
                size={22}
                color={active ? colors.secondary : colors.muted}
              />
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: "rgba(6,19,39,0.9)",
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoMark: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.secondary,
  },
  logoWork: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  logoOu: {
    color: colors.secondary,
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  userBadge: { flexDirection: "row", alignItems: "center", gap: 6 },
  userName: { color: colors.muted, fontSize: 14, fontWeight: "700" },
  roleDot: { width: 8, height: 8, borderRadius: 4 },
  content: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  tabBar: {
    flexDirection: "row",
    padding: 8,
    gap: 6,
    borderTopWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tab: {
    flex: 1,
    minHeight: 52,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  tabActive: { backgroundColor: colors.surfaceSoft },
  tabText: { color: colors.muted, fontSize: 11, fontWeight: "700" },
  tabTextActive: { color: colors.secondary },
});
