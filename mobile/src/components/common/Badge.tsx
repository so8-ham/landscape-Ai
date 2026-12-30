import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { getRiskBadgeTone, getStatusBadgeTone } from "../../utils/formatters";
import { radii, typography } from "../../theme/tokens";

interface BadgeProps {
  label: string;
  variant?: "risk" | "status";
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = "status" }) => {
  const tone =
    variant === "risk" ? getRiskBadgeTone(label) : getStatusBadgeTone(label);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: tone.backgroundColor,
          borderColor: tone.borderColor,
        },
      ]}
    >
      <Text style={[styles.text, { color: tone.textColor }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: radii.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
});

export default Badge;
