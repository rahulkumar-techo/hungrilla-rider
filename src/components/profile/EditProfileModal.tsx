import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { useUpdateRiderProfile } from "@/hooks/rider";
import ProfileInputField from "./ProfileInputField";

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
  userId: string;
  initialName?: string;
  initialPhone?: string;
  initialProfileImage?: string;
  onSuccess?: () => void;
}

const DEFAULT_AVATAR = "https://cdn-icons-png.flaticon.com/512/6858/6858504.png";

export default function EditProfileModal({
  visible,
  onClose,
  userId,
  initialName = "",
  initialPhone = "",
  initialProfileImage = "",
  onSuccess,
}: EditProfileModalProps) {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [profileImage, setProfileImage] = useState(initialProfileImage);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const updateProfileMutation = useUpdateRiderProfile();

  useEffect(() => {
    if (visible) {
      setName(initialName);
      setPhone(initialPhone);
      setProfileImage(initialProfileImage);
      setImageLoadError(false);
      setErrorMessage(null);
    }
  }, [visible, initialName, initialPhone, initialProfileImage]);

  const handleSave = async () => {
    if (!userId) {
      setErrorMessage("User session expired. Please re-login.");
      return;
    }
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedImage = profileImage.trim();

    if (!trimmedName && !trimmedPhone && !trimmedImage) {
      setErrorMessage("Please enter at least one field to update.");
      return;
    }
    setErrorMessage(null);

    try {
      await updateProfileMutation.mutateAsync({
        id: userId,
        payload: {
          name: trimmedName || undefined,
          phone: trimmedPhone || undefined,
          profileImage: trimmedImage || undefined,
        },
      });
      onSuccess?.();
      onClose();
    } catch (err: any) {
      setErrorMessage(
        err?.response?.data?.message || err?.message || "Failed to update profile."
      );
    }
  };

  const previewUri =
    profileImage.trim().length > 5 && !imageLoadError
      ? profileImage.trim()
      : DEFAULT_AVATAR;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.modalBackdrop}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.title}>Edit Profile Details</Text>
              <Text style={styles.subtitle}>Update name, phone, or direct profile image URL</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={20} color={theme.colors.text.secondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {/* Live Avatar Preview */}
            <View style={styles.avatarSection}>
              <Image
                source={{ uri: previewUri }}
                style={styles.avatarPreview}
                onError={() => setImageLoadError(true)}
              />
              <Text style={styles.avatarHint}>Live Profile Image Preview</Text>
            </View>

            {/* Profile Image URL Input */}
            <ProfileInputField
              label="Profile Image URL"
              placeholder="https://example.com/images/john.jpg"
              value={profileImage}
              onChangeText={(text) => {
                setProfileImage(text);
                setImageLoadError(false);
                if (errorMessage) setErrorMessage(null);
              }}
              iconName="link-outline"
              keyboardType="url"
              hint="Direct HTTPS URL to your profile photo (PNG / JPG)"
              disabled={updateProfileMutation.isPending}
              onClear={() => setProfileImage("")}
            />

            {/* Full Name Input */}
            <ProfileInputField
              label="Full Name"
              placeholder="e.g. John Driver"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (errorMessage) setErrorMessage(null);
              }}
              iconName="person-outline"
              disabled={updateProfileMutation.isPending}
            />

            {/* Phone Number Input */}
            <ProfileInputField
              label="Phone Number"
              placeholder="+919876543210"
              value={phone}
              onChangeText={(text) => {
                setPhone(text);
                if (errorMessage) setErrorMessage(null);
              }}
              iconName="call-outline"
              keyboardType="phone-pad"
              disabled={updateProfileMutation.isPending}
            />

            {/* Error Notice */}
            {errorMessage && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color="#DC2626" />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            {/* Actions */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={onClose}
                disabled={updateProfileMutation.isPending}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.saveBtn, updateProfileMutation.isPending && { opacity: 0.6 }]}
                onPress={handleSave}
                disabled={updateProfileMutation.isPending}
              >
                {updateProfileMutation.isPending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="checkmark-sharp" size={18} color="#FFFFFF" />
                    <Text style={styles.saveBtnText}>Save Changes</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  modalCard: {
    width: "100%",
    maxHeight: "88%",
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 20,
    ...theme.shadow.lg,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    gap: 12,
    paddingBottom: 4,
  },
  avatarSection: {
    alignItems: "center",
    gap: 4,
    marginBottom: 2,
  },
  avatarPreview: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: "#F3F4F6",
    borderWidth: 2,
    borderColor: theme.colors.primary[500],
  },
  avatarHint: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.tertiary,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FEF2F2",
    padding: 10,
    borderRadius: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#DC2626",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  cancelBtnText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.secondary,
  },
  saveBtn: {
    flex: 1.4,
    flexDirection: "row",
    height: 44,
    borderRadius: 12,
    backgroundColor: theme.colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    ...theme.shadow.sm,
  },
  saveBtnText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
});
