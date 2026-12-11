import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Calendar,
  CheckCircle2,
  FileText,
  Heart,
  Inbox,
  LayoutDashboard,
  Plus,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { EmptyState, LoadingPanel, StatusBadge } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { PriorityLevel, RequestStatus, ServiceModule, WishStatus } from '../types/domain';

type SWTab = 'dashboard' | 'profiles' | 'needs' | 'planning' | 'wishes' | 'records' | 'ai';

export const SocialWorkerSpace: React.FC = () => {
  const {
    state,
    updateRequestStatus,
    createCarePlan,
    updateWishWorkflow,
    arrangeBookingAssistance,
    convertObservationToRequest,
    addServiceRecord,
    addInterestToProfile,
    submitServiceRequest,
    pushToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<SWTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState('全部区域');
  const [selectedSeniorId, setSelectedSeniorId] = useState(state.profiles[0].id);
  const [reqFilterStatus, setReqFilterStatus] = useState<'全部' | RequestStatus>('全部');
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Care Plan modal/inline form state
  const [planSeniorId, setPlanSeniorId] = useState(state.profiles[0].id);
  const [planTitle, setPlanTitle] = useState('');
  const [planModule, setPlanModule] = useState<ServiceModule>('Personal Companionship｜个性化陪伴');
  const [planGoal, setPlanGoal] = useState('');
  const [planTime, setPlanTime] = useState('明天 10:00 - 10:45');
  const [planMethod, setPlanMethod] = useState('一对一陪伴 + 温柔倾听');
  const [planStaff, setPlanStaff] = useState('苏明慧（社工）');
  const [planAssist, setPlanAssist] = useState('');
  const [planPrecautions, setPlanPrecautions] = useState('');
  const [planFollowUp, setPlanFollowUp] = useState('2026-12-16');
  const [planAssignCare, setPlanAssignCare] = useState(true);
  const [planCareAssignee, setPlanCareAssignee] = useState('陈婉君');
  const [planSourceReqId, setPlanSourceReqId] = useState<string | undefined>(undefined);

  // Wish editor drafts
  const [wishStepDrafts, setWishStepDrafts] = useState<Record<string, string>>({});
  const [wishAltDrafts, setWishAltDrafts] = useState<Record<string, string>>({});
  const [wishStaffDrafts, setWishStaffDrafts] = useState<Record<string, string>>({});

  // Service Record form
  const [recSeniorId, setRecSeniorId] = useState(state.profiles[0].id);
  const [recTitle, setRecTitle] = useState('');
  const [recModule, setRecModule] = useState<ServiceModule>('Personal Companionship｜个性化陪伴');
  const [recWilling, setRecWilling] = useState(true);
  const [recCompleted, setRecCompleted] = useState(true);
  const [recFeedback, setRecFeedback] = useState('');
  const [recFollowUp, setRecFollowUp] = useState('');

  // AI 01: Needs Intelligence
  const [aiRawNote, setAiRawNote] = useState(
    '今天上午和陈伯年老师聊了 20 分钟，他提到最近下午四点半躺在床上时觉得房间太安静，特别怀念以前收音机里放的 1960 年代柔和爵士萨克斯曲；另外他手边那本老机械厂图纸笔记有点泛黄，但他今天精神有些累，没细说想不想让儿子来看。'
  );
  const [aiTargetSeniorId, setAiTargetSeniorId] = useState('senior-chen');
  const [aiExtractedFactNeed, setAiExtractedFactNeed] = useState('');
  const [aiExtractedFactInterest, setAiExtractedFactInterest] = useState('');
  const [aiExtractedInference, setAiExtractedInference] = useState('');
  const [aiExtractedMethod, setAiExtractedMethod] = useState('');
  const [aiHasAnalyzed, setAiHasAnalyzed] = useState(false);

  // AI 02: Care Planning Assistant
  const [aiPlanSeniorId, setAiPlanSeniorId] = useState('senior-lin');
  const [aiSuggestedTitle, setAiSuggestedTitle] = useState('');
  const [aiSuggestedGoal, setAiSuggestedGoal] = useState('');
  const [aiSuggestedMethod, setAiSuggestedMethod] = useState('');
  const [aiSuggestedPrecaution, setAiSuggestedPrecaution] = useState('');
  const [aiPlanGenerated, setAiPlanGenerated] = useState(false);

  // AI 03: Service Record Summary
  const [aiSummarySeniorId, setAiSummarySeniorId] = useState('senior-lin');

  // KPI metrics
  const pendingReqCount = state.requests.filter((r) => r.status === '待确认').length;
  const pendingBookingAssist = state.bookings.filter((b) => b.needsAssistance && b.status === '已预约').length;
  const pendingObsCount = state.observations.filter((o) => o.status === '待社工评估').length;
  const activeWishesCount = state.wishes.filter((w) => w.status !== '已实现').length;
  const todayCompTasks = state.carePlans.filter((p) => p.status === '执行中' || p.status === '待执行').length;

  const filteredProfiles = useMemo(() => {
    return state.profiles.filter((p) => {
      const matchText =
        !searchQuery.trim() ||
        p.name.includes(searchQuery) ||
        p.room.includes(searchQuery) ||
        p.interests.some((i) => i.label.includes(searchQuery));
      const matchZone = zoneFilter === '全部区域' || p.residenceZone === zoneFilter;
      return matchText && matchZone;
    });
  }, [state.profiles, searchQuery, zoneFilter]);

  const selectedProfile = state.profiles.find((p) => p.id === selectedSeniorId) ?? state.profiles[0];

  const getSeniorName = (id: string) => state.profiles.find((p) => p.id === id)?.name ?? id;

  const openPlanBuilderFromRequest = (reqId: string) => {
    const req = state.requests.find((r) => r.id === reqId);
    if (!req) return;
    const profile = state.profiles.find((p) => p.id === req.seniorId);
    setPlanSeniorId(req.seniorId);
    setPlanTitle(req.title);
    setPlanModule(req.module);
    setPlanGoal(`回应${profile?.preferredName ?? '长者'}主动表达的需求：${req.description}`);
    setPlanPrecautions(profile?.authorizedCareNotes ?? '');
    setPlanAssist(profile?.mobilityNote ?? '');
    setPlanSourceReqId(req.id);
    setActiveTab('planning');
  };

  const runAiNeedsAnalysis = () => {
    if (!aiRawNote.trim()) {
      pushToast('error', '请先输入访谈或观察原始记录');
      return;
    }
    setLoadingPreview(true);
    setTimeout(() => {
      const target = state.profiles.find((p) => p.id === aiTargetSeniorId);
      setAiExtractedFactNeed(
        aiRawNote.includes('爵士')
          ? '【事实】长者明确提到午后 16:30 房间安静，希望听 1960 年代柔和爵士乐音频。'
          : `【事实】基于记录中明确表达的语句，${target?.preferredName ?? '长者'}期待增加日常陪伴与情感互动。`
      );
      setAiExtractedFactInterest(
        aiRawNote.includes('爵士') ? '1960 年代轻爵士黑胶音乐' : target?.interests[0]?.label ?? '温和倾听交流'
      );
      setAiExtractedInference(
        '【待核实推测】记录提及“手边泛黄笔记本”，可能是希望留存或整理过往机械资料，但长者当天疲倦未直接提出；同时需核实是否愿意与家属分享此话题（不可自动推断写入档案）。'
      );
      setAiExtractedMethod(
        '建议安排一次 25–30 分钟的床旁试听，先以 2 首轻爵士切入，待长者精神舒展后再轻声询问是否希望整理旧笔记。'
      );
      setAiHasAnalyzed(true);
      setLoadingPreview(false);
    }, 260);
  };

  const runAiPlanSuggestion = () => {
    const target = state.profiles.find((p) => p.id === aiPlanSeniorId);
    if (!target) return;
    const interestList = target.interests.map((i) => i.label).join('、');
    setAiSuggestedTitle(`${target.preferredName}个性化感官与故事陪伴组合方案`);
    setAiSuggestedGoal(
      `围绕长者已确认的兴趣（${interestList}），在尊重其「${target.mobilityNote}」前提下，提供兼具情感共鸣与自主选择感的陪伴。`
    );
    setAiSuggestedMethod(
      `1) 音乐/感官引入（15 分钟）；2) 结合「${target.interests[0]?.label ?? '生活经历'}」进行低压力个人故事访谈（15 分钟）；3) 若长者同意，挑选一张授权家庭照片作收尾交流。`
    );
    setAiSuggestedPrecaution(target.authorizedCareNotes);
    setAiPlanGenerated(true);
  };

  const navItems: { id: SWTab; label: string; badge?: number; icon: React.FC<{ className?: string }> }[] = [
    { id: 'dashboard', label: '工作台概览', badge: pendingObsCount, icon: LayoutDashboard },
    { id: 'profiles', label: 'A. 长者档案', icon: Users },
    { id: 'needs', label: 'B. 需求与预约协同', badge: pendingReqCount + pendingBookingAssist, icon: Inbox },
    { id: 'planning', label: 'C. 个性化服务计划', icon: Calendar },
    { id: 'wishes', label: 'D. 愿望与替代方案', badge: activeWishesCount, icon: Heart },
    { id: 'records', label: 'E. 服务记录与反馈', icon: FileText },
    { id: 'ai', label: 'F. AI 工作辅助', icon: Bot },
  ];

  const summaryRecords = state.serviceRecords.filter((r) => r.seniorId === aiSummarySeniorId);

  return (
    <AppShell role="social_worker">
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row min-h-[calc(100vh-3.5rem)]">
        {/* Clean Enterprise SaaS Left Sidebar */}
        <aside className="lg:w-64 shrink-0 bg-[#EFEEE8] border-b lg:border-b-0 lg:border-r border-[#DFDDD4] p-5 flex flex-col justify-between gap-6">
          <div>
            <p className="font-serif-en text-[11px] uppercase tracking-[0.22em] text-[#85877F]">
              SPACE 02 · SOCIAL WORKER
            </p>
            <h1 className="text-lg font-semibold text-[#373A35] mt-1">社工协同工作台</h1>
            <p className="text-xs text-[#85877F] mt-1">
              当前登录：苏明慧（资深社工）
            </p>

            <nav className="mt-6 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors border ${
                      active
                        ? 'bg-[#536B57] text-[#F7F6F2] border-[#536B57] font-medium'
                        : 'bg-transparent text-[#373A35] border-transparent hover:bg-[#F7F6F2]/70 hover:border-[#DFDDD4]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`text-[11px] px-1.5 py-0.5 ${
                          active ? 'bg-[#F7F6F2] text-[#536B57]' : 'bg-[#C58C70]/20 text-[#9A5E42]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="bg-[#F7F6F2] border border-[#DFDDD4] p-3.5 text-xs text-[#85877F] space-y-1.5">
            <p className="font-semibold text-[#373A35]">专业边界提醒</p>
            <p className="leading-relaxed">
              所有服务计划必须以长者本人意愿为基础；AI 提取内容仅供辅助整理，不得未经确认写入长者档案。
            </p>
          </div>
        </aside>

        {/* Main Workspace Panel */}
        <div className="flex-1 p-5 sm:p-8 space-y-8">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
            {[
              { label: '负责在院老人', value: state.profiles.length, unit: '位' },
              { label: '待确认需求', value: pendingReqCount, unit: '条', highlight: pendingReqCount > 0 },
              { label: '待安排协助预约', value: pendingBookingAssist, unit: '项' },
              { label: '执行中陪伴计划', value: todayCompTasks, unit: '项' },
              { label: '跟进中生活愿望', value: activeWishesCount, unit: '个' },
              { label: '累计服务记录', value: state.serviceRecords.length, unit: '条' },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className={`p-4 border ${
                  kpi.highlight
                    ? 'bg-[#FAF3EF] border-[#C58C70]'
                    : 'bg-white border-[#DFDDD4]'
                }`}
              >
                <p className="text-xs text-[#85877F]">{kpi.label}</p>
                <p className="text-2xl font-semibold text-[#373A35] mt-1">
                  {kpi.value}
                  <span className="text-xs font-normal text-[#85877F] ml-1">{kpi.unit}</span>
                </p>
              </div>
            ))}
          </div>

          {/* TAB: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
              <div className="xl:col-span-7 space-y-6">
                <div className="flex items-center justify-between border-b border-[#DFDDD4] pb-3">
                  <h2 className="text-xl font-semibold">一线护理转交的观察与新需求（FLOW 04）</h2>
                  <span className="text-xs text-[#85877F]">由护理端一线日常观察提交</span>
                </div>
                {state.observations.length === 0 ? (
                  <EmptyState title="暂无一线观察待处理" description="护理人员发现长者新兴趣时会实时推送到这里。" />
                ) : (
                  <div className="space-y-3">
                    {state.observations.map((obs) => (
                      <div key={obs.id} className="bg-white border border-[#DFDDD4] p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#373A35]">{getSeniorName(obs.seniorId)}</span>
                            <span className="text-xs text-[#85877F]">· 观察人：{obs.careStaffName} · {obs.observedAt}</span>
                          </div>
                          <StatusBadge status={obs.status} />
                        </div>
                        <p className="text-sm text-[#373A35] leading-relaxed">{obs.observation}</p>
                        <p className="text-xs text-[#536B57]">提炼兴趣方向：{obs.suggestedInterest}</p>
                        {obs.status === '待社工评估' && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            <button
                              onClick={() => convertObservationToRequest(obs.id, 'Sensory Engagement｜感官体验')}
                              className="px-3 py-1.5 bg-[#536B57] text-[#F7F6F2] text-xs font-medium"
                            >
                              接收并转为待确认需求
                            </button>
                            <button
                              onClick={() => {
                                setAiRawNote(obs.observation);
                                setAiTargetSeniorId(obs.seniorId);
                                setActiveTab('ai');
                              }}
                              className="px-3 py-1.5 border border-[#DFDDD4] text-xs text-[#373A35] hover:border-[#536B57]"
                            >
                              用 AI 01 结构化整理
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="xl:col-span-5 space-y-6">
                <div className="flex items-center justify-between border-b border-[#DFDDD4] pb-3">
                  <h2 className="text-xl font-semibold">最近待响应需求</h2>
                  <button onClick={() => setActiveTab('needs')} className="text-xs text-[#536B57] underline">
                    进入全部需求管理 →
                  </button>
                </div>
                <div className="space-y-3">
                  {state.requests.slice(0, 4).map((r) => (
                    <div key={r.id} className="bg-[#EFEEE8]/60 border border-[#DFDDD4] p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#536B57]">
                          {getSeniorName(r.seniorId)} · {r.source}
                        </span>
                        <StatusBadge status={r.status} />
                      </div>
                      <p className="text-sm font-semibold text-[#373A35]">{r.title}</p>
                      <div className="flex gap-2 pt-1">
                        {r.status === '待确认' && (
                          <button
                            onClick={() => updateRequestStatus(r.id, '已接受', '社工已电话/面谈确认意愿')}
                            className="text-xs px-2.5 py-1 bg-[#536B57] text-[#F7F6F2]"
                          >
                            确认意愿
                          </button>
                        )}
                        <button
                          onClick={() => openPlanBuilderFromRequest(r.id)}
                          className="text-xs px-2.5 py-1 border border-[#DFDDD4] bg-white hover:border-[#536B57]"
                        >
                          制定服务计划
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB A: ELDERLY PROFILES */}
          {activeTab === 'profiles' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DFDDD4] pb-4">
                <div>
                  <h2 className="text-2xl font-semibold">A. 长者个性化需求档案</h2>
                  <p className="text-xs text-[#85877F] mt-1">
                    围绕个人兴趣、生活习惯、沟通方式、活动偏好构建，绝不简单按年龄或身体能力自动标签化。
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#85877F] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="搜索姓名、房号或兴趣..."
                      className="pl-9 pr-3 py-2 text-xs bg-white border border-[#DFDDD4] w-56"
                    />
                  </div>
                  <select
                    value={zoneFilter}
                    onChange={(e) => setZoneFilter(e.target.value)}
                    className="px-3 py-2 text-xs bg-white border border-[#DFDDD4]"
                  >
                    <option value="全部区域">全部区域</option>
                    <option value="三楼书香庭院区">三楼书香庭院区</option>
                    <option value="二楼静养照护区">二楼静养照护区</option>
                    <option value="四楼阳光活力区">四楼阳光活力区</option>
                  </select>
                </div>
              </div>

              {filteredProfiles.length === 0 ? (
                <EmptyState title="未找到匹配的长者档案" description="请尝试调整搜索关键词或居住区域筛选。" />
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 space-y-3">
                    {filteredProfiles.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedSeniorId(p.id)}
                        className={`w-full text-left p-4 border transition-colors ${
                          selectedProfile.id === p.id
                            ? 'bg-white border-[#536B57] border-l-4'
                            : 'bg-[#EFEEE8]/50 border-[#DFDDD4] hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="w-9 h-9 flex items-center justify-center bg-[#536B57] text-[#F7F6F2] font-serif-zh text-sm">
                              {p.avatarMonogram}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-[#373A35]">
                                {p.name}（{p.preferredName}）
                              </p>
                              <p className="text-xs text-[#85877F]">
                                {p.age}岁 · {p.residenceZone} · {p.room}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#85877F]" />
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {p.interests.map((i) => (
                            <span key={i.id} className="text-[11px] px-2 py-0.5 bg-[#EFEEE8] text-[#536B57] border border-[#DFDDD4]">
                              {i.label}
                            </span>
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Detailed Profile Drawer */}
                  <div className="lg:col-span-7 bg-white border border-[#DFDDD4] p-6 space-y-5">
                    <div className="flex items-start justify-between border-b border-[#DFDDD4] pb-4">
                      <div>
                        <span className="text-xs text-[#536B57] font-medium">{selectedProfile.residenceZone}</span>
                        <h3 className="text-2xl font-semibold text-[#373A35] mt-0.5">
                          {selectedProfile.name} · {selectedProfile.room}
                        </h3>
                        <p className="text-xs text-[#85877F] mt-1">
                          责任社工：{selectedProfile.assignedSocialWorker} · 协作护理：{selectedProfile.assignedCareStaff}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setPlanSeniorId(selectedProfile.id);
                          setActiveTab('planning');
                        }}
                        className="px-3 py-1.5 bg-[#536B57] text-[#F7F6F2] text-xs font-medium"
                      >
                        为其制定服务计划
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div className="bg-[#F7F6F2] p-4 border border-[#DFDDD4]">
                        <p className="text-xs font-semibold text-[#536B57] mb-1">沟通方式偏好</p>
                        <p className="text-xs text-[#373A35] leading-relaxed">{selectedProfile.communicationStyle}</p>
                      </div>
                      <div className="bg-[#F7F6F2] p-4 border border-[#DFDDD4]">
                        <p className="text-xs font-semibold text-[#536B57] mb-1">作息与生活习惯</p>
                        <p className="text-xs text-[#373A35] leading-relaxed">{selectedProfile.dailyHabits}</p>
                      </div>
                      <div className="bg-[#F7F6F2] p-4 border border-[#DFDDD4]">
                        <p className="text-xs font-semibold text-[#536B57] mb-1">核实后的活动协助需求</p>
                        <p className="text-xs text-[#373A35] leading-relaxed">{selectedProfile.mobilityNote}</p>
                      </div>
                      <div className="bg-[#FAF3EF] p-4 border border-[#C58C70]/40">
                        <p className="text-xs font-semibold text-[#9A5E42] mb-1">经授权的照护协同注意事项</p>
                        <p className="text-xs text-[#373A35] leading-relaxed">{selectedProfile.authorizedCareNotes}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#373A35] mb-2">个人兴趣与偏好</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {selectedProfile.interests.map((int) => (
                          <div key={int.id} className="border border-[#DFDDD4] p-3 text-xs">
                            <span className="font-semibold text-[#373A35]">{int.label}</span>
                            <span className="text-[#85877F] ml-2">[{int.category}]</span>
                            <p className="text-[#85877F] mt-1">{int.note}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#373A35] mb-2">近期服务历史</p>
                      <div className="space-y-2">
                        {state.serviceRecords
                          .filter((r) => r.seniorId === selectedProfile.id)
                          .map((r) => (
                            <div key={r.id} className="text-xs bg-[#EFEEE8]/60 p-3 border border-[#DFDDD4]">
                              <div className="flex justify-between">
                                <span className="font-medium text-[#373A35]">{r.serviceTitle}</span>
                                <span className="text-[#85877F]">{r.date}</span>
                              </div>
                              <p className="text-[#85877F] mt-1">长者反馈：{r.seniorFeedback}</p>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB B: NEEDS MANAGEMENT & COURSE BOOKINGS (FLOW 01 + FLOW 03) */}
          {activeTab === 'needs' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DFDDD4] pb-4">
                <div>
                  <h2 className="text-2xl font-semibold">B. 需求管理与课程协助调度</h2>
                  <p className="text-xs text-[#85877F] mt-1">
                    统一接收老人自主提交、工作人员代录及护理一线转交的需求；支持状态流转与一键创建服务计划。
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(['全部', '待确认', '已接受', '处理中', '已完成', '暂缓处理'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setReqFilterStatus(st)}
                      className={`px-2.5 py-1 text-xs border ${
                        reqFilterStatus === st
                          ? 'bg-[#536B57] text-[#F7F6F2] border-[#536B57]'
                          : 'bg-white text-[#373A35] border-[#DFDDD4]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {state.requests
                  .filter((r) => reqFilterStatus === '全部' || r.status === reqFilterStatus)
                  .map((req) => (
                    <div key={req.id} className="bg-white border border-[#DFDDD4] p-5 space-y-3">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={req.status} />
                          <span className="text-xs px-2 py-0.5 bg-[#EFEEE8] text-[#536B57]">{req.module}</span>
                          <span className="text-xs font-semibold text-[#373A35]">{getSeniorName(req.seniorId)}</span>
                          <span className="text-xs text-[#85877F]">· {req.source} · {req.createdAt}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={req.priority}
                            onChange={(e) =>
                              updateRequestStatus(req.id, req.status, req.socialWorkerNote, e.target.value as PriorityLevel)
                            }
                            className="text-xs border border-[#DFDDD4] bg-[#F7F6F2] px-2 py-1"
                            aria-label="调整优先级"
                          >
                            <option value="常规">优先级：常规</option>
                            <option value="优先">优先级：优先</option>
                            <option value="加急">优先级：加急</option>
                          </select>
                          <select
                            value={req.status}
                            onChange={(e) => updateRequestStatus(req.id, e.target.value as RequestStatus)}
                            className="text-xs border border-[#DFDDD4] bg-[#F7F6F2] px-2 py-1"
                            aria-label="更新需求状态"
                          >
                            <option value="待确认">待确认</option>
                            <option value="已接受">已接受</option>
                            <option value="处理中">处理中</option>
                            <option value="已完成">已完成</option>
                            <option value="暂缓处理">暂缓处理</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-base font-semibold text-[#373A35]">{req.title}</h3>
                        <p className="text-sm text-[#373A35] mt-1">{req.description}</p>
                        {req.socialWorkerNote && (
                          <p className="text-xs text-[#536B57] mt-2">处理记录：{req.socialWorkerNote}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2 border-t border-[#DFDDD4]">
                        {req.status === '待确认' && (
                          <button
                            onClick={() => updateRequestStatus(req.id, '已接受', '已与长者面谈核实意愿，准备制定服务计划')}
                            className="px-3 py-1.5 bg-[#536B57] text-[#F7F6F2] text-xs font-medium"
                          >
                            确认长者意愿并接受
                          </button>
                        )}
                        <button
                          onClick={() => openPlanBuilderFromRequest(req.id)}
                          className="px-3 py-1.5 border border-[#536B57] text-[#536B57] hover:bg-[#536B57] hover:text-[#F7F6F2] text-xs font-medium transition-colors"
                        >
                          创建个性化服务计划 →
                        </button>
                        {req.status !== '已完成' && (
                          <button
                            onClick={() => updateRequestStatus(req.id, '已完成', '已完成服务并向长者确认满意度')}
                            className="px-3 py-1.5 border border-[#DFDDD4] text-xs text-[#373A35]"
                          >
                            标记已完成
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>

              {/* FLOW 03: Course Bookings requiring assistance */}
              <div className="border-t border-[#DFDDD4] pt-6 space-y-4">
                <h3 className="text-lg font-semibold">课程预约与活动协助排班（FLOW 03）</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {state.bookings.map((b) => {
                    const course = state.courses.find((c) => c.id === b.courseId);
                    return (
                      <div key={b.id} className="bg-[#EFEEE8]/70 border border-[#DFDDD4] p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-[#373A35]">
                            {getSeniorName(b.seniorId)} · {course?.title}
                          </span>
                          <StatusBadge status={b.status} />
                        </div>
                        <p className="text-xs text-[#85877F]">
                          时间：{course?.scheduleTime} · 地点：{course?.location}
                        </p>
                        <p className="text-xs text-[#373A35]">
                          协助需求：{b.needsAssistance ? b.assistanceDetail || '需要轮椅/步行护送协助' : '自主前往'}
                        </p>
                        {b.needsAssistance && b.status === '已预约' && (
                          <div className="flex gap-2 pt-1">
                            <button
                              onClick={() =>
                                arrangeBookingAssistance(
                                  b.id,
                                  '陈婉君',
                                  b.assistanceDetail || '请提前 15 分钟协助轮椅前往活动场地'
                                )
                              }
                              className="px-3 py-1.5 bg-[#536B57] text-[#F7F6F2] text-xs font-medium"
                            >
                              指派护理员陈婉君协助
                            </button>
                            <button
                              onClick={() =>
                                arrangeBookingAssistance(
                                  b.id,
                                  '周建华',
                                  b.assistanceDetail || '请提前确认长者当天舒适度并安全护送'
                                )
                              }
                              className="px-3 py-1.5 border border-[#DFDDD4] bg-white text-xs"
                            >
                              指派周建华
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB C: CARE PLANNING */}
          {activeTab === 'planning' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5 bg-white border border-[#DFDDD4] p-6 space-y-4">
                <h2 className="text-xl font-semibold">C. 创建个性化服务计划</h2>
                <p className="text-xs text-[#85877F]">
                  将长者意愿转化为可执行、可协作、可跟进的服务计划，可同步下发护理协助任务。
                </p>

                <div>
                  <label className="block text-xs text-[#85877F] mb-1">服务对象</label>
                  <select
                    value={planSeniorId}
                    onChange={(e) => setPlanSeniorId(e.target.value)}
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
                  <label className="block text-xs text-[#85877F] mb-1">计划标题</label>
                  <input
                    type="text"
                    value={planTitle}
                    onChange={(e) => setPlanTitle(e.target.value)}
                    placeholder="例如：午后庭院腊梅赏析与诗词共读"
                    className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#85877F] mb-1">所属服务模块</label>
                  <select
                    value={planModule}
                    onChange={(e) => setPlanModule(e.target.value as ServiceModule)}
                    className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                  >
                    <option value="Life Discovery｜兴趣探索">Life Discovery｜兴趣探索</option>
                    <option value="Personal Companionship｜个性化陪伴">Personal Companionship｜个性化陪伴</option>
                    <option value="Life Stories｜生命故事">Life Stories｜生命故事</option>
                    <option value="Sensory Engagement｜感官体验">Sensory Engagement｜感官体验</option>
                    <option value="Care Coordination｜照护协同">Care Coordination｜照护协同</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#85877F] mb-1">服务目标（以长者体验为中心）</label>
                  <textarea
                    rows={2}
                    value={planGoal}
                    onChange={(e) => setPlanGoal(e.target.value)}
                    placeholder="描述本次服务希望带来的情感与生活体验"
                    className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">服务时间</label>
                    <input
                      type="text"
                      value={planTime}
                      onChange={(e) => setPlanTime(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">后续跟进日期</label>
                    <input
                      type="date"
                      value={planFollowUp}
                      onChange={(e) => setPlanFollowUp(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">服务方式</label>
                    <input
                      type="text"
                      value={planMethod}
                      onChange={(e) => setPlanMethod(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">负责社工</label>
                    <input
                      type="text"
                      value={planStaff}
                      onChange={(e) => setPlanStaff(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#85877F] mb-1">协助需求说明</label>
                  <input
                    type="text"
                    value={planAssist}
                    onChange={(e) => setPlanAssist(e.target.value)}
                    placeholder="例如：需提前 15 分钟协助推轮椅"
                    className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#85877F] mb-1">注意事项</label>
                  <input
                    type="text"
                    value={planPrecautions}
                    onChange={(e) => setPlanPrecautions(e.target.value)}
                    placeholder="例如：注意长者体位舒适度与保暖"
                    className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
                  />
                </div>

                <div className="bg-[#EFEEE8] p-3 border border-[#DFDDD4] space-y-2">
                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={planAssignCare}
                      onChange={(e) => setPlanAssignCare(e.target.checked)}
                      className="accent-[#536B57]"
                    />
                    <span>同步生成护理协助任务并派发给护理人员</span>
                  </label>
                  {planAssignCare && (
                    <select
                      value={planCareAssignee}
                      onChange={(e) => setPlanCareAssignee(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DFDDD4]"
                    >
                      <option value="陈婉君">陈婉君（护理班长）</option>
                      <option value="周建华">周建华（护理员）</option>
                    </select>
                  )}
                </div>

                <button
                  onClick={() => {
                    if (
                      createCarePlan({
                        seniorId: planSeniorId,
                        title: planTitle,
                        module: planModule,
                        goal: planGoal,
                        scheduleTime: planTime,
                        serviceMethod: planMethod,
                        responsibleStaff: planStaff,
                        assistanceNeeded: planAssist,
                        precautions: planPrecautions,
                        followUpDate: planFollowUp,
                        sourceRequestId: planSourceReqId,
                        assignCareTask: planAssignCare,
                        careTaskAssignee: planCareAssignee,
                      })
                    ) {
                      setPlanTitle('');
                      setPlanGoal('');
                      setPlanSourceReqId(undefined);
                    }
                  }}
                  className="w-full py-2.5 bg-[#536B57] hover:bg-[#425746] text-[#F7F6F2] text-sm font-medium flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>发布服务计划并同步各端</span>
                </button>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-lg font-semibold">现行个性化服务计划（{state.carePlans.length}）</h3>
                {state.carePlans.map((plan) => (
                  <div key={plan.id} className="bg-white border border-[#DFDDD4] p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={plan.status} />
                        <span className="text-sm font-semibold text-[#373A35]">{getSeniorName(plan.seniorId)}</span>
                        <span className="text-xs text-[#536B57]">{plan.module}</span>
                      </div>
                      <span className="text-xs text-[#85877F]">{plan.scheduleTime}</span>
                    </div>
                    <h4 className="text-base font-semibold text-[#373A35]">{plan.title}</h4>
                    <p className="text-xs text-[#373A35] leading-relaxed">
                      <strong>服务目标：</strong>{plan.goal}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#85877F] bg-[#F7F6F2] p-3 border border-[#DFDDD4]">
                      <span>方式：{plan.serviceMethod}</span>
                      <span>负责：{plan.responsibleStaff}</span>
                      <span>协助：{plan.assistanceNeeded}</span>
                      <span>跟进日期：{plan.followUpDate}</span>
                    </div>
                    <p className="text-xs text-[#9A5E42]">注意事项：{plan.precautions}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB D: WISHES MANAGEMENT (FLOW 02) */}
          {activeTab === 'wishes' && (
            <div className="space-y-6">
              <div className="border-b border-[#DFDDD4] pb-4">
                <h2 className="text-2xl font-semibold">D. 愿望管理与替代实现计划（FLOW 02）</h2>
                <p className="text-xs text-[#85877F] mt-1">
                  原则：绝不将暂时无法按原形式实现的愿望标记为「失败」。对于长途出行或身体条件受限的愿望，必须共创替代方案并追踪到底。
                </p>
              </div>

              <div className="space-y-5">
                {state.wishes.map((w) => (
                  <div key={w.id} className="bg-white border border-[#DFDDD4] p-6 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div>
                        <span className="text-xs text-[#536B57] font-medium">
                          {getSeniorName(w.seniorId)} · 提交于 {w.submittedAt}
                        </span>
                        <h3 className="text-lg font-semibold text-[#373A35] mt-0.5">{w.title}</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={w.status} />
                        <select
                          value={w.status}
                          onChange={(e) => updateWishWorkflow(w.id, { status: e.target.value as WishStatus })}
                          className="text-xs border border-[#DFDDD4] bg-[#F7F6F2] px-2.5 py-1"
                        >
                          <option value="已提交">已提交</option>
                          <option value="评估中">评估中</option>
                          <option value="进行中">进行中</option>
                          <option value="已制定替代方案">已制定替代方案</option>
                          <option value="已实现">已实现</option>
                        </select>
                      </div>
                    </div>

                    <p className="text-sm text-[#373A35]">{w.detail}</p>

                    {w.alternativePlan && (
                      <div className="bg-[#F7F6F2] border-l-2 border-[#536B57] p-3 text-xs text-[#373A35]">
                        <strong>现行替代方案：</strong>{w.alternativePlan}
                      </div>
                    )}

                    <div className="bg-[#EFEEE8]/60 p-4 border border-[#DFDDD4] space-y-1.5">
                      <p className="text-xs font-semibold text-[#373A35]">实现步骤与跨端流转轨迹：</p>
                      {w.progressSteps.map((st, idx) => (
                        <p key={idx} className="text-xs text-[#85877F] flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#536B57] shrink-0" />
                          <span>{st}</span>
                        </p>
                      ))}
                    </div>

                    {/* Interactive Controls for Flow 02 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#DFDDD4]">
                      <div className="space-y-2">
                        <label className="block text-xs font-medium text-[#373A35]">
                          新增跟进步骤 / 制定替代方案
                        </label>
                        <input
                          type="text"
                          value={wishStepDrafts[w.id] ?? ''}
                          onChange={(e) => setWishStepDrafts((p) => ({ ...p, [w.id]: e.target.value }))}
                          placeholder="输入新进展，例如：已确认房间声学测试完成"
                          className="w-full px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
                        />
                        <input
                          type="text"
                          value={wishAltDrafts[w.id] ?? ''}
                          onChange={(e) => setWishAltDrafts((p) => ({ ...p, [w.id]: e.target.value }))}
                          placeholder="若原方式受限，可填写替代方案（不标为失败）"
                          className="w-full px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
                        />
                        <button
                          onClick={() => {
                            updateWishWorkflow(w.id, {
                              newStep: wishStepDrafts[w.id] || undefined,
                              alternativePlan: wishAltDrafts[w.id] || undefined,
                              status: wishAltDrafts[w.id] ? '已制定替代方案' : '进行中',
                            });
                            setWishStepDrafts((p) => ({ ...p, [w.id]: '' }));
                            setWishAltDrafts((p) => ({ ...p, [w.id]: '' }));
                          }}
                          className="px-3 py-1.5 bg-[#536B57] text-[#F7F6F2] text-xs font-medium"
                        >
                          保存进度与替代计划
                        </button>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-xs font-medium text-[#373A35]">
                          指派护理人员协助执行（派发至护理端）
                        </label>
                        <div className="flex gap-2">
                          <select
                            value={wishStaffDrafts[w.id] ?? '陈婉君'}
                            onChange={(e) => setWishStaffDrafts((p) => ({ ...p, [w.id]: e.target.value }))}
                            className="flex-1 px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
                          >
                            <option value="陈婉君">陈婉君（护理班长）</option>
                            <option value="周建华">周建华（护理员）</option>
                          </select>
                          <button
                            onClick={() =>
                              updateWishWorkflow(w.id, {
                                status: '进行中',
                                assignedCareStaff: wishStaffDrafts[w.id] ?? '陈婉君',
                                newStep: `已指派护理人员 ${wishStaffDrafts[w.id] ?? '陈婉君'} 协助实施`,
                                createCareTask: true,
                              })
                            }
                            className="px-3 py-1.5 bg-[#C58C70] text-[#F7F6F2] text-xs font-medium"
                          >
                            派发护理协助任务
                          </button>
                        </div>
                        {w.resultSummary && (
                          <p className="text-xs text-[#536B57]">护理协助反馈：{w.resultSummary}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB E: SERVICE RECORDS */}
          {activeTab === 'records' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5 bg-white border border-[#DFDDD4] p-6 space-y-4">
                <h2 className="text-xl font-semibold">E. 录入服务执行与体验反馈</h2>
                <p className="text-xs text-[#85877F]">
                  每次服务结束后必须记录长者参与意愿、真实体验与后续调整需求，避免只统计「活动次数」。
                </p>
                <div>
                  <label className="block text-xs text-[#85877F] mb-1">长者</label>
                  <select
                    value={recSeniorId}
                    onChange={(e) => setRecSeniorId(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                  >
                    {state.profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#85877F] mb-1">服务项目名称</label>
                  <input
                    type="text"
                    value={recTitle}
                    onChange={(e) => setRecTitle(e.target.value)}
                    placeholder="例如：阳光花房水彩写生陪伴"
                    className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#85877F] mb-1">所属服务产品</label>
                  <select
                    value={recModule}
                    onChange={(e) => setRecModule(e.target.value as ServiceModule)}
                    className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                  >
                    <option value="Life Discovery｜兴趣探索">Life Discovery｜兴趣探索</option>
                    <option value="Personal Companionship｜个性化陪伴">Personal Companionship｜个性化陪伴</option>
                    <option value="Life Stories｜生命故事">Life Stories｜生命故事</option>
                    <option value="Sensory Engagement｜感官体验">Sensory Engagement｜感官体验</option>
                  </select>
                </div>
                <div className="flex gap-4 text-xs">
                  <label className="flex items-center gap-1.5">
                    <input type="checkbox" checked={recWilling} onChange={(e) => setRecWilling(e.target.checked)} className="accent-[#536B57]" />
                    <span>长者主动愿意参加</span>
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input type="checkbox" checked={recCompleted} onChange={(e) => setRecCompleted(e.target.checked)} className="accent-[#536B57]" />
                    <span>服务顺利完成</span>
                  </label>
                </div>
                <div>
                  <label className="block text-xs text-[#85877F] mb-1">长者个人体验与原话反馈</label>
                  <textarea
                    rows={3}
                    value={recFeedback}
                    onChange={(e) => setRecFeedback(e.target.value)}
                    placeholder="记录长者的真实感受、情绪状态或明确表达的偏好"
                    className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#85877F] mb-1">后续服务调整建议</label>
                  <input
                    type="text"
                    value={recFollowUp}
                    onChange={(e) => setRecFollowUp(e.target.value)}
                    placeholder="例如：下次可缩短至 25 分钟并准备大字本"
                    className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                  />
                </div>
                <button
                  onClick={() => {
                    if (
                      addServiceRecord({
                        seniorId: recSeniorId,
                        module: recModule,
                        serviceTitle: recTitle,
                        date: '2026-12-11',
                        staffName: '苏明慧',
                        willingToParticipate: recWilling,
                        completed: recCompleted,
                        seniorFeedback: recFeedback || '长者情绪平稳，表示满意。',
                        followUpNeed: recFollowUp,
                      })
                    ) {
                      setRecTitle('');
                      setRecFeedback('');
                      setRecFollowUp('');
                    }
                  }}
                  className="w-full py-2.5 bg-[#536B57] text-[#F7F6F2] text-sm font-medium"
                >
                  保存服务记录
                </button>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-lg font-semibold">持续优化服务档案（{state.serviceRecords.length}）</h3>
                {state.serviceRecords.map((rec) => (
                  <div key={rec.id} className="bg-white border border-[#DFDDD4] p-5 space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#85877F]">
                      <span className="font-semibold text-[#373A35] text-sm">
                        {getSeniorName(rec.seniorId)} · {rec.serviceTitle}
                      </span>
                      <span>{rec.date}</span>
                    </div>
                    <div className="flex gap-2 text-[11px]">
                      <span className="px-2 py-0.5 bg-[#EFEEE8] text-[#536B57]">{rec.module}</span>
                      <span className="px-2 py-0.5 bg-[#F7F6F2] border border-[#DFDDD4]">
                        {rec.willingToParticipate ? '本人意愿：主动愿意' : '本人意愿：需再协商'}
                      </span>
                    </div>
                    <p className="text-sm text-[#373A35]">{rec.seniorFeedback}</p>
                    {rec.followUpNeed && (
                      <p className="text-xs text-[#536B57]">后续跟进：{rec.followUpNeed}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB F: AI WORK ASSISTANT (AI 01 + AI 02 + AI 03 Summary) */}
          {activeTab === 'ai' && (
            <div className="space-y-8">
              <div className="border-b border-[#DFDDD4] pb-4">
                <div className="flex items-center gap-2 text-xs text-[#536B57] font-medium mb-1">
                  <Sparkles className="w-4 h-4" />
                  <span>EMBEDDED AI WORKFLOWS · 人机协同边界明确</span>
                </div>
                <h2 className="text-2xl font-semibold">F. 嵌入式 AI 社工辅助工作台</h2>
                <p className="text-xs text-[#85877F] mt-1">
                  AI 不是独立聊天机器人，而是嵌入访谈整理、服务计划生成与记录摘要的辅助引擎。所有输出结果必须由社工编辑并手动确认，绝不自动篡改长者档案。
                </p>
              </div>

              {/* AI 01: Needs Intelligence */}
              <section className="bg-white border border-[#DFDDD4] p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-serif-en text-xs uppercase tracking-widest text-[#C58C70]">AI 01 · NEEDS INTELLIGENCE</span>
                    <h3 className="text-lg font-semibold mt-0.5">访谈记录与一线观察智能整理</h3>
                  </div>
                  <select
                    value={aiTargetSeniorId}
                    onChange={(e) => setAiTargetSeniorId(e.target.value)}
                    className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
                  >
                    {state.profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        关联长者：{p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  rows={3}
                  value={aiRawNote}
                  onChange={(e) => setAiRawNote(e.target.value)}
                  className="w-full p-3 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                  placeholder="粘贴社工访谈笔记或护理观察原话..."
                />

                <div className="flex items-center gap-3">
                  <button
                    onClick={runAiNeedsAnalysis}
                    className="px-4 py-2 bg-[#536B57] text-[#F7F6F2] text-xs font-medium flex items-center gap-1.5"
                  >
                    <Bot className="w-4 h-4" />
                    <span>提取结构化要点（区分事实与推测）</span>
                  </button>
                  <span className="text-xs text-[#85877F]">提示：输出后可自由修改再决定是否写入系统</span>
                </div>

                {loadingPreview && <LoadingPanel label="正在区分记录中的事实表达与待核实推测…" />}

                {aiHasAnalyzed && !loadingPreview && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#EFEEE8]/60 p-5 border border-[#DFDDD4]">
                    <div>
                      <label className="block text-xs font-semibold text-[#536B57] mb-1">
                        1. 明确表达的需求（事实 · 可编辑）
                      </label>
                      <textarea
                        rows={2}
                        value={aiExtractedFactNeed}
                        onChange={(e) => setAiExtractedFactNeed(e.target.value)}
                        className="w-full p-2.5 text-xs bg-white border border-[#DFDDD4]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#536B57] mb-1">
                        2. 个人兴趣标签（事实 · 可编辑）
                      </label>
                      <input
                        type="text"
                        value={aiExtractedFactInterest}
                        onChange={(e) => setAiExtractedFactInterest(e.target.value)}
                        className="w-full p-2.5 text-xs bg-white border border-[#DFDDD4]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#9A5E42] mb-1">
                        3. 待进一步确认信息（系统推测 · 禁止自动写档）
                      </label>
                      <textarea
                        rows={2}
                        value={aiExtractedInference}
                        onChange={(e) => setAiExtractedInference(e.target.value)}
                        className="w-full p-2.5 text-xs bg-[#FAF3EF] border border-[#C58C70]/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#373A35] mb-1">
                        4. 建议尝试的服务方式（可编辑）
                      </label>
                      <textarea
                        rows={2}
                        value={aiExtractedMethod}
                        onChange={(e) => setAiExtractedMethod(e.target.value)}
                        className="w-full p-2.5 text-xs bg-white border border-[#DFDDD4]"
                      />
                    </div>

                    <div className="md:col-span-2 flex flex-wrap gap-3 pt-2">
                      <button
                        onClick={() =>
                          submitServiceRequest({
                            seniorId: aiTargetSeniorId,
                            title: aiExtractedFactInterest || 'AI 辅助整理的需求草稿',
                            description: `${aiExtractedFactNeed}｜建议方式：${aiExtractedMethod}`,
                            module: 'Sensory Engagement｜感官体验',
                            source: '工作人员协助录入',
                          })
                        }
                        className="px-4 py-2 bg-[#536B57] text-[#F7F6F2] text-xs font-medium"
                      >
                        人工确认：生成待确认服务需求
                      </button>
                      <button
                        onClick={() =>
                          addInterestToProfile(
                            aiTargetSeniorId,
                            aiExtractedFactInterest,
                            '音乐艺术',
                            '经社工访谈核实并确认写入'
                          )
                        }
                        className="px-4 py-2 border border-[#536B57] text-[#536B57] bg-white text-xs font-medium"
                      >
                        人工确认：仅将兴趣标签写入长者档案
                      </button>
                    </div>
                  </div>
                )}
              </section>

              {/* AI 02: Care Planning Assistant & AI 03 Summary */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="bg-white border border-[#DFDDD4] p-6 space-y-4">
                  <span className="font-serif-en text-xs uppercase tracking-widest text-[#536B57]">
                    AI 02 · CARE PLANNING ASSISTANT
                  </span>
                  <h3 className="text-lg font-semibold">个性化陪伴方案建议</h3>
                  <p className="text-xs text-[#85877F]">
                    读取长者已确认的个人兴趣与活动边界，建议组合方案；经社工确认后才生成正式服务计划。
                  </p>
                  <div className="flex gap-2">
                    <select
                      value={aiPlanSeniorId}
                      onChange={(e) => setAiPlanSeniorId(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
                    >
                      {state.profiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}（{p.interests.map((i) => i.label).join('、')}）
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={runAiPlanSuggestion}
                      className="px-4 py-2 bg-[#536B57] text-[#F7F6F2] text-xs font-medium"
                    >
                      生成方案草稿
                    </button>
                  </div>

                  {aiPlanGenerated && (
                    <div className="space-y-3 bg-[#F7F6F2] p-4 border border-[#DFDDD4]">
                      <input
                        type="text"
                        value={aiSuggestedTitle}
                        onChange={(e) => setAiSuggestedTitle(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DFDDD4] font-semibold"
                      />
                      <textarea
                        rows={2}
                        value={aiSuggestedGoal}
                        onChange={(e) => setAiSuggestedGoal(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DFDDD4]"
                      />
                      <textarea
                        rows={3}
                        value={aiSuggestedMethod}
                        onChange={(e) => setAiSuggestedMethod(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DFDDD4]"
                      />
                      <button
                        onClick={() => {
                          createCarePlan({
                            seniorId: aiPlanSeniorId,
                            title: aiSuggestedTitle,
                            module: 'Personal Companionship｜个性化陪伴',
                            goal: aiSuggestedGoal,
                            scheduleTime: '本周协同安排 15:00 - 15:40',
                            serviceMethod: aiSuggestedMethod,
                            responsibleStaff: '苏明慧（社工）',
                            assistanceNeeded: '根据长者当天状态提供必要轮椅或座位协助',
                            precautions: aiSuggestedPrecaution,
                            followUpDate: '2026-12-18',
                            assignCareTask: true,
                            careTaskAssignee: '陈婉君',
                          });
                        }}
                        className="w-full py-2 bg-[#536B57] text-[#F7F6F2] text-xs font-medium"
                      >
                        社工确认并发布为正式服务计划
                      </button>
                    </div>
                  )}
                </section>

                {/* Service Record Summary */}
                <section className="bg-[#EFEEE8]/60 border border-[#DFDDD4] p-6 space-y-4">
                  <span className="font-serif-en text-xs uppercase tracking-widest text-[#85877F]">
                    AI SERVICE RECORD SUMMARY
                  </span>
                  <h3 className="text-lg font-semibold">服务记录智能摘要与连续性回顾</h3>
                  <select
                    value={aiSummarySeniorId}
                    onChange={(e) => setAiSummarySeniorId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#DFDDD4]"
                  >
                    {state.profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        查看长者：{p.name}
                      </option>
                    ))}
                  </select>

                  {summaryRecords.length === 0 ? (
                    <EmptyState title="暂无可汇总的服务记录" description="先在 E 模块录入一次服务反馈即可生成摘要。" />
                  ) : (
                    <div className="bg-white border border-[#DFDDD4] p-4 space-y-2.5 text-xs leading-relaxed">
                      <p className="font-semibold text-[#536B57]">
                        基于 {summaryRecords.length} 条真实服务记录的摘要建议：
                      </p>
                      <p className="text-[#373A35]">
                        • <strong>参与意愿：</strong>
                        {summaryRecords.filter((r) => r.willingToParticipate).length}/{summaryRecords.length} 次呈现主动积极意愿。
                      </p>
                      <p className="text-[#373A35]">
                        • <strong>核心体验原话：</strong>
                        {summaryRecords.map((r) => r.seniorFeedback).join(' / ')}
                      </p>
                      <p className="text-[#9A5E42]">
                        • <strong>后续调整要点：</strong>
                        {summaryRecords
                          .map((r) => r.followUpNeed)
                          .filter(Boolean)
                          .join('；') || '保持当前温和节奏即可。'}
                      </p>
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};
