export type StoreFormat = 'Hyper' | 'BCM' | 'AB' | string;

export interface Store {
  code: string;
  format: StoreFormat;
  nameEn: string;
  nameTh: string;
  division: string;
  province: string;
}

export interface QuestionTopic {
  id: string;
  format: StoreFormat;
  area: string;
  topic: string;
  question: string;
}

export interface TopicEvaluation {
  id: string;
  area: string;
  topic: string;
  question: string;
  answer: 'Red' | 'Yellow' | 'Green' | string;
  comment: string;
  image: string;
  images?: string[];
  actionPlanSaved?: boolean;
}

export interface AreaSummary {
  area: string;
  red: number;
  yellow: number;
  green: number;
  total: number;
}

export interface StoreDashboardData {
  store: Store;
  round: string | number;
  availableRounds: Array<string | number>;
  overallComment: string;
  counts: {
    red: number;
    yellow: number;
    green: number;
    total: number;
    inProgress?: number;
    done?: number;
    pending?: number;
  };
  areas: AreaSummary[];
  topics: TopicEvaluation[];
}

export interface ActionPlanItem {
  id: string;
  storeCode: string;
  topicId: string;
  topicTitle: string;
  area: string;
  reason: string;
  assignee: string;
  actionPlan: string;
  status: 'In Progress' | 'Done' | 'No Action' | 'Sent BUs' | 'no action' | 'Pending' | string;
  dueDate: string;
  evidenceFiles: string[];
  updatedAt: string;
}

export interface RelationshipStats {
  totalStores: number;
  formatCounts: {
    Hyper: number;
    BCM: number;
    AB: number;
  };
  totalEvaluations: number;
  areaIssues: Array<{
    area: string;
    red: number;
    yellow: number;
    green: number;
  }>;
  actionPlanStats: {
    total: number;
    inProgress: number;
    done: number;
    pending: number;
  };
}
