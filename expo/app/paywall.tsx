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
} from 'react-native';
import { useRouter } from 'expo-router';
import Purchases, { INTRO_ELIGIBILITY_STATUS, PurchasesPackage } from 'react-native-purchases';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, Crown, Check, BookOpen, Languages, CalendarDays, Flame, ChevronDown, ChevronUp } from 'lucide-react-native';
import { useApp } from '@/providers/AppProvider';
import { t } from '@/i18n';
import Colors from '@/constants/colors';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { radius, space, touch } from '@/constants/layout';
import { PREMIUM_FEATURES, FREE_FEATURES, headlinePrice } from '@/constants/premium';
import { PRIVACY_URL, TERMS_URL, STORE_SUBSCRIPTIONS_URL } from '@/constants/app-links';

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

// Labels come from the shared list so the paywall and Home row can't drift.
const FEATURE_ICONS = { quran: BookOpen, translations: Languages, monthly: CalendarDays, streak: Flame } as const;
const FEATURES = PREMIUM_FEATURES.map((f) => ({ key: f.key, icon: FEATURE_ICONS[f.key], label: f.long }));

/**
 * Premium: one annual subscription. Monthly is no longer sold here; anyone who
 * already holds the monthly product keeps Premium, because entitlement is checked
 * on the "premium" entitlement, not on a product ID.
 */
export default function PaywallScreen() {
  const {
    theme, isDark, offerings, offeringsLoading, purchasePackage, isPurchasing, restorePurchases, isRestoring, customerInfo,
  } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [trialIneligible, setTrialIneligible] = useState<boolean>(false);
  const [freeOpen, setFreeOpen] = useState(false);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, [fadeAnim]);

  const annualPackage = offerings?.current?.annual
    ?? offerings?.current?.availablePackages.find(
      (p) => p.identifier === '$rc_annual' || p.product?.identifier?.includes('yearly'),
    );
  // Localized price from the store; no made-up fallback.
  const priceString = annualPackage?.product?.priceString ?? null;
  const headline = headlinePrice(annualPackage?.product);

  // iOS reports the intro offer even to people who already used it; ask the store.
  const productId = annualPackage?.product?.identifier;
  useEffect(() => {
    if (Platform.OS !== 'ios' || !productId) return;
    let cancelled = false;
    Purchases.checkTrialOrIntroductoryPriceEligibility([productId])
      .then((res) => {
        if (cancelled) return;
        const status = res[productId]?.status;
        setTrialIneligible(
          status === INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_INELIGIBLE ||
          status === INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_NO_INTRO_OFFER_EXISTS,
        );
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [productId]);

  const trial = trialIneligible ? null : freeTrialLabel(annualPackage);

  const handlePurchase = async () => {
    if (!annualPackage) { Alert.alert(t('paywall.unavailable'), t('paywall.premiumIsNotAvailableRight')); return; }
    try {
      await purchasePackage(annualPackage);
      Alert.alert(t('paywall.welcomeToPremium'), t('paywall.allPremiumFeaturesAreNow'), [{ text: t('paywall.continue'), onPress: close }]);
    } catch (error: any) {
      if (error?.userCancelled) return;
      Alert.alert(t('paywall.purchaseNotCompleted'), error?.message || 'Something went wrong. You have not been charged.');
    }
  };

  const handleRestore = async () => {
    try {
      const info = await restorePurchases();
      const hasPremium = !!info?.entitlements?.active?.['premium'];
      if (hasPremium) {
        Alert.alert(t('paywall.restored'), t('paywall.yourPremiumAccessHasBeen'), [{ text: t('paywall.continue'), onPress: close }]);
      } else {
        Alert.alert(t('paywall.noPurchaseFound'), t('paywall.weCouldNotFindA'));
      }
    } catch (error: any) {
      Alert.alert(t('paywall.restoreFailed'), error?.message || 'Something went wrong. Please try again.');
    }
  };

  // Opened from a link with no screen behind it: go Home instead of doing nothing.
  const close = () => { if (router.canGoBack()) router.back(); else router.replace('/' as any); };

  const openManage = () => {
    Linking.openURL(customerInfo?.managementURL ?? STORE_SUBSCRIPTIONS_URL).catch(() => {});
  };

  const isWorking = isPurchasing || isRestoring;
  const storeName = Platform.OS === 'ios' ? 'Apple ID' : 'Google Play';
  const storeSettings = Platform.OS === 'ios' ? 'App Store' : 'Google Play';

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <TouchableOpacity
        style={[styles.closeBtn, { top: insets.top + 6 }]}
        onPress={close}
        testID="paywall-close"
        accessibilityRole="button"
        accessibilityLabel={t('paywall.close')}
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
        <View style={[styles.crown, { backgroundColor: isDark ? 'rgba(196,162,101,0.14)' : '#F4EAD3' }]}>
          <Crown size={24} color={Colors.gold} strokeWidth={1.8} />
        </View>
        <Text style={[styles.kicker, { color: theme.goldText }]}>{t('paywall.kicker')}</Text>
        <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
          {headline ? t('paywall.title.withPrice', { price: headline }) : t('paywall.title')}
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          {t('paywall.subtitle')}
        </Text>

        <View style={[styles.card, { backgroundColor: theme.surface, shadowColor: theme.shadow }]}>
          {FEATURES.map((feat) => (
            <View key={feat.key} style={styles.featureRow}>
              <View style={[styles.featureIcon, { backgroundColor: theme.active }]}>
                <feat.icon size={16} color={theme.accentText} strokeWidth={1.8} />
              </View>
              <Text style={[styles.featureLabel, { color: theme.text }]}>{feat.label}</Text>
              <Check size={16} color={theme.accentText} strokeWidth={2.2} />
            </View>
          ))}
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <View style={styles.priceRow} testID="paywall-price">
            {priceString ? (
              <>
                <Text style={[styles.price, { color: theme.text }]}>{priceString}</Text>
                <Text style={[styles.per, { color: theme.textSecondary }]}>{t('paywall.perYear')}</Text>
              </>
            ) : offeringsLoading ? (
              <ActivityIndicator color={theme.accentText} />
            ) : (
              <Text style={[styles.per, { color: theme.dangerText }]}>{t('paywall.priceUnavailable')}</Text>
            )}
          </View>
          {trial ? (
            <Text style={[styles.trial, { color: theme.accentText }]}>{t('paywall.trialThen', { trial, price: priceString ?? '' })}</Text>
          ) : priceString ? (
            <Text style={[styles.trial, { color: theme.textSecondary }]}>{t('paywall.oncePerYear')}</Text>
          ) : null}
        </View>

        <Text style={[styles.slogan, { color: theme.text }]}>{t('paywall.slogan')}</Text>
        <Text style={[styles.sloganSub, { color: theme.textSecondary }]}>{t('paywall.noAdsEither')}</Text>

        <TouchableOpacity
          style={[styles.primary, { backgroundColor: Colors.gold }, (isWorking || !annualPackage) && styles.dim]}
          onPress={handlePurchase}
          activeOpacity={0.85}
          disabled={isWorking || offeringsLoading || !annualPackage}
          accessibilityRole="button"
          accessibilityLabel={priceString ? `Unlock Premium, ${priceString} per year` : 'Unlock Premium'}
          testID="paywall-purchase"
        >
          {isWorking ? <ActivityIndicator color={Colors.onGold} /> : <Text style={styles.primaryText}>{t('paywall.unlock')}</Text>}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.secondary, { borderColor: theme.border }]}
          onPress={close}
          accessibilityRole="button"
          testID="paywall-continue-free"
        >
          <Text style={[styles.secondaryText, { color: theme.text }]}>{t('paywall.continueFree')}</Text>
        </TouchableOpacity>

        <View style={styles.links}>
          <TouchableOpacity onPress={handleRestore} disabled={isWorking} style={styles.link} accessibilityRole="button" testID="paywall-restore">
            <Text style={[styles.linkText, { color: theme.accentText }]}>{t('paywall.restore')}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={openManage} style={styles.link} accessibilityRole="link" testID="paywall-manage">
            <Text style={[styles.linkText, { color: theme.accentText }]}>{t('paywall.manage')}</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.legal, { color: theme.textSecondary }]}>
          {priceString ? `Premium is ${priceString} per year${trial ? ` after a ${trial} free trial` : ''}. ` : ''}
          Payment is charged to your {storeName} account when you confirm. The subscription renews automatically every year at the same price unless you cancel at least 24 hours before the end of the current year{trial ? '; a free trial becomes a paid subscription unless cancelled before it ends' : ''}. Cancel anytime in your {storeSettings} subscription settings; access continues until the end of the paid year. No other charges.
        </Text>
        <View style={styles.links}>
          <TouchableOpacity onPress={() => Linking.openURL(TERMS_URL)} style={styles.link} accessibilityRole="link" testID="paywall-terms">
            <Text style={[styles.smallLink, { color: theme.textSecondary }]}>{t('paywall.terms')}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Linking.openURL(PRIVACY_URL)} style={styles.link} accessibilityRole="link" testID="paywall-privacy">
            <Text style={[styles.smallLink, { color: theme.textSecondary }]}>{t('paywall.privacy')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.freeSection}>
          <TouchableOpacity
            onPress={() => setFreeOpen((o) => !o)}
            style={styles.freeToggle}
            accessibilityRole="button"
            accessibilityState={{ expanded: freeOpen }}
            aria-expanded={freeOpen}
            testID="paywall-compare"
          >
            <Text style={[styles.freeTitle, { color: theme.text }]}>{t('paywall.freeTitle')}</Text>
            {freeOpen ? <ChevronUp size={18} color={theme.textSecondary} strokeWidth={1.8} /> : <ChevronDown size={18} color={theme.textSecondary} strokeWidth={1.8} />}
          </TouchableOpacity>
          {freeOpen && FREE_FEATURES.map((f) => (
            <View key={f} style={styles.freeRow}>
              <Check size={14} color={theme.accentText} strokeWidth={2.2} />
              <Text style={[styles.freeText, { color: theme.textSecondary }]}>{f}</Text>
            </View>
          ))}
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  closeBtn: { position: 'absolute' as const, right: 10, zIndex: 10, width: touch.min, height: touch.min, alignItems: 'center', justifyContent: 'center' },
  closeBg: { width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center' },
  scroll: { paddingHorizontal: 20, alignItems: 'center' },
  crown: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  kicker: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.bold, letterSpacing: 1, marginTop: space.md },
  title: { fontFamily: fontFamily.system, fontSize: 28, fontWeight: fw.bold, textAlign: 'center' as const, letterSpacing: -0.5, lineHeight: 34, marginTop: space.sm },
  subtitle: { fontFamily: fontFamily.system, fontSize: 15, textAlign: 'center' as const, marginTop: space.sm, lineHeight: 21, maxWidth: 320 },
  card: {
    width: '100%', marginTop: space.xl, borderRadius: radius.card, padding: space.lg, gap: space.md,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 14, elevation: 2,
  },
  featureRow: { flexDirection: 'row' as const, alignItems: 'center', gap: space.md },
  featureIcon: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  featureLabel: { fontFamily: fontFamily.system, fontSize: 15, flex: 1 },
  divider: { height: StyleSheet.hairlineWidth },
  priceRow: { flexDirection: 'row' as const, alignItems: 'baseline', justifyContent: 'center', flexWrap: 'wrap' as const, minHeight: 34 },
  price: { fontFamily: fontFamily.system, fontSize: 28, fontWeight: fw.bold, letterSpacing: -0.5 },
  per: { fontFamily: fontFamily.system, fontSize: 15, textAlign: 'center' as const },
  trial: { fontFamily: fontFamily.system, fontSize: 13, textAlign: 'center' as const, marginTop: -6 },
  slogan: { fontFamily: fontFamily.system, fontSize: 16, fontWeight: fw.semibold, marginTop: space.lg, textAlign: 'center' as const },
  sloganSub: { fontFamily: fontFamily.system, fontSize: 13, marginTop: 2, textAlign: 'center' as const },
  primary: {
    width: '100%', minHeight: 54, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', marginTop: space.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 4,
  },
  dim: { opacity: 0.6 },
  primaryText: { fontFamily: fontFamily.system, color: Colors.onGold, fontSize: 17, fontWeight: fw.bold },
  secondary: { width: '100%', minHeight: touch.min, borderRadius: radius.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginTop: space.sm },
  secondaryText: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.semibold },
  links: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, justifyContent: 'center', columnGap: space.lg, marginTop: space.sm },
  link: { minHeight: touch.min, justifyContent: 'center', paddingHorizontal: 4 },
  linkText: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.semibold },
  smallLink: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.medium, textDecorationLine: 'underline' as const },
  legal: { fontFamily: fontFamily.system, fontSize: 12, lineHeight: 17, textAlign: 'center' as const, marginTop: space.xs },
  freeSection: { width: '100%', marginTop: space.sm },
  freeToggle: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'space-between', minHeight: touch.min },
  freeTitle: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.semibold },
  freeRow: { flexDirection: 'row' as const, alignItems: 'flex-start', gap: space.sm, paddingVertical: 4 },
  freeText: { fontFamily: fontFamily.system, fontSize: 14, flex: 1, lineHeight: 19 },
});
