import { useCallback, useMemo, useState } from "react";
import { Alert, ScrollView, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { AppButton } from "../../../components/ui/AppButton";
import { EmptyState } from "../../../components/ui/EmptyState";
import { MissionCard } from "../../../components/missions/MissionCard";
import { PageContainer } from "../../../components/ui/SectionCard";
import { PageHeader } from "../../../components/ui/PageHeader";
import { SubmissionReviewStatus } from "../../../types/domain";
import { canWriteMission } from "../../../hooks/useMissionPermissions";
import { useAppStore } from "../../../stores/appStore";
import { useMissionStore } from "../../../stores/missionStore";
import { pickEvidenceImage } from "../../../utils/imagePicker";

export default function MissionsScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pointsReward, setPointsReward] = useState("30");
  const [dueAt, setDueAt] = useState("");

  const activeProfile = useAppStore((state) => state.activeProfile);
  const missions = useMissionStore((state) => state.missions);
  const submissions = useMissionStore((state) => state.submissions);
  const createMission = useMissionStore((state) => state.createMission);
  const deleteMission = useMissionStore((state) => state.deleteMission);
  const submitMission = useMissionStore((state) => state.submitMission);

  const role = activeProfile?.role ?? "kid";
  const canWrite = canWriteMission(role);

  const seedDue = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 2);
    return date.toISOString();
  }, []);

  const handleCreate = () => {
    if (!activeProfile) {
      return;
    }

    if (!title.trim()) {
      Alert.alert("입력 필요", "미션 제목을 입력하세요.");
      return;
    }

    const reward = Number(pointsReward);
    if (Number.isNaN(reward) || reward <= 0) {
      Alert.alert("입력 필요", "포인트는 1 이상이어야 해요.");
      return;
    }

    createMission({
      title: title.trim(),
      description: description.trim(),
      pointsReward: reward,
      dueAt: dueAt || seedDue,
      frequency: "daily",
      createdBy: activeProfile.id,
      assignedTo: ["user_kid"],
    });

    setTitle("");
    setDescription("");
    setPointsReward("30");
    setDueAt("");
  };

  const pickImageAndSubmit = useCallback(
    async (missionId: string) => {
      if (!activeProfile || role !== "kid") {
        return;
      }

      const uri = await pickEvidenceImage();
      if (!uri) {
        return;
      }

      const ok = submitMission(missionId, activeProfile.id, uri, "스마트한 완료 인증");
      if (!ok) {
        Alert.alert("제출 실패", "이미 제출 대기 중이거나 미션 상태가 변경되었어요.");
      }
    },
    [activeProfile, role, submitMission],
  );

  const getSubmissionStatus = useCallback(
    (missionId: string): SubmissionReviewStatus | undefined => {
      if (!activeProfile || role !== "kid") {
        return undefined;
      }

      const currentSubmission = submissions
        .slice()
        .reverse()
        .find((item) => item.missionId === missionId && item.kidId === activeProfile.id);

      return currentSubmission?.status;
    },
    [activeProfile, role, submissions],
  );

  if (!activeProfile) {
    return <EmptyState title="온보딩이 필요해요" description="미션을 이용하려면 프로필을 먼저 선택하세요." />;
  }

  return (
    <PageContainer>
      <PageHeader
        title="미션"
        subtitle={
          canWrite
            ? "부모님은 미션을 생성하고 아이의 제출을 승인할 수 있어요."
            : "아이 모드: 미션을 확인하고 사진을 인증해 제출해 주세요."
        }
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {canWrite ? (
          <View className="knock-card p-4 gap-3 mb-4">
            <Text className="knock-title">새 미션 만들기</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="미션 제목"
              className="h-12 rounded-full bg-white border border-violet-200 px-4"
            />
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="설명"
              className="h-12 rounded-full bg-white border border-violet-200 px-4"
            />
            <TextInput
              value={pointsReward}
              onChangeText={setPointsReward}
              keyboardType="numeric"
              placeholder="보상 포인트"
              className="h-12 rounded-full bg-white border border-violet-200 px-4"
            />
            <TextInput
              value={dueAt}
              onChangeText={setDueAt}
              placeholder={`마감일 ISO (${new Date(seedDue).toLocaleDateString()})`}
              className="h-12 rounded-full bg-white border border-violet-200 px-4"
            />
            <AppButton title="미션 등록" onPress={handleCreate} />
          </View>
        ) : null}

        {missions.length === 0 ? (
          <EmptyState title="등록된 미션이 없어요" description="부모님이 미션을 추가하면 여기에 보여요." />
        ) : (
          <View className="gap-3 pb-6">
            {missions.map((mission) => (
              <MissionCard
                key={mission.id}
                mission={mission}
                role={role}
                submissionStatus={getSubmissionStatus(mission.id)}
            onPress={() => router.push(`/(tabs)/missions/${mission.id}`)}
            onDelete={canWrite ? () => deleteMission(mission.id) : undefined}
            onKnock={() => pickImageAndSubmit(mission.id)}
            onEdit={() => router.push(`/(tabs)/missions/${mission.id}`)}
          />
            ))}
          </View>
        )}
      </ScrollView>
    </PageContainer>
  );
}
