import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createId } from "../utils/id";
import {
  PointTransaction,
  RewardCoupon,
  RewardRedemption,
  TransactionType,
} from "../types/domain";
import {
  cloneSeedCoupons,
  cloneSeedPointBalances,
  cloneSeedRedemptions,
  cloneSeedTransactions,
} from "../mocks/seedData";

interface MissionRewardParams {
  kidId: string;
  missionId: string;
  submissionId: string;
  points: number;
  description: string;
}

interface RewardState {
  coupons: RewardCoupon[];
  redemptions: RewardRedemption[];
  pointBalanceByKid: Record<string, number>;
  pointLedger: PointTransaction[];
  seedRewardData: () => void;
  setCoupons: (list: RewardCoupon[]) => void;
  createCoupon: (coupon: Omit<RewardCoupon, "id" | "createdAt">) => string;
  purchaseCoupon: (couponId: string, kidId: string) => boolean;
  approveRedemption: (redemptionId: string, reviewedBy: string) => boolean;
  cancelRedemption: (redemptionId: string) => boolean;
  awardMissionPoints: (params: MissionRewardParams) => void;
}

function getDefaultState() {
  return {
    coupons: cloneSeedCoupons(),
    redemptions: cloneSeedRedemptions(),
    pointBalanceByKid: cloneSeedPointBalances(),
    pointLedger: cloneSeedTransactions(),
  };
}

export const useRewardStore = create<RewardState>()(
  persist(
    (set, get) => ({
      ...getDefaultState(),
      seedRewardData() {
        set(getDefaultState());
      },
      setCoupons(list) {
        set({ coupons: list });
      },
      createCoupon(coupon) {
        const newCouponId = createId("coupon");

        set((state) => ({
          coupons: [
            ...state.coupons,
            {
              id: newCouponId,
              title: coupon.title,
              description: coupon.description,
              costPoints: coupon.costPoints,
              stock: coupon.stock,
              isActive: coupon.isActive,
              createdBy: coupon.createdBy,
              createdAt: new Date().toISOString(),
            },
          ],
        }));

        return newCouponId;
      },
      purchaseCoupon(couponId, kidId) {
        const state = get();
        const coupon = state.coupons.find((item) => item.id === couponId);
        if (!coupon || !coupon.isActive || coupon.stock <= 0) {
          return false;
        }

        const currentPoint = state.pointBalanceByKid[kidId] ?? 0;
        if (currentPoint < coupon.costPoints) {
          return false;
        }

        const redemptionId = createId("redeem");
        const redemption: RewardRedemption = {
          id: redemptionId,
          couponId,
          kidId,
          status: "requested",
          requestedAt: new Date().toISOString(),
        };

        const transaction: PointTransaction = {
          id: createId("txn"),
          kidId,
          type: "spend",
          amount: coupon.costPoints,
          description: `쿠폰 사용 신청: ${coupon.title}`,
          redemptionId,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          coupons: state.coupons.map((item) =>
            item.id === couponId ? { ...item, stock: item.stock - 1 } : item,
          ),
          redemptions: [...state.redemptions, redemption],
          pointBalanceByKid: {
            ...state.pointBalanceByKid,
            [kidId]: currentPoint - coupon.costPoints,
          },
          pointLedger: [...state.pointLedger, transaction],
        }));

        return true;
      },
      approveRedemption(redemptionId, reviewedBy) {
        set((state) => {
          const redemption = state.redemptions.find((item) => item.id === redemptionId);
          if (!redemption || redemption.status === "confirmed") {
            return state;
          }

          return {
            redemptions: state.redemptions.map((item) =>
              item.id === redemptionId
                ? { ...item, status: "confirmed", approvedAt: new Date().toISOString(), reviewedBy }
                : item,
            ),
          };
        });

        return true;
      },
      cancelRedemption(redemptionId) {
        const state = get();
        const redemption = state.redemptions.find((item) => item.id === redemptionId);
        if (!redemption || redemption.status !== "requested") {
          return false;
        }

        const coupon = state.coupons.find((item) => item.id === redemption.couponId);
        if (!coupon) {
          return false;
        }

        const existingSpend = state.pointLedger.find((entry) => entry.redemptionId === redemptionId);
        if (!existingSpend) {
          return false;
        }

        const currentPoint = state.pointBalanceByKid[redemption.kidId] ?? 0;
        const refund: PointTransaction = {
          id: createId("txn"),
          kidId: redemption.kidId,
          type: "refund",
          amount: existingSpend.amount,
          description: `쿠폰 신청 취소: ${coupon.title}`,
          redemptionId,
          createdAt: new Date().toISOString(),
        };

        set((prev) => ({
          redemptions: prev.redemptions.filter((item) => item.id !== redemptionId),
          coupons: prev.coupons.map((item) =>
            item.id === coupon.id ? { ...item, stock: item.stock + 1 } : item,
          ),
          pointBalanceByKid: {
            ...prev.pointBalanceByKid,
            [redemption.kidId]: currentPoint + existingSpend.amount,
          },
          pointLedger: [...prev.pointLedger, refund],
        }));

        return true;
      },
      awardMissionPoints({ kidId, missionId, submissionId, points, description }) {
        const state = get();
        if (state.pointLedger.some((entry) => entry.submissionId === submissionId && entry.type === "earn")) {
          return;
        }

        const reward = createId("txn");

        set((prev) => ({
          pointBalanceByKid: {
            ...prev.pointBalanceByKid,
            [kidId]: (prev.pointBalanceByKid[kidId] ?? 0) + points,
          },
          pointLedger: [
            ...prev.pointLedger,
            {
              id: reward,
              kidId,
              type: "earn" as TransactionType,
              amount: points,
              missionId,
              submissionId,
              description,
              createdAt: new Date().toISOString(),
            },
          ],
        }));
      },
    }),
    {
      name: "knock-knock-reward-store",
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (!state || state.coupons.length === 0) {
          state?.seedRewardData();
        }
      },
    }
  )
);
