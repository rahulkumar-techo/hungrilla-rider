import Ionicons from "@react-native-vector-icons/ionicons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import Card from "./Card";
import { theme } from "@/themes";

export interface ProfileCardProps {
  avatar: string;
  name: string;
  email: string;
  phone?: string;
  verified?: boolean;
  onPress?: () => void;
  onEdit?: () => void;
}

export default function ProfileCard({
  avatar,
  name,
  email,
  phone,
  verified = false,
  onPress,
  onEdit,
}: ProfileCardProps) {
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.container}>
        <Image
          source={{ uri: avatar }}
          style={styles.avatar}
        />

        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.nameRow}>
              <Text
                numberOfLines={1}
                style={styles.name}
              >
                {name}
              </Text>

              {verified && (
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color={theme.colors.info[500]}
                  style={styles.verified}
                />
              )}
            </View>

            <Pressable
              hitSlop={8}
              onPress={onEdit}
            >
              <Ionicons
                name="create-outline"
                size={20}
                color={theme.colors.text.secondary}
              />
            </Pressable>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="mail-outline"
              size={16}
              color={theme.colors.text.tertiary}
            />

            <Text
              numberOfLines={1}
              style={styles.info}
            >
              {email}
            </Text>
          </View>

          {phone && (
            <View style={styles.infoRow}>
              <Ionicons
                name="call-outline"
                size={16}
                color={theme.colors.text.tertiary}
              />

              <Text style={styles.info}>
                {phone}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing[4],
  },

  container: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 72,
    height: 72,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.disabled,
  },

  content: {
    flex: 1,
    marginLeft: theme.spacing[4],
  },

  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },

  nameRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginRight: theme.spacing[2],
  },

  name: {
    flex: 1,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },

  verified: {
    marginLeft: theme.spacing[1],
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: theme.spacing[2],
  },

    info: {
        flex: 1,
        marginLeft: theme.spacing[2],
        fontFamily: theme.typography.family.regular,
        fontSize: theme.typography.size.sm,
        color: theme.colors.text.secondary,
    },
});