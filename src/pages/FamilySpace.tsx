import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Gift,
  Heart,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Mic,
  Send,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { EmptyState, StatusBadge } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';

export const FamilySpace: React.FC = () => {
  const { state, setActiveSeniorId, sendFamilyMessage, bookVideoCall } = useApp();

  const senior = useMemo(
    () => state.profiles.find((p) => p.id === state.activeSeniorId) ?? state.profiles[0],
    [state.profiles, state.activeSeniorId]
  );

  const privacy = state.privacy.find((p) => p.seniorId === senior.id) ?? state.privacy[0];

  const [senderName, setSenderName] = useState('林若曦（女儿）');
  const [relationship, setRelationship] = useState('女儿');
  const [msgType, setMsgType] = useState<'text' | 'voice'>('text');
  const [msgContent, setMsgContent] = useState('');
  const [voiceDuration, setVoiceDuration] = useState(25);

  const [callDate, setCallDate] = useState('2026-12-15');
  const [callSlot, setCallSlot] = useState('15:30 - 15:50');
  const [callTopic, setCallTopic] = useState('周末家常连线与看看小恬的新画');

  const seniorMessages = state.familyMessages.filter((m) => m.seniorId === senior.id);
  const seniorPhotos = state.familyPhotos.filter((p) => p.seniorId === senior.id);
  const seniorCalls = state.videoCalls.filter((v) => v.seniorId === senior.id);
  const authorizedStories = state.lifeStories.filter(
    (s) => s.seniorId === senior.id && s.visibility === '授权家属可见'
  );
  const seniorBookings = state.bookings.filter(
    (b) => b.seniorId === senior.id && b.status !== '已取消' && b.status !== '已谢绝'
  );
  const seniorWishes = state.wishes.filter((w) => w.seniorId === senior.id);
  const seniorRecords = state.serviceRecords.filter((r) => r.seniorId === senior.id);

  return (
    <AppShell role="family">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Editorial Family Header */}
        <section className="bg-[#EFEEE8] border border-[#DFDDD4] p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-serif-en text-xs uppercase tracking-[0.22em] text-[#536B57]">
                SPACE 04 — FAMILY CONNECTION
              </span>
              <h1 className="text-3xl font-semibold text-[#373A35] mt-1">
                家庭情感连接空间
              </h1>
              <p className="text-sm text-[#85877F] mt-1.5 max-w-2xl leading-relaxed">
                正在连接：<strong className="text-[#373A35]">{senior.name}（{senior.preferredName}）</strong> · {senior.residenceZone}。
                所有可见动态严格遵循长者本人的隐私授权，不开放院内内部照护记录与未授权隐私。
              </p>
            </div>

            <div className="flex flex-col gap-2 shrink-0">
              <select
                value={senior.id}
                onChange={(e) => setActiveSeniorId(e.target.value)}
                className="px-3 py-2 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
                aria-label="切换关联长者"
              >
                {state.profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    关联长者：{p.name}
                  </option>
                ))}
              </select>
              {senior.upcomingBirthday && (
                <div className="flex items-center gap-1.5 text-xs bg-[#FAF3EF] border border-[#C58C70]/50 px-3 py-1.5 text-[#9A5E42]">
                  <Gift className="w-3.5 h-3.5" />
                  <span>生日提醒：{senior.upcomingBirthday}</span>
                </div>
              )}
            </div>
          </div>

          {/* Privacy Authorization Matrix Banner */}
          <div className="mt-6 pt-5 border-t border-[#DFDDD4] flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-medium text-[#536B57] mr-2">
              <ShieldCheck className="w-4 h-4" /> 长者当前授权范围：
            </span>
            {[
              { ok: privacy.shareActivitiesWithFamily, label: '近期活动动态' },
              { ok: privacy.shareStoriesWithFamily, label: '授权生命故事' },
              { ok: privacy.shareWishesWithFamily, label: '生活愿望进展' },
              { ok: privacy.shareCareSummaryWithFamily, label: '陪伴服务沟通摘要' },
              { ok: privacy.allowVoiceMessages, label: '接收语音留言' },
            ].map((item) => (
              <span
                key={item.label}
                className={`px-2.5 py-1 border ${
                  item.ok
                    ? 'bg-[#F7F6F2] text-[#373A35] border-[#A9B8A6]'
                    : 'bg-[#EFEEE8] text-[#85877F] border-[#DFDDD4]'
                }`}
              >
                {item.ok ? '✓ 已授权：' : '🔒 未授权：'}
                {item.label}
              </span>
            ))}
          </div>
        </section>

        {/* Two-column Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Messaging & Video Calls (FLOW 05) */}
          <div className="lg:col-span-7 space-y-8">
            {/* Compose Text or Voice Message */}
            <section className="bg-white border border-[#DFDDD4] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#536B57]" />
                  <span>给{senior.preferredName}写一封留言 / 发语音</span>
                </h2>
                <span className="text-xs text-[#536B57] bg-[#EFEEE8] px-2 py-0.5">FLOW 05 双向同步</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#F7F6F2] border border-[#DFDDD4]"
                  placeholder="发送人称呼"
                />
                <div className="flex border border-[#DFDDD4]">
                  <button
                    onClick={() => setMsgType('text')}
                    className={`flex-1 py-2 text-xs font-medium ${
                      msgType === 'text' ? 'bg-[#536B57] text-[#F7F6F2]' : 'bg-[#F7F6F2] text-[#373A35]'
                    }`}
                  >
                    文字留言
                  </button>
                  <button
                    onClick={() => setMsgType('voice')}
                    disabled={!privacy.allowVoiceMessages}
                    className={`flex-1 py-2 text-xs font-medium flex items-center justify-center gap-1 ${
                      msgType === 'voice'
                        ? 'bg-[#536B57] text-[#F7F6F2]'
                        : 'bg-[#F7F6F2] text-[#373A35] disabled:opacity-40'
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5" /> 语音留言
                  </button>
                </div>
              </div>

              {msgType === 'voice' && (
                <div className="bg-[#EFEEE8] p-3 border border-[#DFDDD4] flex items-center justify-between text-xs">
                  <span>模拟语音时长：{voiceDuration} 秒（将附带文字转写方便长者阅读）</span>
                  <input
                    type="range"
                    min={10}
                    max={60}
                    value={voiceDuration}
                    onChange={(e) => setVoiceDuration(Number(e.target.value))}
                    className="accent-[#536B57]"
                  />
                </div>
              )}

              <textarea
                rows={3}
                value={msgContent}
                onChange={(e) => setMsgContent(e.target.value)}
                placeholder={
                  msgType === 'voice'
                    ? '输入您录制的语音内容大意，发送后长者可在个人空间收听并回复…'
                    : '写一段温和的家常问候，长者回复后会立刻显示在下方…'
                }
                className="w-full p-3 text-sm bg-[#F7F6F2] border border-[#DFDDD4]"
              />

              <button
                onClick={() => {
                  if (
                    sendFamilyMessage({
                      seniorId: senior.id,
                      senderName,
                      relationship,
                      messageType: msgType,
                      content: msgType === 'voice' ? `【语音留言】${msgContent}` : msgContent,
                      voiceDurationSec: msgType === 'voice' ? voiceDuration : undefined,
                    })
                  ) {
                    setMsgContent('');
                    setRelationship('女儿');
                  }
                }}
                className="w-full py-2.5 bg-[#536B57] hover:bg-[#425746] text-[#F7F6F2] text-sm font-medium flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>发送给{senior.preferredName}</span>
              </button>
            </section>

            {/* Message History & Senior Replies */}
            <section className="space-y-3">
              <h3 className="text-lg font-semibold">留言往来记录（{seniorMessages.length}）</h3>
              {seniorMessages.length === 0 ? (
                <EmptyState title="尚未发送家庭留言" description="写下第一句问候，让长者随时感受家人陪伴。" />
              ) : (
                seniorMessages.map((m) => (
                  <div key={m.id} className="bg-white border border-[#DFDDD4] p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#85877F]">
                      <span className="font-semibold text-[#373A35]">
                        {m.senderName} {m.messageType === 'voice' ? `· 语音 ${m.voiceDurationSec}s` : ''}
                      </span>
                      <span>
                        {m.sentAt} · {m.seniorRead ? '长者已读' : '待长者查收'}
                      </span>
                    </div>
                    <p className="text-sm text-[#373A35] leading-relaxed">{m.content}</p>
                    {m.replyContent ? (
                      <div className="bg-[#EFEEE8] border-l-2 border-[#536B57] p-3.5 text-sm text-[#373A35]">
                        <p className="text-xs text-[#536B57] font-semibold mb-1">
                          {senior.preferredName}的回复（{m.repliedAt}）：
                        </p>
                        <p>{m.replyContent}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-[#85877F]">等待长者回复（可切换至「长者个人空间 → 家庭连接」直接回复验证 FLOW 05）。</p>
                    )}
                  </div>
                ))
              )}
            </section>

            {/* Video Call Booking */}
            <section className="bg-[#EFEEE8]/60 border border-[#DFDDD4] p-6 space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Video className="w-5 h-5 text-[#536B57]" />
                <span>预约视频连线</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="date"
                  value={callDate}
                  onChange={(e) => setCallDate(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#DFDDD4]"
                />
                <select
                  value={callSlot}
                  onChange={(e) => setCallSlot(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#DFDDD4]"
                >
                  <option value="10:00 - 10:20">上午 10:00 - 10:20</option>
                  <option value="15:30 - 15:50">下午 15:30 - 15:50</option>
                  <option value="19:00 - 19:20">晚间 19:00 - 19:20</option>
                </select>
                <button
                  onClick={() =>
                    bookVideoCall({
                      seniorId: senior.id,
                      familyMember: senderName,
                      date: callDate,
                      timeSlot: callSlot,
                      topic: callTopic,
                    })
                  }
                  className="py-2 bg-[#536B57] text-[#F7F6F2] text-xs font-medium"
                >
                  提交预约
                </button>
              </div>
              <input
                type="text"
                value={callTopic}
                onChange={(e) => setCallTopic(e.target.value)}
                placeholder="连线主题（方便社工提前为长者准备照片或垫枕）"
                className="w-full px-3 py-2 text-xs bg-white border border-[#DFDDD4]"
              />
              {seniorCalls.map((vc) => (
                <div key={vc.id} className="bg-white border border-[#DFDDD4] p-3 flex items-center justify-between text-xs">
                  <span>
                    <Calendar className="w-3.5 h-3.5 inline mr-1 text-[#536B57]" />
                    {vc.date} {vc.timeSlot} · {vc.topic}
                  </span>
                  <StatusBadge status={vc.status} />
                </div>
              ))}
            </section>
          </div>

          {/* Right: Authorized Shared Scope + Family Album */}
          <div className="lg:col-span-5 space-y-6">
            {/* Authorized Activities */}
            <section className="bg-white border border-[#DFDDD4] p-5 space-y-3">
              <h3 className="text-base font-semibold">长者近期授权分享的活动</h3>
              {!privacy.shareActivitiesWithFamily ? (
                <div className="bg-[#EFEEE8] p-4 text-xs text-[#85877F] flex items-start gap-2">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>长者当前未授权向家庭端展示活动日程明细。</span>
                </div>
              ) : seniorBookings.length === 0 ? (
                <p className="text-xs text-[#85877F]">近期暂无公开分享的新预约活动。</p>
              ) : (
                seniorBookings.map((b) => {
                  const course = state.courses.find((c) => c.id === b.courseId);
                  return (
                    <div key={b.id} className="bg-[#F7F6F2] border border-[#DFDDD4] p-3 text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="font-semibold text-[#373A35]">{course?.title}</span>
                        <StatusBadge status={b.status} />
                      </div>
                      <p className="text-[#85877F]">{course?.scheduleTime}</p>
                    </div>
                  );
                })
              )}
            </section>

            {/* Authorized Wishes */}
            <section className="bg-white border border-[#DFDDD4] p-5 space-y-3">
              <h3 className="text-base font-semibold flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-[#C58C70]" /> 授权分享的生活愿望进展
              </h3>
              {!privacy.shareWishesWithFamily ? (
                <div className="bg-[#EFEEE8] p-4 text-xs text-[#85877F] flex items-start gap-2">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>尊重{senior.preferredName}的个人设置，当前愿望列表仅在长者本人与社工之间保密流转。</span>
                </div>
              ) : (
                seniorWishes.map((w) => (
                  <div key={w.id} className="bg-[#F7F6F2] border border-[#DFDDD4] p-3 text-xs space-y-1">
                    <div className="flex justify-between gap-2">
                      <span className="font-semibold text-[#373A35]">{w.title}</span>
                      <StatusBadge status={w.status} />
                    </div>
                    {w.alternativePlan && <p className="text-[#536B57]">协同方案：{w.alternativePlan}</p>}
                  </div>
                ))
              )}
            </section>

            {/* Authorized Stories */}
            <section className="bg-white border border-[#DFDDD4] p-5 space-y-3">
              <h3 className="text-base font-semibold">长者授权分享的生命故事</h3>
              {!privacy.shareStoriesWithFamily ? (
                <div className="bg-[#EFEEE8] p-4 text-xs text-[#85877F] flex items-start gap-2">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>长者未开放生命故事分享权限。</span>
                </div>
              ) : authorizedStories.length === 0 ? (
                <p className="text-xs text-[#85877F]">暂无标记为「授权家属可见」的故事。</p>
              ) : (
                authorizedStories.map((st) => (
                  <div key={st.id} className="bg-[#EFEEE8]/60 border border-[#DFDDD4] p-3.5 space-y-1.5">
                    <span className="text-[11px] text-[#536B57]">{st.yearTag}</span>
                    <p className="text-sm font-serif-zh font-semibold text-[#373A35]">{st.title}</p>
                    <p className="text-xs text-[#373A35] leading-relaxed">{st.excerpt}</p>
                  </div>
                ))
              )}
            </section>

            {/* Service Communication Summary */}
            <section className="bg-white border border-[#DFDDD4] p-5 space-y-3">
              <h3 className="text-base font-semibold">服务沟通摘要</h3>
              {!privacy.shareCareSummaryWithFamily ? (
                <div className="bg-[#EFEEE8] p-4 text-xs text-[#85877F] flex items-start gap-2">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>服务沟通摘要当前仅对长者及院内协同人员可见。</span>
                </div>
              ) : (
                seniorRecords.slice(0, 2).map((r) => (
                  <div key={r.id} className="text-xs border-b border-[#DFDDD4] pb-2.5 last:border-b-0">
                    <p className="font-medium text-[#373A35]">{r.serviceTitle}（{r.date}）</p>
                    <p className="text-[#85877F] mt-0.5">长者体验：{r.seniorFeedback}</p>
                  </div>
                ))
              )}
            </section>

            {/* Family Photo Album (Editorial Geometric Cards, no AI images) */}
            <section className="bg-[#EFEEE8] border border-[#DFDDD4] p-5 space-y-3">
              <h3 className="text-base font-semibold flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-[#536B57]" /> 家庭共享相册（{seniorPhotos.length}）
              </h3>
              {seniorPhotos.length === 0 ? (
                <p className="text-xs text-[#85877F]">暂无照片卡片</p>
              ) : (
                <div className="space-y-3">
                  {seniorPhotos.map((ph) => (
                    <div key={ph.id} className="bg-white border border-[#DFDDD4] p-3 flex gap-3 items-center">
                      <div
                        className="w-16 h-16 shrink-0 flex items-center justify-center border border-[#DFDDD4]"
                        style={{ backgroundColor: `${ph.paletteToken}22` }}
                      >
                        <div
                          className="w-7 h-7 border-2"
                          style={{ borderColor: ph.paletteToken }}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#373A35]">{ph.title}</p>
                        <p className="text-[11px] text-[#85877F] mt-0.5 leading-snug">{ph.caption}</p>
                        <p className="text-[10px] text-[#85877F] mt-1">{ph.uploadedBy} · {ph.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
