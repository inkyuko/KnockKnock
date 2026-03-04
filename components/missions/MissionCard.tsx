import React from "react";
import { Pressable, Text, View } from "react-native";
import { Mission, SubmissionReviewStatus } from "../../types/domain";
import { missionStatusClasses } from "../../constants/designSystem";
import { AppButton } from "../ui/AppButton";
import { StatusBadge } from "../ui/StatusBadge";
import { formatDateTime } from "../../utils/date";

interface MissionCardProps {
  mission: Mission;
  role: "parent" | "kid";
  onPress?: () => void;
  onDelete?: () => void;
  onKnock?: () => void;
  onEdit?: () => void;
  submissionStatus?: SubmissionReviewStatus;
}

export function MissionCard({ mission, role, onPress, onDelete, onKnock, onEdit, submissionStatus }: MissionCardProps) {
  const statusClass = missionStatusClasses[mission.status];

  return (
    <View className="knock-card p-4 gap-3">
      <Pressable onPress={onPress} className="gap-2">
        <View className="flex-row justify-between items-start">
          <Text className="text-lg font-bold text-slate-900 flex-1 pr-2">{mission.title}</Text>
          <StatusBadge
            label={mission.status}
            className={`${statusClass}`}
            variant={mission.status === "approved" ? "success" : mission.status === "rejected" ? "danger" : mission.status === "submitted" ? "warn" : "default"}
          />
        </View>
        <Text className="text-sm text-slate-500">{mission.description}</Text>
        <View className="flex-row justify-between">
          <Text className="text-sm text-slate-400">보상 {mission.pointsReward}P</Text>
          <Text className="text-xs text-slate-400">마감 {formatDateTime(mission.dueAt)}</Text>
        </View>
      </Pressable>

      {role === "kid" ? (
        <View className="flex-row items-center gap-2">
          {submissionStatus === "pending" ? (
            <Text className="text-xs text-amber-700 bg-amber-100 rounded-full px-3 py-1">심사 대기중</Text>
          ) : null}
          {submissionStatus === "approved" ? (
            <Text className="text-xs text-emerald-700 bg-emerald-100 rounded-full px-3 py-1">승인됨</Text>
          ) : null}
          {submissionStatus === "rejected" ? (
            <Text className="text-xs text-rose-700 bg-rose-100 rounded-full px-3 py-1">반려됨</Text>
          ) : null}
          <View className="flex-1" />
          {mission.status !== "approved" && mission.status !== "expired" ? (
            <AppButton
              title={submissionStatus === "pending" ? "요청 제출됨" : "Knock"}
              variant="ghost"
              disabled={submissionStatus === "pending"}
              onPress={onKnock}
            />
          ) : null}
        </View>
      ) : null}

      {role === "parent" ? (
        <View className="flex-row gap-2">
          <AppButton title="상세" onPress={onPress} style={{ flex: 1 }} />
          <AppButton title="수정" onPress={onEdit} variant="ghost" />
          <AppButton title="삭제" onPress={onDelete} variant="danger" />
        </View>
      ) : null}
    </View>
  );
}
