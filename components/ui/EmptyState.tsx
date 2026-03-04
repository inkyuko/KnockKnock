import React from "react";
import { Text, View } from "react-native";
import { AppButton } from "./AppButton";

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View className="items-center justify-center py-12">
      <Text className="text-xl font-bold text-slate-900 mb-2">{title}</Text>
      {description ? <Text className="text-sm text-slate-500 mb-4 text-center">{description}</Text> : null}
      {onAction && actionLabel ? <AppButton title={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}
