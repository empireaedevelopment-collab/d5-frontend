import { apiRequest } from "@/lib/api";

export type ReferralCombination =
  | "JOB_SEEKER_TO_JOB_SEEKER"
  | "JOB_SEEKER_TO_EMPLOYER"
  | "EMPLOYER_TO_JOB_SEEKER"
  | "EMPLOYER_TO_EMPLOYER";

export type ReferralRewardType =
  | "MEMBERSHIP_DISCOUNT"
  | "PLATFORM_CREDITS"
  | "EXTRA_JOB_APPLICATIONS"
  | "EXTRA_JOB_POSTINGS"
  | "MEMBERSHIP_EXTENSION";

export interface MemberReferralDashboard {
  isProgramActive: boolean;
  code: string;
  referralLink: string;
  stats: {
    totalReferrals: number;
    successfulReferrals: number;
    pendingReferrals: number;
    approvedRewardsCount: number;
    availableCredits: number;
  };
  referrals: Array<{
    id: string;
    combination: string;
    status: string;
    purchaseStatus: string;
    employerVerified: boolean;
    createdAt: string;
    referredUser: {
      fullName: string;
      role: string;
    };
    reward: {
      id: string;
      rewardType: string;
      rewardValue: number;
      remainingValue: number;
      status: string;
      expiresAt: string | null;
    } | null;
  }>;
  rewards: Array<{
    id: string;
    rewardType: string;
    rewardValue: number;
    remainingValue: number;
    status: string;
    approvedAt: string | null;
    redeemedAt: string | null;
    expiresAt: string | null;
    createdAt: string;
  }>;
  transactions: Array<{
    id: string;
    type: string;
    rewardType: string;
    amount: number;
    description: string;
    createdAt: string;
  }>;
}

export interface AdminReferralRule {
  id: string;
  isProgramActive: boolean;
  combination: ReferralCombination;
  isEnabled: boolean;
  eligiblePlanCodes: string[] | null;
  rewardType: ReferralRewardType;
  rewardValue: number;
  referredBonusType: ReferralRewardType | null;
  referredBonusValue: number;
  approvalMode: "AUTO" | "MANUAL";
  rewardExpiryDays: number | null;
  reverseOnRefund: boolean;
  cashbackEnabled: boolean;
}

export interface AdminReferralOverview {
  isProgramActive: boolean;
  stats: {
    totalReferrals: number;
    eligibleCount: number;
    rewardedCount: number;
    pendingRewardsCount: number;
    approvedRewardsCount: number;
  };
  rules: AdminReferralRule[];
  referrals: Array<{
    id: string;
    code: string;
    combination: string;
    status: string;
    purchaseStatus: string;
    employerVerified: boolean;
    eligibleAt: string | null;
    createdAt: string;
    referrerUser: { id: string; fullName: string; email: string | null; role: string };
    referredUser: { id: string; fullName: string; email: string | null; role: string };
    reward: {
      id: string;
      rewardType: string;
      rewardValue: number;
      remainingValue: number;
      status: string;
    } | null;
  }>;
  transactions: Array<{
    id: string;
    type: string;
    rewardType: string;
    amount: number;
    description: string;
    user: { id: string; fullName: string; email: string | null };
    createdAt: string;
  }>;
}

export const referralService = {
  getMyDashboard() {
    return apiRequest<MemberReferralDashboard>("/referrals/me");
  },

  redeemReward(rewardId: string, idempotencyKey?: string) {
    return apiRequest<{ idempotentReplay: boolean }>(
      `/referrals/rewards/${encodeURIComponent(rewardId)}/redeem`,
      {
        method: "POST",
        body: JSON.stringify({ idempotencyKey }),
      }
    );
  },

  adminGetOverview() {
    return apiRequest<AdminReferralOverview>("/referrals/admin/overview");
  },

  adminUpdateRules(payload: {
    isProgramActive: boolean;
    rules: Array<{
      combination: ReferralCombination;
      isEnabled: boolean;
      eligiblePlanCodes?: string[] | null;
      rewardType: ReferralRewardType;
      rewardValue: number;
      approvalMode: "AUTO" | "MANUAL";
      rewardExpiryDays?: number | null;
      reverseOnRefund: boolean;
    }>;
  }) {
    return apiRequest<AdminReferralRule[]>("/referrals/admin/rules", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  adminApproveReward(rewardId: string) {
    return apiRequest(`/referrals/admin/rewards/${encodeURIComponent(rewardId)}/approve`, {
      method: "POST",
    });
  },

  adminRejectReward(rewardId: string, reason: string) {
    return apiRequest(`/referrals/admin/rewards/${encodeURIComponent(rewardId)}/reject`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
  },

  adminReverseReferral(referralId: string, reason: string) {
    return apiRequest(`/referrals/admin/referrals/${encodeURIComponent(referralId)}/reverse`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
  },
};

