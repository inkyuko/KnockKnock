import React from "react";
import { Text, View } from "react-native";

interface AvatarProps {
  name: string;
}

export function Avatar({ name }: AvatarProps) {
  const label = name?.[0]?.toUpperCase() ?? "?";

  return (
    <View className="h-12 w-12 rounded-full bg-violet-100 items-center justify-center">
      <Text className="text-violet-700 text-lg font-black">{label}</Text>
    </View>
  );
}
