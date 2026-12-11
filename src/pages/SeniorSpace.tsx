import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  Eye,
  Heart,
  Lock,
  MessageSquare,
  Mic,
  Music,
  Palette,
  Plus,
  Send,
  Shield,
  Sparkles,
  Sprout,
  Type,
  Volume2,
  XCircle,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { EmptyState, StatusBadge } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { ServiceModule, StoryVisibility } from '../types/domain';

type SeniorTab = 'overview' | 'courses' | 'companionship' | 'wishes' | 'stories' | 'family';

export const SeniorSpace: React.FC = () => {
  const {
    state,
    setSeniorLargeText,
    setSeniorSimplifiedMode,
    setActiveSeniorId,
    pushToast,
    submitServiceRequest,
    submitWish,
    bookCourse,
    updateCourseBookingStatus,
    updateCompanionshipStatus,
    createCompanionshipRequest,
    addLifeStory,
    updateStoryVisibility,
    replyFamilyMessage,
    markMessageRead,
    updatePrivacy,
  } = useApp();

  const [activeTab, setActiveTab] = useState<SeniorTab>('overview');
  const [assistedInput, setAssistedInput] = useState(false);

  // Forms state
  const [reqTitle, setReqTitle] = useState('');
  const [reqDesc, setReqDesc] = useState('');
  const [reqModule, setReqModule] = useState<ServiceModule>('Personal Companionship｜个性化陪伴');
  const [wishTitle, setWishTitle] = useState('');
  const [wishDetail, setWishDetail] = useState('');
  const [compTitle, setCompTitle] = useState('');
  const [compCat, setCompCat] = useState<'阅读陪伴' | '音乐陪伴' | '兴趣活动' | '日常交流' | '户外活动' | '个人愿望实现'>('音乐陪伴');
  const [compTime, setCompTime] = useState('明天下午 15:00');
  const [storyTitle, setStoryTitle] = useState('');
  const [storyExcerpt, setStoryExcerpt] = useState('');
  const [storyVisibility, setStoryVisibility] = useState<StoryVisibility>('仅社工可见');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [bookingNeedsAssist, setBookingNeedsAssist] = useState<Record<string, boolean>>({});
  const [bookingAssistText, setBookingAssistText] = useState<Record<string, string>>({});

  const senior = useMemo(
    () => state.profiles.find((p) => p.id === state.activeSeniorId) ?? state.profiles[0],
    [state.profiles, state.activeSeniorId]
  );

  const myRequests = state.requests.filter((r) => r.seniorId === senior.id);
  const myPlans = state.carePlans.filter((p) => p.seniorId === senior.id);
  const myWishes = state.wishes.filter((w) => w.seniorId === senior.id);
  const myBookings = state.bookings.filter((b) => b.seniorId === senior.id);
  const myCompanionships = state.companionships.filter((c) => c.seniorId === senior.id);
  const myStories = state.lifeStories.filter((s) => s.seniorId === senior.id);
  const myMessages = state.familyMessages.filter((m) => m.seniorId === senior.id);
  const myVideoCalls = state.videoCalls.filter((v) => v.seniorId === senior.id);
  const myRecords = state.serviceRecords.filter((r) => r.seniorId === senior.id);
  const myPhotos = state.familyPhotos.filter((p) => p.seniorId === senior.id);
  const myPrivacy = state.privacy.find((p) => p.seniorId === senior.id) ?? state.privacy[0];

  const speakSummary = () => {
    const text = `${senior.preferredName}您好。您今天共有 ${myPlans.length} 项个人生活安排，${myMessages.filter((m) => !m.seniorRead).length} 条未读家庭留言。`;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-CN';
      utter.rate = 0.88;
      window.speechSynthesis.speak(utter);
      pushToast('info', '正在为您语音播报', text);
    } else {
      pushToast('info', '语音播报摘要（演示）', text);
    }
  };

  const quickImageRequests = [
    { label: '想听一段舒缓音乐', module: 'Sensory Engagement｜感官体验' as ServiceModule, icon: Music },
    { label: '想请人陪我读读书', module: 'Personal Companionship｜个性化陪伴' as ServiceModule, icon: BookOpen },
    { label: '想去花房晒晒太阳', module: 'Life Discovery｜兴趣探索' as ServiceModule, icon: Sprout },
    { label: '想联系家人说说话', module: 'Family Connection｜家庭连接' as ServiceModule, icon: MessageSquare },
  ];

  const tabs: { id: SeniorTab; label: string }[] = [
    { id: 'overview', label: '今日生活总览' },
    { id: 'courses', label: '兴趣与课程预约' },
    { id: 'companionship', label: '我的陪伴计划' },
    { id: 'wishes', label: '愿望与需求表达' },
    { id: 'stories', label: '生命故事与感官' },
    { id: 'family', label: '家庭连接与隐私' },
  ];

  return (
    <AppShell role="senior">
      <div className={state.seniorLargeText ? 'senior-large-text' : ''}>
        {/* Editorial Warm Header Banner */}
        <section className="bg-[#EFEEE8] border-b border-[#DFDDD4]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="font-serif-en text-xs uppercase tracking-[0.2em] text-[#536B57]">
                    SPACE 01 — SENIOR LIVING SPACE
                  </span>
                  <span className="text-xs text-[#85877F]">· {senior.residenceZone} · {senior.room}</span>
                </div>
                <h1 className="text-3xl font-semibold text-[#373A35] tracking-tight">
                  {senior.preferredName}的个人生活空间
                </h1>
                <p className="text-sm text-[#85877F] mt-2 max-w-2xl leading-relaxed">
                  {senior.personalBio}
                </p>
              </div>

              {/* Accessibility & Choice Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setSeniorLargeText(!state.seniorLargeText)}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border transition-colors ${
                    state.seniorLargeText
                      ? 'bg-[#536B57] text-[#F7F6F2] border-[#536B57]'
                      : 'bg-[#F7F6F2] text-[#373A35] border-[#DFDDD4] hover:border-[#536B57]'
                  }`}
                >
                  <Type className="w-4 h-4" />
                  <span>{state.seniorLargeText ? '大字模式：已开启' : '开启大字模式'}</span>
                </button>

                <button
                  onClick={() => setSeniorSimplifiedMode(!state.seniorSimplifiedMode)}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border transition-colors ${
                    state.seniorSimplifiedMode
                      ? 'bg-[#C58C70] text-[#F7F6F2] border-[#C58C70]'
                      : 'bg-[#F7F6F2] text-[#373A35] border-[#DFDDD4] hover:border-[#C58C70]'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{state.seniorSimplifiedMode ? '行动受限简化模式：开启' : '行动受限简化交互'}</span>
                </button>

                <button
                  onClick={speakSummary}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#F7F6F2] text-[#373A35] border border-[#DFDDD4] hover:border-[#536B57] transition-colors"
                >
                  <Volume2 className="w-4 h-4 text-[#536B57]" />
                  <span>语音播报今日安排</span>
                </button>

                <select
                  value={senior.id}
                  onChange={(e) => setActiveSeniorId(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#F7F6F2] border border-[#DFDDD4] text-[#373A35]"
                  aria-label="切换长者视角"
                >
                  {state.profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      切换长者：{p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Simplified Mobility Mode Banner */}
            {(state.seniorSimplifiedMode || senior.requiresSimplifiedUI) && (
              <div className="mt-6 bg-[#F7F6F2] border border-[#536B57]/35 p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div>
                    <p className="text-sm font-semibold text-[#536B57]">
                      一键轻触表达区（适配卧床 / 轮椅长者自主选择）
                    </p>
                    <p className="text-xs text-[#85877F] mt-0.5">
                      行动受限不代表失去选择权——点击下方任意生活期待卡片，即可直接通知您的社工 {senior.assignedSocialWorker}。
                    </p>
                  </div>
                  <label className="flex items-center gap-1.5 text-xs text-[#85877F] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={assistedInput}
                      onChange={(e) => setAssistedInput(e.target.checked)}
                      className="accent-[#536B57]"
                    />
                    <span>由工作人员辅助点选</span>
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {quickImageRequests.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        onClick={() =>
                          submitServiceRequest({
                            seniorId: senior.id,
                            title: item.label,
                            description: `长者通过简化图文面板主动点选：「${item.label}」`,
                            module: item.module,
                            source: assistedInput ? '工作人员协助录入' : '老人自主提交',
                            priority: '常规',
                          })
                        }
                        className="flex items-center gap-3 p-4 bg-[#EFEEE8] hover:bg-[#536B57] hover:text-[#F7F6F2] border border-[#DFDDD4] text-left transition-colors group"
                      >
                        <div className="w-10 h-10 flex items-center justify-center bg-[#F7F6F2] text-[#536B57] border border-[#DFDDD4] shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-sm font-medium">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Horizontal Editorial Sub-Navigation */}
            <div className="flex flex-wrap items-center gap-2 mt-6 pb-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                    activeTab === t.id
                      ? 'border-[#536B57] text-[#373A35] bg-[#F7F6F2]/70'
                      : 'border-transparent text-[#85877F] hover:text-[#373A35]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Main Senior Content Area */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Asymmetric Editorial Column (7 cols) */}
              <div className="lg:col-span-7 space-y-8">
                {/* 今日生活安排 */}
                <section className="border-t-2 border-[#536B57] pt-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">今日生活安排</h2>
                    <span className="text-xs text-[#85877F]">习惯提示：{senior.dailyHabits}</span>
                  </div>
                  {myPlans.length === 0 ? (
                    <EmptyState
                      title="今天暂无固定安排"
                      description="您可以去「兴趣与课程预约」或「愿望与需求表达」自主选择喜欢的活动。"
                    />
                  ) : (
                    <div className="space-y-3">
                      {myPlans.map((plan) => (
                        <div
                          key={plan.id}
                          className="bg-white border border-[#DFDDD4] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center gap-2 mb-1.5">
                              <StatusBadge status={plan.status} />
                              <span className="text-xs text-[#536B57] font-medium">{plan.scheduleTime}</span>
                            </div>
                            <h3 className="text-base font-semibold text-[#373A35]">{plan.title}</h3>
                            <p className="text-xs text-[#85877F] mt-1">
                              负责支持：{plan.responsibleStaff} · 协助说明：{plan.assistanceNeeded}
                            </p>
                          </div>
                          <button
                            onClick={() => setActiveTab('wishes')}
                            className="text-xs px-3 py-1.5 border border-[#DFDDD4] hover:border-[#536B57] text-[#373A35] shrink-0"
                          >
                            查看或调整需求
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* 今日活动 / 已预约课程 */}
                <section className="border-t border-[#DFDDD4] pt-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">今日活动与课程预约</h2>
                    <button
                      onClick={() => setActiveTab('courses')}
                      className="text-xs text-[#536B57] underline"
                    >
                      探索全部课程 →
                    </button>
                  </div>
                  {myBookings.length === 0 ? (
                    <EmptyState
                      title="暂未预约活动"
                      description="点击右上角浏览本周文化赏析、黑胶音乐与微园艺课程。"
                    />
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {myBookings.map((b) => {
                        const course = state.courses.find((c) => c.id === b.courseId);
                        if (!course) return null;
                        return (
                          <div key={b.id} className="bg-[#EFEEE8]/60 border border-[#DFDDD4] p-4 flex flex-col justify-between gap-3">
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <StatusBadge status={b.status} />
                                <span className="text-[11px] text-[#85877F]">{course.location}</span>
                              </div>
                              <h3 className="text-sm font-semibold text-[#373A35]">{course.title}</h3>
                              <p className="text-xs text-[#85877F] mt-1">{course.scheduleTime}</p>
                              {b.needsAssistance && (
                                <p className="text-xs text-[#536B57] mt-2">
                                  已申请协助：{b.assistanceDetail || '轮椅/步行引导'}
                                </p>
                              )}
                            </div>
                            {b.status !== '已谢绝' && b.status !== '已完成' && (
                              <button
                                onClick={() => updateCourseBookingStatus(b.id, '已谢绝')}
                                className="text-xs text-[#85877F] hover:text-[#9A5E42] flex items-center gap-1 self-start"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>今天不想去，先谢绝此活动</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* 我的陪伴计划 */}
                <section className="border-t border-[#DFDDD4] pt-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">我的陪伴计划</h2>
                    <button
                      onClick={() => setActiveTab('companionship')}
                      className="text-xs text-[#536B57] underline"
                    >
                      调整时间或申请陪伴 →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {myCompanionships.map((comp) => (
                      <div key={comp.id} className="bg-white border border-[#DFDDD4] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs px-2 py-0.5 bg-[#EFEEE8] text-[#536B57]">{comp.category}</span>
                            <StatusBadge status={comp.status} />
                          </div>
                          <p className="text-sm font-medium text-[#373A35]">{comp.title}</p>
                          <p className="text-xs text-[#85877F] mt-0.5">
                            陪伴人：{comp.companionName} · {comp.scheduleTime}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => updateCompanionshipStatus(comp.id, '待调整时间', '希望调整到更安静的午后时段')}
                            className="text-xs px-2.5 py-1.5 border border-[#DFDDD4] hover:border-[#536B57]"
                          >
                            调整时间
                          </button>
                          <button
                            onClick={() => updateCompanionshipStatus(comp.id, '今日已谢绝', '今天想自己安静休息')}
                            className="text-xs px-2.5 py-1.5 border border-[#DFDDD4] text-[#85877F] hover:text-[#9A5E42]"
                          >
                            暂不需要
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Right Column (5 cols) */}
              <div className="lg:col-span-5 space-y-8">
                {/* 我的兴趣 */}
                <section className="bg-[#EFEEE8] border border-[#DFDDD4] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">我的兴趣标签</h2>
                    <Palette className="w-4 h-4 text-[#536B57]" />
                  </div>
                  <div className="space-y-2.5">
                    {senior.interests.map((int) => (
                      <div key={int.id} className="bg-[#F7F6F2] border border-[#DFDDD4] p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-[#373A35]">{int.label}</span>
                          <span className="text-[11px] text-[#536B57]">{int.category}</span>
                        </div>
                        <p className="text-xs text-[#85877F] mt-1">{int.note}</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 我的生活愿望 */}
                <section className="bg-white border border-[#DFDDD4] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">我的生活愿望</h2>
                    <button onClick={() => setActiveTab('wishes')} className="text-xs text-[#536B57] underline">
                      写下新愿望
                    </button>
                  </div>
                  {myWishes.length === 0 ? (
                    <EmptyState title="尚未记录个人愿望" description="任何生活期待都可以告诉我们。" />
                  ) : (
                    <div className="space-y-3">
                      {myWishes.map((w) => (
                        <div key={w.id} className="border-l-2 border-[#C58C70] pl-3.5 py-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-[#373A35]">{w.title}</span>
                            <StatusBadge status={w.status} />
                          </div>
                          {w.alternativePlan && (
                            <p className="text-xs text-[#536B57] mt-1">替代协同方案：{w.alternativePlan}</p>
                          )}
                          <p className="text-xs text-[#85877F] mt-1">
                            最新进度：{w.progressSteps[w.progressSteps.length - 1]}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* 家庭留言 */}
                <section className="bg-white border border-[#DFDDD4] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">家庭留言</h2>
                    <button onClick={() => setActiveTab('family')} className="text-xs text-[#536B57] underline">
                      全部留言与回复
                    </button>
                  </div>
                  {myMessages.length === 0 ? (
                    <EmptyState title="暂无新的家庭留言" description="家人的文字与语音问候会展示在这里。" />
                  ) : (
                    <div className="space-y-3">
                      {myMessages.slice(0, 2).map((m) => (
                        <div key={m.id} className="bg-[#F7F6F2] border border-[#DFDDD4] p-3.5">
                          <div className="flex items-center justify-between text-xs text-[#85877F] mb-1">
                            <span className="font-medium text-[#373A35]">{m.senderName}</span>
                            <span>{m.sentAt}</span>
                          </div>
                          <p className="text-sm text-[#373A35] leading-relaxed">{m.content}</p>
                          {m.replyContent ? (
                            <p className="text-xs text-[#536B57] mt-2 pt-2 border-t border-[#DFDDD4]">
                              我的回复：{m.replyContent}
                            </p>
                          ) : (
                            <button
                              onClick={() => setActiveTab('family')}
                              className="mt-2 text-xs text-[#C58C70] font-medium hover:underline"
                            >
                              去回复这条留言 →
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* 最近的个人记录 */}
                <section className="border border-[#DFDDD4] bg-[#EFEEE8]/40 p-6">
                  <h2 className="text-lg font-semibold mb-3">最近的个人记录</h2>
                  {myRecords.length === 0 ? (
                    <p className="text-xs text-[#85877F]">近期暂无体验反馈记录。</p>
                  ) : (
                    <div className="space-y-2.5">
                      {myRecords.slice(0, 3).map((rec) => (
                        <div key={rec.id} className="text-xs border-b border-[#DFDDD4] pb-2.5 last:border-b-0">
                          <div className="flex items-center justify-between text-[#85877F]">
                            <span className="font-medium text-[#373A35]">{rec.serviceTitle}</span>
                            <span>{rec.date}</span>
                          </div>
                          <p className="text-[#373A35] mt-1">{rec.seniorFeedback}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {/* TAB 2: Life Discovery & Courses */}
          {activeTab === 'courses' && (
            <div className="space-y-8">
              <div className="border-b border-[#DFDDD4] pb-4">
                <h2 className="text-2xl font-semibold">兴趣探索与课程预约</h2>
                <p className="text-sm text-[#85877F] mt-1">
                  您可以自主报名、勾选出行协助，或随时取消与谢绝。预约所需协助会自动同步给社工与护理团队（FLOW 03）。
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {state.courses.map((course) => {
                  const activeBooking = myBookings.find(
                    (b) => b.courseId === course.id && b.status !== '已取消' && b.status !== '已谢绝'
                  );
                  return (
                    <div key={course.id} className="bg-white border border-[#DFDDD4] p-6 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs px-2.5 py-0.5 bg-[#EFEEE8] text-[#536B57]">
                            {course.module}
                          </span>
                          <span className="text-xs text-[#85877F]">
                            已约 {course.enrolledCount}/{course.capacity} 人
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-[#373A35]">{course.title}</h3>
                        <p className="text-xs text-[#85877F] mt-1">
                          导师：{course.instructor} · {course.scheduleTime} · {course.location}
                        </p>
                        <p className="text-sm text-[#373A35] mt-3 leading-relaxed">{course.description}</p>
                        <p className="text-xs text-[#536B57] mt-3 bg-[#F7F6F2] p-2.5 border border-[#DFDDD4]">
                          无障碍与协助支持：{course.accessibilitySupport}
                        </p>
                      </div>

                      {activeBooking ? (
                        <div className="border-t border-[#DFDDD4] pt-4 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <StatusBadge status={activeBooking.status} />
                            <span className="text-xs text-[#85877F]">
                              {activeBooking.needsAssistance ? '已附带轮椅/步行协助申请' : '自主前往'}
                            </span>
                          </div>
                          <button
                            onClick={() => updateCourseBookingStatus(activeBooking.id, '已取消')}
                            className="text-xs px-3 py-1.5 border border-[#DFDDD4] text-[#85877F] hover:text-[#9A5E42]"
                          >
                            取消本次预约
                          </button>
                        </div>
                      ) : (
                        <div className="border-t border-[#DFDDD4] pt-4 space-y-3">
                          <label className="flex items-center gap-2 text-xs text-[#373A35] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={bookingNeedsAssist[course.id] ?? false}
                              onChange={(e) =>
                                setBookingNeedsAssist((prev) => ({ ...prev, [course.id]: e.target.checked }))
                              }
                              className="accent-[#536B57]"
                            />
                            <span>需要护理人员协助前往（如轮椅护送、提前提醒）</span>
                          </label>
                          {bookingNeedsAssist[course.id] && (
                            <input
                              type="text"
                              value={bookingAssistText[course.id] ?? ''}
                              onChange={(e) =>
                                setBookingAssistText((prev) => ({ ...prev, [course.id]: e.target.value }))
                              }
                              placeholder="例如：请提前 15 分钟协助轮椅前往并备好毯子"
                              className="w-full text-xs px-3 py-2 border border-[#DFDDD4] bg-[#F7F6F2]"
                            />
                          )}
                          <button
                            onClick={() =>
                              bookCourse({
                                courseId: course.id,
                                seniorId: senior.id,
                                needsAssistance: bookingNeedsAssist[course.id] ?? false,
                                assistanceDetail: bookingAssistText[course.id],
                              })
                            }
                            className="w-full py-2.5 bg-[#536B57] hover:bg-[#425746] text-[#F7F6F2] text-sm font-medium transition-colors"
                          >
                            预约这门课程
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: Personal Companionship */}
          {activeTab === 'companionship' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                <h2 className="text-2xl font-semibold">我的个性化陪伴计划</h2>
                <p className="text-sm text-[#85877F]">
                  您可以随时确认、调整时间，或者谢绝当天的陪伴安排。尊重您的个人节奏。
                </p>
                {myCompanionships.length === 0 ? (
                  <EmptyState title="暂无排期中的陪伴" description="可在右侧主动选择您想要的陪伴方式。" />
                ) : (
                  myCompanionships.map((comp) => (
                    <div key={comp.id} className="bg-white border border-[#DFDDD4] p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs px-2.5 py-0.5 bg-[#EFEEE8] text-[#536B57]">{comp.category}</span>
                        <StatusBadge status={comp.status} />
                      </div>
                      <h3 className="text-base font-semibold text-[#373A35]">{comp.title}</h3>
                      <p className="text-xs text-[#85877F]">
                        陪伴者：{comp.companionName} · 预约时间：{comp.scheduleTime}
                      </p>
                      {comp.seniorNote && (
                        <p className="text-xs text-[#9A5E42] bg-[#FAF3EF] p-2 border border-[#C58C70]/30">
                          我的备注：{comp.seniorNote}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 pt-2">
                        <button
                          onClick={() => updateCompanionshipStatus(comp.id, '已确认')}
                          className="text-xs px-3 py-1.5 bg-[#536B57] text-[#F7F6F2]"
                        >
                          确认按时参加
                        </button>
                        <button
                          onClick={() => updateCompanionshipStatus(comp.id, '待调整时间', '希望能改到上午精神更好的时段')}
                          className="text-xs px-3 py-1.5 border border-[#DFDDD4] hover:border-[#536B57]"
                        >
                          申请调整时间
                        </button>
                        <button
                          onClick={() => updateCompanionshipStatus(comp.id, '今日已谢绝', '今天想多休息一会')}
                          className="text-xs px-3 py-1.5 border border-[#DFDDD4] text-[#85877F]"
                        >
                          今日暂不参加
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="lg:col-span-5">
                <div className="bg-[#EFEEE8] border border-[#DFDDD4] p-6 space-y-4">
                  <h3 className="text-lg font-semibold">发起新的陪伴期待</h3>
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">陪伴方式</label>
                    <select
                      value={compCat}
                      onChange={(e) => setCompCat(e.target.value as typeof compCat)}
                      className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                    >
                      <option value="阅读陪伴">阅读陪伴</option>
                      <option value="音乐陪伴">音乐陪伴</option>
                      <option value="兴趣活动">兴趣活动</option>
                      <option value="日常交流">日常交流</option>
                      <option value="户外活动">户外活动</option>
                      <option value="个人愿望实现">个人愿望实现</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">您想一起做什么</label>
                    <input
                      type="text"
                      value={compTitle}
                      onChange={(e) => setCompTitle(e.target.value)}
                      placeholder="例如：一起听一段评弹或看看老画册"
                      className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">希望时段</label>
                    <input
                      type="text"
                      value={compTime}
                      onChange={(e) => setCompTime(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                    />
                  </div>
                  <button
                    onClick={() => {
                      if (
                        createCompanionshipRequest({
                          seniorId: senior.id,
                          category: compCat,
                          title: compTitle,
                          scheduleTime: compTime,
                        })
                      ) {
                        setCompTitle('');
                      }
                    }}
                    className="w-full py-2.5 bg-[#536B57] text-[#F7F6F2] text-sm font-medium"
                  >
                    提交给社工安排
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Wishes & Needs (FLOW 01 + FLOW 02) */}
          {activeTab === 'wishes' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* FLOW 01: Submit Service Request */}
              <div className="space-y-6">
                <div className="bg-white border border-[#DFDDD4] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold">表达新的生活需求</h2>
                    <span className="text-xs text-[#536B57] bg-[#EFEEE8] px-2 py-0.5">FLOW 01 需求响应</span>
                  </div>
                  <p className="text-xs text-[#85877F]">
                    提交后将实时进入社工「需求管理」列表；社工确认后为您创建服务计划。
                  </p>
                  <label className="flex items-center gap-2 text-xs text-[#85877F]">
                    <input
                      type="checkbox"
                      checked={assistedInput}
                      onChange={(e) => setAssistedInput(e.target.checked)}
                      className="accent-[#536B57]"
                    />
                    <span>由社工或护理人员协助代录（仍以长者本人意愿为准）</span>
                  </label>
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">需求归属服务类型</label>
                    <select
                      value={reqModule}
                      onChange={(e) => setReqModule(e.target.value as ServiceModule)}
                      className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                    >
                      <option value="Life Discovery｜兴趣探索">Life Discovery｜兴趣探索</option>
                      <option value="Personal Companionship｜个性化陪伴">Personal Companionship｜个性化陪伴</option>
                      <option value="Life Stories｜生命故事">Life Stories｜生命故事</option>
                      <option value="Sensory Engagement｜感官体验">Sensory Engagement｜感官体验</option>
                      <option value="Family Connection｜家庭连接">Family Connection｜家庭连接</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">需求标题</label>
                    <input
                      type="text"
                      value={reqTitle}
                      onChange={(e) => setReqTitle(e.target.value)}
                      placeholder="例如：想请人推我去庭院看腊梅"
                      className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">详细期望与习惯说明</label>
                    <textarea
                      rows={3}
                      value={reqDesc}
                      onChange={(e) => setReqDesc(e.target.value)}
                      placeholder="希望上午还是下午？是否需要特别座位或协助？"
                      className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                    />
                  </div>
                  <button
                    onClick={() => {
                      if (
                        submitServiceRequest({
                          seniorId: senior.id,
                          title: reqTitle,
                          description: reqDesc,
                          module: reqModule,
                          source: assistedInput ? '工作人员协助录入' : '老人自主提交',
                        })
                      ) {
                        setReqTitle('');
                        setReqDesc('');
                      }
                    }}
                    className="w-full py-2.5 bg-[#536B57] hover:bg-[#425746] text-[#F7F6F2] text-sm font-medium flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>提交我的需求</span>
                  </button>
                </div>

                {/* Live Request Tracker */}
                <div className="space-y-3">
                  <h3 className="text-base font-semibold">我已提交的需求进度（{myRequests.length}）</h3>
                  {myRequests.map((r) => (
                    <div key={r.id} className="bg-[#EFEEE8]/60 border border-[#DFDDD4] p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-[#373A35]">{r.title}</span>
                        <StatusBadge status={r.status} />
                      </div>
                      <p className="text-xs text-[#85877F]">{r.description}</p>
                      {r.socialWorkerNote && (
                        <p className="text-xs text-[#536B57] bg-[#F7F6F2] p-2 border border-[#DFDDD4]">
                          社工回应：{r.socialWorkerNote}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* FLOW 02: Wishes */}
              <div className="space-y-6">
                <div className="bg-[#EFEEE8] border border-[#DFDDD4] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold">提交我的生活愿望</h2>
                    <span className="text-xs text-[#9A5E42] bg-[#FAF3EF] px-2 py-0.5 border border-[#C58C70]/40">
                      FLOW 02 愿望协同
                    </span>
                  </div>
                  <p className="text-xs text-[#85877F]">
                    即使受限于天气或出行条件，我们也不会简单拒绝，而是和您一起寻找有温度的替代实现方式。
                  </p>
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">愿望主题</label>
                    <input
                      type="text"
                      value={wishTitle}
                      onChange={(e) => setWishTitle(e.target.value)}
                      placeholder="例如：想学用平板给远方老友发一张手写贺卡"
                      className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">这个愿望背后的故事</label>
                    <textarea
                      rows={3}
                      value={wishDetail}
                      onChange={(e) => setWishDetail(e.target.value)}
                      placeholder="说说您的想法，社工与护理团队会共同为您筹备。"
                      className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                    />
                  </div>
                  <button
                    onClick={() => {
                      if (submitWish({ seniorId: senior.id, title: wishTitle, detail: wishDetail })) {
                        setWishTitle('');
                        setWishDetail('');
                      }
                    }}
                    className="w-full py-2.5 bg-[#C58C70] hover:bg-[#B2795E] text-[#F7F6F2] text-sm font-medium flex items-center justify-center gap-2"
                  >
                    <Heart className="w-4 h-4" />
                    <span>提交生活愿望</span>
                  </button>
                </div>

                {/* Wish Progress Tracker */}
                <div className="space-y-3">
                  <h3 className="text-base font-semibold">愿望实现与替代计划跟踪（{myWishes.length}）</h3>
                  {myWishes.map((w) => (
                    <div key={w.id} className="bg-white border border-[#DFDDD4] p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#373A35]">{w.title}</span>
                        <StatusBadge status={w.status} />
                      </div>
                      {w.alternativePlan && (
                        <div className="text-xs bg-[#F7F6F2] border-l-2 border-[#536B57] p-2.5 text-[#373A35]">
                          <strong>替代实现方案：</strong>{w.alternativePlan}
                        </div>
                      )}
                      <ul className="space-y-1">
                        {w.progressSteps.map((step, idx) => (
                          <li key={idx} className="text-xs text-[#85877F] flex items-start gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#536B57] shrink-0 mt-0.5" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                      {w.resultSummary && (
                        <p className="text-xs text-[#536B57] font-medium pt-1">
                          最终完成反馈：{w.resultSummary}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Life Stories & Sensory */}
          {activeTab === 'stories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                <h2 className="text-2xl font-semibold">我的生命故事档案</h2>
                <p className="text-sm text-[#85877F]">
                  每一段人生记忆都由您决定可见范围。设为「仅自己」或「仅社工可见」的内容，家属端无法查看。
                </p>
                {myStories.length === 0 ? (
                  <EmptyState title="还没有记录故事" description="您可以用文字或口述方式保存自己的回忆。" />
                ) : (
                  myStories.map((story) => (
                    <div key={story.id} className="bg-white border border-[#DFDDD4] p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs px-2 py-0.5 bg-[#EFEEE8] text-[#536B57]">{story.yearTag} · {story.mediaType}</span>
                        <div className="flex items-center gap-1.5 text-xs">
                          <Lock className="w-3.5 h-3.5 text-[#85877F]" />
                          <select
                            value={story.visibility}
                            onChange={(e) => updateStoryVisibility(story.id, e.target.value as StoryVisibility)}
                            className="border border-[#DFDDD4] bg-[#F7F6F2] px-2 py-1 text-xs"
                          >
                            <option value="仅自己">仅自己可见</option>
                            <option value="仅社工可见">仅社工可见</option>
                            <option value="授权家属可见">授权家属可见</option>
                          </select>
                        </div>
                      </div>
                      <h3 className="text-lg font-serif-zh font-semibold text-[#373A35]">{story.title}</h3>
                      <p className="text-sm text-[#373A35] leading-relaxed">{story.excerpt}</p>
                      <p className="text-[11px] text-[#85877F]">记录于 {story.recordedAt}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="lg:col-span-5">
                <div className="bg-[#EFEEE8] border border-[#DFDDD4] p-6 space-y-4">
                  <h3 className="text-lg font-semibold">记录新的人生片段</h3>
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">故事标题</label>
                    <input
                      type="text"
                      value={storyTitle}
                      onChange={(e) => setStoryTitle(e.target.value)}
                      placeholder="例如：年轻时第一次去江南出差"
                      className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">回忆内容</label>
                    <textarea
                      rows={4}
                      value={storyExcerpt}
                      onChange={(e) => setStoryExcerpt(e.target.value)}
                      placeholder="写下您真实经历的细节，或请社工代为整理录音稿…"
                      className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#85877F] mb-1">谁可以看到这段故事？</label>
                    <select
                      value={storyVisibility}
                      onChange={(e) => setStoryVisibility(e.target.value as StoryVisibility)}
                      className="w-full px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                    >
                      <option value="仅自己">仅自己保留</option>
                      <option value="仅社工可见">仅社工协助整理</option>
                      <option value="授权家属可见">授权分享给家庭空间</option>
                    </select>
                  </div>
                  <button
                    onClick={() => {
                      if (
                        addLifeStory({
                          seniorId: senior.id,
                          title: storyTitle,
                          excerpt: storyExcerpt,
                          mediaType: '文字',
                          visibility: storyVisibility,
                          yearTag: '个人记忆',
                        })
                      ) {
                        setStoryTitle('');
                        setStoryExcerpt('');
                      }
                    }}
                    className="w-full py-2.5 bg-[#536B57] text-[#F7F6F2] text-sm font-medium"
                  >
                    保存故事并应用权限
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: Family Connection & Privacy Controls (FLOW 05) */}
          {activeTab === 'family' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-6">
                <h2 className="text-2xl font-semibold">家庭留言与亲情互动</h2>
                {myMessages.length === 0 ? (
                  <EmptyState title="暂无家庭留言" description="家人的留言将实时显示在这里。" />
                ) : (
                  <div className="space-y-4">
                    {myMessages.map((m) => (
                      <div key={m.id} className="bg-white border border-[#DFDDD4] p-5 space-y-3">
                        <div className="flex items-center justify-between text-xs text-[#85877F]">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#373A35] text-sm">{m.senderName}</span>
                            {m.messageType === 'voice' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#EFEEE8] text-[#536B57]">
                                <Mic className="w-3 h-3" /> 语音 {m.voiceDurationSec}s
                              </span>
                            )}
                          </div>
                          <span>{m.sentAt}</span>
                        </div>
                        <p className="text-sm text-[#373A35] leading-relaxed">{m.content}</p>
                        {!m.seniorRead && (
                          <button
                            onClick={() => markMessageRead(m.id)}
                            className="text-xs text-[#536B57] underline"
                          >
                            标记为已听 / 已读
                          </button>
                        )}
                        {m.replyContent ? (
                          <div className="bg-[#F7F6F2] border-l-2 border-[#536B57] p-3 text-xs text-[#373A35]">
                            <strong>我于 {m.repliedAt} 回复：</strong>
                            {m.replyContent}
                          </div>
                        ) : (
                          <div className="flex gap-2 pt-2">
                            <input
                              type="text"
                              value={replyDrafts[m.id] ?? ''}
                              onChange={(e) =>
                                setReplyDrafts((prev) => ({ ...prev, [m.id]: e.target.value }))
                              }
                              placeholder="写一句回复给家人（支持语音转文字/协助输入）"
                              className="flex-1 px-3 py-2 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
                            />
                            <button
                              onClick={() => {
                                if (replyFamilyMessage(m.id, replyDrafts[m.id] ?? '')) {
                                  setReplyDrafts((prev) => ({ ...prev, [m.id]: '' }));
                                }
                              }}
                              className="px-4 py-2 bg-[#536B57] text-[#F7F6F2] text-xs font-medium flex items-center gap-1.5"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>回复</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Video Calls & Album preview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="bg-[#EFEEE8] border border-[#DFDDD4] p-4">
                    <h3 className="text-sm font-semibold flex items-center gap-1.5 mb-2">
                      <Calendar className="w-4 h-4 text-[#536B57]" /> 视频连线预约
                    </h3>
                    {myVideoCalls.length === 0 ? (
                      <p className="text-xs text-[#85877F]">暂无已约视频连线</p>
                    ) : (
                      myVideoCalls.map((vc) => (
                        <div key={vc.id} className="text-xs text-[#373A35] bg-[#F7F6F2] p-2.5 border border-[#DFDDD4] mt-2">
                          <div className="flex justify-between">
                            <span className="font-medium">{vc.familyMember}</span>
                            <StatusBadge status={vc.status} />
                          </div>
                          <p className="text-[#85877F] mt-1">{vc.date} {vc.timeSlot}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="bg-[#EFEEE8] border border-[#DFDDD4] p-4">
                    <h3 className="text-sm font-semibold flex items-center gap-1.5 mb-2">
                      <Eye className="w-4 h-4 text-[#536B57]" /> 家人上传的相册（{myPhotos.length}）
                    </h3>
                    {myPhotos.map((ph) => (
                      <div key={ph.id} className="text-xs bg-[#F7F6F2] p-2.5 border border-[#DFDDD4] mt-2">
                        <p className="font-medium text-[#373A35]">{ph.title}</p>
                        <p className="text-[#85877F] mt-0.5">{ph.uploadedBy} · {ph.date}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Granular Privacy Authorization Panel */}
              <div className="lg:col-span-5">
                <div className="bg-white border-2 border-[#536B57]/30 p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-[#536B57]" />
                    <h3 className="text-lg font-semibold">我的隐私与分享授权</h3>
                  </div>
                  <p className="text-xs text-[#85877F] leading-relaxed">
                    只有您明确打开授权的项目，才会展示在「家庭连接空间」。您的私人故事、完整档案与院内内部照护记录不会默认对家属开放。
                  </p>

                  {[
                    {
                      key: 'shareActivitiesWithFamily' as const,
                      label: '分享近期参与的活动与课程动态',
                    },
                    {
                      key: 'shareStoriesWithFamily' as const,
                      label: '允许家属查看我标记为「授权家属可见」的生命故事',
                    },
                    {
                      key: 'shareWishesWithFamily' as const,
                      label: '分享我的生活愿望及实现进展',
                    },
                    {
                      key: 'shareCareSummaryWithFamily' as const,
                      label: '向家属同步经摘要后的日常陪伴服务沟通',
                    },
                    {
                      key: 'allowVoiceMessages' as const,
                      label: '接收来自家人的语音留言',
                    },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between gap-3 p-3 bg-[#F7F6F2] border border-[#DFDDD4] cursor-pointer"
                    >
                      <span className="text-sm text-[#373A35]">{item.label}</span>
                      <input
                        type="checkbox"
                        checked={myPrivacy[item.key]}
                        onChange={(e) => updatePrivacy(senior.id, { [item.key]: e.target.checked })}
                        className="w-4 h-4 accent-[#536B57]"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};
