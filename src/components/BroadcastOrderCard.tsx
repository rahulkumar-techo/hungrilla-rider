import { StyleSheet, Text, View, TouchableOpacity, Vibration } from 'react-native'
import React, { useEffect, useState } from 'react'
import soundService from '@/services/sound.service';

import { theme } from '@/themes';

const VIBRATION_PATTERN = [500, 500];

interface BroadcastOrderCardProps {
  data: any;
  onAccept?: (orderId: string) => void;
  onDecline?: (orderId: string) => void;
  onExpire?: (orderId: string) => void;
  isHighlighted?: boolean;
}

const BroadcastOrderCard = ({ data, onAccept, onDecline, onExpire, isHighlighted }: BroadcastOrderCardProps) => {
  const order = data?.order || data;
  const orderId = order?.id || data?.orderId || data?.id;
  const expiresAt = data?.expiresAt || order?.broadcastExpiresAt || Date.now() + 30000;
  const radiusKm = data?.radiusKm ?? order?.broadcastRadiusKm ?? order?.offerDistanceKm ?? 5;

  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.floor((expiresAt - Date.now()) / 1000))
  );

  useEffect(() => {
    soundService.playLoop("alert");
    Vibration.vibrate(VIBRATION_PATTERN, true);

    return () => {
      soundService.stop("alert");
      Vibration.cancel();
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        soundService.stop("alert");
        Vibration.cancel();
        if (orderId) {
          if (onExpire) {
            onExpire(orderId);
          } else {
            onDecline?.(orderId);
          }
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, onDecline, onExpire, orderId]);

  const handleDeclinePress = () => {
    soundService.stop("alert");
    Vibration.cancel();
    if (orderId) {
      onDecline?.(orderId);
    }
  };

  const handleAcceptPress = () => {
    soundService.stop("alert");
    Vibration.cancel();
    if (orderId) {
      onAccept?.(orderId);
    }
  };

  const progress = Math.max(0, Math.min(1, secondsLeft / 30))

  return (
    <View style={[styles.card, isHighlighted && styles.highlightedCard]}>
      <View style={styles.headerRow}>
        <Text style={styles.orderId}>{orderId || "Order"}</Text>
        <View style={styles.timerBadge}>
          <Text style={styles.timerText}>{secondsLeft}s</Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Distance</Text>
        <Text style={styles.value}>
          {order?.offerDistanceKm ?? order?.broadcastRadiusKm ?? radiusKm ?? 0} km
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Delivery to</Text>
        <Text style={styles.value} numberOfLines={1}>
          {order?.deliveryAddress || "Customer address"} {order?.pinCode ? `· ${order.pinCode}` : ""}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Amount</Text>
        <Text style={styles.value}>
          ₹{order?.totalAmount ?? 0} · {(order?.paymentMethod || "ONLINE").toUpperCase()}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Offer radius</Text>
        <Text style={styles.value}>{radiusKm ?? order?.broadcastRadiusKm ?? 5} km</Text>
      </View>


      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[styles.button, styles.declineButton]}
          onPress={handleDeclinePress}
        >
          <Text style={styles.declineText}>Decline</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.acceptButton]}
          onPress={handleAcceptPress}
          disabled={secondsLeft <= 0}
        >
          <Text style={styles.acceptText}>Accept</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

export default BroadcastOrderCard

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  highlightedCard: {
    borderColor: theme.colors.primary[500],
    borderWidth: 2,
    backgroundColor: '#F0FDF4',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderId: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111',
  },
  timerBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  timerText: {
    color: '#E65100',
    fontWeight: '700',
    fontSize: 13,
  },
  progressTrack: {
    height: 4,
    backgroundColor: '#eee',
    borderRadius: 2,
    marginTop: 10,
    marginBottom: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: 4,
    backgroundColor: '#FF6B00',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    fontSize: 13,
    color: '#888',
  },
  value: {
    fontSize: 13,
    fontWeight: '500',
    color: '#222',
    maxWidth: '65%',
    textAlign: 'right',
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 14,
    gap: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  declineButton: {
    backgroundColor: '#F5F5F5',
  },
  acceptButton: {
    backgroundColor: '#FF6B00',
  },
  declineText: {
    color: '#555',
    fontWeight: '600',
  },
  acceptText: {
    color: '#fff',
    fontWeight: '700',
  },
})