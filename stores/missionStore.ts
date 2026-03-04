import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createId } from "../utils/id";
import {
  Frequency,
  Mission,
  MissionSubmission,
  SubmissionReviewStatus,
} from "../types/domain";
import { cloneSeedMissions, cloneSeedSubmissions } from "../mocks/seedData";
import { useRewardStore } from "./rewardStore";

interface MissionCreatePayload {
  title: string;
  description: string;
  pointsReward: number;
  dueAt: string;
  frequency: Frequency;
  createdBy: string;
  assignedTo?: string[];
}

interface MissionState {
  missions: Mission[];
  submissions: MissionSubmission[];
  seedMissionData: () => void;
  createMission: (payload: MissionCreatePayload) => void;
  updateMission: (missionId: string, patch: Partial<Mission>) => void;
  deleteMission: (missionId: string) => void;
  submitMission: (missionId: string, kidId: string, evidenceUri: string, note?: string) => boolean;
  reviewSubmission: (submissionId: string, status: SubmissionReviewStatus, reviewerId: string, note?: string) => boolean;
}

function getDefaultState() {
  return {
    missions: cloneSeedMissions(),
    submissions: cloneSeedSubmissions(),
  };
}

export const useMissionStore = create<MissionState>()(
  persist(
    (set, get) => ({
      ...getDefaultState(),
      seedMissionData() {
        set(getDefaultState());
      },
      createMission(payload) {
        const mission: Mission = {
          id: createId("mission"),
          title: payload.title,
          description: payload.description,
          pointsReward: payload.pointsReward,
          dueAt: payload.dueAt,
          frequency: payload.frequency,
          status: "open",
          createdBy: payload.createdBy,
          assignedTo: payload.assignedTo,
        };

        set((state) => ({
          missions: [...state.missions, mission],
        }));
      },
      updateMission(missionId, patch) {
        set((state) => ({
          missions: state.missions.map((mission) =>
            mission.id === missionId ? { ...mission, ...patch } : mission,
          ),
        }));
      },
      deleteMission(missionId) {
        set((state) => ({
          missions: state.missions.filter((mission) => mission.id !== missionId),
          submissions: state.submissions.filter((submission) => submission.missionId !== missionId),
        }));
      },
      submitMission(missionId, kidId, evidenceUri, note) {
        const state = get();
        const mission = state.missions.find((item) => item.id === missionId);
        if (!mission || mission.status !== "open") {
          return false;
        }

        const hasPending = state.submissions.some(
          (submission) =>
            submission.missionId === missionId &&
            submission.kidId === kidId &&
            submission.status === "pending",
        );

        if (hasPending) {
          return false;
        }

        const submission: MissionSubmission = {
          id: createId("submission"),
          missionId,
          kidId,
          evidenceUri,
          note,
          status: "pending",
          submittedAt: new Date().toISOString(),
        };

        set((prev) => ({
          missions: prev.missions.map((item) =>
            item.id === missionId && item.status === "open" ? { ...item, status: "submitted" } : item,
          ),
          submissions: [...prev.submissions, submission],
        }));

        return true;
      },
      reviewSubmission(submissionId, status, reviewerId, note) {
        const state = get();
        const submission = state.submissions.find((item) => item.id === submissionId);

        if (!submission || submission.status !== "pending") {
          return false;
        }

        const mission = state.missions.find((item) => item.id === submission.missionId);
        if (!mission) {
          return false;
        }

        set((prev) => ({
          missions: prev.missions.map((item) => {
            if (item.id !== mission.id) {
              return item;
            }

            if (status === "approved") {
              return { ...item, status: "approved" };
            }

            return { ...item, status: "open" };
          }),
          submissions: prev.submissions.map((item) =>
            item.id === submissionId
              ? {
                  ...item,
                  status,
                  reviewedAt: new Date().toISOString(),
                  reviewerId,
                  reviewNote: note,
                }
              : item,
          ),
        }));

        if (status === "approved") {
          useRewardStore.getState().awardMissionPoints({
            kidId: submission.kidId,
            missionId: mission.id,
            submissionId,
            points: mission.pointsReward,
            description: `미션 승인: ${mission.title}`,
          });
        }

        return true;
      },
    }),
    {
      name: "knock-knock-mission-store",
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (!state || state.missions.length === 0) {
          state?.seedMissionData();
        }
      },
    }
  )
);
