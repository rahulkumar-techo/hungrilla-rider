import React from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { GoalTier } from "@/api/rider-api.type";
import { theme } from "@/themes";
import GoalSummaryHeader from "./GoalSummaryHeader";
import GoalTierItem from "./GoalTierItem";

export interface GoalTiersModalProps {
  visible: boolean;
  onClose: () => void;
  completedTrips: number;
  currentTierBonus?: number;
  nextTierTarget?: number;
  nextTierBonus?: number;
  allTiers?: GoalTier[];
  isGoalAchieved?: boolean;
  expiresAt?: string;
  date?: string;
}

export default function GoalTiersModal({
  visible,
  onClose,
  completedTrips,
  currentTierBonus = 0,
  nextTierTarget = 10,
  nextTierBonus = 100,
  allTiers = [],
  date,
}: GoalTiersModalProps) {
  // Sort tiers ascending by target
  const sortedTiers = [...allTiers].sort((a, b) => a.target - b.target);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.headerLeft}>
              <View style={styles.headerIconContainer}>
                <Ionicons name="trophy" size={20} color="#FF6B00" />
              </View>
              <View>
                <Text style={styles.modalTitle}>Daily Incentive Goals</Text>
                <Text style={styles.modalSub}>
                  {date ? `Goals for ${date}` : "Complete trips to unlock guaranteed cash bonuses"}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={22} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Summary Highlight Card */}
            <GoalSummaryHeader
              completedTrips={completedTrips}
              currentTierBonus={currentTierBonus}
              nextTierBonus={nextTierBonus}
              nextTierTarget={nextTierTarget}
            />

            {/* Section Title */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Milestone Tiers</Text>
              <Text style={styles.sectionSubtitle}>
                Bonuses auto-credit to your earnings upon reaching target
              </Text>
            </View>

            {/* Tiers List */}
            {sortedTiers.length === 0 ? (
              <View style={styles.emptyTiers}>
                <Ionicons name="gift-outline" size={36} color="#9CA3AF" />
                <Text style={styles.emptyTiersText}>
                  Complete 10 trips to unlock ₹100 bonus today.
                </Text>
              </View>
            ) : (
              sortedTiers.map((tier, index) => {
                const isReached = completedTrips >= tier.target;
                const isNext = !isReached && (index === 0 || completedTrips >= sortedTiers[index - 1].target);

                return (
                  <GoalTierItem
                    key={`${tier.target}-${tier.bonus}`}
                    tier={tier}
                    index={index}
                    completedTrips={completedTrips}
                    isReached={isReached}
                    isNext={isNext}
                  />
                );
              })
            )}

            {/* Rules Note */}
            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={18} color="#6B7280" />
              <Text style={styles.infoBoxText}>
                Goals reset daily at 11:59 PM. Make sure all orders are delivered and marked complete within today to qualify.
              </Text>
            </View>
          </ScrollView>

          {/* Footer Action Button */}
          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.closeActionBtn}
              onPress={onClose}
              activeOpacity={0.85}
            >
              <Text style={styles.closeActionBtnText}>Got It</Text>
            </TouchableOpacity>
          </View>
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
    maxHeight: "85%",
    paddingBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 20,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },
  headerIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#FFF5ED",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  modalTitle: {
    fontSize: 17,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  modalSub: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    marginTop: 2,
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: "#1F2937",
  },
  sectionSubtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    marginTop: 2,
  },
  emptyTiers: {
    alignItems: "center",
    paddingVertical: 24,
  },
  emptyTiersText: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 8,
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    padding: 12,
    marginTop: 6,
    marginBottom: 8,
    gap: 8,
  },
  infoBoxText: {
    flex: 1,
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    lineHeight: 16,
  },
  modalFooter: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  closeActionBtn: {
    backgroundColor: "#FF6B00",
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },
  closeActionBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
  },
});
