import React, { forwardRef, useCallback, useImperativeHandle, useMemo, useRef } from "react";
import { StyleSheet } from "react-native";
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";

import { DeliveredOrder } from "../api/rider-api.type";
import {
  DeliveredSheetAudit,
  DeliveredSheetBilling,
  DeliveredSheetCustomer,
  DeliveredSheetHeader,
  DeliveredSheetHero,
  DeliveredSheetItems,
} from "./delivered-sheet";

export interface DeliveredOrderDetailsBottomSheetRef {
  present: (order: DeliveredOrder) => void;
  dismiss: () => void;
}

interface Props {
  onDismiss?: () => void;
}

const DeliveredOrderDetailsBottomSheet = forwardRef<DeliveredOrderDetailsBottomSheetRef, Props>(
  function DeliveredOrderDetailsBottomSheet({ onDismiss }, ref) {
    const sheetRef = useRef<BottomSheetModal>(null);
    const [order, setOrder] = React.useState<DeliveredOrder | null>(null);
    const snapPoints = useMemo(() => ["85%"], []);

    const present = useCallback((selectedOrder: DeliveredOrder) => {
      setOrder(selectedOrder);
      sheetRef.current?.present();
    }, []);

    const dismiss = useCallback(() => {
      sheetRef.current?.dismiss();
      setOrder(null);
    }, []);

    useImperativeHandle(ref, () => ({ present, dismiss }), [present, dismiss]);

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.45}
          pressBehavior="close"
        />
      ),
      []
    );

    const isCOD = order?.paymentMethod?.toLowerCase() === "cod";
    const riderEarning = order?.riderFee ?? order?.deliveryCharge ?? 0;
    const deliveredAt =
      order?.deliveryVerificationVerifiedAt ||
      order?.updatedAt ||
      order?.createdAt;

    return (
      <BottomSheetModal
        ref={sheetRef}
        index={0}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        onDismiss={onDismiss}
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.dragIndicator}
        enablePanDownToClose
      >
        {order ? (
          <BottomSheetScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <DeliveredSheetHeader
              orderId={order.id}
              createdAt={order.createdAt}
              onDismiss={dismiss}
            />

            <DeliveredSheetHero
              riderEarning={riderEarning}
              isCOD={isCOD}
            />

            <DeliveredSheetCustomer
              customerName={order.customerName}
              customerPhone={order.customerPhone}
              deliveryAddress={order.deliveryAddress}
              pinCode={order.pinCode}
            />

            <DeliveredSheetItems items={order.items} />

            <DeliveredSheetBilling
              subtotal={order.subtotal}
              deliveryCharge={order.deliveryCharge}
              discountAmount={order.discountAmount}
              couponCode={order.couponCode}
              totalAmount={order.totalAmount}
            />

            <DeliveredSheetAudit
              deliveredAt={deliveredAt}
              deliveryVerificationCode={order.deliveryVerificationCode}
              deliveryPartnerName={order.deliveryPartnerName}
            />
          </BottomSheetScrollView>
        ) : null}
      </BottomSheetModal>
    );
  }
);

export default DeliveredOrderDetailsBottomSheet;

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: "#F9FAFB",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  dragIndicator: {
    backgroundColor: "#D1D5DB",
    width: 48,
    height: 5,
    borderRadius: 3,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 40,
    gap: 14,
  },
});
