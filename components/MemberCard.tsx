import React from 'react';
import { Member, MemberType, VenueFeeType } from '../types';
import { Trash2, RotateCw, Eye, Wallet, Calendar, TrendingUp } from 'lucide-react';

interface Props {
  member: Member;
  onRefund: (member: Member) => void;
  onDelete: (member: Member) => void;
  onRenew: (member: Member) => void;
  onView: (member: Member) => void;
}

const MemberCard: React.FC<Props> = ({ member, onRefund, onDelete, onRenew, onView }) => {
  const progressPercent = member.totalSessions > 0 
    ? (member.remainingSessions / member.totalSessions) * 100 
    : 0;

  // Status Logic
  let statusColor = 'bg-gray-400';
  if (member.remainingSessions > 10) {
    statusColor = 'bg-emerald-500';
  } else if (member.remainingSessions < 3 && member.remainingSessions > 0) {
    statusColor = 'bg-rose-500';
  } else if (member.remainingSessions === 0) {
    statusColor = 'bg-slate-400';
  } else {
    statusColor = 'bg-amber-400';
  }

  const typeLabel = member.type === MemberType.MONTHLY ? '包月' : '按次';
  const venueLabel = member.venueFeeType === VenueFeeType.ONE_TIME_30 ? '30%首付' : '10次一结';

  return (
    <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl shadow-material-sm mb-5 overflow-visible transition-all duration-300 hover:shadow-material-md relative border border-slate-100/50">
      
      {/* Main Content Area */}
      <div className="p-5 flex gap-5 items-start" onClick={() => onView(member)}>
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className="w-20 h-20 rounded-full p-0.5 bg-white shadow-md ring-1 ring-gray-100">
            <img 
              src={member.avatar || "https://picsum.photos/200"} 
              alt={member.name} 
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          {/* Status Dot - Positioned on the edge line */}
          <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-4 border-white ${statusColor} shadow-sm z-10`}></div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5 space-y-2">
          <div className="flex justify-between items-start">
            <h3 className="text-2xl font-bold text-slate-800 truncate tracking-tight leading-tight">{member.name}</h3>
            <span className="text-xl font-bold text-primary font-mono">¥{member.price.toLocaleString()}</span>
          </div>
          
          <div className="flex gap-2">
            <span className="text-sm px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold tracking-wide border border-indigo-100/50">
              {typeLabel}
            </span>
            <span className="text-sm px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 font-bold tracking-wide border border-amber-100/50">
              {venueLabel}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="pt-1">
            <div className="flex justify-between items-end text-sm text-gray-500 mb-1.5">
              <span className="font-medium text-gray-500">课时进度</span>
              <span className="font-bold text-gray-700">
                {member.remainingSessions} 
                <span className="text-xs font-normal text-gray-400 mx-0.5">/</span> 
                <span className="text-xs font-normal text-gray-400">{member.totalSessions}</span>
              </span>
            </div>
            <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden shadow-inner">
              <div 
                className={`h-full rounded-full transition-all duration-500 shadow-sm ${
                  member.remainingSessions < 3 ? 'bg-gradient-to-r from-rose-400 to-rose-500' : 'bg-gradient-to-r from-indigo-400 to-indigo-500'
                }`} 
                style={{ width: `${Math.min(progressPercent, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Material Actions (Text Buttons) */}
      <div className="flex justify-end items-center px-3 pb-3 pt-1 gap-2 border-t border-gray-50 bg-white/50 rounded-b-2xl">
        <button 
          onClick={(e) => { e.stopPropagation(); onRefund(member); }} 
          className="px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider rounded-lg hover:bg-gray-100 transition-colors"
        >
          退费
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(member); }} 
          className="px-4 py-2 text-xs font-bold text-rose-500 uppercase tracking-wider rounded-lg hover:bg-rose-50 transition-colors"
        >
          删除
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onRenew(member); }} 
          className="px-4 py-2 text-xs font-bold text-primary uppercase tracking-wider rounded-lg hover:bg-indigo-50 transition-colors"
        >
          续费
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onView(member); }} 
          className="px-4 py-2 text-xs font-bold text-primary uppercase tracking-wider rounded-lg hover:bg-indigo-50 transition-colors"
        >
          详情
        </button>
      </div>
    </div>
  );
};

export default MemberCard;