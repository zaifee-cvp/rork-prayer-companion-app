import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Animated,
  Linking,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { PREMIUM_FEATURES } from '@/constants/premium';
import Purchases, { INTRO_ELIGIBILITY_STATUS, PurchasesPackage } from 'react-native-purchases';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  X,
  Crown,
  Check,
  BookOpen,
  Bell,
  CalendarDays,
  Flame,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react-native';
import { fitsCompactRow } from '@/constants/layout';
import { useApp } from '@/providers/AppProvider';
import Colors from '@/constants/colors';
import { fontFamily, fontWeight as fw } from '@/constants/typography';

type PlanType = 'yearly' | 'monthly';

const UNIT_LABEL: Record<string, string> = { DAY: 'day', WEEK: 'week', MONTH: 'month', YEAR: 'year' };

/**
 * Free-trial label from the store product itself (e.g. "7-day"), or null when the
 * product has no free intro offer. Never hardcode a trial: App Review rejects a
 * paywall that promises a trial the store will not give.
 */
function freeTrialLabel(pkg: PurchasesPackage | undefined): string | null {
  const intro = pkg?.product?.introPrice;
  if (!intro || intro.price !== 0) return null;
  const unit = UNIT_LABEL[intro.periodUnit];
  if (!unit) return null;
  const n = intro.periodNumberOfUnits;
  if (unit === 'week' && n > 0) return `${n * 7}-day`;
  return `${n}-${unit}`;
}

const PRIVACY_URL = 'https://cvidspro.com/prayer-companion/privacy';
const TERMS_URL = 'https://cvidspro.com/prayer-companion/terms';

// Labels come from the shared list so the paywall and Home card can't drift.
const FEATURE_ICONS = { quran: BookOpen, alerts: Bell, monthly: CalendarDays, streak: Flame } as const;
const FEATURES = PREMIUM_FEATURES.map((f) => ({ icon: FEATURE_ICONS[f.key], label: f.long }));

const COMPARISON = [
  { label: 'Prayer times, Qibla & Hijri date', free: true },
  { label: 'Live Quran radio', free: true },
  { label: 'Dhikr counter', free: true },
  { label: 'Quran: 4 surahs', free: true },
  { label: 'Quran: all 114 surahs', free: false },
  { label: 'Notification for 1 prayer', free: true },
  { label: 'Notifications for all 5 prayers', free: false },
  { label: 'Monthly prayer timetable', free: false },
  { label: 'Dhikr streak', free: false },
];

export default function PaywallScreen() {
  const {
    theme, isDark, offerings, offeringsLoading, purchasePackage, isPurchasing, restorePurchases, isRestoring,
  } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('yearly');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [trialIneligible, setTrialIneligible] = useState<boolean>(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  // Plans side by side on normal phones so features, plans and the button fit one screen.
  const pair = fitsCompactRow(width, fontScale);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, [fadeAnim]);

  const yearlyPackage = offerings?.current?.availablePackages.find(
    (p) => p.identifier === '$rc_annual' || p.product?.identifier?.includes('yearly')
  );
  const monthlyPackage = offerings?.current?.availablePackages.find(
    (p) => p.identifier === '$rc_monthly' || p.product?.identifier?.includes('monthly')
  );
  // No made-up fallback prices: if the store did not return a price, show none.
  const yearlyPrice = yearlyPackage?.product?.priceString ?? '—';
  const monthlyPrice = monthlyPackage?.product?.priceString ?? '—';

  // iOS reports the intro offer even to people who already used it; ask the store.
  // On Google Play the offer is only returned when the user is eligible.
  const yearlyProductId = yearlyPackage?.product?.identifier;
  useEffect(() => {
    if (Platform.OS !== 'ios' || !yearlyProductId) return;
    let cancelled = false;
    Purchases.checkTrialOrIntroductoryPriceEligibility([yearlyProductId])
      .then((res) => {
        if (cancelled) return;
        const status = res[yearlyProductId]?.status;
        setTrialIneligible(
          status === INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_INELIGIBLE ||
          status === INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_NO_INTRO_OFFER_EXISTS,
        );
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [yearlyProductId]);

  const trial = trialIneligible ? null : freeTrialLabel(yearlyPackage);

  const handlePurchase = async () => {
    const pkg = selectedPlan === 'yearly' ? yearlyPackage : monthlyPackage;
    if (!pkg) { Alert.alert('Unavailable', 'This plan is not available right now.'); return; }
    try {
      await purchasePackage(pkg);
      Alert.alert('Welcome to Premium!', 'All premium features are now unlocked.', [{ text: 'Continue', onPress: () => router.back() }]);
    } catch (error: any) {
      if (error?.userCancelled) return;
      Alert.alert('Purchase Failed', error?.message || 'Something went wrong.');
    }
  };

  const handleRestore = async () => {
    try {
      const info = await restorePurchases();
      const hasPremium = !!info?.entitlements?.active?.['premium'];
      if (hasPremium) {
        Alert.alert('Restored!', 'Your premium access has been restored.', [{ text: 'Continue', onPress: () => router.back() }]);
      } else {
        Alert.alert('No Purchase Found', 'We could not find a previous purchase.');
      }
    } catch (error: any) {
      Alert.alert('Restore Failed', error?.message || 'Something went wrong.');
    }
  };

  const isWorking = isPurchasing || isRestoring;
  const selectedPackage = selectedPlan === 'yearly' ? yearlyPackage : monthlyPackage;
  const plansUnavailable = !offeringsLoading && !yearlyPackage && !monthlyPackage;

  return (
    <View style={[styles.root, { backgroundColor: isDark ? '#1A1A1C' : '#F8F7F4' }]}>
      <TouchableOpacity
        style={[styles.closeBtn, { top: insets.top + 8 }]}
        onPress={() => router.back()}
        hitSlop={16}
        testID="paywall-close"
        accessibilityRole="button"
        accessibilityLabel="Close"
      >
        <View style={[styles.closeBg, { backgroundColor: theme.surfaceSecondary }]}>
          <X size={18} color={theme.textSecondary} strokeWidth={1.8} />
        </View>
      </TouchableOpacity>

      <Animated.ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
        style={{ opacity: fadeAnim }}
      >
        <View style={[styles.crownCircle, { backgroundColor: isDark ? 'rgba(196,162,101,0.12)' : 'rgba(196,162,101,0.1)' }]}>
          <Crown size={24} color={Colors.gold} strokeWidth={1.8} />
        </View>

        <Text style={[styles.title, { color: theme.text }]}>Unlock the full{"\n"}Prayer Companion</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Everything in the app, on one subscription.
        </Text>

        <View style={styles.featuresSection}>
          {FEATURES.map((feat, idx) => (
            <View key={idx}>
              <View style={styles.featureRow}>
                <View style={[styles.featureIcon, { backgroundColor: isDark ? 'rgba(107,158,145,0.1)' : 'rgba(107,158,145,0.08)' }]}>
                  <feat.icon size={16} color={Colors.primary} strokeWidth={1.8} />
                </View>
                <Text style={[styles.featureLabel, { color: theme.text }]}>{feat.label}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={[styles.planSection, pair && styles.planSectionPair]}>
          <TouchableOpacity
            style={[
              styles.planCard,
              pair && styles.planCardPair,
              {
                backgroundColor: theme.surface,
                borderColor: selectedPlan === 'yearly' ? Colors.gold : theme.border,
                borderWidth: selectedPlan === 'yearly' ? 1.5 : 1,
              },
            ]}
            onPress={() => setSelectedPlan('yearly')}
            activeOpacity={0.8}
            testID="plan-yearly"
            accessibilityRole="radio"
            accessibilityState={{ checked: selectedPlan === 'yearly' }}
            aria-checked={selectedPlan === 'yearly'}
          >
            <View style={styles.planBadge}>
              <View style={[styles.badgeBg, { backgroundColor: Colors.gold }]}>
                <Text style={styles.badgeText}>BEST VALUE</Text>
              </View>
            </View>
            <View style={[styles.planContent, pair && styles.planContentPair]}>
              <View style={styles.planLeft}>
                <View style={[styles.radioOuter, selectedPlan === 'yearly' && { borderColor: Colors.gold }]}>
                  {selectedPlan === 'yearly' && <View style={[styles.radioInner, { backgroundColor: Colors.gold }]} />}
                </View>
                <View style={{ flexShrink: 1 }}>
                  <Text style={[styles.planName, { color: theme.text }]}>Yearly</Text>
                  {trial ? (
                    <Text style={[styles.planTrial, { color: theme.accentText }]}>{trial} free trial</Text>
                  ) : (
                    <Text style={[styles.planSubtext, { color: theme.textTertiary }]}>Billed yearly</Text>
                  )}
                </View>
              </View>
              <View style={[styles.planRight, pair && styles.planRightPair]}>
                <Text style={[styles.planPrice, { color: theme.text }]}>{yearlyPrice}</Text>
                <Text style={[styles.planPeriod, { color: theme.textTertiary }]}>/year</Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.planCard,
              pair && styles.planCardPair,
              {
                backgroundColor: theme.surface,
                borderColor: selectedPlan === 'monthly' ? Colors.primary : theme.border,
                borderWidth: selectedPlan === 'monthly' ? 1.5 : 1,
              },
            ]}
            onPress={() => setSelectedPlan('monthly')}
            activeOpacity={0.8}
            testID="plan-monthly"
            accessibilityRole="radio"
            accessibilityState={{ checked: selectedPlan === 'monthly' }}
            aria-checked={selectedPlan === 'monthly'}
          >
            <View style={[styles.planContent, pair && styles.planContentPair]}>
              <View style={styles.planLeft}>
                <View style={[styles.radioOuter, selectedPlan === 'monthly' && { borderColor: Colors.primary }]}>
                  {selectedPlan === 'monthly' && <View style={[styles.radioInner, { backgroundColor: Colors.primaryFill }]} />}
                </View>
                <View style={{ flexShrink: 1 }}>
                  <Text style={[styles.planName, { color: theme.text }]}>Monthly</Text>
                  <Text style={[styles.planSubtext, { color: theme.textTertiary }]}>Cancel anytime</Text>
                </View>
              </View>
              <View style={[styles.planRight, pair && styles.planRightPair]}>
                <Text style={[styles.planPrice, { color: theme.text }]}>{monthlyPrice}</Text>
                <Text style={[styles.planPeriod, { color: theme.textTertiary }]}>/month</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.purchaseBtn, { backgroundColor: selectedPlan === 'yearly' ? Colors.gold : Colors.primaryFill }, isWorking && styles.purchaseBtnDisabled]}
          onPress={handlePurchase}
          activeOpacity={0.85}
          disabled={isWorking || offeringsLoading || !selectedPackage}
          testID="paywall-purchase"
        >
          {isWorking || offeringsLoading ? (
            <ActivityIndicator color={selectedPlan === 'yearly' ? Colors.onGold : '#fff'} size="small" />
          ) : (
            <Text style={[styles.purchaseText, selectedPlan === 'yearly' && { color: Colors.onGold }]}>
              {selectedPlan === 'yearly'
                ? trial
                  ? `Start Free Trial — then ${yearlyPrice}/year`
                  : `Get Premium — ${yearlyPrice}/year`
                : `Get Premium — ${monthlyPrice}/month`}
            </Text>
          )}
        </TouchableOpacity>

        {plansUnavailable && (
          <Text style={[styles.trialNote, { color: theme.dangerText }]}>
            Plans could not be loaded. Check your connection and try again.
          </Text>
        )}

        {selectedPlan === 'yearly' && trial && (
          <Text style={[styles.trialNote, { color: theme.textSecondary }]}>
            {trial} free trial, then {yearlyPrice}/year. Cancel anytime.
          </Text>
        )}

        <TouchableOpacity style={styles.restoreBtn} onPress={handleRestore} disabled={isWorking} testID="paywall-restore" accessibilityRole="button">
          <RotateCcw size={14} color={theme.accentText} strokeWidth={1.8} />
          <Text style={[styles.restoreText, { color: theme.accentText }]}>Restore Purchase</Text>
        </TouchableOpacity>

        <Text style={[styles.legalText, { color: theme.textTertiary }]}>
          {selectedPlan === 'yearly'
            ? trial
              ? `${trial} free trial, then ${yearlyPrice} per year.`
              : `${yearlyPrice} per year.`
            : `${monthlyPrice} per month.`}
          {' '}Payment is charged to your {Platform.OS === 'ios' ? 'Apple ID' : 'Google Play'} account at confirmation. The subscription renews automatically unless cancelled at least 24 hours before the end of the current period; a free trial converts to a paid subscription unless cancelled before it ends. Manage or cancel any time in your {Platform.OS === 'ios' ? 'App Store' : 'Google Play'} subscription settings.
        </Text>

        <View style={styles.legalLinks}>
          <TouchableOpacity onPress={() => Linking.openURL(PRIVACY_URL)} hitSlop={8} testID="paywall-privacy">
            <Text style={[styles.legalLink, { color: theme.textSecondary }]}>Privacy Policy</Text>
          </TouchableOpacity>
          <Text style={[styles.legalLink, { color: theme.textTertiary }]}>·</Text>
          <TouchableOpacity onPress={() => Linking.openURL(TERMS_URL)} hitSlop={8} testID="paywall-terms">
            <Text style={[styles.legalLink, { color: theme.textSecondary }]}>Terms of Use</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.comparisonSection}>
          <TouchableOpacity
            onPress={() => setCompareOpen((o) => !o)}
            style={styles.compareToggle}
            accessibilityRole="button"
            accessibilityState={{ expanded: compareOpen }}
            aria-expanded={compareOpen}
            testID="paywall-compare"
          >
            <Text style={[styles.comparisonTitle, { color: theme.text }]}>Compare Free and Premium</Text>
            {compareOpen ? <ChevronUp size={18} color={theme.textSecondary} strokeWidth={1.8} /> : <ChevronDown size={18} color={theme.textSecondary} strokeWidth={1.8} />}
          </TouchableOpacity>
          {compareOpen && (<>
          <View style={styles.comparisonHeader}>
            <Text style={[styles.compHeaderLabel, { color: theme.textTertiary }]}></Text>
            <Text style={[styles.compHeaderValue, { color: theme.textTertiary }]}>FREE</Text>
            <Text style={[styles.compHeaderValue, { color: theme.goldText }]}>PRO</Text>
          </View>
          {COMPARISON.map((feat, idx) => (
            <View key={idx} style={[styles.compRow, { borderBottomColor: theme.border }]}>
              <Text style={[styles.compLabel, { color: theme.text }]}>{feat.label}</Text>
              <View style={styles.compValue}>
                {feat.free ? <Check size={15} color={Colors.primary} strokeWidth={2} /> : <X size={15} color={Colors.danger} strokeWidth={1.8} />}
              </View>
              <View style={styles.compValue}>
                <Check size={15} color={Colors.primary} strokeWidth={2} />
              </View>
            </View>
          ))}
          </>)}
        </View>


        {offeringsLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator color={Colors.primary} />
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Loading plans...</Text>
          </View>
        )}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  closeBtn: { position: 'absolute' as const, right: 16, zIndex: 10 },
  closeBg: { width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center' },
  scroll: { paddingHorizontal: 20, alignItems: 'center' },
  crownCircle: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  title: { fontFamily: fontFamily.system, fontSize: 24, fontWeight: fw.bold, textAlign: 'center' as const, letterSpacing: -0.4, lineHeight: 30 },
  subtitle: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.regular, textAlign: 'center' as const, marginTop: 6, lineHeight: 20, maxWidth: 300, color: undefined },
  featuresSection: { width: '100%', marginTop: 20, gap: 8 },
  featureRow: { flexDirection: 'row' as const, alignItems: 'center', gap: 14 },
  featureIcon: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  featureLabel: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.regular, flex: 1 },
  planSection: { width: '100%', marginTop: 20, gap: 12, alignItems: 'center' },
  planSectionPair: { flexDirection: 'row' as const, alignItems: 'stretch' },
  planCardPair: { flex: 1, width: undefined },
  planContentPair: { flexDirection: 'column' as const, alignItems: 'flex-start', justifyContent: 'flex-start', gap: 10, padding: 16, paddingTop: 22 },
  planRightPair: { flexDirection: 'row' as const, alignItems: 'baseline' as const, flexWrap: 'wrap' as const, gap: 2 },
  planCard: { width: '100%', borderRadius: 20, overflow: 'hidden' },
  planBadge: { position: 'absolute' as const, top: -1, right: 12, zIndex: 1 },
  badgeBg: { paddingHorizontal: 10, paddingVertical: 4, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
  badgeText: { fontFamily: fontFamily.system, color: Colors.onGold, fontSize: 12, fontWeight: fw.bold, letterSpacing: 0.6 },
  planContent: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'space-between', padding: 18 },
  planLeft: { flexDirection: 'row' as const, alignItems: 'center', gap: 12, flexShrink: 1, marginRight: 12 },
  radioOuter: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#7A7A7D', justifyContent: 'center', alignItems: 'center' },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  planName: { fontFamily: fontFamily.system, fontSize: 16, fontWeight: fw.semibold },
  planTrial: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.regular, marginTop: 2 },
  planSubtext: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.regular, marginTop: 2 },
  planRight: { alignItems: 'flex-end' as const },
  planPrice: { fontFamily: fontFamily.system, fontSize: 20, fontWeight: fw.bold, letterSpacing: -0.3 },
  planPeriod: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.regular },
  purchaseBtn: { width: '100%', borderRadius: 16, paddingVertical: 16, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', marginTop: 16, minHeight: 56, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 6 },
  purchaseBtnDisabled: { opacity: 0.7 },
  purchaseText: { fontFamily: fontFamily.system, color: '#fff', fontSize: 16, fontWeight: fw.semibold, textAlign: 'center' as const },
  trialNote: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular, textAlign: 'center' as const, marginTop: 8 },
  comparisonSection: { width: '100%', marginTop: 8 },
  compareToggle: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  comparisonTitle: { fontFamily: fontFamily.system, fontSize: 16, fontWeight: fw.semibold, letterSpacing: -0.2, flexShrink: 1 },
  comparisonHeader: { flexDirection: 'row' as const, paddingVertical: 8 },
  compHeaderLabel: { flex: 1, fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.medium },
  compHeaderValue: { width: 56, textAlign: 'center' as const, fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.bold, letterSpacing: 0.6 },
  compRow: { flexDirection: 'row' as const, alignItems: 'center', paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  compLabel: { flex: 1, fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.regular },
  compValue: { width: 56, alignItems: 'center' },
  restoreBtn: { marginTop: 4, minHeight: 48, paddingHorizontal: 12, flexDirection: 'row' as const, alignItems: 'center', gap: 6 },
  restoreText: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.medium },
  legalText: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.regular, textAlign: 'center' as const, marginTop: 4, lineHeight: 16, paddingHorizontal: 4 },
  legalLinks: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 8 },
  legalLink: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.medium, textDecorationLine: 'underline' as const },
  loadingOverlay: { marginTop: 16, alignItems: 'center', gap: 8 },
  loadingText: { fontFamily: fontFamily.system, fontSize: 13 },
});
