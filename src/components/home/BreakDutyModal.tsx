import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "@/themes";

export interface BreakDutyModalProps {
  visible: boolean;
  onClose: () => void;
  onStartBreak: (duration: number, reason: "tea" | "lunch" | "rest") => void;
  isPending?: boolean;
}

export default function BreakDutyModal({
  visible,
  onClose,
  onStartBreak,
  isPending = false,
}: BreakDutyModalProps) {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 16);
  const [breakDuration, setBreakDuration] = useState<number>(15);
  const [breakReason, setBreakReason] = useState<"tea" | "lunch" | "rest">("tea");

  const handleStart = () => {
    onStartBreak(breakDuration, breakReason);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.modalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.modalSheet, { paddingBottom: bottomPadding + 12 }]}>
          <View style={styles.modalHeader}>
            <View style={styles.modalTitleRow}>
              <Ionicons name="cafe" size={20} color="#D97706" />
              <Text style={styles.modalTitle}>Take a Break</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={22} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <Text style={styles.modalSub}>
            Pause incoming delivery broadcasts while you rest or have food.
          </Text>

          {/* Duration Options */}
          <Text style={styles.inputLabel}>Break Duration</Text>
          <View style={styles.optionRow}>
            {[15, 30, 45].map((mins) => (
              <TouchableOpacity
                key={mins}
                style={[
                  styles.optionChip,
                  breakDuration === mins && styles.optionChipActive,
                ]}
                onPress={() => setBreakDuration(mins)}
              >
                <Text
                  style={[
                    styles.optionChipText,
                    breakDuration === mins && styles.optionChipTextActive,
                  ]}
                >
                  {mins} Mins
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Reason Options */}
          <Text style={styles.inputLabel}>Reason</Text>
          <View style={styles.optionRow}>
            {[
              { id: "tea", label: "Tea / Coffee" },
              { id: "lunch", label: "Lunch / Meal" },
              { id: "rest", label: "Rest / Fuel" },
            ].map((r) => (
              <TouchableOpacity
                key={r.id}
                style={[
                  styles.optionChip,
                  breakReason === r.id && styles.optionChipActive,
                ]}
                onPress={() => setBreakReason(r.id as any)}
              >
                <Text
                  style={[
                    styles.optionChipText,
                    breakReason === r.id && styles.optionChipTextActive,
                  ]}
                >
                  {r.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.modalActionBtn, { backgroundColor: "#D97706" }]}
            onPress={handleStart}
            disabled={isPending}
            activeOpacity={0.85}
          >
            {isPending ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.modalActionBtnText}>Start Break</Text>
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
    gap: 8,
    marginBottom: 16,
  },
  optionChip: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  optionChipActive: {
    backgroundColor: "#FEF3C7",
    borderColor: "#F59E0B",
  },
  optionChipText: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: "#4B5563",
  },
  optionChipTextActive: {
    color: "#B45309",
    fontFamily: theme.typography.family.bold,
  },
  modalActionBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 8,
  },
  modalActionBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
  },
});
