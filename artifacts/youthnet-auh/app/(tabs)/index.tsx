import { Feather } from "@expo/vector-icons";
import {
  useGetRecommendations,
  useGetStudentProfile,
  useGetMe,
} from "@workspace/api-client-react";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

import Colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";
import InternshipCard from "@/components/InternshipCard";

const SECTORS: Record<string, string> = {
  Technology: "#4A90D9",
  Healthcare: "#E94E77",
  Finance: "#00C896",
  Media: "#FF7043",
  Energy: "#FFA726",
  Architecture: "#9C27B0",
  Engineering: "#2196F3",
};

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { user } = useAuth();

  const isStudent = user?.role === "student";

  const { data: recommendations, isLoading: recsLoading } = useGetRecommendations({
    query: { enabled: isStudent },
  });
  const { data: profile } = useGetStudentProfile({ query: { enabled: isStudent } });

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  const name = profile?.name ?? user?.email?.split("@")[0] ?? "there";

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: tabBarHeight + 16 }}
      >
        {/* Header */}
        <LinearGradient
          colors={["#0A1628", "#1A3050"]}
          style={[styles.header, { paddingTop: topPad + 16 }]}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>{greeting()},</Text>
              <Text style={styles.userName} numberOfLines={1}>
                {name} 👋
              </Text>
            </View>
            <Pressable
              onPress={() => router.push("/(tabs)/profile")}
              style={styles.avatarBtn}
            >
              <LinearGradient
                colors={["#00C896", "#00A87A"]}
                style={styles.avatar}
              >
                <Text style={styles.avatarText}>
                  {name.charAt(0).toUpperCase()}
                </Text>
              </LinearGradient>
            </Pressable>
          </View>

          {isStudent && profile ? (
            <View style={styles.completenessBar}>
              <View style={styles.completenessMeta}>
                <Text style={styles.completenessLabel}>Profile Completeness</Text>
                <Text style={styles.completenessValue}>
                  {profile.profileCompleteness ?? 0}%
                </Text>
              </View>
              <View style={styles.completenessTrack}>
                <View
                  style={[
                    styles.completenessProgress,
                    { width: `${profile.profileCompleteness ?? 0}%` as `${number}%` },
                  ]}
                />
              </View>
            </View>
          ) : null}

          {/* Quick stats */}
          {isStudent ? (
            <View style={styles.statsRow}>
              <View style={styles.statChip}>
                <Feather name="star" size={14} color="#FFD700" />
                <Text style={styles.statChipText}>
                  {recommendations?.length ?? 0} Matches
                </Text>
              </View>
              <View style={styles.statChip}>
                <Feather name="map-pin" size={14} color="#00C896" />
                <Text style={styles.statChipText}>
                  {profile?.city ?? "UAE"}
                </Text>
              </View>
              {profile?.availability ? (
                <View style={styles.statChip}>
                  <Feather name="calendar" size={14} color="#4A90D9" />
                  <Text style={styles.statChipText}>{profile.availability}</Text>
                </View>
              ) : null}
            </View>
          ) : (
            <View style={styles.orgBanner}>
              <Feather name="briefcase" size={16} color="#00C896" />
              <Text style={styles.orgBannerText}>
                Organization Dashboard — Post internships to find talented STEM students.
              </Text>
            </View>
          )}
        </LinearGradient>

        {isStudent ? (
          <>
            {/* AI Recommendations */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <Feather name="cpu" size={16} color="#00C896" />
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>
                    AI Recommendations
                  </Text>
                </View>
                <Pressable onPress={() => router.push("/(tabs)/browse")}>
                  <Text style={styles.seeAll}>See all</Text>
                </Pressable>
              </View>

              {recsLoading ? (
                <View style={styles.loadingBox}>
                  <ActivityIndicator color="#00C896" />
                  <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
                    Finding your best matches...
                  </Text>
                </View>
              ) : recommendations && recommendations.length > 0 ? (
                recommendations.slice(0, 5).map((rec) => (
                  <InternshipCard
                    key={rec.id}
                    internship={rec}
                    score={rec.score}
                    theme={theme}
                    onPress={() => router.push(`/internship/${rec.id}`)}
                  />
                ))
              ) : (
                <View style={styles.emptyBox}>
                  <Feather name="cpu" size={32} color={theme.textMuted} />
                  <Text style={[styles.emptyTitle, { color: theme.text }]}>
                    No matches yet
                  </Text>
                  <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                    Complete your academic profile to get personalized internship recommendations
                  </Text>
                  <Pressable
                    onPress={() => router.push("/(tabs)/profile")}
                    style={styles.emptyBtn}
                  >
                    <Text style={styles.emptyBtnText}>Complete Profile</Text>
                  </Pressable>
                </View>
              )}
            </View>

            {/* Skills Section */}
            {profile?.skills && profile.skills.length > 0 ? (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Your Skills
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.tagsScroll}
                >
                  {profile.skills.map((skill) => (
                    <View key={skill} style={[styles.skillTag, { backgroundColor: theme.surfaceAlt }]}>
                      <Text style={[styles.skillTagText, { color: theme.text }]}>
                        {skill}
                      </Text>
                    </View>
                  ))}
                </ScrollView>
              </View>
            ) : null}
          </>
        ) : (
          <View style={styles.section}>
            <Pressable
              onPress={() => router.push("/(tabs)/browse")}
              style={({ pressed }) => [
                styles.orgActionCard,
                {
                  backgroundColor: theme.surface,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <LinearGradient
                colors={["rgba(0,200,150,0.1)", "rgba(0,200,150,0.05)"]}
                style={styles.orgActionGradient}
              >
                <Feather name="plus-circle" size={32} color="#00C896" />
                <Text style={[styles.orgActionTitle, { color: theme.text }]}>
                  Manage Internships
                </Text>
                <Text style={[styles.orgActionSubtitle, { color: theme.textSecondary }]}>
                  View and manage your posted internship listings
                </Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  greeting: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.55)",
  },
  userName: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    maxWidth: 250,
  },
  avatarBtn: { marginTop: 4 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  completenessBar: { marginBottom: 16 },
  completenessMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  completenessLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.5)",
  },
  completenessValue: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: "#00C896",
  },
  completenessTrack: {
    height: 4,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 2,
  },
  completenessProgress: {
    height: 4,
    backgroundColor: "#00C896",
    borderRadius: 2,
  },
  statsRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  statChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  statChipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.8)",
  },
  orgBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(0,200,150,0.1)",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(0,200,150,0.2)",
  },
  orgBannerText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
    lineHeight: 18,
  },
  section: { padding: 20 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  seeAll: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: "#00C896",
  },
  loadingBox: {
    alignItems: "center",
    gap: 12,
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  emptyBox: {
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 24,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  emptyBtn: {
    marginTop: 8,
    backgroundColor: "#00C896",
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  emptyBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
  tagsScroll: { paddingRight: 20, gap: 8, flexDirection: "row" },
  skillTag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  skillTagText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  orgActionCard: {
    borderRadius: 20,
    overflow: "hidden",
  },
  orgActionGradient: {
    padding: 32,
    alignItems: "center",
    gap: 12,
  },
  orgActionTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  orgActionSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
