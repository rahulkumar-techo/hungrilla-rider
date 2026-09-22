import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);

  const [depositAmount, setDepositAmount] = useState(defaultAmount);
  const [depositMethod, setDepositMethod] = useState<"upi" | "cash_drop" | "bank_transfer">("upi");
  const [depositTxnRef, setDepositTxnRef] = useState("");

  const translateY = useSharedValue(600);
  const backdropOpacity = useSharedValue(0);

  // Smooth UI-thread keyboard tracking
  const { height: keyboardHeight } = useReanimatedKeyboardAnimation();

  useEffect(() => {
    if (visible) {
      setMounted(true);
      setDepositAmount(defaultAmount);
      translateY.value = 600;
      backdropOpacity.value = 0;

      translateY.value = withSpring(0, {
        damping: 22,
        stiffness: 220,
        mass: 0.8,
      });
      backdropOpacity.value = withTiming(1, { duration: 200 });
    } else if (mounted) {
      Keyboard.dismiss();
      backdropOpacity.value = withTiming(0, { duration: 160 });
      translateY.value = withTiming(600, { duration: 180 }, (finished) => {
        if (finished) {
          runOnJS(setMounted)(false);
        }
      });
    }
  }, [visible, defaultAmount]);

  const handleClose = () => {
    Keyboard.dismiss();
    backdropOpacity.value = withTiming(0, { duration: 160 });
    translateY.value = withTiming(600, { duration: 180 }, (finished) => {
      if (finished) {
        runOnJS(setMounted)(false);
        runOnJS(onClose)();
      }
    });
  };

  const handleSubmit = () => {
    Keyboard.dismiss();
    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) {
      return;
    }
    onSubmit(amt, depositMethod, depositTxnRef.trim() || undefined);
  };

  const animatedBackdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const animatedSheetStyle = useAnimatedStyle(() => {
    // keyboardHeight.value is 0 when closed, negative (e.g. -280) when open
    return {
      transform: [
        {
          translateY: translateY.value + keyboardHeight.value,
        },
      ],
    };
  });

  if (!mounted) {
    return null;
  }

  const bottomPadding = Math.max(insets.bottom, 16) + 12;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.modalOverlay}>
          {/* Animated Dim Backdrop */}
          <Animated.View style={[styles.backdrop, animatedBackdropStyle]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
          </Animated.View>

          {/* Animated Bottom Sheet */}
          <Animated.View style={[styles.modalSheet, animatedSheetStyle]}>
            {/* Top Drag Indicator */}
            <View style={styles.dragHandle} />

            {/* Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <View style={styles.iconCircle}>
                  <Ionicons name="wallet" size={20} color="#059669" />
                </View>
                <Text style={styles.modalTitle}>Deposit COD Cash</Text>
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
              bounces={false}
              contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
            >
              <Text style={styles.modalSub}>
                Submit cash handover proof via UPI or Hub Cash Drop to reset your COD limit.
              </Text>

              <Text style={styles.inputLabel}>Amount (₹)</Text>
              <TextInput
                style={styles.modalInput}
                keyboardType="numeric"
                placeholder="e.g. 1200"
                placeholderTextColor="#9CA3AF"
                value={depositAmount}
                onChangeText={setDepositAmount}
                returnKeyType="next"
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
                placeholderTextColor="#9CA3AF"
                value={depositTxnRef}
                onChangeText={setDepositTxnRef}
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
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
            </ScrollView>
          </Animated.View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
  },
  modalSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxHeight: "85%",
    ...theme.shadow.lg,
  },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E5E7EB",
    alignSelf: "center",
    marginBottom: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#ECFDF5",
    justifyContent: "center",
    alignItems: "center",
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  scrollContent: {
    paddingTop: 4,
  },
  modalSub: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    marginBottom: 14,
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
    paddingVertical: 12,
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
    marginBottom: 4,
  },
  modalActionBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
  },
});
