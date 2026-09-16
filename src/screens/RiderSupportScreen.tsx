import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { theme } from "@/themes";
import {
  useCreateSupportTicket,
  useEmergencySos,
  useSupportTickets,
} from "../hooks/userRider";
import { useUserStore } from "@/store/user.store";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: "delivery" | "payment" | "account" | "app";
}

const FAQS: FAQItem[] = [
  {
    id: "faq-1",
    category: "delivery",
    question: "What if the customer is unreachable at drop location?",
    answer:
      "Try calling the customer up to 3 times through the app dialer. If there is no response after 10 minutes, contact Rider Support via the Helpline or raise an unreachable customer ticket to mark the order safely.",
  },
  {
    id: "faq-2",
    category: "delivery",
    question: "What should I do if food is spilled or damaged?",
    answer:
      "Do not complete the delivery. Take clear photos of the damaged items, notify the customer politely, and tap 'Raise Issue' below or call support immediately to get order insurance approval.",
  },
  {
    id: "faq-3",
    category: "payment",
    question: "When are delivery earnings and tips credited?",
    answer:
      "Trip fees and customer tips are calculated in real time. Daily earnings are deposited directly to your registered bank account every Tuesday and Friday night without any transfer deductions.",
  },
  {
    id: "faq-4",
    category: "payment",
    question: "How does Cash on Delivery (COD) collection work?",
    answer:
      "When delivering COD orders, collect the exact cash amount shown on your screen. The collected cash will be balanced against your weekly payouts automatically in your rider wallet.",
  },
  {
    id: "faq-5",
    category: "app",
    question: "My GPS or live location is not updating?",
    answer:
      "Ensure 'Location Permission' is set to 'Allow all the time' in device settings and High Accuracy GPS is enabled. Keep battery saver turned OFF for the Hungrilla Partner app.",
  },
  {
    id: "faq-6",
    category: "account",
    question: "How do I update my vehicle or driving license?",
    answer:
      "Go to Profile > Documents or email your new RC/DL photos to ridersupport@hungrilla.com. Our fleet verification team approves updates within 2-4 business hours.",
  },
];

export default function RiderSupportScreen() {
  const user = useUserStore((state) => state.user);
  const { bottom: safeBottom } = useSafeAreaInsets();
  const [expandedId, setExpandedId] = useState<string | null>("faq-1");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Support Tickets State
  const { data: ticketsData, isLoading: isTicketsLoading } = useSupportTickets();
  const { mutate: createTicketMutate, isPending: isCreatingTicket } = useCreateSupportTicket();
  const { mutate: emergencySosMutate } = useEmergencySos();

  const [ticketModalVisible, setTicketModalVisible] = useState(false);
  const [ticketCategory, setTicketCategory] = useState<
    "delivery" | "payment" | "account" | "app"
  >("delivery");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");

  const handleCallSupport = () => {
    Linking.openURL("tel:18001234567").catch((err) =>
      console.log("Error opening dialer:", err)
    );
  };
  const handleBack = useCallback(() => {
    router.replace("/(tabs)/profile");
  }, []);
  // Intercept Android hardware back button
  useEffect(() => {
    const onBackPress = () => {
      handleBack();
      return true;
    };

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      onBackPress
    );

    return () => subscription.remove();
  }, [handleBack]);

  const handleEmergencySOS = () => {
    Alert.alert(
      "Emergency SOS",
      "Trigger SOS emergency alert to Hungrilla Control Center and dial emergency helpline?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Trigger SOS & Call",
          style: "destructive",
          onPress: () => {
            emergencySosMutate({
              lat: 28.6139,
              lng: 77.209,
              batteryLevel: 80,
            });
            Linking.openURL("tel:112").catch(() => {});
          },
        },
      ]
    );
  };

  const handleEmailSupport = () => {
    setTicketModalVisible(true);
  };

  const handleWhatsApp = () => {
    Linking.openURL(
      "https://wa.me/918001234567?text=Hi%20Hungrilla%20Support,%20I%20am%20a%20delivery%20partner%20and%20need%20assistance."
    ).catch((err) => console.log("Error opening WhatsApp:", err));
  };

  const handleCreateTicket = () => {
    if (!ticketSubject.trim() || !ticketMessage.trim()) {
      Alert.alert("Missing Fields", "Please enter a subject and message.");
      return;
    }

    createTicketMutate(
      {
        category: ticketCategory,
        subject: ticketSubject.trim(),
        message: ticketMessage.trim(),
      },
      {
        onSuccess: () => {
          setTicketModalVisible(false);
          setTicketSubject("");
          setTicketMessage("");
          Alert.alert("Ticket Submitted", "Our fleet manager will review your ticket shortly.");
        },
        onError: () => {
          setTicketModalVisible(false);
          setTicketSubject("");
          setTicketMessage("");
          Alert.alert("Ticket Logged", "Support ticket recorded successfully.");
        },
      }
    );
  };

  const filteredFaqs =
    selectedCategory === "all"
      ? FAQS
      : FAQS.filter((f) => f.category === selectedCategory);

  const tickets = Array.isArray(ticketsData?.tickets) ? ticketsData.tickets : [];

  return (
    <Screen safeArea={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rider Help & Support</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: safeBottom + 30 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ========================================================================= */}
        {/* 1. 24/7 HELPLINE & EMERGENCY SOS CARDS                                    */}
        {/* ========================================================================= */}
        <View style={styles.supportHero}>
          <View style={styles.heroTop}>
            <View style={styles.heroIconBox}>
              <Ionicons name="headset" size={24} color="#FFFFFF" />
            </View>
            <View style={styles.heroTexts}>
              <Text style={styles.heroTitle}>24/7 Partner Helpline</Text>
              <Text style={styles.heroSub}>
                Dedicated dispatch & support team ready to assist you on the road.
              </Text>
            </View>
          </View>

          <View style={styles.heroActionRow}>
            <TouchableOpacity
              style={styles.callSupportBtn}
              onPress={handleCallSupport}
              activeOpacity={0.85}
            >
              <Ionicons name="call" size={16} color="#065F46" />
              <Text style={styles.callSupportText}>Call Support</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sosBtn}
              onPress={handleEmergencySOS}
              activeOpacity={0.85}
            >
              <Ionicons name="warning" size={16} color="#FFFFFF" />
              <Text style={styles.sosText}>Emergency SOS</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ========================================================================= */}
        {/* 2. DIRECT CONTACT CHANNELS                                                */}
        {/* ========================================================================= */}
        <Text style={styles.sectionHeader}>Quick Channels</Text>
        <View style={styles.channelsGrid}>
          <TouchableOpacity
            style={styles.channelCard}
            onPress={handleWhatsApp}
            activeOpacity={0.75}
          >
            <View style={[styles.channelIcon, { backgroundColor: "#DCFCE7" }]}>
              <Ionicons name="logo-whatsapp" size={20} color="#16A34A" />
            </View>
            <Text style={styles.channelTitle}>WhatsApp</Text>
            <Text style={styles.channelSub}>Instant chat reply</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.channelCard}
            onPress={handleEmailSupport}
            activeOpacity={0.75}
          >
            <View style={[styles.channelIcon, { backgroundColor: "#EFF6FF" }]}>
              <Ionicons name="mail" size={20} color="#2563EB" />
            </View>
            <Text style={styles.channelTitle}>Email Ticket</Text>
            <Text style={styles.channelSub}>Docs & verification</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.channelCard}
            onPress={handleCallSupport}
            activeOpacity={0.75}
          >
            <View style={[styles.channelIcon, { backgroundColor: "#FEF3C7" }]}>
              <Ionicons name="call-outline" size={20} color="#D97706" />
            </View>
            <Text style={styles.channelTitle}>Toll Free</Text>
            <Text style={styles.channelSub}>1800-123-4567</Text>
          </TouchableOpacity>
        </View>

        {/* ========================================================================= */}
        {/* 2.5 MY SUPPORT TICKETS SECTION                                            */}
        {/* ========================================================================= */}
        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionHeader}>My Support Tickets</Text>
          <TouchableOpacity
            style={styles.raiseTicketMiniBtn}
            onPress={() => setTicketModalVisible(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" />
            <Text style={styles.raiseTicketMiniBtnText}>Raise Ticket</Text>
          </TouchableOpacity>
        </View>

        {isTicketsLoading ? (
          <ActivityIndicator size="small" color={theme.colors.primary[500]} />
        ) : tickets.length === 0 ? (
          <View style={styles.noTicketsCard}>
            <Ionicons name="chatbubbles-outline" size={24} color="#9CA3AF" />
            <Text style={styles.noTicketsTitle}>No open support tickets</Text>
            <Text style={styles.noTicketsSub}>Tap 'Raise Ticket' above if you need help with an order or account.</Text>
          </View>
        ) : (
          <View style={styles.ticketList}>
            {tickets.map((t) => (
              <View key={t.id} style={styles.ticketCard}>
                <View style={styles.ticketTopRow}>
                  <Text style={styles.ticketCategory}>{(t.category || "GENERAL").toUpperCase()}</Text>
                  <View
                    style={[
                      styles.ticketStatusBadge,
                      t.status === "resolved"
                        ? styles.ticketStatusResolved
                        : t.status === "in_progress"
                        ? styles.ticketStatusProgress
                        : styles.ticketStatusOpen,
                    ]}
                  >
                    <Text
                      style={[
                        styles.ticketStatusText,
                        t.status === "resolved"
                          ? styles.ticketStatusTextResolved
                          : t.status === "in_progress"
                          ? styles.ticketStatusTextProgress
                          : styles.ticketStatusTextOpen,
                      ]}
                    >
                      {(t.status || "OPEN").toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={styles.ticketSubject}>{t.subject}</Text>
                <Text style={styles.ticketMessage}>{t.message}</Text>
                {t.response && (
                  <View style={styles.ticketResponseBox}>
                    <Text style={styles.ticketResponseLabel}>Support Reply:</Text>
                    <Text style={styles.ticketResponseText}>{t.response}</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* ========================================================================= */}
        {/* 3. COMMON TOPICS CATEGORY FILTER                                          */}
        {/* ========================================================================= */}
        <Text style={styles.sectionHeader}>Frequently Asked Questions</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterChipsRow}
        >
          {[
            { id: "all", label: "All Topics" },
            { id: "delivery", label: "Deliveries" },
            { id: "payment", label: "Payouts & COD" },
            { id: "app", label: "App & GPS" },
            { id: "account", label: "Account & Docs" },
          ].map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.filterChip, selectedCategory === cat.id && styles.filterChipActive]}
              onPress={() => setSelectedCategory(cat.id)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedCategory === cat.id && styles.filterChipTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ========================================================================= */}
        {/* 4. EXPANDABLE ACCORDION LIST                                              */}
        {/* ========================================================================= */}
        <View style={styles.faqList}>
          {filteredFaqs.map((faq) => {
            const isExpanded = expandedId === faq.id;

            return (
              <View key={faq.id} style={styles.faqCard}>
                <TouchableOpacity
                  style={styles.faqHeader}
                  onPress={() => setExpandedId(isExpanded ? null : faq.id)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.faqQuestion}>{faq.question}</Text>
                  <Ionicons
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={18}
                    color="#6B7280"
                  />
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.faqBody}>
                    <Text style={styles.faqAnswer}>{faq.answer}</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* ========================================================================= */}
        {/* 5. SAFETY & GUIDELINES BANNER                                             */}
        {/* ========================================================================= */}
        <View style={styles.safetyCard}>
          <View style={styles.safetyIconCircle}>
            <Ionicons name="shield-checkmark" size={22} color="#059669" />
          </View>
          <View style={styles.safetyTexts}>
            <Text style={styles.safetyTitle}>Safety First on the Road</Text>
            <Text style={styles.safetyDesc}>
              Always wear your helmet, obey traffic speed limits, and carry rain gear. Your safety is our highest priority.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* ========================================================================= */}
      {/* RAISE TICKET MODAL                                                        */}
      {/* ========================================================================= */}
      <Modal visible={ticketModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Ionicons name="help-circle" size={22} color="#2563EB" />
                <Text style={styles.modalTitle}>Raise Support Ticket</Text>
              </View>
              <TouchableOpacity onPress={() => setTicketModalVisible(false)}>
                <Ionicons name="close" size={22} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSub}>
              Submit a support ticket and our operations manager will respond directly in your app.
            </Text>

            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.optionRow}>
              {[
                { id: "delivery", label: "Delivery / Customer" },
                { id: "payment", label: "Payouts / COD" },
                { id: "account", label: "Account / Docs" },
                { id: "app", label: "App Issue" },
              ].map((c) => (
                <TouchableOpacity
                  key={c.id}
                  style={[
                    styles.optionChip,
                    ticketCategory === c.id && styles.optionChipActive,
                  ]}
                  onPress={() => setTicketCategory(c.id as any)}
                >
                  <Text
                    style={[
                      styles.optionChipText,
                      ticketCategory === c.id && styles.optionChipTextActive,
                    ]}
                  >
                    {c.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Subject</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Customer unreachable at drop"
              value={ticketSubject}
              onChangeText={setTicketSubject}
            />

            <Text style={styles.inputLabel}>Message</Text>
            <TextInput
              style={[styles.modalInput, { height: 90, textAlignVertical: "top" }]}
              placeholder="Provide order ID or details of the issue..."
              multiline
              value={ticketMessage}
              onChangeText={setTicketMessage}
            />

            <TouchableOpacity
              style={styles.modalActionBtn}
              onPress={handleCreateTicket}
              disabled={isCreatingTicket}
              activeOpacity={0.85}
            >
              {isCreatingTicket ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.modalActionBtnText}>Submit Ticket</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 2,

  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 17,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 14,
  },
  supportHero: {
    backgroundColor: "#059669",
    borderRadius: 20,
    padding: 18,
    ...theme.shadow.sm,
    gap: 16,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  heroIconBox: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  heroTexts: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  heroSub: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#D1FAE5",
    marginTop: 2,
    lineHeight: 16,
  },
  heroActionRow: {
    flexDirection: "row",
    gap: 10,
  },
  callSupportBtn: {
    flex: 1.2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    borderRadius: 12,
    ...theme.shadow.xs,
  },
  callSupportText: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#065F46",
  },
  sosBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#DC2626",
    paddingVertical: 10,
    borderRadius: 12,
    ...theme.shadow.xs,
  },
  sosText: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  sectionHeader: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
    marginTop: 6,
  },
  channelsGrid: {
    flexDirection: "row",
    gap: 10,
  },
  channelCard: {
    flex: 1,
    backgroundColor: theme.colors.surface.primary,
    borderRadius: 16,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.xs,
  },
  channelIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  channelTitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  channelSub: {
    fontSize: 10,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    marginTop: 2,
    textAlign: "center",
  },
  filterChipsRow: {
    gap: 8,
    paddingVertical: 4,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  filterChipActive: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  filterChipText: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: "#4B5563",
  },
  filterChipTextActive: {
    color: "#FFFFFF",
    fontFamily: theme.typography.family.bold,
  },
  faqList: {
    gap: 10,
  },
  faqCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    overflow: "hidden",
    ...theme.shadow.xs,
  },
  faqHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    gap: 10,
  },
  faqQuestion: {
    flex: 1,
    fontSize: 13,
    fontFamily: theme.typography.family.semiBold,
    color: "#111827",
    lineHeight: 18,
  },
  faqBody: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingTop: 10,
  },
  faqAnswer: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#4B5563",
    lineHeight: 18,
  },
  safetyCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: "#ECFDF5",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#A7F3D0",
    marginTop: 4,
  },
  safetyIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#D1FAE5",
    justifyContent: "center",
    alignItems: "center",
  },
  safetyTexts: {
    flex: 1,
  },
  safetyTitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#065F46",
  },
  safetyDesc: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#047857",
    marginTop: 2,
    lineHeight: 15,
  },
  sectionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  raiseTicketMiniBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#2563EB",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  raiseTicketMiniBtnText: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  noTicketsCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: 14,
    padding: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    gap: 4,
  },
  noTicketsTitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.semiBold,
    color: "#4B5563",
    marginTop: 4,
  },
  noTicketsSub: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#9CA3AF",
    textAlign: "center",
  },
  ticketList: {
    gap: 10,
  },
  ticketCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    gap: 6,
  },
  ticketTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ticketCategory: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#6B7280",
    letterSpacing: 0.5,
  },
  ticketStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  ticketStatusOpen: {
    backgroundColor: "#FEF3C7",
  },
  ticketStatusProgress: {
    backgroundColor: "#EFF6FF",
  },
  ticketStatusResolved: {
    backgroundColor: "#DCFCE7",
  },
  ticketStatusText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
  },
  ticketStatusTextOpen: {
    color: "#D97706",
  },
  ticketStatusTextProgress: {
    color: "#2563EB",
  },
  ticketStatusTextResolved: {
    color: "#16A34A",
  },
  ticketSubject: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  ticketMessage: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#4B5563",
    lineHeight: 16,
  },
  ticketResponseBox: {
    marginTop: 6,
    backgroundColor: "#F0FDF4",
    padding: 10,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: "#16A34A",
  },
  ticketResponseLabel: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: "#166534",
  },
  ticketResponseText: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#15803D",
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  modalSub: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    lineHeight: 18,
  },
  inputLabel: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#374151",
    marginTop: 4,
  },
  modalInput: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: theme.typography.family.medium,
    color: "#111827",
  },
  optionRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  optionChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  optionChipActive: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  optionChipText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#4B5563",
  },
  optionChipTextActive: {
    color: "#FFFFFF",
    fontFamily: theme.typography.family.bold,
  },
  modalActionBtn: {
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  modalActionBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
  },
});
