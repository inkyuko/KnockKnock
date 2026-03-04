import React from "react";
import { Text, View } from "react-native";
import { formatPoints } from "../../utils/format";

interface PointBalanceBadgeProps {
  kidName: string;
  points: number;
}

export function PointBalanceBadge({ kidName, points }: PointBalanceBadgeProps) {
  return (
    <View className="rounded-full bg-white px-4 py-3 border border-violet-100 shadow-sm">
      <Text className="text-xs text-slate-500">{kidName} 포인트</Text>
      <Text className="text-xl font-black text-violet-700">{formatPoints(points)}</Text>
    </View>
  );
}
