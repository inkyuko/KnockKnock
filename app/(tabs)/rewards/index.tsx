import { useState } from "react";
import { Alert, ScrollView, Text, TextInput, View } from "react-native";
import { AppButton } from "../../../components/ui/AppButton";
import { EmptyState } from "../../../components/ui/EmptyState";
import { PageContainer } from "../../../components/ui/SectionCard";
import { PageHeader } from "../../../components/ui/PageHeader";
import { CouponCard } from "../../../components/rewards/CouponCard";
import { canCreateCoupon } from "../../../hooks/useMissionPermissions";
import { useAppStore } from "../../../stores/appStore";
import { useRewardStore } from "../../../stores/rewardStore";

export default function RewardsScreen() {
  const activeProfile = useAppStore((state) => state.activeProfile);
  const role = activeProfile?.role;

  const coupons = useRewardStore((state) => state.coupons);
  const redemptions = useRewardStore((state) => state.redemptions);
  const pointBalanceByKid = useRewardStore((state) => state.pointBalanceByKid);
  const createCoupon = useRewardStore((state) => state.createCoupon);
  const purchaseCoupon = useRewardStore((state) => state.purchaseCoupon);
  const cancelRedemption = useRewardStore((state) => state.cancelRedemption);
  const approveRedemption = useRewardStore((state) => state.approveRedemption);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [costPoints, setCostPoints] = useState("50");
  const [stock, setStock] = useState("10");

  const isParent = canCreateCoupon(role);
  const kidPoint = role === "kid" && activeProfile ? pointBalanceByKid[activeProfile.id] ?? 0 : 0;
  const visibleCoupons = coupons.filter((item) => item.isActive || isParent);

  const handleCreateCoupon = () => {
    if (!activeProfile) {
      return;
    }

    const cost = Number(costPoints);
    const stockCount = Number(stock);
    if (!title.trim() || !description.trim() || cost <= 0 || stockCount < 0) {
      Alert.alert("입력 확인", "쿠폰 정보를 정확히 입력해 주세요.");
      return;
    }

    createCoupon({
      title: title.trim(),
      description: description.trim(),
      costPoints: cost,
      stock: stockCount,
      isActive: true,
      createdBy: activeProfile.id,
    });

    setTitle("");
    setDescription("");
    setCostPoints("50");
    setStock("10");
  };

  const handleBuy = (couponId: string) => {
    if (!activeProfile) {
      return;
    }

    const ok = purchaseCoupon(couponId, activeProfile.id);
    if (!ok) {
      Alert.alert("구매 실패", "포인트가 부족하거나 쿠폰이 소진되었어요.");
    }
  };

  if (!activeProfile) {
    return (
      <PageContainer>
        <EmptyState title="로그인이 필요해요" description="상점을 이용하려면 온보딩이 먼저 필요해요." />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        title="상점"
        subtitle={isParent ? "쿠폰 등록/승인" : `보유 포인트 ${kidPoint}P`}
      />
      <ScrollView showsVerticalScrollIndicator={false}>
        {isParent ? (
          <View className="knock-card p-4 gap-3 mb-4">
            <Text className="knock-title">쿠폰 등록</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="쿠폰 이름"
              className="h-12 rounded-full bg-white border border-violet-200 px-4"
            />
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="설명"
              className="h-12 rounded-full bg-white border border-violet-200 px-4"
            />
            <TextInput
              value={costPoints}
              onChangeText={setCostPoints}
              keyboardType="numeric"
              placeholder="필요 포인트"
              className="h-12 rounded-full bg-white border border-violet-200 px-4"
            />
            <TextInput
              value={stock}
              onChangeText={setStock}
              keyboardType="numeric"
              placeholder="재고"
              className="h-12 rounded-full bg-white border border-violet-200 px-4"
            />
            <AppButton title="쿠폰 추가" onPress={handleCreateCoupon} />
          </View>
        ) : null}

        <Text className="knock-title mb-2">보유 쿠폰</Text>
        {visibleCoupons.length === 0 ? (
          <EmptyState title="쿠폰이 없어요" description="부모님이 쿠폰을 먼저 등록해 주세요." />
        ) : (
          <View className="gap-3">
            {visibleCoupons.map((coupon) => (
              <CouponCard
                key={coupon.id}
                coupon={coupon}
                canBuy={role === "kid"}
                onBuy={role === "kid" ? () => handleBuy(coupon.id) : undefined}
              />
            ))}
          </View>
        )}

        <Text className="knock-title mt-6 mb-2">요청 관리</Text>
        {redemptions.length === 0 ? (
          <EmptyState title="요청이 없어요" description="쿠폰 사용 요청이 들어오면 승인 처리 목록이 만들어집니다." />
        ) : (
          <View className="gap-3 pb-8">
            {redemptions
              .slice()
              .reverse()
              .map((request) => {
                const coupon = coupons.find((item) => item.id === request.couponId);

                return (
                  <View key={request.id} className="knock-card p-4 gap-2">
                    <Text className="font-bold text-slate-900">{coupon?.title ?? "삭제된 쿠폰"}</Text>
                    <Text className="text-xs text-slate-500">요청자: {request.kidId}</Text>
                    <Text className="text-xs text-slate-500">상태: {request.status}</Text>

                    {isParent && request.status === "requested" ? (
                      <View className="flex-row gap-2">
                        <View className="flex-1">
                          <AppButton
                            title="거절"
                            variant="danger"
                            onPress={() => cancelRedemption(request.id)}
                          />
                        </View>
                        <View className="flex-1">
                          <AppButton
                            title="승인"
                            onPress={() => approveRedemption(request.id, activeProfile.id)}
                          />
                        </View>
                      </View>
                    ) : null}
                  </View>
                );
              })}
          </View>
        )}
      </ScrollView>
    </PageContainer>
  );
}
