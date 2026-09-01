import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

export interface TimelineStep {
  title: string;
  time?: string;
}

interface ActiveOrderTimelineCardProps {
  steps: TimelineStep[];
  currentStepIndex: number;
}

export default function ActiveOrderTimelineCard({
  steps,
  currentStepIndex,
}: ActiveOrderTimelineCardProps) {
  return (
    <View style={styles.timelineCard}>
      <Text style={styles.timelineTitle}>Delivery Progress</Text>

      <View style={styles.timelineList}>
        {steps.map((step, index) => {
          const isCompleted = index < currentStepIndex;
          const isCurrent = index === currentStepIndex;
          const isLast = index === steps.length - 1;

          return (
            <View key={step.title} style={styles.stepItem}>
              <View style={styles.stepIndicatorCol}>
                <View
                  style={[
                    styles.timelineCircle,
                    isCompleted && styles.circleCompleted,
                    isCurrent && styles.circleCurrent,
                    !isCompleted && !isCurrent && styles.circlePending,
                  ]}
                >
                  {isCompleted ? (
                    <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                  ) : isCurrent ? (
                    <View style={styles.innerDot} />
                  ) : null}
                </View>

                {!isLast && (
                  <View
                    style={[
                      styles.timelineLine,
                      isCompleted && styles.lineCompleted,
                    ]}
                  />
                )}
              </View>

              <View style={styles.stepTextRow}>
                <Text
                  style={[
                    styles.stepName,
                    isCurrent && styles.stepNameCurrent,
                    isCompleted && styles.stepNameCompleted,
                  ]}
                >
                  {step.title}
                </Text>
                {step.time ? (
                  <Text style={styles.stepTime}>{step.time}</Text>
                ) : null}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  timelineCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
  },
  timelineTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginBottom: 14,
  },
  timelineList: {
    gap: 0,
  },
  stepItem: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  stepIndicatorCol: {
    alignItems: "center",
    width: 24,
  },
  timelineCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  circleCompleted: {
    backgroundColor: "#10B981",
  },
  circleCurrent: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#10B981",
  },
  innerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
  },
  circlePending: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#E5E7EB",
  },
  timelineLine: {
    width: 2,
    height: 30,
    backgroundColor: "#E5E7EB",
    marginVertical: 2,
  },
  lineCompleted: {
    backgroundColor: "#10B981",
  },
  stepTextRow: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginLeft: 12,
    paddingTop: 1,
  },
  stepName: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: "#9CA3AF",
  },
  stepNameCurrent: {
    fontFamily: theme.typography.family.bold,
    color: "#10B981",
  },
  stepNameCompleted: {
    fontFamily: theme.typography.family.medium,
    color: "#111827",
  },
  stepTime: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
  },
});
