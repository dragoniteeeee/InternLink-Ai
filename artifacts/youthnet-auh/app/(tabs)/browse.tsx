import { Feather } from "@expo/vector-icons";
import { useListInternships } from "@workspace/api-client-react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useState, useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

import Colors from "@/constants/colors";
import InternshipCard from "@/components/InternshipCard";

const MODES = ["All", "onsite", "remote", "hybrid"] as const;
const SECTORS = [
  "All",
  "Technology",
  "Healthcare",
  "Finance",
  "Media",
  "Energy",
  "Architecture",
  "Engineering",
] as const;

export default function BrowseScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();

  const [search, setSearch] = useState("");
  const [selectedMode, setSelectedMode] = useState<(typeof MODES)[number]>("All");
  const [selectedSector, setSelectedSector] = useState<(typeof SECTORS)[number]>("All");

  const queryParams = useMemo(
    () => ({
      search: search.trim() || undefined,
      mode: selectedMode !== "All" ? (selectedMode as "onsite" | "remote" | "hybrid") : undefined,
      sector: selectedSector !== "All" ? selectedSector : undefined,
    }),
    [search, selectedMode, selectedSector]
  );

  const { data: internships, isLoading, refetch, isRefetching } = useListInternships(
    queryParams,
    { query: { staleTime: 10_000 } }
  );

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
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
          Browse Internships
        </Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          {internships ? `${internships.length} opportunities` : "Explore UAE internships"}
        </Text>

        {/* Search */}
        <View style={[styles.searchRow, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
          <Feather name="search" size={16} color={theme.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search internships, skills, companies..."
            placeholderTextColor={theme.textMuted}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search ? (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={theme.textMuted} />
            </Pressable>
          ) : null}
        </View>

        {/* Mode filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {MODES.map((mode) => (
            <Pressable
              key={mode}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedMode(mode);
              }}
              style={[
                styles.filterChip,
                {
                  backgroundColor:
                    selectedMode === mode ? "#00C896" : theme.surfaceAlt,
                  borderColor: selectedMode === mode ? "#00C896" : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color:
                      selectedMode === mode ? "#FFFFFF" : theme.textSecondary,
                  },
                ]}
              >
                {mode === "All" ? "All Modes" : mode.charAt(0).toUpperCase() + mode.slice(1)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Sector filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {SECTORS.map((sector) => (
            <Pressable
              key={sector}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedSector(sector);
              }}
              style={[
                styles.filterChip,
                {
                  backgroundColor:
                    selectedSector === sector
                      ? theme.navy
                      : theme.surfaceAlt,
                  borderColor:
                    selectedSector === sector ? theme.navy : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color:
                      selectedSector === sector
                        ? "#FFFFFF"
                        : theme.textSecondary,
                  },
                ]}
              >
                {sector}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color="#00C896" size="large" />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
            Loading internships...
          </Text>
        </View>
      ) : (
        <FlatList
          data={internships ?? []}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <InternshipCard
              internship={item}
              theme={theme}
              onPress={() => router.push(`/internship/${item.id}`)}
            />
          )}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: tabBarHeight + 16 },
          ]}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!!(internships && internships.length > 0)}
          onRefresh={refetch}
          refreshing={isRefetching}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Feather name="inbox" size={40} color={theme.textMuted} />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                No internships found
              </Text>
              <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                Try adjusting your search or filters
              </Text>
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
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 46,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  filterRow: {
    paddingRight: 20,
    gap: 8,
    flexDirection: "row",
    marginBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  loadingBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  emptyBox: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
