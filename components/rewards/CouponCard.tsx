import React from "react";
import { Text, View } from "react-native";
import { RewardCoupon } from "../../types/domain";
import { AppButton } from "../ui/AppButton";

interface CouponCardProps {
  coupon: RewardCoupon;
  canBuy: boolean;
  onBuy?: () => void;
  onEdit?: () => void;
}

export function CouponCard({ coupon, canBuy, onBuy, onEdit }: CouponCardProps) {
  return (
    <View className="knock-card p-4 gap-3">
      <Text className="text-lg font-bold text-slate-900">{coupon.title}</Text>
      <Text className="text-sm text-slate-600">{coupon.description}</Text>
      <View className="flex-row justify-between items-center">
        <Text className="text-sm text-slate-500">남은 재고 {coupon.stock}개</Text>
        <Text className="text-sm font-semibold">{coupon.costPoints}P</Text>
      </View>
      <View className="flex-row gap-2">
        {onBuy && canBuy ? <AppButton title="구매" onPress={onBuy} className="flex-1" /> : null}
        {onEdit ? <AppButton title="수정" onPress={onEdit} variant="ghost" /> : null}
      </View>
    </View>
  );
}
