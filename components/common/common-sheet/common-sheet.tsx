import { PanResponder, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Toast from "react-native-toast-message";
import { toastConfig } from "../toast";
import { SheetBackground } from "../sheet-background";
import BottomSheet, { type BottomSheetProps } from "@gorhom/bottom-sheet";
import { forwardRef } from "react";
import { SheetBackdrop } from "../sheet-backdrop";

import { initialWindowMetrics, useSafeAreaInsets } from "react-native-safe-area-context";

interface CommonSheetProps {
  presentation?: "modal" | "inline";
  header?: React.ReactNode;
  footer?: React.ReactNode;
  tall?: boolean;
  modalLayout?: "default" | "compact";
  children?: React.ReactNode;
  onDismiss?: () => void;
  enablePanDownToClose?: boolean;
  snapPoints?: BottomSheetProps['snapPoints'];
  enableDynamicSizing?: boolean;
  hideHandle?: boolean;
}
export const CommonSheet = forwardRef<BottomSheet, CommonSheetProps>(function CommonSheet({ presentation, header, footer, tall, modalLayout, children, onDismiss, enablePanDownToClose = false, snapPoints, enableDynamicSizing, hideHandle = false }, ref) {
  const insets = useSafeAreaInsets();
  const handleGesture = presentation === "modal" && enablePanDownToClose && onDismiss
    ? PanResponder.create({
        onMoveShouldSetPanResponder: (_, { dx, dy }) => dy > 6 && dy > Math.abs(dx),
        onPanResponderRelease: (_, { dy, vy }) => {
          if (dy > 48 || (dy > 12 && vy > 0.8)) onDismiss();
        }
      }).panHandlers
    : undefined;
  // Native presentation keeps the keyboard, focused controls and footer above NativeTabs.
  if (presentation === "modal") {
    const compact = modalLayout === "compact";
    const bottomInset = initialWindowMetrics?.insets.bottom ?? insets.bottom;
    // The final text action already includes space below its label.
    const paddingBottom = compact ? Math.max(22, bottomInset - 14) : Math.max(16, bottomInset);
    return (
      <Modal transparent animationType="fade" onRequestClose={onDismiss} statusBarTranslucent>
        <GestureHandlerRootView style={{flex: 1}}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{flex: 1, paddingTop: insets.top, justifyContent: "flex-end", backgroundColor: "#07111985"}}>
            <Pressable accessible={false} onPress={onDismiss} className="absolute inset-0" />
            <View accessibilityViewIsModal style={{maxHeight: "100%", height: tall ? "98%" : undefined,
              paddingBottom, ...(compact && { borderTopLeftRadius: 18, borderTopRightRadius: 18 })}} className="bg-background rounded-t-3xl overflow-hidden">
              <View {...handleGesture} hitSlop={handleGesture ? { bottom: 12 } : undefined}>
                <View className="self-center rounded-full bg-muted-foreground mt-md mb-card w-16 h-1"
                  style={compact ? { width: 64, height: 4, marginBottom: 28 } : undefined} />
              </View>
              {header}
              <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
                style={{flexGrow: tall ? 1 : 0, flexShrink: 1}} contentContainerStyle={compact ? { paddingHorizontal: 24 } : undefined}
                contentContainerClassName={compact ? undefined : tall ? "px-card py-sm gap-xs" : "px-card py-card gap-md"}>
                {children}
              </ScrollView>
              {footer && <View className="px-card pt-sm gap-sm">{footer}</View>}
            </View>
          </KeyboardAvoidingView>
          {/* The root toast renders behind native modals. */}
          <Toast position="top" topOffset={insets.top + 12} config={toastConfig} />
        </GestureHandlerRootView>
      </Modal>
    );
  }
  return (
    <BottomSheet containerStyle={{ position: 'absolute', zIndex: 100, elevation: 100 }} onClose={onDismiss} topInset={insets.top} ref={ref} index={-1} snapPoints={snapPoints} enableDynamicSizing={enableDynamicSizing} enablePanDownToClose={enablePanDownToClose} handleComponent={hideHandle ? null : undefined} backdropComponent={SheetBackdrop} backgroundComponent={SheetBackground}>
      {children}
    </BottomSheet>
  );
})
