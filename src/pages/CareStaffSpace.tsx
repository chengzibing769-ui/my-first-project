import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  MessageCircle,
  Play,
  Send,
  ShieldAlert,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { EmptyState, StatusBadge } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { CareTask } from '../types/domain';

type CareTab = 'tasks' | 'activity' | 'feedback' | 'handoff' | 'collab';

export const CareStaffSpace: React.FC = () => {
  const {
    state,
    updateCareTaskStatus,
    submitFrontlineObservation,
    addCollabMessage,
  } = useApp();

  const [activeTab, setActiveTab] = useState<CareTab>('tasks');
  const [staffFilter, setStaffFilter] = useState('全部护理人员');
  const [taskFeedbacks, setTaskFeedbacks] = useState<Record<string, string>>({});
  const [taskWillingness, setTaskWillingness] = useState<
    Record<string, NonNullable<CareTask['willingnessObserved']>>
  >({});

  // FLOW 04: Observation handoff form
  const [obsSeniorId, setObsSeniorId] = useState(state.profiles[0].id);
  const [obsStaffName, setObsStaffName] = useState('陈婉君');
  const [obsText, setObsText] = useState('');
  const [obsInterest, setObsInterest] = useState('');

  // Collab message
  const [collabSeniorId, setCollabSeniorId] = useState(state.profiles[0].id);
  const [collabText, setCollabText] = useState('');

  const getSenior = (id: string) => state.profiles.find((p) => p.id === id);

  const visibleTasks = state.careTasks.filter(
    (t) => staffFilter === '全部护理人员' || t.assignedTo === staffFilter
  );

  const pendingConfirmCount = state.careTasks.filter((t) => t.status === '待接收').length;
  const activityAssistTasks = visibleTasks.filter((t) => t.taskCategory === '活动协助');
  const completedCount = visibleTasks.filter((t) => t.status === '已完成').length;

  const tabs: { id: CareTab; label: string; count?: number }[] = [
    { id: 'tasks', label: '1. 今日协同任务', count: pendingConfirmCount },
    { id: 'activity', label: '2. 活动协助与护送', count: activityAssistTasks.length },
    { id: 'feedback', label: '3. 参与状态与反馈' },
    { id: 'handoff', label: '4. 一线需求转交（FLOW 04）' },
    { id: 'collab', label: '5. 社工协作消息' },
  ];

  const renderTaskCard = (task: CareTask) => {
    const senior = getSenior(task.seniorId);
    return (
      <div key={task.id} className="bg-white border border-[#DFDDD4] p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={task.status} />
            <span className="text-xs px-2 py-0.5 bg-[#EFEEE8] text-[#536B57]">{task.taskCategory}</span>
            <span className="text-sm font-semibold text-[#373A35]">
              {senior?.name}（{senior?.room}）
            </span>
          </div>
          <span className="text-xs text-[#85877F]">
            负责：{task.assignedTo} · {task.scheduledTime}
          </span>
        </div>

        <div>
          <h3 className="text-base font-semibold text-[#373A35]">{task.title}</h3>
          <p className="text-xs text-[#85877F] mt-1">
            地点：{task.location} · 发起人：{task.createdBy}
          </p>
        </div>

        <div className="bg-[#FAF3EF] border-l-2 border-[#C58C70] p-3 text-xs text-[#373A35]">
          <strong className="text-[#9A5E42]">服务注意事项：</strong>
          {task.precautions}
          {senior?.authorizedCareNotes && (
            <p className="mt-1 text-[#85877F]">经授权照护提示：{senior.authorizedCareNotes}</p>
          )}
        </div>

        {/* Action & Feedback Controls */}
        <div className="pt-2 border-t border-[#DFDDD4] space-y-3">
          {task.status !== '已完成' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <select
                value={taskWillingness[task.id] ?? '乐意参与'}
                onChange={(e) =>
                  setTaskWillingness((prev) => ({
                    ...prev,
                    [task.id]: e.target.value as NonNullable<CareTask['willingnessObserved']>,
                  }))
                }
                className="px-2.5 py-1.5 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
              >
                <option value="乐意参与">现场观察：长者乐意参与</option>
                <option value="需要耐心引导">现场观察：需要轻声慢节奏引导</option>
                <option value="今日暂不愿参加">现场观察：今日暂不愿参加（尊重选择）</option>
              </select>
              <input
                type="text"
                value={taskFeedbacks[task.id] ?? ''}
                onChange={(e) => setTaskFeedbacks((prev) => ({ ...prev, [task.id]: e.target.value }))}
                placeholder="填写协助后的状态感受反馈（同步回社工端）"
                className="px-2.5 py-1.5 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {task.status === '待接收' && (
              <button
                onClick={() => updateCareTaskStatus(task.id, '已接收')}
                className="px-3.5 py-1.5 bg-[#536B57] text-[#F7F6F2] text-xs font-medium flex items-center gap-1.5"
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                <span>接收任务</span>
              </button>
            )}
            {(task.status === '待接收' || task.status === '已接收') && (
              <button
                onClick={() => updateCareTaskStatus(task.id, '进行中')}
                className="px-3.5 py-1.5 border border-[#536B57] text-[#536B57] text-xs font-medium flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                <span>开始执行</span>
              </button>
            )}
            {task.status !== '已完成' && (
              <button
                onClick={() =>
                  updateCareTaskStatus(
                    task.id,
                    '已完成',
                    taskFeedbacks[task.id] || '协助顺利完成，长者状态平稳舒展。',
                    taskWillingness[task.id] ?? '乐意参与'
                  )
                }
                className="px-3.5 py-1.5 bg-[#373A35] text-[#F7F6F2] text-xs font-medium flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>完成并提交反馈</span>
              </button>
            )}
            {task.status === '已完成' && (
              <p className="text-xs text-[#536B57]">
                已完成反馈：{task.feedbackNote}（{task.willingnessObserved ?? '乐意参与'}）
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <AppShell role="care_staff">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Action-oriented Shift Header */}
        <section className="bg-white border border-[#DFDDD4] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="font-serif-en text-xs uppercase tracking-[0.22em] text-[#536B57]">
              SPACE 03 — CARE STAFF WORKSPACE
            </span>
            <h1 className="text-2xl font-semibold text-[#373A35] mt-1">一线护理协同执行台</h1>
            <p className="text-xs text-[#85877F] mt-1">
              聚焦「今日照护协助」「活动护送」「现场体验反馈」与「新需求转交」，不替代社工评估，不作任何自动疾病诊断。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={staffFilter}
              onChange={(e) => setStaffFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-[#EFEEE8] border border-[#DFDDD4]"
            >
              <option value="全部护理人员">全部护理人员视图</option>
              <option value="陈婉君">只看：陈婉君（护理班长）</option>
              <option value="周建华">只看：周建华（护理员）</option>
            </select>
            <div className="px-3 py-2 bg-[#FAF3EF] border border-[#C58C70]/40 text-xs text-[#9A5E42]">
              待接收：<strong>{pendingConfirmCount}</strong> · 已完成：<strong>{completedCount}</strong>
            </div>
          </div>
        </section>

        {/* Quick Shift Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#EFEEE8] border border-[#DFDDD4] p-4">
            <p className="text-xs text-[#85877F]">今日协同协助总计</p>
            <p className="text-2xl font-semibold text-[#373A35] mt-1">{visibleTasks.length} 项</p>
          </div>
          <div className="bg-[#EFEEE8] border border-[#DFDDD4] p-4">
            <p className="text-xs text-[#85877F]">待确认接收任务</p>
            <p className="text-2xl font-semibold text-[#9A5E42] mt-1">{pendingConfirmCount} 项</p>
          </div>
          <div className="bg-[#EFEEE8] border border-[#DFDDD4] p-4">
            <p className="text-xs text-[#85877F]">社工最新协同提醒</p>
            <p className="text-xs text-[#373A35] mt-1.5 leading-relaxed">
              {state.collabMessages[state.collabMessages.length - 1]?.content ?? '暂无新提醒'}
            </p>
          </div>
        </div>

        {/* Navigation Strip */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-[#DFDDD4]">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === t.id
                  ? 'border-[#536B57] text-[#373A35] bg-white'
                  : 'border-transparent text-[#85877F] hover:text-[#373A35]'
              }`}
            >
              {t.label}
              {t.count !== undefined && t.count > 0 && (
                <span className="ml-1.5 text-[11px] px-1.5 py-0.5 bg-[#C58C70]/20 text-[#9A5E42]">
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* TAB 1: Today's Tasks */}
        {activeTab === 'tasks' && (
          <div className="space-y-4">
            {visibleTasks.length === 0 ? (
              <EmptyState title="当前筛选下暂无护理协助任务" description="可切换为「全部护理人员视图」查看。" />
            ) : (
              visibleTasks.map(renderTaskCard)
            )}
          </div>
        )}

        {/* TAB 2: Activity Assistance */}
        {activeTab === 'activity' && (
          <div className="space-y-4">
            <div className="bg-[#EFEEE8]/70 border border-[#DFDDD4] p-4 text-xs text-[#373A35] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#536B57] shrink-0" />
              <span>
                此列表自动汇集长者预约课程后经社工排班的活动协助任务（FLOW 03）及愿望协助任务（FLOW 02）。
              </span>
            </div>
            {activityAssistTasks.length === 0 ? (
              <EmptyState title="暂无活动协助任务" description="当长者预约活动并申请轮椅/陪伴协助时，社工派发后会显示在此。" />
            ) : (
              activityAssistTasks.map(renderTaskCard)
            )}
          </div>
        )}

        {/* TAB 3: Status Feedback Summary */}
        {activeTab === 'feedback' && (
          <div className="space-y-4">
            <div className="bg-white border border-[#DFDDD4] p-4 flex items-center gap-2 text-xs text-[#85877F]">
              <ShieldAlert className="w-4 h-4 text-[#C58C70] shrink-0" />
              <span>
                本模块仅记录长者参与意愿、情绪舒适度与协助配合感受，供社工优化服务节奏；不涉及任何医疗诊断或临床判断。
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.careTasks
                .filter((t) => t.status === '已完成' || t.feedbackNote)
                .map((t) => (
                  <div key={t.id} className="bg-white border border-[#DFDDD4] p-4 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[#373A35]">{getSenior(t.seniorId)?.name}</span>
                      <StatusBadge status={t.status} />
                    </div>
                    <p className="text-sm font-medium text-[#373A35]">{t.title}</p>
                    <p className="text-xs text-[#536B57]">意愿观察：{t.willingnessObserved ?? '乐意参与'}</p>
                    <p className="text-xs text-[#85877F]">护理反馈：{t.feedbackNote}</p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 4: FLOW 04 Frontline Observation Handoff */}
        {activeTab === 'handoff' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 bg-white border border-[#DFDDD4] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#536B57]" />
                <h2 className="text-lg font-semibold">提交一线发现的长者新兴趣/需求</h2>
              </div>
              <p className="text-xs text-[#85877F] leading-relaxed">
                日常照护中最容易听到老人的随口心愿。提交后将立即进入社工工作台，由社工向老人核实意愿并安排后续服务。
              </p>

              <div>
                <label className="block text-xs text-[#85877F] mb-1">长者</label>
                <select
                  value={obsSeniorId}
                  onChange={(e) => setObsSeniorId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                >
                  {state.profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}（{p.room}）
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#85877F] mb-1">记录人员</label>
                <select
                  value={obsStaffName}
                  onChange={(e) => setObsStaffName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                >
                  <option value="陈婉君">陈婉君（护理班长）</option>
                  <option value="周建华">周建华（护理员）</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#85877F] mb-1">提炼的兴趣/需求方向</label>
                <input
                  type="text"
                  value={obsInterest}
                  onChange={(e) => setObsInterest(e.target.value)}
                  placeholder="例如：想再听一听老评弹或看杭州老照片"
                  className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#85877F] mb-1">观察到的原话与场景细节</label>
                <textarea
                  rows={3}
                  value={obsText}
                  onChange={(e) => setObsText(e.target.value)}
                  placeholder="请尽量记录长者当时说的原话和情绪状态，不要直接下结论..."
                  className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                />
              </div>

              <button
                onClick={() => {
                  if (
                    submitFrontlineObservation({
                      seniorId: obsSeniorId,
                      careStaffName: obsStaffName,
                      observation: obsText,
                      suggestedInterest: obsInterest,
                    })
                  ) {
                    setObsText('');
                    setObsInterest('');
                  }
                }}
                className="w-full py-2.5 bg-[#536B57] text-[#F7F6F2] text-sm font-medium"
              >
                转交社工评估确认
              </button>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <h3 className="text-base font-semibold">已转交的一线观察记录（{state.observations.length}）</h3>
              {state.observations.map((obs) => (
                <div key={obs.id} className="bg-[#EFEEE8]/60 border border-[#DFDDD4] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#373A35]">
                      {getSenior(obs.seniorId)?.name} · {obs.suggestedInterest}
                    </span>
                    <StatusBadge status={obs.status} />
                  </div>
                  <p className="text-xs text-[#373A35]">{obs.observation}</p>
                  <p className="text-[11px] text-[#85877F]">
                    提交人：{obs.careStaffName} · {obs.observedAt}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: Collab Messages */}
        {activeTab === 'collab' && (
          <div className="bg-white border border-[#DFDDD4] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-[#536B57]" />
                <span>社工 — 护理跨专业协作沟通</span>
              </h2>
              <select
                value={collabSeniorId}
                onChange={(e) => setCollabSeniorId(e.target.value)}
                className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
              >
                {state.profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    讨论长者：{p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto bg-[#F7F6F2] p-4 border border-[#DFDDD4]">
              {state.collabMessages
                .filter((m) => m.seniorId === collabSeniorId)
                .map((m) => (
                  <div key={m.id} className="bg-white border border-[#DFDDD4] p-3 text-xs space-y-1">
                    <div className="flex justify-between text-[#85877F]">
                      <span className="font-semibold text-[#373A35]">{m.senderName}</span>
                      <span>{m.sentAt}</span>
                    </div>
                    <p className="text-[#373A35] leading-relaxed">{m.content}</p>
                  </div>
                ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={collabText}
                onChange={(e) => setCollabText(e.target.value)}
                placeholder="发送现场协助情况或向社工确认注意事项..."
                className="flex-1 px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
              />
              <button
                onClick={() => {
                  if (addCollabMessage(collabSeniorId, '陈婉君（护理班长）', '护理人员', collabText)) {
                    setCollabText('');
                  }
                }}
                className="px-4 py-2 bg-[#536B57] text-[#F7F6F2] text-xs font-medium flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>发送</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};
