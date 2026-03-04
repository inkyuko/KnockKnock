import React from "react";
import { Image, Text, View } from "react-native";
import { MissionSubmission } from "../../types/domain";
import { StatusBadge } from "../ui/StatusBadge";
import { formatDateTime } from "../../utils/date";
import { AppButton } from "../ui/AppButton";

interface SubmissionRowProps {
  submission: MissionSubmission;
  onApprove?: () => void;
  onReject?: () => void;
  canReview?: boolean;
}

export function SubmissionRow({ submission, onApprove, onReject, canReview }: SubmissionRowProps) {
  return (
    <View className="knock-card p-3 gap-2">
      <View className="flex-row justify-between items-start">
        <Text className="text-sm font-semibold text-slate-900">제출 시각: {formatDateTime(submission.submittedAt)}</Text>
        <StatusBadge
          label={submission.status}
          variant={submission.status === "approved" ? "success" : submission.status === "rejected" ? "danger" : "warn"}
        />
      </View>
      {submission.evidenceUri ? <Image className="w-full h-44 rounded-xl" source={{ uri: submission.evidenceUri }} /> : null}
      {submission.note ? <Text className="text-sm text-slate-600">메모: {submission.note}</Text> : null}
      {submission.reviewNote ? <Text className="text-xs text-slate-500">코멘트: {submission.reviewNote}</Text> : null}
      {canReview && submission.status === "pending" ? (
        <View className="flex-row gap-2 mt-2">
          <View className="flex-1" />
          <View className="flex-row gap-2">
            <AppButton
              title="반려"
              variant="danger"
              onPress={onReject}
              disabled={!onReject}
            />
            <AppButton
              title="승인"
              onPress={onApprove}
              disabled={!onApprove}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}
