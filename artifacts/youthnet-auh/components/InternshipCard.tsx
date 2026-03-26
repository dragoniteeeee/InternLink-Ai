import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

const SECTOR_COLORS: Record<string, string> = {
  Technology: "#4A90D9",
  Healthcare: "#E94E77",
  Finance: "#00C896",
  Media: "#FF7043",
  Energy: "#FFA726",
  Architecture: "#9C27B0",
  Engineering: "#2196F3",
  Education: "#26A69A",
  Government: "#607D8B",
  Retail: "#F06292",
};

const MODE_LABELS: Record<string, string> = {
  onsite: "On-site",
  remote: "Remote",
  hybrid: "Hybrid",
};

const MODE_ICONS: Record<string, string> = {
  onsite: "map-pin",
  remote: "wifi",
  hybrid: "shuffle",
};

interface Internship {
  id: number;
  title: string;
  sector?: string | null;
  mode?: string | null;
  location?: string | null;
  durationWeeks?: number | null;
  requiredSkills?: string[] | null;
  isPaid?: boolean | null;
  stipend?: number | null;
  organization?: {
    name: string;
    logoUrl?: string | null;
  } | null;
  score?: number;
}

interface Props {
  internship: Internship;
  theme: {
    text: string;
    textSecondary: string;
    textMuted: string;
    surface: string;
    surfaceAlt: string;
    border: string;
    cardShadow: string;
  };
  onPress: () => void;
  score?: number;
}

export default function InternshipCard({ internship, theme, onPress, score }: Props) {
  const sectorColor = SECTOR_COLORS[internship.sector ?? ""] ?? "#6B7280";
  const modeIcon = (MODE_ICONS[internship.mode ?? ""] ?? "briefcase") as any;
  const modeLabel = MODE_LABELS[internship.mode ?? ""] ?? internship.mode ?? "";

  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          shadowColor: theme.cardShadow,
          opacity: pressed ? 0.93 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      {/* Top accent */}
      <View style={[styles.topAccent, { backgroundColor: sectorColor }]} />

      <View style={styles.cardContent}>
        {/* Header row */}
        <View style={styles.headerRow}>
          <View style={[styles.orgIcon, { backgroundColor: `${sectorColor}18` }]}>
            <Text style={[styles.orgIconText, { color: sectorColor }]}>
              {(internship.organization?.name ?? internship.title).charAt(0).toUpperCase()}
            </Text>
          </View>

          <View style={styles.headerMeta}>
            <Text style={[styles.orgName, { color: theme.textSecondary }]} numberOfLines={1}>
              {internship.organization?.name ?? "Organization"}
            </Text>
            <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
              {internship.title}
            </Text>
          </View>

          {score !== undefined ? (
            <View style={styles.scoreContainer}>
              <Text style={styles.scoreValue}>{Math.round(score * 100)}%</Text>
              <Text style={styles.scoreLabel}>match</Text>
            </View>
          ) : null}
        </View>

        {/* Badges row */}
        <View style={styles.badgesRow}>
          {internship.sector ? (
            <View style={[styles.badge, { backgroundColor: `${sectorColor}15`, borderColor: `${sectorColor}30` }]}>
              <Text style={[styles.badgeText, { color: sectorColor }]}>{internship.sector}</Text>
            </View>
          ) : null}

          {internship.mode ? (
            <View style={[styles.badge, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
              <Feather name={modeIcon} size={11} color={theme.textSecondary} />
              <Text style={[styles.badgeText, { color: theme.textSecondary }]}>{modeLabel}</Text>
            </View>
          ) : null}

          {internship.isPaid ? (
            <View style={[styles.badge, { backgroundColor: "rgba(0,200,150,0.1)", borderColor: "rgba(0,200,150,0.2)" }]}>
              <Feather name="dollar-sign" size={11} color="#00C896" />
              <Text style={[styles.badgeText, { color: "#00C896" }]}>
                {internship.stipend ? `AED ${internship.stipend}/mo` : "Paid"}
              </Text>
            </View>
          ) : (
            <View style={[styles.badge, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
              <Text style={[styles.badgeText, { color: theme.textMuted }]}>Unpaid</Text>
            </View>
          )}
        </View>

        {/* Details row */}
        <View style={styles.detailsRow}>
          {internship.location ? (
            <View style={styles.detail}>
              <Feather name="map-pin" size={12} color={theme.textMuted} />
              <Text style={[styles.detailText, { color: theme.textMuted }]} numberOfLines={1}>
                {internship.location}
              </Text>
            </View>
          ) : null}
          {internship.durationWeeks ? (
            <View style={styles.detail}>
              <Feather name="clock" size={12} color={theme.textMuted} />
              <Text style={[styles.detailText, { color: theme.textMuted }]}>
                {internship.durationWeeks} weeks
              </Text>
            </View>
          ) : null}
        </View>

        {/* Skills */}
        {internship.requiredSkills && internship.requiredSkills.length > 0 ? (
          <View style={styles.skillsRow}>
            {internship.requiredSkills.slice(0, 3).map((skill) => (
              <View key={skill} style={[styles.skillPill, { backgroundColor: theme.surfaceAlt }]}>
                <Text style={[styles.skillPillText, { color: theme.textSecondary }]}>{skill}</Text>
              </View>
            ))}
            {internship.requiredSkills.length > 3 ? (
              <Text style={[styles.moreSkills, { color: theme.textMuted }]}>
                +{internship.requiredSkills.length - 3}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  topAccent: {
    height: 3,
    width: "100%",
  },
  cardContent: { padding: 16 },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 12,
  },
  orgIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  orgIconText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  headerMeta: { flex: 1 },
  orgName: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginBottom: 3,
  },
  title: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 20,
  },
  scoreContainer: {
    alignItems: "center",
    backgroundColor: "rgba(0,200,150,0.1)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "rgba(0,200,150,0.2)",
  },
  scoreValue: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#00C896",
  },
  scoreLabel: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    color: "#00C896",
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 10,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  detailsRow: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 10,
  },
  detail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  skillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    alignItems: "center",
  },
  skillPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  skillPillText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  moreSkills: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
