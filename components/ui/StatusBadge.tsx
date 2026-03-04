import React from "react";
import { Text, View } from "react-native";

interface StatusBadgeProps {
  label: string;
  className?: string;
  variant?: "default" | "success" | "warn" | "danger";
}

const variantMap: Record<NonNullable<StatusBadgeProps["variant"]>, string> = {
  default: "bg-slate-100 text-slate-700",
  success: "bg-emerald-100 text-emerald-700",
  warn: "bg-amber-100 text-amber-700",
  danger: "bg-rose-100 text-rose-700",
};

export function StatusBadge({ label, className = "", variant = "default" }: StatusBadgeProps) {
  return (
    <View className={`px-2 py-1 rounded-full ${variantMap[variant]} ${className}`}>
      <Text className={`text-xs font-bold ${variantMap[variant].split(" ")[1]}`}>{label}</Text>
    </View>
  );
}
