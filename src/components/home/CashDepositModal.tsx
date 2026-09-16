import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

export interface CashDepositModalProps {
  visible: boolean;
  onClose: () => void;
  defaultAmount?: string;
  onSubmit: (amount: number, method: "upi" | "cash_drop" | "bank_transfer", txnRef?: string) => void;
  isPending?: boolean;
}

export default function CashDepositModal({
  visible,
  onClose,
  defaultAmount = "",
  onSubmit,
  isPending = false,
}: CashDepositModalProps) {
  const [depositAmount, setDepositAmount] = useState(defaultAmount);
  const [depositMethod, setDepositMethod] = useState<"upi" | "cash_drop" | "bank_transfer">("upi");
  const [depositTxnRef, setDepositTxnRef] = useState("");

  const handleSubmit = () => {
    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) {
      return;
    }
    onSubmit(amt, depositMethod, depositTxnRef.trim() || undefined);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <View style={styles.modalTitleRow}>
              <Ionicons name="wallet" size={20} color="#059669" />
              <Text style={styles.modalTitle}>Deposit COD Cash</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={22} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <Text style={styles.modalSub}>
            Submit cash handover proof via UPI or Hub Cash Drop to reset your COD limit.
          </Text>

          <Text style={styles.inputLabel}>Amount (₹)</Text>
          <TextInput
            style={styles.modalInput}
            keyboardType="numeric"
            placeholder="e.g. 1200"
            value={depositAmount}
            onChangeText={setDepositAmount}
          />

          <Text style={styles.inputLabel}>Payment Method</Text>
          <View style={styles.optionRow}>
            {[
              { id: "upi", label: "UPI Handover" },
              { id: "cash_drop", label: "Hub Drop" },
              { id: "bank_transfer", label: "Bank Transfer" },
            ].map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[
                  styles.optionChip,
                  depositMethod === m.id && styles.optionChipActive,
                ]}
                onPress={() => setDepositMethod(m.id as any)}
              >
                <Text
                  style={[
                    styles.optionChipText,
                    depositMethod === m.id && styles.optionChipTextActive,
                  ]}
                >
                  {m.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.inputLabel}>Transaction / Receipt Reference (Optional)</Text>
          <TextInput
            style={styles.modalInput}
            placeholder="UPI Ref ID or Cash Receipt No."
            value={depositTxnRef}
            onChangeText={setDepositTxnRef}
          />

          <TouchableOpacity
            style={[styles.modalActionBtn, { backgroundColor: "#059669" }]}
            onPress={handleSubmit}
            disabled={isPending}
            activeOpacity={0.85}
          >
            {isPending ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.modalActionBtnText}>Submit Deposit Handover</Text>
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
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  modalInput: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: theme.typography.family.medium,
    color: "#111827",
    marginBottom: 14,
  },
  optionRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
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
    backgroundColor: "#DCFCE7",
    borderColor: "#10B981",
  },
  optionChipText: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: "#4B5563",
  },
  optionChipTextActive: {
    color: "#166534",
    fontFamily: theme.typography.family.bold,
  },
  modalActionBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 4,
  },
  modalActionBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
  },
});
