import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

export type IncidentType =
  | "vehicle_breakdown"
  | "accident"
  | "traffic_delay"
  | "food_spill";

export interface OrderIncidentModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (incidentType: IncidentType, description: string) => void;
  isPending?: boolean;
}

export default function OrderIncidentModal({
  visible,
  onClose,
  onSubmit,
  isPending = false,
}: OrderIncidentModalProps) {
  const insets = useSafeAreaInsets();
  const [incidentType, setIncidentType] = useState<IncidentType>("vehicle_breakdown");
  const [incidentDesc, setIncidentDesc] = useState("");
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (e) => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleShow = () => {
    setIncidentType("vehicle_breakdown");
    setIncidentDesc("");
    setKeyboardHeight(0);
  };

  const handleClose = () => {
    Keyboard.dismiss();
    setKeyboardHeight(0);
    setIncidentDesc("");
    onClose();
  };

  const handleSubmit = () => {
    if (!incidentDesc.trim()) {
      Alert.alert("Description Required", "Please briefly explain the issue.");
      return;
    }
    Keyboard.dismiss();
    setKeyboardHeight(0);
    onSubmit(incidentType, incidentDesc.trim());
    setIncidentDesc("");
  };

  const bottomPadding = Math.max(insets.bottom, 16) + 12;
  const sheetBottomPadding = keyboardHeight > 0 ? 16 : bottomPadding;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={handleClose}
      onShow={handleShow}
    >
      <View
        style={[
          styles.modalOverlay,
          { paddingBottom: keyboardHeight > 0 ? keyboardHeight : 0 },
        ]}
      >
        {/* Backdrop press to dismiss keyboard or close */}
        <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />

        {/* Modal Bottom Sheet */}
        <View
          style={[
            styles.modalSheet,
            { paddingBottom: sheetBottomPadding },
          ]}
        >
          {/* Top Drag Handle */}
          <View style={styles.dragHandle} />

          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.modalTitleRow}>
              <View style={styles.iconCircle}>
                <Ionicons name="construct" size={20} color="#D97706" />
              </View>
              <Text style={styles.modalTitle}>Report Order Issue</Text>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            bounces={false}
            contentContainerStyle={styles.scrollContent}
          >
            <Text style={styles.modalSub}>
              Inform dispatch and fleet support about breakdown, accident, or delay.
            </Text>

            <Text style={styles.inputLabel}>Incident Type</Text>
            <View style={styles.optionRow}>
              {[
                { id: "vehicle_breakdown", label: "Vehicle Breakdown" },
                { id: "accident", label: "Accident / Injury" },
                { id: "traffic_delay", label: "Heavy Traffic" },
                { id: "food_spill", label: "Food Spilled" },
              ].map((t) => (
                <TouchableOpacity
                  key={t.id}
                  style={[
                    styles.optionChip,
                    incidentType === t.id && styles.optionChipActive,
                  ]}
                  onPress={() => setIncidentType(t.id as IncidentType)}
                >
                  <Text
                    style={[
                      styles.optionChipText,
                      incidentType === t.id && styles.optionChipTextActive,
                    ]}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Details & Notes</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Explain the situation briefly..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={3}
              value={incidentDesc}
              onChangeText={setIncidentDesc}
              returnKeyType="default"
              blurOnSubmit={false}
            />

            <TouchableOpacity
              style={styles.modalActionBtn}
              onPress={handleSubmit}
              disabled={isPending}
              activeOpacity={0.85}
            >
              {isPending ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.modalActionBtnText}>Submit Report</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    maxHeight: "85%",
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 12,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  modalTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FEF3C7",
    justifyContent: "center",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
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
    paddingBottom: 8,
  },
  modalSub: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    marginBottom: 16,
    lineHeight: 18,
  },
  inputLabel: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#374151",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  optionChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  optionChipActive: {
    backgroundColor: "#FEF3C7",
    borderColor: "#F59E0B",
  },
  optionChipText: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: "#4B5563",
  },
  optionChipTextActive: {
    color: "#B45309",
    fontFamily: theme.typography.family.bold,
  },
  modalInput: {
    minHeight: 80,
    maxHeight: 120,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 12,
    textAlignVertical: "top",
    fontSize: 14,
    color: "#111827",
    marginBottom: 16,
  },
  modalActionBtn: {
    backgroundColor: "#D97706",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  modalActionBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
  },
});
