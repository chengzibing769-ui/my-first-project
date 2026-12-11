import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CarePlan,
  CareTask,
  CompanionshipPlan,
  CourseBooking,
  FamilyMessage,
  FrontlineObservation,
  LifeStory,
  LivelyAgeState,
  PriorityLevel,
  PrivacyPermissions,
  RequestStatus,
  ServiceModule,
  ServiceRecord,
  ServiceRequest,
  StoryVisibility,
  TaskStatus,
  UserRole,
  VideoCallBooking,
  Wish,
  WishStatus,
} from '../types/domain';
import { initialSeedState } from '../data/seedData';

const STORAGE_KEY = 'lively_age_phase2_state_v1';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  detail?: string;
}

interface AppContextValue {
  state: LivelyAgeState;
  toasts: ToastItem[];
  isSyncing: boolean;
  simulateNetworkFailure: boolean;
  setSimulateNetworkFailure: (v: boolean) => void;
  pushToast: (type: ToastItem['type'], title: string, detail?: string) => void;
  dismissToast: (id: string) => void;
  setActiveRole: (role: UserRole) => void;
  setActiveSeniorId: (seniorId: string) => void;
  setSeniorLargeText: (v: boolean) => void;
  setSeniorSimplifiedMode: (v: boolean) => void;
  resetDemoData: () => void;

  // FLOW 01: 需求响应 (Senior/Staff submits -> SW confirms & creates Care Plan -> Senior views)
  submitServiceRequest: (input: {
    seniorId: string;
    title: string;
    description: string;
    module: ServiceModule;
    source: ServiceRequest['source'];
    priority?: PriorityLevel;
  }) => boolean;
  updateRequestStatus: (requestId: string, status: RequestStatus, note?: string, priority?: PriorityLevel) => void;
  createCarePlan: (input: Omit<CarePlan, 'id' | 'createdAt' | 'status'> & { assignCareTask?: boolean; careTaskAssignee?: string }) => boolean;

  // FLOW 02: 愿望实现 (Senior submits wish -> SW sets steps/alternative -> Care Staff executes & feeds back -> SW updates -> Senior views)
  submitWish: (input: { seniorId: string; title: string; detail: string }) => boolean;
  updateWishWorkflow: (
    wishId: string,
    updates: {
      status?: WishStatus;
      newStep?: string;
      alternativePlan?: string;
      assignedCareStaff?: string;
      resultSummary?: string;
      createCareTask?: boolean;
    }
  ) => void;

  // FLOW 03: 课程预约 (Senior books/declines -> SW arranges assistance task -> Care Staff updates)
  bookCourse: (input: { courseId: string; seniorId: string; needsAssistance: boolean; assistanceDetail?: string }) => boolean;
  updateCourseBookingStatus: (bookingId: string, status: CourseBooking['status'], feedback?: string) => void;
  arrangeBookingAssistance: (bookingId: string, assignedCareStaff: string, precautions: string) => void;

  // Companionship adjustments (Senior choice & decline)
  updateCompanionshipStatus: (planId: string, status: CompanionshipPlan['status'], seniorNote?: string) => void;
  createCompanionshipRequest: (input: { seniorId: string; category: CompanionshipPlan['category']; title: string; scheduleTime: string }) => boolean;

  // Care Staff tasks & FLOW 04 (Frontline observation -> SW review -> Request/Plan)
  updateCareTaskStatus: (
    taskId: string,
    status: TaskStatus,
    feedbackNote?: string,
    willingnessObserved?: CareTask['willingnessObserved']
  ) => void;
  submitFrontlineObservation: (input: {
    seniorId: string;
    careStaffName: string;
    observation: string;
    suggestedInterest: string;
  }) => boolean;
  convertObservationToRequest: (obsId: string, module: ServiceModule) => void;
  addCollabMessage: (seniorId: string, senderName: string, senderRole: '社工' | '护理人员', content: string) => boolean;

  // Service records & Life stories
  addServiceRecord: (input: Omit<ServiceRecord, 'id'>) => boolean;
  addLifeStory: (input: Omit<LifeStory, 'id' | 'recordedAt'>) => boolean;
  updateStoryVisibility: (storyId: string, visibility: StoryVisibility) => void;

  // FLOW 05: 家庭连接 & 隐私授权
  sendFamilyMessage: (input: {
    seniorId: string;
    senderName: string;
    relationship: string;
    messageType: 'text' | 'voice';
    content: string;
    voiceDurationSec?: number;
  }) => boolean;
  replyFamilyMessage: (messageId: string, replyContent: string) => boolean;
  markMessageRead: (messageId: string) => void;
  bookVideoCall: (input: Omit<VideoCallBooking, 'id' | 'status'>) => boolean;
  updatePrivacy: (seniorId: string, patch: Partial<Omit<PrivacyPermissions, 'seniorId'>>) => void;

  // Elderly Profile enrichment (explicitly confirmed by SW)
  addInterestToProfile: (seniorId: string, label: string, category: LivelyAgeState['profiles'][0]['interests'][0]['category'], note: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function nowLabel() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function todayLabel() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function loadState(): LivelyAgeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialSeedState;
    const parsed = JSON.parse(raw) as Partial<LivelyAgeState>;
    return { ...initialSeedState, ...parsed };
  } catch {
    return initialSeedState;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LivelyAgeState>(loadState);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [simulateNetworkFailure, setSimulateNetworkFailure] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const pushToast = (type: ToastItem['type'], title: string, detail?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, title, detail }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const runAction = (fn: () => void, successTitle: string, successDetail?: string): boolean => {
    if (simulateNetworkFailure) {
      pushToast('error', '操作未能保存（模拟异常）', '当前处于「模拟网络/写入失败」测试模式，请关闭开关后重试。');
      return false;
    }
    setIsSyncing(true);
    fn();
    setTimeout(() => setIsSyncing(false), 180);
    pushToast('success', successTitle, successDetail);
    return true;
  };

  const setActiveRole = (activeRole: UserRole) => {
    setState((prev) => ({ ...prev, activeRole }));
  };

  const setActiveSeniorId = (activeSeniorId: string) => {
    setState((prev) => ({ ...prev, activeSeniorId }));
  };

  const setSeniorLargeText = (seniorLargeText: boolean) => {
    setState((prev) => ({ ...prev, seniorLargeText }));
  };

  const setSeniorSimplifiedMode = (seniorSimplifiedMode: boolean) => {
    setState((prev) => ({ ...prev, seniorSimplifiedMode }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(initialSeedState);
    pushToast('info', '演示数据已重置', '所有五端数据与业务流程已恢复初始状态。');
  };

  const submitServiceRequest: AppContextValue['submitServiceRequest'] = (input) => {
    if (!input.title.trim()) {
      pushToast('error', '请填写需求主题', '无法提交空白需求，请简要描述长者期待。');
      return false;
    }
    return runAction(
      () => {
        const newReq: ServiceRequest = {
          id: `req-${Date.now()}`,
          seniorId: input.seniorId,
          title: input.title.trim(),
          description: input.description.trim() || input.title.trim(),
          module: input.module,
          source: input.source,
          status: '待确认',
          priority: input.priority ?? '常规',
          createdAt: nowLabel(),
          updatedAt: nowLabel(),
        };
        setState((prev) => ({ ...prev, requests: [newReq, ...prev.requests] }));
      },
      '需求已提交并同步至社工工作台',
      '社工将在「需求管理」中确认长者意愿并安排后续服务。'
    );
  };

  const updateRequestStatus: AppContextValue['updateRequestStatus'] = (requestId, status, note, priority) => {
    runAction(
      () => {
        setState((prev) => ({
          ...prev,
          requests: prev.requests.map((r) =>
            r.id === requestId
              ? {
                  ...r,
                  status,
                  priority: priority ?? r.priority,
                  socialWorkerNote: note !== undefined ? note : r.socialWorkerNote,
                  updatedAt: nowLabel(),
                }
              : r
          ),
        }));
      },
      `需求状态已更新为「${status}」`
    );
  };

  const createCarePlan: AppContextValue['createCarePlan'] = (input) => {
    if (!input.title.trim() || !input.goal.trim()) {
      pushToast('error', '请完善服务计划标题与目标');
      return false;
    }
    return runAction(
      () => {
        const planId = `plan-${Date.now()}`;
        const newPlan: CarePlan = {
          id: planId,
          seniorId: input.seniorId,
          title: input.title.trim(),
          module: input.module,
          goal: input.goal.trim(),
          scheduleTime: input.scheduleTime.trim() || '待与长者确认时段',
          serviceMethod: input.serviceMethod.trim(),
          responsibleStaff: input.responsibleStaff,
          assistanceNeeded: input.assistanceNeeded.trim() || '无需额外移动协助',
          precautions: input.precautions.trim() || '以长者当天精神与意愿为准',
          followUpDate: input.followUpDate || todayLabel(),
          status: '执行中',
          sourceRequestId: input.sourceRequestId,
          sourceWishId: input.sourceWishId,
          createdAt: nowLabel(),
        };

        const tasksToAdd: CareTask[] = [];
        if (input.assignCareTask && input.careTaskAssignee) {
          tasksToAdd.push({
            id: `task-${Date.now() + 1}`,
            seniorId: input.seniorId,
            title: `协助执行：${input.title.trim()}`,
            taskCategory: '活动协助',
            scheduledTime: input.scheduleTime.trim() || '今日待协调',
            location: '按服务计划指定区域',
            assignedTo: input.careTaskAssignee,
            createdBy: input.responsibleStaff,
            precautions: input.precautions.trim() || input.assistanceNeeded.trim() || '请提前确认长者参与意愿',
            status: '待接收',
            linkedPlanId: planId,
            updatedAt: nowLabel(),
          });
        }

        setState((prev) => ({
          ...prev,
          carePlans: [newPlan, ...prev.carePlans],
          careTasks: [...tasksToAdd, ...prev.careTasks],
          requests: input.sourceRequestId
            ? prev.requests.map((r) =>
                r.id === input.sourceRequestId
                  ? { ...r, status: '处理中', linkedPlanId: planId, updatedAt: nowLabel() }
                  : r
              )
            : prev.requests,
        }));
      },
      '个性化服务计划已生成',
      input.assignCareTask ? '已同步派发护理协助任务至护理端，长者端也可查看新安排。' : '已同步至长者个人日程。'
    );
  };

  const submitWish: AppContextValue['submitWish'] = (input) => {
    if (!input.title.trim()) {
      pushToast('error', '请先写下或选择您的生活愿望');
      return false;
    }
    return runAction(
      () => {
        const newWish: Wish = {
          id: `wish-${Date.now()}`,
          seniorId: input.seniorId,
          title: input.title.trim(),
          detail: input.detail.trim() || '期待社工近期与我一起商量如何实现。',
          submittedAt: todayLabel(),
          status: '已提交',
          progressSteps: [`${todayLabel()} 长者自主提交愿望，等待社工初步沟通`],
          seniorConfirmed: true,
        };
        setState((prev) => ({ ...prev, wishes: [newWish, ...prev.wishes] }));
      },
      '您的生活愿望已珍重记录',
      '社工端已收到提醒，将与您一起商议实现步骤或替代方案。'
    );
  };

  const updateWishWorkflow: AppContextValue['updateWishWorkflow'] = (wishId, updates) => {
    runAction(
      () => {
        setState((prev) => {
          const targetWish = prev.wishes.find((w) => w.id === wishId);
          const newTasks: CareTask[] = [];
          if (updates.createCareTask && targetWish && updates.assignedCareStaff) {
            newTasks.push({
              id: `task-${Date.now()}`,
              seniorId: targetWish.seniorId,
              title: `愿望协助：${targetWish.title}`,
              taskCategory: '愿望协助',
              scheduledTime: '本周协同安排',
              location: '长者居住楼层 / 指定活动区',
              assignedTo: updates.assignedCareStaff,
              createdBy: '苏明慧（社工）',
              precautions: updates.alternativePlan || '请温柔陪伴并记录长者真实感受',
              status: '待接收',
              linkedWishId: wishId,
              updatedAt: nowLabel(),
            });
          }

          return {
            ...prev,
            careTasks: [...newTasks, ...prev.careTasks],
            wishes: prev.wishes.map((w) => {
              if (w.id !== wishId) return w;
              const nextSteps = updates.newStep ? [...w.progressSteps, `${todayLabel()} ${updates.newStep}`] : w.progressSteps;
              return {
                ...w,
                status: updates.status ?? w.status,
                progressSteps: nextSteps,
                alternativePlan: updates.alternativePlan !== undefined ? updates.alternativePlan : w.alternativePlan,
                assignedCareStaff: updates.assignedCareStaff ?? w.assignedCareStaff,
                resultSummary: updates.resultSummary !== undefined ? updates.resultSummary : w.resultSummary,
              };
            }),
          };
        });
      },
      '愿望进度已更新',
      updates.createCareTask ? '已同步派发护理协助任务至护理端工作台。' : undefined
    );
  };

  const bookCourse: AppContextValue['bookCourse'] = (input) => {
    return runAction(
      () => {
        const existing = state.bookings.find(
          (b) => b.courseId === input.courseId && b.seniorId === input.seniorId && b.status !== '已取消' && b.status !== '已谢绝'
        );
        if (existing) return;
        const newBooking: CourseBooking = {
          id: `book-${Date.now()}`,
          courseId: input.courseId,
          seniorId: input.seniorId,
          status: '已预约',
          needsAssistance: input.needsAssistance,
          assistanceDetail: input.assistanceDetail,
          bookedAt: nowLabel(),
        };
        setState((prev) => ({
          ...prev,
          bookings: [newBooking, ...prev.bookings],
          courses: prev.courses.map((c) => (c.id === input.courseId ? { ...c, enrolledCount: c.enrolledCount + 1 } : c)),
        }));
      },
      '课程预约成功',
      input.needsAssistance ? '您勾选的出行协助需求已同步至社工端进行安排。' : '已加入您的个人活动日程。'
    );
  };

  const updateCourseBookingStatus: AppContextValue['updateCourseBookingStatus'] = (bookingId, status, feedback) => {
    runAction(
      () => {
        setState((prev) => ({
          ...prev,
          bookings: prev.bookings.map((b) =>
            b.id === bookingId
              ? { ...b, status, seniorFeedback: feedback !== undefined ? feedback : b.seniorFeedback }
              : b
          ),
        }));
      },
      status === '已谢绝' ? '已尊重您的选择，暂不参加此项活动' : `课程预约已更新为「${status}」`
    );
  };

  const arrangeBookingAssistance: AppContextValue['arrangeBookingAssistance'] = (bookingId, assignedCareStaff, precautions) => {
    runAction(
      () => {
        const booking = state.bookings.find((b) => b.id === bookingId);
        const course = state.courses.find((c) => c.id === booking?.courseId);
        if (!booking || !course) return;
        const newTask: CareTask = {
          id: `task-${Date.now()}`,
          seniorId: booking.seniorId,
          title: `活动协助：护送前往「${course.title}」`,
          taskCategory: '活动协助',
          scheduledTime: course.scheduleTime,
          location: course.location,
          assignedTo: assignedCareStaff,
          createdBy: '苏明慧（社工）',
          precautions: precautions || booking.assistanceDetail || course.accessibilitySupport,
          status: '待接收',
          linkedBookingId: bookingId,
          updatedAt: nowLabel(),
        };
        setState((prev) => ({
          ...prev,
          careTasks: [newTask, ...prev.careTasks],
          bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status: '已安排协助' } : b)),
        }));
      },
      '活动协助任务已派发给护理人员',
      '护理人员将在「活动协助」列表中收到此任务。'
    );
  };

  const updateCompanionshipStatus: AppContextValue['updateCompanionshipStatus'] = (planId, status, seniorNote) => {
    runAction(
      () => {
        setState((prev) => ({
          ...prev,
          companionships: prev.companionships.map((p) =>
            p.id === planId ? { ...p, status, seniorNote: seniorNote ?? p.seniorNote } : p
          ),
        }));
      },
      status === '今日已谢绝' ? '已为您暂缓今日陪伴，想休息随时都可以' : '陪伴时间意愿已更新并通知社工'
    );
  };

  const createCompanionshipRequest: AppContextValue['createCompanionshipRequest'] = (input) => {
    if (!input.title.trim()) {
      pushToast('error', '请填写陪伴内容期待');
      return false;
    }
    return runAction(
      () => {
        const comp: CompanionshipPlan = {
          id: `comp-${Date.now()}`,
          seniorId: input.seniorId,
          category: input.category,
          title: input.title.trim(),
          companionName: '社工协调匹配中',
          scheduleTime: input.scheduleTime || '近期双方约定时间',
          status: '已确认',
        };
        const req: ServiceRequest = {
          id: `req-${Date.now() + 1}`,
          seniorId: input.seniorId,
          title: `个性化陪伴申请：${input.title.trim()}`,
          description: `陪伴类型：${input.category}｜期望时间：${input.scheduleTime}`,
          module: 'Personal Companionship｜个性化陪伴',
          source: '老人自主提交',
          status: '待确认',
          priority: '常规',
          createdAt: nowLabel(),
          updatedAt: nowLabel(),
        };
        setState((prev) => ({
          ...prev,
          companionships: [comp, ...prev.companionships],
          requests: [req, ...prev.requests],
        }));
      },
      '个性化陪伴意愿已提交',
      '社工将在工作台确认并匹配合适的陪伴人员。'
    );
  };

  const updateCareTaskStatus: AppContextValue['updateCareTaskStatus'] = (taskId, status, feedbackNote, willingnessObserved) => {
    runAction(
      () => {
        const target = state.careTasks.find((t) => t.id === taskId);
        setState((prev) => ({
          ...prev,
          careTasks: prev.careTasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  status,
                  feedbackNote: feedbackNote !== undefined ? feedbackNote : t.feedbackNote,
                  willingnessObserved: willingnessObserved ?? t.willingnessObserved,
                  updatedAt: nowLabel(),
                }
              : t
          ),
          // Sync linked booking when completed
          bookings:
            status === '已完成' && target?.linkedBookingId
              ? prev.bookings.map((b) => (b.id === target.linkedBookingId ? { ...b, status: '已完成' } : b))
              : prev.bookings,
          // Sync wish progress step when care task completes
          wishes:
            status === '已完成' && target?.linkedWishId
              ? prev.wishes.map((w) =>
                  w.id === target.linkedWishId
                    ? {
                        ...w,
                        progressSteps: [
                          ...w.progressSteps,
                          `${todayLabel()} 护理人员${target.assignedTo}已完成协助：${feedbackNote || '长者体验良好'}`,
                        ],
                        resultSummary: feedbackNote || w.resultSummary,
                      }
                    : w
                )
              : prev.wishes,
        }));
      },
      `任务状态已更新为「${status}」`,
      status === '已完成' ? '协助结果已同步回社工端及长者相关服务进度。' : undefined
    );
  };

  const submitFrontlineObservation: AppContextValue['submitFrontlineObservation'] = (input) => {
    if (!input.observation.trim()) {
      pushToast('error', '请填写长者主动表达的观察记录');
      return false;
    }
    return runAction(
      () => {
        const obs: FrontlineObservation = {
          id: `obs-${Date.now()}`,
          seniorId: input.seniorId,
          careStaffName: input.careStaffName,
          observedAt: nowLabel(),
          observation: input.observation.trim(),
          suggestedInterest: input.suggestedInterest.trim() || '待进一步了解兴趣方向',
          status: '待社工评估',
        };
        setState((prev) => ({ ...prev, observations: [obs, ...prev.observations] }));
      },
      '一线需求观察已转交社工',
      '社工将在工作台核实长者意愿并制定对应服务计划。'
    );
  };

  const convertObservationToRequest: AppContextValue['convertObservationToRequest'] = (obsId, module) => {
    runAction(
      () => {
        const obs = state.observations.find((o) => o.id === obsId);
        if (!obs) return;
        const reqId = `req-${Date.now()}`;
        const req: ServiceRequest = {
          id: reqId,
          seniorId: obs.seniorId,
          title: obs.suggestedInterest || '一线观察转化需求',
          description: `来自护理员 ${obs.careStaffName} 观察：${obs.observation}`,
          module,
          source: '护理一线转交',
          status: '已接受',
          priority: '常规',
          createdAt: nowLabel(),
          updatedAt: nowLabel(),
          socialWorkerNote: '社工已接收一线观察，待与长者本人核实意愿细节。',
        };
        setState((prev) => ({
          ...prev,
          requests: [req, ...prev.requests],
          observations: prev.observations.map((o) =>
            o.id === obsId ? { ...o, status: '已转化为需求', linkedRequestId: reqId } : o
          ),
        }));
      },
      '已将一线观察转化为正式服务需求',
      '可在「需求管理」中进一步向长者确认并创建服务计划。'
    );
  };

  const addCollabMessage: AppContextValue['addCollabMessage'] = (seniorId, senderName, senderRole, content) => {
    if (!content.trim()) {
      pushToast('error', '请输入协作消息内容');
      return false;
    }
    return runAction(() => {
      setState((prev) => ({
        ...prev,
        collabMessages: [
          ...prev.collabMessages,
          {
            id: `col-${Date.now()}`,
            seniorId,
            senderName,
            senderRole,
            content: content.trim(),
            sentAt: nowLabel(),
          },
        ],
      }));
    }, '协作消息已发送');
  };

  const addServiceRecord: AppContextValue['addServiceRecord'] = (input) => {
    if (!input.serviceTitle.trim()) {
      pushToast('error', '请填写服务名称');
      return false;
    }
    return runAction(() => {
      setState((prev) => ({
        ...prev,
        serviceRecords: [{ ...input, id: `rec-${Date.now()}` }, ...prev.serviceRecords],
      }));
    }, '服务记录与体验反馈已归档');
  };

  const addLifeStory: AppContextValue['addLifeStory'] = (input) => {
    if (!input.title.trim() || !input.excerpt.trim()) {
      pushToast('error', '请填写故事标题和内容片段');
      return false;
    }
    return runAction(() => {
      setState((prev) => ({
        ...prev,
        lifeStories: [
          {
            ...input,
            id: `story-${Date.now()}`,
            recordedAt: todayLabel(),
          },
          ...prev.lifeStories,
        ],
      }));
    }, '生命故事已保存', `当前隐私可见范围：「${input.visibility}」`);
  };

  const updateStoryVisibility: AppContextValue['updateStoryVisibility'] = (storyId, visibility) => {
    runAction(() => {
      setState((prev) => ({
        ...prev,
        lifeStories: prev.lifeStories.map((s) => (s.id === storyId ? { ...s, visibility } : s)),
      }));
    }, `已将故事可见权限调整为「${visibility}」`);
  };

  const sendFamilyMessage: AppContextValue['sendFamilyMessage'] = (input) => {
    if (!input.content.trim()) {
      pushToast('error', '请输入留言内容');
      return false;
    }
    return runAction(
      () => {
        const msg: FamilyMessage = {
          id: `msg-${Date.now()}`,
          seniorId: input.seniorId,
          senderName: input.senderName,
          relationship: input.relationship,
          messageType: input.messageType,
          content: input.content.trim(),
          voiceDurationSec: input.voiceDurationSec,
          sentAt: nowLabel(),
          seniorRead: false,
        };
        setState((prev) => ({ ...prev, familyMessages: [msg, ...prev.familyMessages] }));
      },
      input.messageType === 'voice' ? '语音留言已发送至长者空间' : '家庭留言已发送至长者空间'
    );
  };

  const replyFamilyMessage: AppContextValue['replyFamilyMessage'] = (messageId, replyContent) => {
    if (!replyContent.trim()) {
      pushToast('error', '请输入回复内容');
      return false;
    }
    return runAction(() => {
      setState((prev) => ({
        ...prev,
        familyMessages: prev.familyMessages.map((m) =>
          m.id === messageId
            ? { ...m, seniorRead: true, replyContent: replyContent.trim(), repliedAt: nowLabel() }
            : m
        ),
      }));
    }, '回复已发送，家属端可立即查看');
  };

  const markMessageRead: AppContextValue['markMessageRead'] = (messageId) => {
    setState((prev) => ({
      ...prev,
      familyMessages: prev.familyMessages.map((m) => (m.id === messageId ? { ...m, seniorRead: true } : m)),
    }));
  };

  const bookVideoCall: AppContextValue['bookVideoCall'] = (input) => {
    if (!input.date || !input.timeSlot) {
      pushToast('error', '请选择通话日期与时段');
      return false;
    }
    return runAction(() => {
      setState((prev) => ({
        ...prev,
        videoCalls: [{ ...input, id: `call-${Date.now()}`, status: '待确认' }, ...prev.videoCalls],
      }));
    }, '视频通话预约已提交', '将同步到长者今日安排，由长者确认接听时段。');
  };

  const updatePrivacy: AppContextValue['updatePrivacy'] = (seniorId, patch) => {
    runAction(() => {
      setState((prev) => ({
        ...prev,
        privacy: prev.privacy.map((p) => (p.seniorId === seniorId ? { ...p, ...patch } : p)),
      }));
    }, '隐私授权设置已更新', '家庭连接空间的可见内容已实时同步调整。');
  };

  const addInterestToProfile: AppContextValue['addInterestToProfile'] = (seniorId, label, category, note) => {
    runAction(() => {
      setState((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.id === seniorId
            ? {
                ...p,
                interests: [
                  ...p.interests,
                  { id: `int-${Date.now()}`, label, category, note },
                ],
              }
            : p
        ),
      }));
    }, '已将经确认的个人兴趣写入长者档案');
  };

  return (
    <AppContext.Provider
      value={{
        state,
        toasts,
        isSyncing,
        simulateNetworkFailure,
        setSimulateNetworkFailure,
        pushToast,
        dismissToast,
        setActiveRole,
        setActiveSeniorId,
        setSeniorLargeText,
        setSeniorSimplifiedMode,
        resetDemoData,
        submitServiceRequest,
        updateRequestStatus,
        createCarePlan,
        submitWish,
        updateWishWorkflow,
        bookCourse,
        updateCourseBookingStatus,
        arrangeBookingAssistance,
        updateCompanionshipStatus,
        createCompanionshipRequest,
        updateCareTaskStatus,
        submitFrontlineObservation,
        convertObservationToRequest,
        addCollabMessage,
        addServiceRecord,
        addLifeStory,
        updateStoryVisibility,
        sendFamilyMessage,
        replyFamilyMessage,
        markMessageRead,
        bookVideoCall,
        updatePrivacy,
        addInterestToProfile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
