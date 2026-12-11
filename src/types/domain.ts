export type UserRole = 'senior' | 'social_worker' | 'care_staff' | 'family' | 'management';

export type ServiceModule =
  | 'Life Discovery｜兴趣探索'
  | 'Personal Companionship｜个性化陪伴'
  | 'Life Stories｜生命故事'
  | 'Sensory Engagement｜感官体验'
  | 'Family Connection｜家庭连接'
  | 'Care Coordination｜照护协同';

export type RequestStatus = '待确认' | '已接受' | '处理中' | '已完成' | '暂缓处理';
export type PriorityLevel = '常规' | '优先' | '加急';

export type TaskStatus = '待接收' | '已接收' | '进行中' | '已完成';
export type WishStatus = '已提交' | '评估中' | '进行中' | '已制定替代方案' | '已实现';

export type StoryVisibility = '仅自己' | '仅社工可见' | '授权家属可见';

export interface PersonalInterest {
  id: string;
  label: string;
  category: '音乐艺术' | '阅读历史' | '自然园艺' | '手工书画' | '怀旧交流' | '轻运动';
  note: string;
}

export interface ElderlyProfile {
  id: string;
  name: string;
  preferredName: string;
  age: number;
  room: string;
  residenceZone: string;
  avatarMonogram: string;
  communicationStyle: string;
  dailyHabits: string;
  activityPreferences: string[];
  mobilityNote: string;
  requiresSimplifiedUI: boolean;
  authorizedCareNotes: string; // 经授权的必要照护协助信息（非医疗诊断）
  personalBio: string;
  interests: PersonalInterest[];
  upcomingBirthday?: string;
  assignedSocialWorker: string;
  assignedCareStaff: string;
}

export interface ServiceRequest {
  id: string;
  seniorId: string;
  title: string;
  description: string;
  module: ServiceModule;
  source: '老人自主提交' | '工作人员协助录入' | '护理一线转交';
  status: RequestStatus;
  priority: PriorityLevel;
  createdAt: string;
  updatedAt: string;
  socialWorkerNote?: string;
  linkedPlanId?: string;
}

export interface CarePlan {
  id: string;
  seniorId: string;
  title: string;
  module: ServiceModule;
  goal: string;
  scheduleTime: string;
  serviceMethod: string;
  responsibleStaff: string;
  assistanceNeeded: string;
  precautions: string;
  followUpDate: string;
  status: '待执行' | '执行中' | '已完成' | '已调整';
  sourceRequestId?: string;
  sourceWishId?: string;
  createdAt: string;
}

export interface CareTask {
  id: string;
  seniorId: string;
  title: string;
  taskCategory: '活动协助' | '陪伴执行' | '愿望协助' | '日常环境准备';
  scheduledTime: string;
  location: string;
  assignedTo: string;
  createdBy: string;
  precautions: string;
  status: TaskStatus;
  willingnessObserved?: '乐意参与' | '需要耐心引导' | '今日暂不愿参加';
  feedbackNote?: string;
  linkedPlanId?: string;
  linkedWishId?: string;
  linkedBookingId?: string;
  updatedAt: string;
}

export interface Wish {
  id: string;
  seniorId: string;
  title: string;
  detail: string;
  submittedAt: string;
  status: WishStatus;
  progressSteps: string[];
  alternativePlan?: string;
  assignedCareStaff?: string;
  resultSummary?: string;
  seniorConfirmed?: boolean;
}

export interface Course {
  id: string;
  title: string;
  module: ServiceModule;
  instructor: string;
  scheduleTime: string;
  location: string;
  capacity: number;
  enrolledCount: number;
  description: string;
  accessibilitySupport: string;
}

export interface CourseBooking {
  id: string;
  courseId: string;
  seniorId: string;
  status: '已预约' | '已安排协助' | '已完成' | '已取消' | '已谢绝';
  needsAssistance: boolean;
  assistanceDetail?: string;
  bookedAt: string;
  seniorFeedback?: string;
}

export interface CompanionshipPlan {
  id: string;
  seniorId: string;
  category: '阅读陪伴' | '音乐陪伴' | '兴趣活动' | '日常交流' | '户外活动' | '个人愿望实现';
  title: string;
  companionName: string;
  scheduleTime: string;
  status: '已确认' | '待调整时间' | '今日已谢绝';
  seniorNote?: string;
}

export interface LifeStory {
  id: string;
  seniorId: string;
  title: string;
  excerpt: string;
  mediaType: '文字' | '语音记录' | '老照片叙事';
  recordedAt: string;
  visibility: StoryVisibility;
  yearTag: string;
}

export interface FamilyMessage {
  id: string;
  seniorId: string;
  senderName: string;
  relationship: string;
  messageType: 'text' | 'voice';
  content: string;
  voiceDurationSec?: number;
  sentAt: string;
  seniorRead: boolean;
  replyContent?: string;
  repliedAt?: string;
}

export interface VideoCallBooking {
  id: string;
  seniorId: string;
  familyMember: string;
  date: string;
  timeSlot: string;
  topic: string;
  status: '待确认' | '已安排' | '已完成';
}

export interface FamilyPhotoItem {
  id: string;
  seniorId: string;
  title: string;
  caption: string;
  date: string;
  uploadedBy: string;
  paletteToken: string;
  motif: 'garden' | 'tea' | 'music' | 'letters';
}

export interface PrivacyPermissions {
  seniorId: string;
  shareActivitiesWithFamily: boolean;
  shareStoriesWithFamily: boolean;
  shareWishesWithFamily: boolean;
  shareCareSummaryWithFamily: boolean;
  allowVoiceMessages: boolean;
}

export interface ServiceRecord {
  id: string;
  seniorId: string;
  module: ServiceModule;
  serviceTitle: string;
  date: string;
  staffName: string;
  willingToParticipate: boolean;
  completed: boolean;
  seniorFeedback: string;
  followUpNeed?: string;
}

export interface FrontlineObservation {
  id: string;
  seniorId: string;
  careStaffName: string;
  observedAt: string;
  observation: string;
  suggestedInterest: string;
  status: '待社工评估' | '已转化为需求' | '已归档';
  linkedRequestId?: string;
}

export interface CollaborationMessage {
  id: string;
  seniorId: string;
  senderName: string;
  senderRole: '社工' | '护理人员';
  content: string;
  sentAt: string;
}

export interface LivelyAgeState {
  activeRole: UserRole;
  activeSeniorId: string;
  seniorLargeText: boolean;
  seniorSimplifiedMode: boolean;
  profiles: ElderlyProfile[];
  requests: ServiceRequest[];
  carePlans: CarePlan[];
  careTasks: CareTask[];
  wishes: Wish[];
  courses: Course[];
  bookings: CourseBooking[];
  companionships: CompanionshipPlan[];
  lifeStories: LifeStory[];
  familyMessages: FamilyMessage[];
  videoCalls: VideoCallBooking[];
  familyPhotos: FamilyPhotoItem[];
  privacy: PrivacyPermissions[];
  serviceRecords: ServiceRecord[];
  observations: FrontlineObservation[];
  collabMessages: CollaborationMessage[];
}
