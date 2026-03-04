import { Role } from "../types/domain";

export function canWriteMission(role?: Role) {
  return role === "parent";
}

export function canReviewSubmission(role?: Role) {
  return role === "parent";
}

export function canBuyRewards(role?: Role) {
  return role === "kid";
}

export function canCreateCoupon(role?: Role) {
  return role === "parent";
}

export function useMissionPermissions(role?: Role) {
  return {
    canWriteMission: canWriteMission(role),
    canReviewSubmission: canReviewSubmission(role),
    canBuyRewards: canBuyRewards(role),
    canCreateCoupon: canCreateCoupon(role),
  };
}
