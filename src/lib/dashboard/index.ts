import { dashboardData, mockAiBannerData } from "@/data/dashboardData";
import { progressPercent } from "@/lib/progress";
import { getProfile } from "@/lib/user";
import { dashboardService } from "@/services/dashboard.service";
import type { Jenjang } from "@/types/auth";
import type {
  AiBannerData,
  DashboardApiResponse,
  DashboardResponse,
  ModuleData,
  ModuleSectionData,
} from "@/types/dashboard";
import type { ExampleApiResult } from "@/types/example";


/**
 * Menentukan apakah progress topik sudah selesai.
 */
export function isTopicCompleted(topic: DashboardResponse): boolean {
  const { finished, total } = topic.progress;
  return total > 0 && finished >= total;
}

/**
 * Memformat satu item response `/learning/topics` menjadi `ModuleData`.
 */
export function formatTopicToModuleData(topic: DashboardResponse): ModuleData {
  const { finished, total } = topic.progress;

  return {
    id: topic.id,
    category: topic.subjectName,
    title: topic.title,
    description: topic.description,
    progressPercentage: progressPercent(finished, total),
    progressCurrent: finished,
    progressTotal: total,
    href: `/learning/materials?topicId=${topic.id}`,
  };
}

/**
 * Memformat hasil fetch `/learning/topics` menjadi `inProgressSection`,
 * `completedSection`, dan `aiBanner` dengan `actionHref` mengarah ke
 * topik pertama pada `inProgressSection`.
 */
export function formatDashboardData(
  topicsInput: DashboardResponse | DashboardResponse[] | null | undefined,
  baseAiBanner: AiBannerData = mockAiBannerData,
): Pick<DashboardApiResponse, "aiBanner" | "inProgressSection" | "completedSection"> {
  const topics = Array.isArray(topicsInput)
    ? topicsInput
    : topicsInput
      ? [topicsInput]
      : [];

  const inProgressModules: ModuleData[] = [];
  const completedModules: ModuleData[] = [];

  for (const topic of topics) {
    const moduleItem = formatTopicToModuleData(topic);

    if (isTopicCompleted(topic)) {
      completedModules.push(moduleItem);
    } else {
      inProgressModules.push(moduleItem);
    }
  }

  const inProgressSection: ModuleSectionData = {
    id: "section-in-progress",
    title: "Sedang Dipelajari",
    modules: inProgressModules,
  };

  const completedSection: ModuleSectionData = {
    id: "section-completed",
    title: "Selesai Dipelajari",
    modules: completedModules,
    emptyMessage:
      "Belum ada modul yang selesai kamu pelajari. Ayo selesaikan modul pertamamu!",
  };

  const firstInProgressTopic = inProgressModules[0];
  const aiBanner: AiBannerData = {
    ...baseAiBanner,
    actionHref: firstInProgressTopic
      ? `/eksplorasi/${firstInProgressTopic.id}`
      : baseAiBanner.actionHref,
  };

  return {
    aiBanner,
    inProgressSection,
    completedSection,
  };
}

/**
 * Helper untuk memformat langsung `ExampleApiResult` dari `dashboardService.getDashboard()`.
 */
function formatDashboardApiResult(
  result: ExampleApiResult<DashboardResponse | DashboardResponse[]>,
  baseAiBanner?: AiBannerData,
): Pick<DashboardApiResponse, "aiBanner" | "inProgressSection" | "completedSection"> {
  return formatDashboardData(result.body.data, baseAiBanner);
}

export async function fetchDashboard(level?: Jenjang): Promise<
  Pick<DashboardApiResponse, "aiBanner" | "inProgressSection" | "completedSection">
> {
  const userLevel = level ?? getProfile()?.educationLevel;
  const data = await dashboardService.getDashboard(userLevel);
  return formatDashboardApiResult(data, dashboardData.aiBanner);
}