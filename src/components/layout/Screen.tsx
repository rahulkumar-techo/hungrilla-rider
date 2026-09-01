import { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControlProps,
  ScrollView,
  ScrollViewProps,
  StyleProp,
  View,
  ViewStyle,
} from "react-native";
import { Edge, SafeAreaView } from "react-native-safe-area-context";
import { theme } from "@/themes";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  keyboard?: boolean;
  safeArea?: Edge[];
  backgroundColor?: string;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  scrollProps?: ScrollViewProps;
  stickyHeaderIndices?: number[];
  horizontalPadding?: number | boolean;
  trackTabBarOnScroll?: boolean;
  overlay?: ReactNode;
  refreshControl?: React.ReactElement<RefreshControlProps>;
};

export default function Screen({
  children,
  scroll = false,
  keyboard = true,
  safeArea = ["top"],
  backgroundColor = theme.colors.background.primary,
  style,
  contentContainerStyle,
  stickyHeaderIndices,
  scrollProps,
  horizontalPadding,
  overlay,
  refreshControl,
}: ScreenProps) {
  const Container =
    scroll && keyboard
      ? KeyboardAwareScrollView
      : scroll
        ? ScrollView
        : View;

  const padding =
    typeof horizontalPadding === "number"
      ? horizontalPadding
      : horizontalPadding === false
        ? 0
        : theme.layout.screenPadding;

  const containerStyle: StyleProp<ViewStyle> = [
    { paddingHorizontal: padding },
    scroll ? { flexGrow: 1 } : { flex: 1 },
    contentContainerStyle,
  ];

  const scrollSpecificProps = scroll
    ? {
        keyboardShouldPersistTaps: "handled" as const,
        showsVerticalScrollIndicator: false,
        stickyHeaderIndices,
        scrollEventThrottle: 16,
        refreshControl,
        ...scrollProps,
      }
    : {};

  const content = (
    <Container
      style={!scroll ? containerStyle : undefined}
      contentContainerStyle={scroll ? containerStyle : undefined}
      {...scrollSpecificProps}
    >
      {children}
    </Container>
  );

  const wrappedContent =
    keyboard && !scroll ? (
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {content}
      </KeyboardAvoidingView>
    ) : (
      content
    );

  return (
    <SafeAreaView edges={safeArea} style={[{ flex: 1, backgroundColor }, style]}>
      {wrappedContent}
      {overlay}
    </SafeAreaView>
  );
}
