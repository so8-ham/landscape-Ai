dzcimport React, { useRef, useState } from "react";
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ArrowRight,
  FileSearch,
  FolderKanban,
  ShieldCheck,
} from "lucide-react-native";
import { markOnboardingSeen } from "../src/utils/onboardingStorage";
import { colors, radii, spacing, touchTarget, typography } from "../src/theme/tokens";

interface OnboardingSlide {
  id: string;
  step: string;
  title: string;
  description: string;
  highlights: string[];
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: "dossier",
    step: "STEP 01",
    title: "Create Property Dossiers",
    description:
      "Organize every property with Indian state-specific land identifiers in one structured record.",
    highlights: [
      "Survey, Plot, Khata, Khasra & Khatian fields",
      "Track residential, commercial, and land assets",
      "All-India state and district filtering",
    ],
    Icon: FolderKanban,
  },
  {
    id: "extract",
    step: "STEP 02",
    title: "Upload & Extract Documents",
    description:
      "Securely upload deeds, tax receipts, and encumbrance certificates as PDF or images.",
    highlights: [
      "Private encrypted document storage",
      "OCR text extraction for scans and PDFs",
      "Structured AI extraction with page references",
    ],
    Icon: FileSearch,
  },
  {
    id: "audit",
    step: "STEP 03",
    title: "Audit & Export PDF Reports",
    description:
      "Compare records across documents, surface potential discrepancies, and export shareable reports.",
    highlights: [
      "Explainable 0–100 preliminary risk score",
      "Side-by-side expected vs. detected evidence",
      "Downloadable legal-review PDF dossier",
    ],
    Icon: ShieldCheck,
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const isLastSlide = activeIndex === SLIDES.length - 1;

  const completeOnboarding = async () => {
    if (submitting) return;
    setSubmitting(true);
    await markOnboardingSeen();
    router.replace("/(auth)/login");
  };

  const handleNext = () => {
    if (isLastSlide) {
      void completeOnboarding();
      return;
    }
    const nextIndex = activeIndex + 1;
    listRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    setActiveIndex(nextIndex);
  };

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    if (width > 0) {
      const index = Math.round(offsetX / width);
      if (index >= 0 && index < SLIDES.length) {
        setActiveIndex(index);
      }
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <ShieldCheck size={16} color={colors.white} strokeWidth={2} />
          </View>
          <View>
            <Text style={styles.brandName}>PropertyGuard AI</Text>
            <Text style={styles.brandTag}>Verify Before You Invest.</Text>
          </View>
        </View>

        {!isLastSlide ? (
          <Pressable
            onPress={() => void completeOnboarding()}
            style={styles.skipBtn}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
          >
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        ) : (
          <View style={styles.skipPlaceholder} />
        )}
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        renderItem={({ item }) => {
          const IconComponent = item.Icon;
          return (
            <View style={[styles.slide, { width }]}>
              <View style={styles.card}>
                <View style={styles.iconWrap}>
                  <IconComponent
                    size={28}
                    color={colors.primary}
                    strokeWidth={1.6}
                  />
                </View>

                <Text style={styles.stepLabel}>{item.step}</Text>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.description}>{item.description}</Text>

                <View style={styles.divider} />

                <View style={styles.highlightsList}>
                  {item.highlights.map((line) => (
                    <View key={line} style={styles.highlightRow}>
                      <View style={styles.bullet} />
                      <Text style={styles.highlightText}>{line}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          );
        }}
      />

      <View style={styles.footer}>
        <View style={styles.dotsRow}>
          {SLIDES.map((slide, index) => (
            <View
              key={slide.id}
              style={[styles.dot, index === activeIndex && styles.dotActive]}
            />
          ))}
        </View>

        <Pressable
          onPress={handleNext}
          disabled={submitting}
          style={({ pressed }) => [
            styles.primaryBtn,
            pressed && styles.primaryBtnPressed,
            submitting && styles.disabledBtn,
          ]}
          accessibilityRole="button"
          accessibilityLabel={isLastSlide ? "Get Started" : "Next step"}
        >
          <Text style={styles.primaryBtnText}>
            {isLastSlide ? "Get Started" : "Next"}
          </Text>
          <ArrowRight size={18} color={colors.white} strokeWidth={2} />
        </Pressable>

        <Text style={styles.disclaimer}>
          Preliminary decision-support tool only. Always verify original deeds
          with a qualified property-law professional.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  brandMark: {
    width: 30,
    height: 30,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },
  brandTag: {
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
  skipBtn: {
    minHeight: touchTarget.minHeight,
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
  },
  skipPlaceholder: {
    minHeight: touchTarget.minHeight,
    width: 44,
  },
  skipText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.textSecondary,
  },
  slide: {
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xxl,
    gap: spacing.md,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: radii.lg,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  stepLabel: {
    fontSize: typography.fontSize.xs,
    fontFamily: "monospace",
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
    letterSpacing: 0.8,
  },
  title: {
    fontSize: typography.fontSize.xxl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    letterSpacing: -0.4,
  },
  description: {
    fontSize: typography.fontSize.base,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  highlightsList: {
    gap: spacing.sm,
  },
  highlightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
  },
  highlightText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
    backgroundColor: colors.borderStrong,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.primary,
  },
  primaryBtn: {
    minHeight: touchTarget.minHeight + 4,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  primaryBtnPressed: {
    backgroundColor: colors.primaryPressed,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  primaryBtnText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.white,
  },
  disclaimer: {
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 16,
  },
});
