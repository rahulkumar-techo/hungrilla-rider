import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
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
  const [incidentType, setIncidentType] = useState<IncidentType>("vehicle_breakdown");
  const [incidentDesc, setIncidentDesc] = useState("");

  const handleSubmit = () => {
    if (!incidentDesc.trim()) {
      Alert.alert("Description Required", "Please briefly explain the issue.");
      return;
    }
    onSubmit(incidentType, incidentDesc.trim());
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <View style={styles.modalTitleRow}>
              <Ionicons name="construct" size={20} color="#D97706" />
              <Text style={styles.modalTitle}>Report Order Issue</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={22} color="#6B7280" />
            </TouchableOpacity>
          </View>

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
            multiline
            value={incidentDesc}
            onChangeText={setIncidentDesc}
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
    padding: 20,
    paddingBottom: 32,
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
  modalTitle: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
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
    height: 80,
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
