import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Scale } from "lucide-react-native";
import { colors, radii, spacing, typography } from "../../theme/tokens";
import { LEGAL_DISCLAIMER } from "../../utils/constants";

interface DisclaimerBannerProps {
  text?: string;
}

export const DisclaimerBanner: React.FC<DisclaimerBannerProps> = ({
  text = LEGAL_DISCLAIMER,
}) => {
  return (
    <View style={styles.container}>
      <Scale size={16} color={colors.primary} style={styles.icon} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  icon: {
    marginTop: 2,
  },
  text: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    lineHeight: 18,
    color: colors.textSecondary,
  },
});

export default DisclaimerBanner;
