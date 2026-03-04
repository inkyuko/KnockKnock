import { createId } from "../utils/id";
import {
  Mission,
  MissionSubmission,
  PointTransaction,
  RewardCoupon,
  RewardRedemption,
  UserProfile,
} from "../types/domain";

export const seedProfiles: UserProfile[] = [
  {
    id: "user_parent",
    name: "하나 엄마",
    role: "parent",
    createdAt: new Date().toISOString(),
  },
  {
    id: "user_kid",
    name: "똑똑이",
    role: "kid",
    createdAt: new Date().toISOString(),
  },
];

export const seedMissions: Mission[] = [
  {
    id: createId("mission"),
    title: "양치 3회 완료",
    description: "아침·점심·저녁 양치 인증 사진 한 장 찍어 보내기",
    pointsReward: 30,
    dueAt: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
    frequency: "daily",
    status: "open",
    createdBy: "user_parent",
    assignedTo: ["user_kid"],
  },
  {
    id: createId("mission"),
    title: "방 정리", 
    description: "침대 정리와 장난감 정리 후 사진 보내기",
    pointsReward: 40,
    dueAt: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(),
    frequency: "weekly",
    status: "open",
    createdBy: "user_parent",
    assignedTo: ["user_kid"],
  },
  {
    id: createId("mission"),
    title: "공부 끝나고 독서 20분", 
    description: "책 읽는 모습을 촬영해 제출",
    pointsReward: 25,
    dueAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString(),
    frequency: "once",
    status: "open",
    createdBy: "user_parent",
    assignedTo: ["user_kid"],
  },
];

export const seedSubmissions: MissionSubmission[] = [
  {
    id: createId("submission"),
    missionId: seedMissions[0].id,
    kidId: "user_kid",
    evidenceUri: "",
    status: "pending",
    submittedAt: new Date().toISOString(),
    note: "아직 제출되지 않음 예시: URI 비워둠",
  },
];

export const seedCoupons: RewardCoupon[] = [
  {
    id: createId("coupon"),
    title: "치킨 1인분",
    description: "가족과 나가는 특별 보상",
    costPoints: 120,
    stock: 3,
    isActive: true,
    createdBy: "user_parent",
    createdAt: new Date().toISOString(),
  },
  {
    id: createId("coupon"),
    title: "놀이공원 한 번", 
    description: "다음 주말에 1시간 놀이공원", 
    costPoints: 200,
    stock: 2,
    isActive: true,
    createdBy: "user_parent",
    createdAt: new Date().toISOString(),
  },
  {
    id: createId("coupon"),
    title: "아이스크림",
    description: "선택한 아이와 오늘만 특별 아이스크림",
    costPoints: 50,
    stock: 8,
    isActive: true,
    createdBy: "user_parent",
    createdAt: new Date().toISOString(),
  },
];

export const seedPointBalances: Record<string, number> = {
  user_kid: 90,
};

export const seedRedemptions: RewardRedemption[] = [
  {
    id: createId("redeem"),
    couponId: seedCoupons[2].id,
    kidId: "user_kid",
    status: "requested",
    requestedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
];

export const seedTransactions: PointTransaction[] = [
  {
    id: createId("txn"),
    kidId: "user_kid",
    type: "earn",
    amount: 30,
    description: "미션 승인: 양치 3회 완료",
    missionId: seedMissions[0].id,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: createId("txn"),
    kidId: "user_kid",
    type: "spend",
    amount: 50,
    description: "쿠폰 요청: 아이스크림",
    redemptionId: seedRedemptions[0].id,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
];

export function cloneSeedMissions() {
  return JSON.parse(JSON.stringify(seedMissions)) as Mission[];
}

export function cloneSeedSubmissions() {
  return JSON.parse(JSON.stringify(seedSubmissions)) as MissionSubmission[];
}

export function cloneSeedCoupons() {
  return JSON.parse(JSON.stringify(seedCoupons)) as RewardCoupon[];
}

export function cloneSeedRedemptions() {
  return JSON.parse(JSON.stringify(seedRedemptions)) as RewardRedemption[];
}

export function cloneSeedPointBalances() {
  return JSON.parse(JSON.stringify(seedPointBalances)) as Record<string, number>;
}

export function cloneSeedTransactions() {
  return JSON.parse(JSON.stringify(seedTransactions)) as PointTransaction[];
}
