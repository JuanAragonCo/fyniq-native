import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from "react-native";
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
  children?: React.ReactNode;
  onDismiss?: () => void;
  enablePanDownToClose?: boolean;
  snapPoints?: BottomSheetProps['snapPoints'];
  enableDynamicSizing?: boolean;
  hideHandle?: boolean;
}
export const CommonSheet = forwardRef<BottomSheet, CommonSheetProps>(function CommonSheet({ presentation, header, footer, tall, children, onDismiss, enablePanDownToClose = false, snapPoints, enableDynamicSizing, hideHandle = false }, ref) {
  const insets = useSafeAreaInsets();
  // Native presentation keeps the keyboard, focused controls and footer above NativeTabs.
  if (presentation === "modal") {
    return (
      <Modal transparent animationType="fade" onRequestClose={onDismiss} statusBarTranslucent>
        <GestureHandlerRootView style={{flex: 1}}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{flex: 1, paddingTop: insets.top, justifyContent: "flex-end", backgroundColor: "#07111985"}}>
            <Pressable accessible={false} onPress={onDismiss} className="absolute inset-0" />
            <View accessibilityViewIsModal style={{maxHeight: "100%", height: tall ? "98%" : undefined,
              paddingBottom: Math.max(16, initialWindowMetrics?.insets.bottom ?? insets.bottom)}} className="bg-background rounded-t-3xl overflow-hidden">
              <View className="self-center rounded-full bg-muted-foreground mt-md mb-card w-16 h-1" />
              {header}
              <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
                style={{flexGrow: tall ? 1 : 0, flexShrink: 1}} contentContainerClassName={tall ? "px-card py-sm gap-xs" : "px-card py-card gap-md"}>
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
