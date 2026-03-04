import React from "react";
import { Text, View } from "react-native";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
}

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <View className="mb-4 gap-1">
      <Text className="knock-title text-2xl">{title}</Text>
      {subtitle ? <Text className="knock-subtitle">{subtitle}</Text> : null}
    </View>
  );
}

