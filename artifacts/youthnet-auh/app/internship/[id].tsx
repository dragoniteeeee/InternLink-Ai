import { Feather } from "@expo/vector-icons";
import {
  useGetInternshipById,
  useGetMyApplications,
  useGetSavedInternships,
  customFetch,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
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

import Colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";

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

export default function InternshipDetailScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const isStudent = user?.role === "student";

  const { data: internship, isLoading } = useGetInternshipById(
    { id: parseInt(id ?? "0") },
    { query: { enabled: !!id } }
  );

  const { data: applications } = useGetMyApplications({
    query: { enabled: isStudent },
  });

  const { data: saved, refetch: refetchSaved } = useGetSavedInternships({
    query: { enabled: isStudent },
  });

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const hasApplied = applications?.some((a) => a.internshipId === parseInt(id ?? "0"));
  const isSaved = saved?.some((s) => s.id === parseInt(id ?? "0"));

  const sectorColor = SECTOR_COLORS[internship?.sector ?? ""] ?? "#6B7280";

  const handleApply = async () => {
    if (!coverLetter.trim()) {
      Alert.alert("Cover Letter Required", "Please write a brief cover letter to apply.");
      return;
    }
    setIsApplying(true);
    try {
      await customFetch("/api/applications", {
        method: "POST",
        body: JSON.stringify({
          internshipId: parseInt(id ?? "0"),
          coverLetter: coverLetter.trim(),
        }),
        headers: { "Content-Type": "application/json" },
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: ["getMyApplications"] });
      setShowApplyModal(false);
      Alert.alert(
        "Application Submitted!",
        "Your application has been sent. Good luck!",
        [{ text: "OK", onPress: () => router.push("/(tabs)/applications") }]
      );
    } catch (err: unknown) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const msg = err instanceof Error ? err.message : "Failed to apply.";
      Alert.alert("Error", msg.replace(/^HTTP \d+ \w+: /, ""));
    } finally {
      setIsApplying(false);
    }
  };

  const handleToggleSave = async () => {
    setIsSaving(true);
    try {
      if (isSaved) {
        await customFetch(`/api/saved-internships/${id}`, { method: "DELETE" });
      } else {
        await customFetch("/api/saved-internships", {
          method: "POST",
          body: JSON.stringify({ internshipId: parseInt(id ?? "0") }),
          headers: { "Content-Type": "application/json" },
        });
      }
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      queryClient.invalidateQueries({ queryKey: ["getSavedInternships"] });
    } catch {}
    setIsSaving(false);
  };

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator color="#00C896" size="large" />
      </View>
    );
  }

  if (!internship) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <Feather name="alert-circle" size={32} color={theme.textMuted} />
        <Text style={[styles.notFoundText, { color: theme.textSecondary }]}>
          Internship not found
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad + 100 }}
      >
        {/* Hero */}
        <LinearGradient
          colors={[sectorColor, `${sectorColor}CC`, "#0A1628"]}
          style={[styles.hero, { paddingTop: insets.top + 60 }]}
        >
          <View style={styles.heroOrgRow}>
            <View style={[styles.heroOrgIcon, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
              <Text style={styles.heroOrgIconText}>
                {(internship.organization?.name ?? internship.title).charAt(0).toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={styles.heroOrgName}>
                {internship.organization?.name ?? "Organization"}
              </Text>
              {internship.organization?.location ? (
                <View style={styles.heroLocation}>
                  <Feather name="map-pin" size={12} color="rgba(255,255,255,0.6)" />
                  <Text style={styles.heroLocationText}>
                    {internship.organization.location}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          <Text style={styles.heroTitle}>{internship.title}</Text>

          <View style={styles.heroBadgesRow}>
            {internship.sector ? (
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>{internship.sector}</Text>
              </View>
            ) : null}
            {internship.mode ? (
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>
                  {internship.mode.charAt(0).toUpperCase() + internship.mode.slice(1)}
                </Text>
              </View>
            ) : null}
          </View>
        </LinearGradient>

        {/* Quick stats */}
        <View style={[styles.statsCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.statItem}>
            <Feather name="clock" size={18} color={sectorColor} />
            <Text style={[styles.statValue, { color: theme.text }]}>
              {internship.durationWeeks ?? "?"} wks
            </Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>Duration</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Feather name="dollar-sign" size={18} color={internship.isPaid ? "#00C896" : theme.textMuted} />
            <Text style={[styles.statValue, { color: theme.text }]}>
              {internship.isPaid
                ? internship.stipend
                  ? `AED ${internship.stipend}`
                  : "Paid"
                : "Unpaid"}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>Stipend</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Feather name="map-pin" size={18} color={sectorColor} />
            <Text
              style={[styles.statValue, { color: theme.text }]}
              numberOfLines={1}
            >
              {internship.location ?? "UAE"}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>Location</Text>
          </View>
        </View>

        {/* Description */}
        {internship.description ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
              ABOUT THIS INTERNSHIP
            </Text>
            <Text style={[styles.description, { color: theme.text }]}>
              {internship.description}
            </Text>
          </View>
        ) : null}

        {/* Required Skills */}
        {internship.requiredSkills && internship.requiredSkills.length > 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
              REQUIRED SKILLS
            </Text>
            <View style={styles.skillsGrid}>
              {internship.requiredSkills.map((skill) => (
                <View
                  key={skill}
                  style={[styles.skillChip, { backgroundColor: `${sectorColor}12`, borderColor: `${sectorColor}25` }]}
                >
                  <Feather name="check" size={12} color={sectorColor} />
                  <Text style={[styles.skillChipText, { color: sectorColor }]}>
                    {skill}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Requirements */}
        {internship.requirements ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
              REQUIREMENTS
            </Text>
            <Text style={[styles.description, { color: theme.text }]}>
              {internship.requirements}
            </Text>
          </View>
        ) : null}

        {/* Benefits */}
        {internship.benefits ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
              BENEFITS
            </Text>
            <Text style={[styles.description, { color: theme.text }]}>
              {internship.benefits}
            </Text>
          </View>
        ) : null}

        {/* Application deadline */}
        {internship.applicationDeadline ? (
          <View style={styles.section}>
            <View style={[styles.deadlineBox, { backgroundColor: "rgba(255,167,38,0.1)", borderColor: "rgba(255,167,38,0.2)" }]}>
              <Feather name="alert-circle" size={16} color="#FFA726" />
              <Text style={styles.deadlineText}>
                Application Deadline:{" "}
                {new Date(internship.applicationDeadline).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </Text>
            </View>
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Action Bar */}
      {isStudent ? (
        <View
          style={[
            styles.bottomBar,
            {
              backgroundColor: theme.surface,
              borderTopColor: theme.border,
              paddingBottom: bottomPad + 12,
            },
          ]}
        >
          {isSaving ? null : (
            <Pressable
              onPress={handleToggleSave}
              style={[
                styles.saveBtn,
                {
                  backgroundColor: isSaved ? "rgba(0,200,150,0.1)" : theme.surfaceAlt,
                  borderColor: isSaved ? "#00C896" : theme.border,
                },
              ]}
            >
              <Feather
                name={isSaved ? "bookmark" : "bookmark"}
                size={20}
                color={isSaved ? "#00C896" : theme.textSecondary}
              />
            </Pressable>
          )}

          {hasApplied ? (
            <View style={styles.appliedBadge}>
              <Feather name="check-circle" size={18} color="#00C896" />
              <Text style={styles.appliedBadgeText}>Application Submitted</Text>
            </View>
          ) : (
            <Pressable
              onPress={() => setShowApplyModal(true)}
              style={({ pressed }) => [styles.applyBtn, { opacity: pressed ? 0.9 : 1 }]}
            >
              <LinearGradient
                colors={["#00C896", "#00A87A"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.applyBtnGradient}
              >
                <Text style={styles.applyBtnText}>Apply Now</Text>
              </LinearGradient>
            </Pressable>
          )}
        </View>
      ) : null}

      {/* Apply Modal */}
      {showApplyModal ? (
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setShowApplyModal(false)}
          />
          <View
            style={[
              styles.modal,
              {
                backgroundColor: theme.surface,
                paddingBottom: bottomPad + 20,
              },
            ]}
          >
            <View style={styles.modalHandle} />
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Apply to {internship.title}
            </Text>
            <Text style={[styles.modalSubtitle, { color: theme.textSecondary }]}>
              at {internship.organization?.name}
            </Text>

            <Text style={[styles.modalLabel, { color: theme.textSecondary }]}>
              Cover Letter
            </Text>
            <TextInput
              style={[
                styles.coverLetterInput,
                {
                  color: theme.text,
                  backgroundColor: theme.surfaceAlt,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Tell them why you're interested and what makes you a great candidate..."
              placeholderTextColor={theme.textMuted}
              value={coverLetter}
              onChangeText={setCoverLetter}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />

            <Pressable
              onPress={handleApply}
              disabled={isApplying}
              style={({ pressed }) => [
                styles.submitBtn,
                { opacity: pressed || isApplying ? 0.85 : 1 },
              ]}
            >
              <LinearGradient
                colors={["#00C896", "#00A87A"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.submitBtnGradient}
              >
                {isApplying ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitBtnText}>Submit Application</Text>
                )}
              </LinearGradient>
            </Pressable>

            <Pressable
              onPress={() => setShowApplyModal(false)}
              style={styles.cancelBtn}
            >
              <Text style={[styles.cancelBtnText, { color: theme.textSecondary }]}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  notFoundText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  hero: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  heroOrgRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  heroOrgIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  heroOrgIconText: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  heroOrgName: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.9)",
    marginBottom: 2,
  },
  heroLocation: { flexDirection: "row", alignItems: "center", gap: 4 },
  heroLocationText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.6)",
  },
  heroTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    marginBottom: 14,
    lineHeight: 32,
  },
  heroBadgesRow: { flexDirection: "row", gap: 8 },
  heroBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  heroBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "#FFFFFF",
  },
  statsCard: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginTop: -12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  statDivider: { width: 1, marginVertical: 4 },
  section: { paddingHorizontal: 20, paddingTop: 24 },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  skillsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  skillChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  skillChipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  deadlineBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
  },
  deadlineText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: "#FFA726",
    flex: 1,
  },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  saveBtn: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  appliedBadge: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 50,
    borderRadius: 14,
    backgroundColor: "rgba(0,200,150,0.1)",
    borderWidth: 1,
    borderColor: "rgba(0,200,150,0.2)",
  },
  appliedBadgeText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#00C896",
  },
  applyBtn: {
    flex: 1,
    borderRadius: 14,
    overflow: "hidden",
    height: 50,
  },
  applyBtnGradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  applyBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "flex-end",
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modal: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingTop: 12,
  },
  modalHandle: {
    width: 36,
    height: 4,
    backgroundColor: "rgba(128,128,128,0.3)",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    marginBottom: 8,
  },
  coverLetterInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 140,
    marginBottom: 16,
    lineHeight: 20,
  },
  submitBtn: {
    borderRadius: 14,
    overflow: "hidden",
    height: 52,
    marginBottom: 10,
  },
  submitBtnGradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
  cancelBtn: {
    alignItems: "center",
    paddingVertical: 12,
  },
  cancelBtnText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
});
