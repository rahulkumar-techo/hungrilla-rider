import { Pressable, StyleSheet, Text } from "react-native";
import { theme } from "@/themes";

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

export default function Chip({
  label,
  selected = false,
  onPress,
}: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.container,
        selected && styles.selected,
      ]}
    >
      <Text
        style={[
          styles.text,
          selected && styles.selectedText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 42,
    paddingHorizontal: theme.spacing[4],
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    justifyContent: "center",
    alignItems: "center",
  },

  selected: {
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.primary[500],
  },

  text: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },

  selectedText: {
    color: theme.colors.white,
  },
});