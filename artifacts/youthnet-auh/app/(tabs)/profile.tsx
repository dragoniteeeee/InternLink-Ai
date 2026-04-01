import { Feather } from "@expo/vector-icons";
import {
  useGetStudentProfile,
  useGetMyCertificates,
  customFetch,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useState, useEffect } from "react";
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
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

import Colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";

const SKILL_OPTIONS = [
  "Python", "JavaScript", "Java", "React", "Machine Learning",
  "Data Analysis", "AutoCAD", "3D Printing", "Arduino", "Robotics",
  "Figma", "Adobe CC", "Video Editing", "Content Writing", "Research",
  "C++", "IoT", "Cybersecurity", "Cloud Computing", "Statistics",
];

const SECTOR_OPTIONS = [
  "Technology", "Healthcare", "Finance", "Media", "Energy",
  "Architecture", "Engineering", "Education", "Government", "Retail",
];

const INTEREST_OPTIONS = [
  "AI & Machine Learning", "Web Development", "Mobile Apps", "Robotics",
  "Environmental Tech", "Smart Cities", "Digital Health", "FinTech",
  "Creative Media", "Aerospace",
];

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = Colors[isDark ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { user, signOut } = useAuth();
  const queryClient = useQueryClient();

  const isStudent = user?.role === "student";

  const { data: profile, isLoading: profileLoading } = useGetStudentProfile({
    query: { enabled: isStudent },
  });
  const { data: certificates } = useGetMyCertificates({
    query: { enabled: isStudent },
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editSkills, setEditSkills] = useState<string[]>([]);
  const [editSectors, setEditSectors] = useState<string[]>([]);
  const [editInterests, setEditInterests] = useState<string[]>([]);
  const [editAvailability, setEditAvailability] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profile && !isEditing) {
      setEditName(profile.name ?? "");
      setEditBio(profile.bio ?? "");
      setEditCity(profile.city ?? "");
      setEditSkills(profile.skills ?? []);
      setEditSectors(profile.preferredSectors ?? []);
      setEditInterests(profile.interests ?? []);
      setEditAvailability(profile.availability ?? "");
    }
  }, [profile]);

  const toggleItem = (arr: string[], item: string, setter: (v: string[]) => void) => {
    if (arr.includes(item)) {
      setter(arr.filter((x) => x !== item));
    } else if (arr.length < 8) {
      setter([...arr, item]);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await customFetch("/api/students/profile", {
        method: "PUT",
        body: JSON.stringify({
          name: editName.trim(),
          bio: editBio.trim(),
          city: editCity.trim(),
          skills: editSkills,
          preferredSectors: editSectors,
          interests: editInterests,
          availability: editAvailability.trim(),
          school: profile?.school ?? "Philippine School Abu Dhabi",
          gradeLevel: profile?.gradeLevel ?? "Grade 12",
        }),
        headers: { "Content-Type": "application/json" },
      });
      queryClient.invalidateQueries({ queryKey: ["/api/students/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/recommendations"] });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsEditing(false);
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to save profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            await customFetch("/api/auth/logout", { method: "POST" });
          } catch {}
          queryClient.clear();
          signOut();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const completeness = profile?.profileCompleteness ?? 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: tabBarHeight + 24 }}
      >
        {/* Header */}
        <LinearGradient
          colors={["#0A1628", "#1A3050"]}
          style={[styles.profileHeader, { paddingTop: topPad + 16 }]}
        >
          <View style={styles.profileHeaderRow}>
            <View>
              <LinearGradient colors={["#00C896", "#00A87A"]} style={styles.bigAvatar}>
                <Text style={styles.bigAvatarText}>
                  {(profile?.name ?? user?.email ?? "U").charAt(0).toUpperCase()}
                </Text>
              </LinearGradient>
            </View>

            <View style={styles.profileHeaderActions}>
              {isEditing ? (
                <View style={styles.editActions}>
                  <Pressable
                    onPress={() => setIsEditing(false)}
                    style={styles.cancelBtn}
                  >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleSave}
                    disabled={isSaving}
                    style={styles.saveBtn}
                  >
                    {isSaving ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={styles.saveBtnText}>Save</Text>
                    )}
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  onPress={() => setIsEditing(true)}
                  style={styles.editBtn}
                >
                  <Feather name="edit-2" size={14} color="#fff" />
                  <Text style={styles.editBtnText}>Edit</Text>
                </Pressable>
              )}
            </View>
          </View>

          {isEditing ? (
            <TextInput
              style={styles.nameInput}
              value={editName}
              onChangeText={setEditName}
              placeholder="Your name"
              placeholderTextColor="rgba(255,255,255,0.4)"
            />
          ) : (
            <Text style={styles.profileName}>{profile?.name ?? user?.email}</Text>
          )}
          <Text style={styles.profileEmail}>{user?.email}</Text>
          <View style={styles.profileRoleBadge}>
            <Feather name="award" size={12} color="#00C896" />
            <Text style={styles.profileRoleText}>
              {user?.role === "student" ? "PSAD STEM Student" : user?.role}
            </Text>
          </View>

          {isStudent ? (
            <View style={styles.completenessSection}>
              <View style={styles.completenessMeta}>
                <Text style={styles.completenessLabel}>Profile Completeness</Text>
                <Text style={styles.completenessValue}>{completeness}%</Text>
              </View>
              <View style={styles.completenessTrack}>
                <View
                  style={[
                    styles.completenessBar,
                    { width: `${completeness}%` as `${number}%` },
                  ]}
                />
              </View>
            </View>
          ) : null}
        </LinearGradient>

        {isStudent ? (
          <>
            {/* Bio */}
            <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                BIO
              </Text>
              {isEditing ? (
                <TextInput
                  style={[styles.bioInput, { color: theme.text, borderColor: theme.border }]}
                  value={editBio}
                  onChangeText={setEditBio}
                  placeholder="Tell employers about yourself..."
                  placeholderTextColor={theme.textMuted}
                  multiline
                  numberOfLines={3}
                />
              ) : (
                <Text style={[styles.bioText, { color: theme.text }]}>
                  {profile?.bio || "No bio added yet. Tap Edit to add one."}
                </Text>
              )}
            </View>

            {/* Location + Availability */}
            <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                DETAILS
              </Text>
              <View style={styles.detailsGrid}>
                <View style={styles.detailItem}>
                  <Feather name="map-pin" size={14} color="#00C896" />
                  <View>
                    <Text style={[styles.detailLabel, { color: theme.textMuted }]}>City</Text>
                    {isEditing ? (
                      <TextInput
                        style={[styles.detailInput, { color: theme.text, borderColor: theme.border }]}
                        value={editCity}
                        onChangeText={setEditCity}
                        placeholder="e.g. Abu Dhabi"
                        placeholderTextColor={theme.textMuted}
                      />
                    ) : (
                      <Text style={[styles.detailValue, { color: theme.text }]}>
                        {profile?.city ?? "Not set"}
                      </Text>
                    )}
                  </View>
                </View>
                <View style={styles.detailItem}>
                  <Feather name="calendar" size={14} color="#00C896" />
                  <View>
                    <Text style={[styles.detailLabel, { color: theme.textMuted }]}>Availability</Text>
                    {isEditing ? (
                      <TextInput
                        style={[styles.detailInput, { color: theme.text, borderColor: theme.border }]}
                        value={editAvailability}
                        onChangeText={setEditAvailability}
                        placeholder="e.g. Summer 2025"
                        placeholderTextColor={theme.textMuted}
                      />
                    ) : (
                      <Text style={[styles.detailValue, { color: theme.text }]}>
                        {profile?.availability ?? "Not set"}
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            </View>

            {/* Skills */}
            <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                SKILLS {isEditing ? `(${editSkills.length}/8)` : ""}
              </Text>
              <View style={styles.tagsWrap}>
                {isEditing
                  ? SKILL_OPTIONS.map((skill) => (
                      <Pressable
                        key={skill}
                        onPress={() => toggleItem(editSkills, skill, setEditSkills)}
                        style={[
                          styles.tagChip,
                          {
                            backgroundColor: editSkills.includes(skill)
                              ? "#00C896"
                              : theme.surfaceAlt,
                            borderColor: editSkills.includes(skill)
                              ? "#00C896"
                              : theme.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.tagChipText,
                            {
                              color: editSkills.includes(skill)
                                ? "#FFF"
                                : theme.textSecondary,
                            },
                          ]}
                        >
                          {skill}
                        </Text>
                      </Pressable>
                    ))
                  : (profile?.skills ?? []).length > 0
                  ? (profile?.skills ?? []).map((skill) => (
                      <View
                        key={skill}
                        style={[styles.tagChip, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
                      >
                        <Text style={[styles.tagChipText, { color: theme.text }]}>
                          {skill}
                        </Text>
                      </View>
                    ))
                  : (
                      <Text style={[styles.emptyTagText, { color: theme.textMuted }]}>
                        No skills added yet
                      </Text>
                    )}
              </View>
            </View>

            {/* Preferred Sectors */}
            <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                PREFERRED SECTORS {isEditing ? `(${editSectors.length}/5)` : ""}
              </Text>
              <View style={styles.tagsWrap}>
                {isEditing
                  ? SECTOR_OPTIONS.map((sector) => (
                      <Pressable
                        key={sector}
                        onPress={() => toggleItem(editSectors, sector, setEditSectors)}
                        style={[
                          styles.tagChip,
                          {
                            backgroundColor: editSectors.includes(sector)
                              ? "#0A1628"
                              : theme.surfaceAlt,
                            borderColor: editSectors.includes(sector)
                              ? "#0A1628"
                              : theme.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.tagChipText,
                            {
                              color: editSectors.includes(sector)
                                ? "#FFF"
                                : theme.textSecondary,
                            },
                          ]}
                        >
                          {sector}
                        </Text>
                      </Pressable>
                    ))
                  : (profile?.preferredSectors ?? []).length > 0
                  ? (profile?.preferredSectors ?? []).map((s) => (
                      <View
                        key={s}
                        style={[styles.tagChip, { backgroundColor: "rgba(10,22,40,0.08)", borderColor: "#0A1628" }]}
                      >
                        <Text style={[styles.tagChipText, { color: theme.text }]}>
                          {s}
                        </Text>
                      </View>
                    ))
                  : (
                      <Text style={[styles.emptyTagText, { color: theme.textMuted }]}>
                        No sectors selected
                      </Text>
                    )}
              </View>
            </View>

            {/* Interests */}
            <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                INTERESTS {isEditing ? `(${editInterests.length}/5)` : ""}
              </Text>
              <View style={styles.tagsWrap}>
                {isEditing
                  ? INTEREST_OPTIONS.map((interest) => (
                      <Pressable
                        key={interest}
                        onPress={() =>
                          toggleItem(editInterests, interest, setEditInterests)
                        }
                        style={[
                          styles.tagChip,
                          {
                            backgroundColor: editInterests.includes(interest)
                              ? "#4A90D9"
                              : theme.surfaceAlt,
                            borderColor: editInterests.includes(interest)
                              ? "#4A90D9"
                              : theme.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.tagChipText,
                            {
                              color: editInterests.includes(interest)
                                ? "#FFF"
                                : theme.textSecondary,
                            },
                          ]}
                        >
                          {interest}
                        </Text>
                      </Pressable>
                    ))
                  : (profile?.interests ?? []).length > 0
                  ? (profile?.interests ?? []).map((i) => (
                      <View
                        key={i}
                        style={[styles.tagChip, { backgroundColor: "rgba(74,144,217,0.1)", borderColor: "#4A90D9" }]}
                      >
                        <Text style={[styles.tagChipText, { color: theme.text }]}>
                          {i}
                        </Text>
                      </View>
                    ))
                  : (
                      <Text style={[styles.emptyTagText, { color: theme.textMuted }]}>
                        No interests selected
                      </Text>
                    )}
              </View>
            </View>

            {/* Certificates */}
            {certificates && certificates.length > 0 ? (
              <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                  CERTIFICATES
                </Text>
                {certificates.map((cert) => (
                  <View
                    key={cert.id}
                    style={[styles.certCard, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
                  >
                    <LinearGradient
                      colors={["#FFD700", "#FFA726"]}
                      style={styles.certIcon}
                    >
                      <Feather name="award" size={18} color="#FFF" />
                    </LinearGradient>
                    <View style={styles.certMeta}>
                      <Text style={[styles.certTitle, { color: theme.text }]} numberOfLines={1}>
                        {cert.internshipTitle ?? "Internship Certificate"}
                      </Text>
                      <Text style={[styles.certOrg, { color: theme.textSecondary }]}>
                        {cert.organizationName ?? "Organization"}
                      </Text>
                      <Text style={[styles.certDate, { color: theme.textMuted }]}>
                        Issued {new Date(cert.issuedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                      </Text>
                    </View>
                    <Feather name="external-link" size={16} color={theme.textMuted} />
                  </View>
                ))}
              </View>
            ) : null}
          </>
        ) : (
          <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.orgNote, { color: theme.textSecondary }]}>
              You are signed in as an {user?.role} account.
            </Text>
          </View>
        )}

        {/* Sign out */}
        <View style={styles.signOutSection}>
          <Pressable onPress={handleSignOut} style={styles.signOutBtn}>
            <Feather name="log-out" size={16} color="#FF4757" />
            <Text style={styles.signOutText}>Sign Out</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  profileHeader: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  profileHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  bigAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  bigAvatarText: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  profileHeaderActions: { marginTop: 8 },
  editActions: { flexDirection: "row", gap: 8 },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  cancelBtnText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#FFF" },
  saveBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#00C896",
    minWidth: 64,
    alignItems: "center",
  },
  saveBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#FFF" },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  editBtnText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#FFF" },
  profileName: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  nameInput: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#00C896",
    paddingBottom: 4,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.5)",
    marginBottom: 10,
  },
  profileRoleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(0,200,150,0.12)",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "rgba(0,200,150,0.2)",
    marginBottom: 20,
  },
  profileRoleText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "#00C896",
  },
  completenessSection: { marginTop: 4 },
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
  completenessBar: {
    height: 4,
    backgroundColor: "#00C896",
    borderRadius: 2,
  },
  section: {
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    marginBottom: 12,
  },
  bioText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  bioInput: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    minHeight: 80,
    textAlignVertical: "top",
  },
  detailsGrid: { gap: 16 },
  detailItem: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  detailLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginBottom: 2 },
  detailValue: { fontSize: 14, fontFamily: "Inter_500Medium" },
  detailInput: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minWidth: 140,
  },
  tagsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tagChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  tagChipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  emptyTagText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  certCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
  },
  certIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  certMeta: { flex: 1 },
  certTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  certOrg: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 2 },
  certDate: { fontSize: 11, fontFamily: "Inter_400Regular" },
  orgNote: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  signOutSection: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 71, 87, 0.25)",
    backgroundColor: "rgba(255, 71, 87, 0.06)",
  },
  signOutText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: "#FF4757",
  },
});
