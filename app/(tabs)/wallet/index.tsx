import { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import { EmptyState } from "../../../components/ui/EmptyState";
import { PageContainer } from "../../../components/ui/SectionCard";
import { PageHeader } from "../../../components/ui/PageHeader";
import { useAppStore } from "../../../stores/appStore";
import { useRewardStore } from "../../../stores/rewardStore";
import { PointTransaction } from "../../../types/domain";
import { formatDateTime } from "../../../utils/date";

function historyText(tx: PointTransaction) {
  const sign = tx.type === "earn" ? "+" : tx.type === "refund" ? "(환불) +" : "-";

  return `${sign} ${tx.amount}P`; 
}

export default function WalletScreen() {
  const activeProfile = useAppStore((state) => state.activeProfile);
  const pointBalanceByKid = useRewardStore((state) => state.pointBalanceByKid);
  const pointLedger = useRewardStore((state) => state.pointLedger);

  const visibleHistory = useMemo(() => {
    if (!activeProfile) {
      return [] as PointTransaction[];
    }

    if (activeProfile.role === "kid") {
      return pointLedger.filter((item) => item.kidId === activeProfile.id);
    }

    return pointLedger;
  }, [activeProfile, pointLedger]);

  if (!activeProfile) {
    return (
      <PageContainer>
        <EmptyState title="로그인 필요" description="포인트 내역은 온보딩 후 확인할 수 있어요." />
      </PageContainer>
    );
  }

  const totalWallet = Object.entries(pointBalanceByKid).reduce((acc, [, value]) => acc + value, 0);

  return (
    <PageContainer>
      <PageHeader title="포인트 지갑" subtitle="획득·사용 내역" />
      <View className="knock-card p-4 mb-4">
        {activeProfile.role === "kid" ? (
          <Text className="text-3xl font-black text-violet-700">{pointBalanceByKid[activeProfile.id] ?? 0}P</Text>
        ) : (
          <>
            <Text className="text-sm text-slate-500">가족 총 포인트</Text>
            <Text className="text-3xl font-black text-violet-700">{totalWallet}P</Text>
          </>
        )}
      </View>

      <ScrollView>
        {visibleHistory.length === 0 ? (
          <EmptyState title="내역이 없어요" description="미션 승인이나 쿠폰 구매 후 히스토리가 생겨요." />
        ) : (
          <View className="gap-3">
            {visibleHistory
              .slice()
              .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
              .map((history) => (
                <View key={history.id} className="knock-card p-4">
                  <Text className="text-sm text-slate-500">{formatDateTime(history.createdAt)}</Text>
                  <Text className="font-semibold text-slate-900">{history.description}</Text>
                  <Text className="text-right text-lg font-bold">
                    {historyText(history)}
                  </Text>
                  <Text className="text-xs text-slate-400 mt-1">kidId: {history.kidId}</Text>
                </View>
              ))}
          </View>
        )}
      </ScrollView>
    </PageContainer>
  );
}
