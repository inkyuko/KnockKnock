import { useMemo, useState } from "react";
import { Alert, ScrollView, Text, TextInput, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { AppButton } from "../../../components/ui/AppButton";
import { EmptyState } from "../../../components/ui/EmptyState";
import { PageContainer } from "../../../components/ui/SectionCard";
import { PageHeader } from "../../../components/ui/PageHeader";
import { SubmissionRow } from "../../../components/missions/SubmissionRow";
import { canReviewSubmission, canWriteMission } from "../../../hooks/useMissionPermissions";
import { useAppStore } from "../../../stores/appStore";
import { useMissionStore } from "../../../stores/missionStore";
import { formatDateTime } from "../../../utils/date";
import { pickEvidenceImage } from "../../../utils/imagePicker";

export default function MissionDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const missionId = params.id;

  const activeProfile = useAppStore((state) => state.activeProfile);
  const missions = useMissionStore((state) => state.missions);
  const submissions = useMissionStore((state) => state.submissions);
  const updateMission = useMissionStore((state) => state.updateMission);
  const reviewSubmission = useMissionStore((state) => state.reviewSubmission);
  const submitMission = useMissionStore((state) => state.submitMission);

  const mission = missions.find((item) => item.id === missionId);
  const role = activeProfile?.role ?? "kid";
  const roleCanWrite = canWriteMission(role);
  const roleCanReview = canReviewSubmission(role);

  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pointsReward, setPointsReward] = useState("");
  const [reviewNote, setReviewNote] = useState("");

  const missionSubmissions = useMemo(
    () => submissions.filter((item) => item.missionId === missionId),
    [submissions, missionId],
  );

  const kidsOwnSubmission = useMemo(() => {
    if (!activeProfile || role !== "kid") {
      return undefined;
    }

    return missionSubmissions
      .slice()
      .reverse()
      .find((item) => item.kidId === activeProfile.id);
  }, [missionSubmissions, activeProfile, role]);

  const toggleEdit = () => {
    if (!mission) {
      return;
    }

    if (!isEditing) {
      setTitle(mission.title);
      setDescription(mission.description);
      setPointsReward(mission.pointsReward.toString());
      setIsEditing(true);
      return;
    }

    const nextPoint = Number(pointsReward);
    if (Number.isNaN(nextPoint) || nextPoint <= 0) {
      Alert.alert("입력 오류", "포인트는 1 이상이어야 합니다.");
      return;
    }

    updateMission(mission.id, {
      title: title.trim() || mission.title,
      description: description.trim() || mission.description,
      pointsReward: nextPoint,
    });

    setIsEditing(false);
  };

  const handleReview = (submissionId: string, status: "approved" | "rejected") => {
    if (!activeProfile) {
      return;
    }

    reviewSubmission(submissionId, status, activeProfile.id, reviewNote || undefined);
    setReviewNote("");
  };

  const handleSubmit = async () => {
    if (!activeProfile || role !== "kid" || !mission) {
      return;
    }

    const uri = await pickEvidenceImage();
    if (!uri) {
      return;
    }
    if (!submitMission(mission.id, activeProfile.id, uri)) {
      Alert.alert("제출 실패", "이미 진행 중인 제출이 있어요.");
    }
  };

  if (!activeProfile) {
    return <EmptyState title="로그인 필요" description="온보딩을 통해 로그인해 주세요." />;
  }

  if (!mission) {
    return <EmptyState title="미션을 찾을 수 없습니다" description="주소가 잘못되었거나 삭제된 미션입니다." />;
  }

  return (
    <PageContainer>
      <PageHeader
        title={mission.title}
        subtitle={
          roleCanWrite
            ? "부모 모드: 제출물을 승인 또는 반려하세요."
            : "아이 모드: 인증샷을 촬영/업로드해 제출하세요."
        }
      />
      <ScrollView>
        <View className="knock-card p-4 gap-3 mt-3">
          <Text className="text-sm text-slate-500">미션 설명</Text>
          <Text className="text-base text-slate-800">
            {isEditing ? description : mission.description}
          </Text>

          <Text className="text-xs text-slate-400">마감: {formatDateTime(mission.dueAt)}</Text>
          <Text className="text-xs text-slate-400">보상: {mission.pointsReward}P</Text>

          {roleCanWrite ? (
            <View className="mt-3 gap-2">
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="제목"
                editable={isEditing}
                className="h-11 rounded-full px-3 bg-violet-50 border border-violet-200"
              />
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="설명"
                editable={isEditing}
                className="h-11 rounded-full px-3 bg-violet-50 border border-violet-200"
              />
              <TextInput
                value={pointsReward}
                onChangeText={setPointsReward}
                keyboardType="numeric"
                editable={isEditing}
                className="h-11 rounded-full px-3 bg-violet-50 border border-violet-200 mb-2"
              />
              <AppButton
                title={isEditing ? "변경 저장" : "미션 정보 수정"}
                variant={isEditing ? "primary" : "ghost"}
                onPress={toggleEdit}
              />
            </View>
          ) : null}
        </View>

        {role === "kid" ? (
          <View className="mt-3">
            {kidsOwnSubmission?.status === "approved" ? (
              <View className="knock-card p-4">
                <Text className="text-sm text-emerald-700">이미 승인된 제출입니다. 멋져요!</Text>
              </View>
            ) : kidsOwnSubmission?.status === "pending" ? (
              <View className="knock-card p-4">
                <Text className="text-sm text-amber-700">제출 후 승인 대기 중입니다.</Text>
              </View>
            ) : (
              <AppButton title="사진 인증 제출" onPress={handleSubmit} />
            )}
          </View>
        ) : null}

        <View className="mt-3 gap-2">
          <Text className="knock-title">제출 목록</Text>
          {missionSubmissions.length === 0 ? (
            <EmptyState title="제출이 아직 없습니다" description="아이의 인증이 오면 여기 표시됩니다." />
          ) : (
            missionSubmissions
              .slice()
              .reverse()
              .map((item) => (
                <SubmissionRow
                  key={item.id}
                  submission={item}
                  canReview={roleCanReview}
                  onApprove={roleCanReview ? () => handleReview(item.id, "approved") : undefined}
                  onReject={roleCanReview ? () => handleReview(item.id, "rejected") : undefined}
                />
              ))
          )}
        </View>

        {roleCanReview ? (
          <View className="mt-3 knock-card p-4 gap-2">
            <Text className="text-sm text-slate-600">리뷰 메모</Text>
            <TextInput
              value={reviewNote}
              onChangeText={setReviewNote}
              placeholder="반려 사유 또는 칭찬 멘트"
              className="h-14 rounded-2xl border border-violet-200 bg-violet-50 px-3"
              multiline
            />
          </View>
        ) : null}
      </ScrollView>
    </PageContainer>
  );
}
