import Ionicons from "@react-native-vector-icons/ionicons";
import { memo } from "react";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { theme } from "@/themes";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

interface ScreenHeaderProps {
  title: string;
  onBack?: () => void;
  rightIcon?: IoniconName;
  onRightPress?: () => void;
}

function ScreenHeader({
  title,
  onBack,
  rightIcon,
  onRightPress,
}: ScreenHeaderProps) {
  const router = useRouter();

  const handleBack = onBack ?? (() => router.back());

  return (
    <View style={styles.container}>
      <Pressable
        onPress={handleBack}
        hitSlop={8}
        style={styles.iconButton}
      >
        <Ionicons
          name="arrow-back"
          size={24}
          color={theme.colors.text.primary}
        />
      </Pressable>

      <Text numberOfLines={1} style={styles.title}>
        {title}
      </Text>

      {rightIcon ? (
        <Pressable
          onPress={onRightPress}
          hitSlop={8}
          style={styles.iconButton}
        >
          <Ionicons
            name={rightIcon}
            size={24}
            color={theme.colors.text.primary}
          />
        </Pressable>
      ) : (
        <View style={styles.iconButton} />
      )}
    </View>
  );
}

export default memo(ScreenHeader);

const styles = StyleSheet.create({
  container: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: theme.spacing[4],
    backgroundColor: theme.colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },

  iconButton: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.full,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    flex: 1,
    marginHorizontal: theme.spacing[2],
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },
});