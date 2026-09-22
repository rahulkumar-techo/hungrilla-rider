import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

function ProfileRoleCard() {
  return (
    <View style={styles.roleCard}>
      <View style={styles.roleIconBox}>
        <Ionicons
          name="shield-checkmark"
          size={22}
          color={theme.colors.primary[500]}
        />
      </View>
      <View style={styles.roleInfo}>
        <Text style={styles.roleTitle}>Verified Delivery Partner</Text>
        <Text style={styles.roleSub}>Hungrilla Express Fleet</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  roleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.surface.primary,
    marginHorizontal: theme.layout.screenPadding,
    marginTop: theme.spacing[3],
    marginBottom: theme.spacing[2],
    padding: theme.spacing[3],
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    gap: 12,
  },
  roleIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
  },
  roleInfo: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  roleSub: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
});

export default React.memo(ProfileRoleCard);
