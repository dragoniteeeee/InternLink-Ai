import { Feather } from "@expo/vector-icons";
import { useGetMyApplications, useGetMilestones } from "@workspace/api-client-react";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

import Colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";

type StatusFilter = "all" | "pending" | "accepted" | "rejected" | "completed";

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
  completed: "Completed",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "#FFA726",
  accepted: "#00C896",
  rejected: "#FF4757",
  completed: "#4A90D9",
};

const STATUS_ICONS: Record<string, string> = {
  pending: "clock",
  accepted: "check-circle",
  rejected: "x-circle",
  completed: "award",
};

function ApplicationItem({
  app,
  theme,
}: {
  app: {
    id: number;
    internshipId: number;
    status: string;
    createdAt: string;
    coverLetter?: string | null;
    internship?: {
      title: string;
      organization?: { name: string } | null;
    } | null;
  };
  theme: typeof Colors.light;
}) {
  const status = app.status ?? "pending";
  const statusColor = STATUS_COLORS[status] ?? "#9BA8BB";
  const statusIcon = STATUS_ICONS[status] ?? "circle";

  return (
    <Pressable
      onPress={() => router.push(`/internship/${app.internshipId}`)}
      style={({ pressed }) => [
        styles.appCard,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View style={styles.appCardTop}>
        <View style={styles.appCardIcon}>
          <Feather name="briefcase" size={20} color="#00C896" />
        </View>
        <View style={styles.appCardMeta}>
          <Text
            style={[styles.appTitle, { color: theme.text }]}
            numberOfLines={2}
          >
            {app.internship?.title ?? `Internship #${app.internshipId}`}
          </Text>
          <Text style={[styles.appOrg, { color: theme.textSecondary }]}>
            {app.internship?.organization?.name ?? "Organization"}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: `${statusColor}18` }]}>
          <Feather name={statusIcon as any} size={12} color={statusColor} />
          <Text style={[styles.statusBadgeText, { color: statusColor }]}>
            {STATUS_LABELS[status] ?? status}
          </Text>
        </View>
      </View>

      <View style={[styles.appCardDivider, { backgroundColor: theme.border }]} />

      <View style={styles.appCardBottom}>
        <View style={styles.appCardDetail}>
          <Feather name="calendar" size={12} color={theme.textMuted} />
          <Text style={[styles.appDetailText, { color: theme.textMuted }]}>
            Applied {new Date(app.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </Text>
        </View>
        {status === "accepted" ? (
          <View style={styles.appCardDetail}>
            <Feather name="check-circle" size={12} color="#00C896" />
            <Text style={[styles.appDetailText, { color: "#00C896" }]}>
              Track Milestones
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

export default function ApplicationsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { user } = useAuth();
  const [filter, setFilter] = useState<StatusFilter>("all");

  const isStudent = user?.role === "student";

  const { data: applications, isLoading, refetch, isRefetching } = useGetMyApplications({
    query: { enabled: isStudent },
  });

  const filtered = applications?.filter((a) =>
    filter === "all" ? true : a.status === filter
  );

  const counts = {
    all: applications?.length ?? 0,
    pending: applications?.filter((a) => a.status === "pending").length ?? 0,
    accepted: applications?.filter((a) => a.status === "accepted").length ?? 0,
    rejected: applications?.filter((a) => a.status === "rejected").length ?? 0,
    completed: applications?.filter((a) => a.status === "completed").length ?? 0,
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 12,
            backgroundColor: theme.surface,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          My Applications
        </Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          {counts.all} total • {counts.accepted} accepted
        </Text>

        {/* Status filters */}
        <View style={styles.filterRow}>
          {(["all", "pending", "accepted", "rejected"] as StatusFilter[]).map((f) => (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: filter === f ? "#00C896" : theme.surfaceAlt,
                  borderColor: filter === f ? "#00C896" : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  { color: filter === f ? "#FFF" : theme.textSecondary },
                ]}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
                {counts[f] > 0 ? ` (${counts[f]})` : ""}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {!isStudent ? (
        <View style={styles.centerBox}>
          <Feather name="lock" size={32} color={theme.textMuted} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            Student Feature
          </Text>
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
            Application tracking is available for student accounts.
          </Text>
        </View>
      ) : isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator color="#00C896" size="large" />
        </View>
      ) : (
        <FlatList
          data={filtered ?? []}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <ApplicationItem app={item as any} theme={theme} />
          )}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: tabBarHeight + 16 },
          ]}
          showsVerticalScrollIndicator={false}
          onRefresh={refetch}
          refreshing={isRefetching}
          scrollEnabled={!!(filtered && filtered.length > 0)}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Feather name="file-text" size={40} color={theme.textMuted} />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                No applications yet
              </Text>
              <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                Browse internships and apply to start your UAE career journey
              </Text>
              <Pressable
                onPress={() => router.push("/(tabs)/browse")}
                style={styles.browseBtn}
              >
                <Text style={styles.browseBtnText}>Browse Internships</Text>
              </Pressable>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 16,
  },
  filterRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 32,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 12,
  },
  appCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  appCardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 16,
  },
  appCardIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "rgba(0,200,150,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  appCardMeta: { flex: 1 },
  appTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 20,
    marginBottom: 4,
  },
  appOrg: { fontSize: 13, fontFamily: "Inter_400Regular" },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 2,
  },
  statusBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  appCardDivider: { height: 1, marginHorizontal: 16 },
  appCardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  appCardDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  appDetailText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  emptyBox: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 24,
    gap: 10,
  },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  browseBtn: {
    marginTop: 8,
    backgroundColor: "#00C896",
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  browseBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
});
