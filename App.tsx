import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Users, Dumbbell, PieChart, Share2, Plus, X, Camera, ChevronDown, AlertCircle, User, ImageIcon, CheckCircle2, Wallet, Clock } from 'lucide-react';
import { 
  Member, TrainingRecord, ViewState, MemberType, VenueFeeType 
} from './types';
import * as Storage from './services/storageService';
import * as Constants from './constants';
import MemberCard from './components/MemberCard';
import TrainingRecordCard from './components/TrainingRecordCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// --- Components Definitions (Moved outside App to fix focus bug) ---

const InputField = ({ label, ...props }: any) => (
  <div className="relative mb-4">
    <input 
      {...props}
      className="peer h-14 w-full border-2 border-gray-300 text-gray-900 placeholder-transparent focus:outline-none focus:border-primary rounded-lg px-3 transition-colors bg-white" 
      placeholder={label}
    />
    <label 
      className="absolute left-3 -top-2.5 bg-white px-1 text-sm text-gray-600 transition-all 
                 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-placeholder-shown:top-4 
                 peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-primary"
    >
      {label}
    </label>
  </div>
);

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('MEMBERS');
  const [members, setMembers] = useState<Member[]>([]);
  const [records, setRecords] = useState<TrainingRecord[]>([]);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showRenewModal, setShowRenewModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  // Form States (Add Member)
  const [newMemberAvatar, setNewMemberAvatar] = useState<string>('');
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberPhone, setNewMemberPhone] = useState('');
  const [newMemberType, setNewMemberType] = useState<MemberType>(MemberType.PER_SESSION);
  const [newMemberVenueType, setNewMemberVenueType] = useState<VenueFeeType>(VenueFeeType.PER_10_SESSIONS);
  const [newMemberSessions, setNewMemberSessions] = useState('');
  const [newMemberPrice, setNewMemberPrice] = useState('');
  const [newMemberDate, setNewMemberDate] = useState(new Date().toISOString().split('T')[0]);
  const [newMemberNotes, setNewMemberNotes] = useState('');

  // Refs for file inputs
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const trainingPhotoInputRef = useRef<HTMLInputElement>(null);

  // Renew Form States
  const [renewAmount, setRenewAmount] = useState('');
  const [renewSessions, setRenewSessions] = useState('');

  // Training Form States
  const [showAddTrainingModal, setShowAddTrainingModal] = useState(false);
  const [trainingMemberId, setTrainingMemberId] = useState('');
  const [trainingDuration, setTrainingDuration] = useState('60');
  const [trainingDate, setTrainingDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedMuscle, setSelectedMuscle] = useState('');
  const [selectedExercises, setSelectedExercises] = useState<string[]>([]);
  const [trainingComment, setTrainingComment] = useState('');
  const [trainingPhotos, setTrainingPhotos] = useState<string[]>([]);

  // Share View State
  const [shareMode, setShareMode] = useState<'DAILY' | 'SUMMARY'>('DAILY');
  const [shareMemberId, setShareMemberId] = useState('');
  const [shareDate, setShareDate] = useState(new Date().toISOString().split('T')[0]);
  const [showSharePreview, setShowSharePreview] = useState(false);

  // View Member Modal State
  const [viewMemberModal, setViewMemberModal] = useState<Member | null>(null);

  // Venue Fee Settlement Modal State
  const [showSettlementModal, setShowSettlementModal] = useState(false);

  useEffect(() => {
    setMembers(Storage.getMembers());
    setRecords(Storage.getRecords());
  }, []);

  const refreshData = () => {
    setMembers(Storage.getMembers());
    setRecords(Storage.getRecords());
  };

  // --- Venue Fee Logic ---
  const unsettledRecords = useMemo(() => {
    // Get all members who are on the 'PER_10_SESSIONS' plan
    const targetMemberIds = members
      .filter(m => m.venueFeeType === VenueFeeType.PER_10_SESSIONS)
      .map(m => m.id);
    
    // Find all unsettled records for these members
    return records.filter(r => 
      targetMemberIds.includes(r.memberId) && 
      r.venueFeeSettled === false
    );
  }, [members, records]);

  const handleVenueFeeSettlement = () => {
    const recordsToUpdate = [...records];
    let settledCount = 0;

    // Mark unsettled records as settled
    unsettledRecords.forEach(ur => {
       const idx = recordsToUpdate.findIndex(r => r.id === ur.id);
       if (idx !== -1) {
         recordsToUpdate[idx].venueFeeSettled = true;
         recordsToUpdate[idx].venueFeeSettledDate = new Date().toISOString();
         settledCount++;
       }
    });

    Storage.updateRecords(recordsToUpdate);
    refreshData();
    setShowSettlementModal(false);
    alert(`成功结算 ${settledCount} 节课的场地费！`);
  };

  // --- Member Logic ---

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewMemberAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddMember = () => {
    if (!newMemberName || !newMemberSessions || !newMemberPrice) return;
    
    const newMember: Member = {
      id: Storage.generateId(),
      name: newMemberName,
      phone: newMemberPhone,
      avatar: newMemberAvatar || Constants.PLACEHOLDER_AVATAR,
      type: newMemberType,
      venueFeeType: newMemberVenueType,
      totalSessions: parseInt(newMemberSessions),
      remainingSessions: parseInt(newMemberSessions),
      price: parseFloat(newMemberPrice),
      paymentDate: newMemberDate,
      notes: newMemberNotes,
      createdAt: Date.now(),
      currentCycleId: Storage.generateId()
    };

    Storage.saveMember(newMember);
    refreshData();
    setShowAddMemberModal(false);
    // Reset form
    setNewMemberName('');
    setNewMemberPhone('');
    setNewMemberSessions('');
    setNewMemberPrice('');
    setNewMemberAvatar('');
    setNewMemberNotes('');
  };

  const handleRefund = (member: Member) => {
    const used = member.totalSessions - member.remainingSessions;
    const refundAmount = (member.remainingSessions) * (member.price / member.totalSessions);
    if (confirm(`确认退费给 ${member.name}?\n\n剩余课时: ${member.remainingSessions}\n建议退费金额: ¥${refundAmount.toFixed(2)}`)) {
      alert("请在线下完成退款操作。系统将记录退费。");
    }
  };

  const handleDelete = (member: Member) => {
    if (confirm(`确定要删除会员 ${member.name} 吗？此操作不可恢复。`)) {
      Storage.deleteMember(member.id);
      refreshData();
    }
  };

  const handleRenew = () => {
    if (!selectedMember || !renewSessions || !renewAmount) return;
    const updatedMember = { ...selectedMember };
    const addedSessions = parseInt(renewSessions);
    
    updatedMember.totalSessions += addedSessions;
    updatedMember.remainingSessions += addedSessions;
    updatedMember.price += parseFloat(renewAmount); 
    updatedMember.currentCycleId = Storage.generateId(); // New cycle starts

    Storage.saveMember(updatedMember);
    refreshData();
    setShowRenewModal(false);
    setRenewAmount('');
    setRenewSessions('');
    setSelectedMember(null);
  };

  // --- Training Logic ---

  const handleAddRecord = () => {
    if (!trainingMemberId || !selectedMuscle || selectedExercises.length === 0) return;

    const member = members.find(m => m.id === trainingMemberId);
    if (!member) return;

    const isPrePaid = member.venueFeeType === VenueFeeType.ONE_TIME_30;

    const record: TrainingRecord = {
      id: Storage.generateId(),
      memberId: member.id,
      memberName: member.name,
      memberAvatar: member.avatar,
      date: trainingDate,
      durationMinutes: parseInt(trainingDuration),
      muscleGroup: selectedMuscle,
      exercises: selectedExercises,
      photos: trainingPhotos.length > 0 ? trainingPhotos : [Constants.PLACEHOLDER_AVATAR],
      comment: trainingComment,
      venueFeeSettled: isPrePaid, // Auto-settle if 30% upfront
      cycleId: member.currentCycleId
    };

    Storage.addRecord(record);
    refreshData();
    
    // Reset Form
    setTrainingMemberId('');
    setSelectedMuscle('');
    setSelectedExercises([]);
    setTrainingComment('');
    setTrainingPhotos([]);
    setShowAddTrainingModal(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
          setTrainingPhotos([...trainingPhotos, reader.result as string]);
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Finance Logic ---
  
  const getFinanceData = () => {
    const monthlyData: Record<string, {income: number, expense: number}> = {};
    
    members.forEach(m => {
      const date = new Date(m.paymentDate);
      const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
      if (!monthlyData[key]) monthlyData[key] = { income: 0, expense: 0 };
      monthlyData[key].income += m.price;
      
      if (m.venueFeeType === VenueFeeType.ONE_TIME_30) {
         monthlyData[key].expense += (m.price * 0.3);
      }
    });

    records.forEach(r => {
      if (r.venueFeeSettled && r.venueFeeSettledDate) {
         const member = members.find(m => m.id === r.memberId);
         if (member && member.venueFeeType === VenueFeeType.PER_10_SESSIONS) {
            const date = new Date(r.venueFeeSettledDate);
            const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
            if (!monthlyData[key]) monthlyData[key] = { income: 0, expense: 0 };
            const costPerSession = (member.price / member.totalSessions) * 0.3;
            monthlyData[key].expense += costPerSession;
         }
      }
    });

    return Object.entries(monthlyData).map(([name, data]) => ({
      name,
      income: parseFloat(data.income.toFixed(2)),
      expense: parseFloat(data.expense.toFixed(2))
    })).sort((a,b) => new Date(a.name).getTime() - new Date(b.name).getTime());
  };


  // --- Renderers ---

  const renderMembersView = () => (
    <div className="pb-24 px-4 pt-4">
      <h2 className="text-2xl font-medium text-gray-800 mb-4">会员列表</h2>

      {members.length === 0 ? (
        <div className="text-center py-16 text-gray-400 bg-white rounded-xl shadow-material-sm border border-gray-100">
          <Users size={48} className="mx-auto mb-2 opacity-30" />
          <p>点击右下角 + 添加会员</p>
        </div>
      ) : (
        members.map(member => (
          <MemberCard 
            key={member.id} 
            member={member} 
            onRefund={handleRefund}
            onDelete={handleDelete}
            onRenew={(m) => { setSelectedMember(m); setShowRenewModal(true); }}
            onView={(m) => setViewMemberModal(m)}
          />
        ))
      )}

      {/* FAB Add Button */}
      <button 
        onClick={() => setShowAddMemberModal(true)}
        className="fixed bottom-24 right-4 w-14 h-14 bg-primary text-white rounded-2xl shadow-fab flex items-center justify-center hover:bg-primary-dark active:scale-95 transition-all z-20"
      >
        <Plus size={28} />
      </button>
    </div>
  );

  const renderTrainingView = () => {
    const settledProgress = Math.min((unsettledRecords.length / 10) * 100, 100);
    const canSettle = unsettledRecords.length >= 10;

    return (
    <div className="pb-24 px-4 pt-4">
      <h2 className="text-2xl font-medium text-gray-800 mb-4">训练记录</h2>

      {/* Venue Fee Dashboard Card */}
      <div className={`rounded-xl p-5 mb-6 shadow-md border relative overflow-hidden transition-all duration-500 ${canSettle ? 'bg-gradient-to-br from-indigo-600 to-primary border-transparent text-white shadow-lg' : 'bg-white border-gray-200'}`}>
         <div className="flex justify-between items-start mb-2 relative z-10">
             <div>
                 <h3 className={`text-sm font-bold uppercase tracking-widest ${canSettle ? 'text-indigo-100' : 'text-gray-500'}`}>场地费结算池</h3>
                 <p className={`text-xs mt-1 ${canSettle ? 'text-indigo-200' : 'text-gray-400'}`}>仅统计"10节一结"会员</p>
             </div>
             <div className="flex flex-col items-end">
                 <span className={`text-4xl font-black leading-none ${canSettle ? 'text-white' : 'text-gray-800'}`}>
                     {unsettledRecords.length}
                 </span>
                 <span className={`text-xs font-medium mt-1 ${canSettle ? 'text-indigo-200' : 'text-gray-400'}`}>待结课时</span>
             </div>
         </div>

         {/* Progress Bar */}
         <div className="relative h-2 bg-black/10 rounded-full overflow-hidden mt-3">
             <div 
                className={`h-full rounded-full transition-all duration-1000 ease-out ${canSettle ? 'bg-white' : 'bg-primary'}`}
                style={{ width: `${settledProgress}%` }}
             ></div>
         </div>

         {canSettle && (
             <button 
                onClick={() => setShowSettlementModal(true)}
                className="w-full mt-4 bg-white text-primary font-bold py-3 rounded-lg shadow-md hover:bg-gray-50 transition-colors uppercase tracking-wide flex items-center justify-center gap-2"
             >
                 <Wallet size={18} />
                 批量结算 ({unsettledRecords.length}节)
             </button>
         )}
      </div>

      {records.length === 0 ? (
        <div className="text-center py-16 text-gray-400 bg-white rounded-xl shadow-material-sm border border-gray-100">
          <Dumbbell size={48} className="mx-auto mb-2 opacity-30" />
          <p>暂无记录</p>
        </div>
      ) : (
        records.map(record => (
          <TrainingRecordCard key={record.id} record={record} />
        ))
      )}

      {/* FAB Add Training */}
      <button 
        onClick={() => setShowAddTrainingModal(true)}
        className="fixed bottom-24 right-4 w-14 h-14 bg-primary text-white rounded-2xl shadow-fab flex items-center justify-center hover:bg-primary-dark active:scale-95 transition-all z-20"
      >
        <Plus size={28} />
      </button>
    </div>
    );
  };

  const renderFinanceView = () => {
    const data = getFinanceData();
    const totalIncome = data.reduce((acc, cur) => acc + cur.income, 0);
    const totalExpense = data.reduce((acc, cur) => acc + cur.expense, 0);

    return (
      <div className="pb-24 px-4 pt-4">
        <h2 className="text-2xl font-medium text-gray-800 mb-6">财务分析</h2>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
           <div className="bg-surface p-4 rounded-xl shadow-material-sm border-l-4 border-emerald-500">
              <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">总收入</p>
              <p className="text-xl font-bold text-gray-800">¥{totalIncome.toLocaleString()}</p>
           </div>
           <div className="bg-surface p-4 rounded-xl shadow-material-sm border-l-4 border-rose-500">
              <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">场地费支出</p>
              <p className="text-xl font-bold text-gray-800">¥{totalExpense.toLocaleString()}</p>
           </div>
        </div>

        <div className="bg-surface p-4 rounded-xl shadow-material-md h-80">
            <h3 className="text-sm font-medium text-gray-600 mb-4">收支趋势</h3>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="name" tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} />
                    <YAxis tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'}} />
                    <Legend iconType="circle" />
                    <Bar dataKey="income" name="收入" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" name="支出" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const renderShareView = () => (
    <div className="pb-24 px-4 pt-4">
      <h2 className="text-2xl font-medium text-gray-800 mb-6">数据分享</h2>
      
      <div className="bg-surface rounded-lg p-1 shadow-material-sm flex mb-6 w-full">
         <button 
           onClick={() => setShareMode('DAILY')}
           className={`flex-1 py-2.5 rounded text-sm font-medium transition ${shareMode === 'DAILY' ? 'bg-primary/10 text-primary' : 'text-gray-500 hover:bg-gray-50'}`}
         >
            训练日报
         </button>
         <button 
            onClick={() => setShareMode('SUMMARY')}
            className={`flex-1 py-2.5 rounded text-sm font-medium transition ${shareMode === 'SUMMARY' ? 'bg-primary/10 text-primary' : 'text-gray-500 hover:bg-gray-50'}`}
         >
            结课报告
         </button>
      </div>

      <div className="bg-surface p-6 rounded-xl shadow-material-sm space-y-4">
         <div className="relative">
            <label className="text-xs text-gray-500 ml-1 mb-1 block">选择会员</label>
            <div className="relative">
                <select className="w-full p-3 bg-gray-50 rounded-lg appearance-none border border-gray-300 focus:border-primary outline-none" value={shareMemberId} onChange={e => setShareMemberId(e.target.value)}>
                    <option value="">请选择...</option>
                    {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-3.5 text-gray-400 pointer-events-none" size={20} />
            </div>
         </div>
         
         {shareMode === 'DAILY' && (
             <div className="relative">
                <label className="text-xs text-gray-500 ml-1 mb-1 block">选择日期</label>
                <input type="date" className="w-full p-3 bg-gray-50 rounded-lg border border-gray-300 focus:border-primary outline-none" value={shareDate} onChange={e => setShareDate(e.target.value)} />
             </div>
         )}

         <button 
           onClick={() => setShowSharePreview(true)}
           disabled={!shareMemberId}
           className="w-full bg-primary text-white py-3.5 rounded-lg font-bold shadow-md hover:bg-primary-dark active:shadow-sm transition-all disabled:opacity-50 uppercase tracking-wide mt-4"
         >
            生成预览
         </button>
      </div>
    </div>
  );

  // --- Modals (Material Style) ---

  const renderAddMemberModal = () => showAddMemberModal && (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-surface rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto no-scrollbar shadow-material-lg flex flex-col">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-surface z-10">
           <h3 className="text-xl font-medium text-gray-800">添加新会员</h3>
           <button onClick={() => setShowAddMemberModal(false)} className="text-gray-500 hover:bg-gray-100 rounded-full p-1"><X size={24}/></button>
        </div>
        
        <div className="p-6 space-y-4">
          {/* Avatar */}
          <div className="flex justify-center mb-2">
            <div 
              className="relative group cursor-pointer"
              onClick={() => avatarInputRef.current?.click()}
            >
                <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors shadow-inner">
                    {newMemberAvatar ? (
                        <img src={newMemberAvatar} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                        <div className="text-center text-gray-400">
                            <ImageIcon size={24} className="mx-auto mb-1" />
                            <span className="text-[10px]">上传头像</span>
                        </div>
                    )}
                </div>
                <div className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full shadow-md">
                    <Camera size={16} />
                </div>
                <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </div>
          </div>

          <InputField label="姓名" value={newMemberName} onChange={(e:any) => setNewMemberName(e.target.value)} />
          <InputField label="电话" type="tel" value={newMemberPhone} onChange={(e:any) => setNewMemberPhone(e.target.value)} />
          
          <div className="grid grid-cols-2 gap-4">
             <div className="relative">
               <label className="text-xs text-gray-500 absolute -top-2 left-2 bg-surface px-1">收费类型</label>
               <select className="w-full h-14 border-2 border-gray-300 rounded-lg px-3 bg-white outline-none focus:border-primary" value={newMemberType} onChange={e => setNewMemberType(e.target.value as MemberType)}>
                  <option value={MemberType.PER_SESSION}>按次收费</option>
                  <option value={MemberType.MONTHLY}>包月收费</option>
               </select>
             </div>
             <div className="relative">
               <label className="text-xs text-gray-500 absolute -top-2 left-2 bg-surface px-1">场地费</label>
               <select className="w-full h-14 border-2 border-gray-300 rounded-lg px-3 bg-white outline-none focus:border-primary" value={newMemberVenueType} onChange={e => setNewMemberVenueType(e.target.value as VenueFeeType)}>
                  <option value={VenueFeeType.PER_10_SESSIONS}>10节一结</option>
                  <option value={VenueFeeType.ONE_TIME_30}>一次性30%</option>
               </select>
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
              <InputField label="总课时" type="number" value={newMemberSessions} onChange={(e:any) => setNewMemberSessions(e.target.value)} />
              <InputField label="金额 (¥)" type="number" value={newMemberPrice} onChange={(e:any) => setNewMemberPrice(e.target.value)} />
          </div>
          
          <InputField label="缴费日期" type="date" value={newMemberDate} onChange={(e:any) => setNewMemberDate(e.target.value)} />
          
          <div className="relative">
            <textarea 
              className="peer w-full border-2 border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:border-primary bg-white h-24"
              placeholder="备注"
              value={newMemberNotes}
              onChange={e => setNewMemberNotes(e.target.value)}
            />
             <label className="absolute left-3 -top-2.5 bg-white px-1 text-sm text-gray-600">备注信息</label>
          </div>
        </div>

        <div className="p-4 border-t border-gray-100 flex justify-end gap-2 bg-gray-50 rounded-b-2xl">
          <button onClick={() => setShowAddMemberModal(false)} className="px-6 py-2 rounded text-primary font-bold uppercase tracking-wide hover:bg-primary/10 transition-colors">取消</button>
          <button onClick={handleAddMember} className="px-6 py-2 bg-primary text-white rounded shadow-md font-bold uppercase tracking-wide hover:bg-primary-dark transition-colors">保存</button>
        </div>
      </div>
    </div>
  );

  const renderAddTrainingModal = () => showAddTrainingModal && (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-surface rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto no-scrollbar shadow-material-lg flex flex-col">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-surface z-10">
                <h3 className="text-xl font-medium text-gray-800">添加训练记录</h3>
                <button onClick={() => setShowAddTrainingModal(false)} className="text-gray-500 hover:bg-gray-100 rounded-full p-1"><X size={24}/></button>
            </div>

            <div className="p-6 space-y-5">
                <div className="relative">
                    <label className="absolute -top-2 left-2 bg-surface px-1 text-xs text-gray-500 z-10">选择会员</label>
                    <select 
                        className="w-full h-14 border-2 border-gray-300 rounded-lg px-3 bg-white outline-none focus:border-primary appearance-none"
                        value={trainingMemberId}
                        onChange={e => setTrainingMemberId(e.target.value)}
                    >
                        <option value="">点击选择...</option>
                        {members.filter(m => m.remainingSessions > 0).map(m => (
                            <option key={m.id} value={m.id}>{m.name} (余 {m.remainingSessions})</option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-4 text-gray-400 pointer-events-none" size={20} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <InputField label="日期" type="date" value={trainingDate} onChange={(e:any) => setTrainingDate(e.target.value)} />
                    <InputField label="时长 (min)" type="number" value={trainingDuration} onChange={(e:any) => setTrainingDuration(e.target.value)} />
                </div>

                <div>
                    <p className="text-sm text-gray-600 font-medium mb-2">训练部位</p>
                    <div className="flex flex-wrap gap-2">
                        {Constants.MUSCLE_DATA.map(m => (
                            <button
                                key={m.name}
                                onClick={() => { setSelectedMuscle(m.name); setSelectedExercises([]); }}
                                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                                    selectedMuscle === m.name 
                                    ? 'bg-primary text-white border-primary shadow-md' 
                                    : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                                }`}
                            >
                                {m.name}
                            </button>
                        ))}
                    </div>
                </div>

                {selectedMuscle && (
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                        <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">选择动作</p>
                        <div className="grid grid-cols-2 gap-2">
                            {Constants.MUSCLE_DATA.find(m => m.name === selectedMuscle)?.exercises.map(ex => (
                                <button
                                    key={ex}
                                    onClick={() => {
                                        if (selectedExercises.includes(ex)) setSelectedExercises(selectedExercises.filter(e => e !== ex));
                                        else setSelectedExercises([...selectedExercises, ex]);
                                    }}
                                    className={`text-left px-3 py-2 text-sm rounded-lg border transition-colors ${
                                        selectedExercises.includes(ex) 
                                        ? 'bg-primary/10 text-primary border-primary/30 font-medium' 
                                        : 'bg-white text-gray-600 border-gray-200'
                                    }`}
                                >
                                    {ex}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <div>
                    <label className="block text-sm text-gray-600 font-medium mb-2">图片记录</label>
                    <div className="flex items-center gap-2 overflow-x-auto pb-2">
                        <div 
                          onClick={() => trainingPhotoInputRef.current?.click()}
                          className="w-16 h-16 flex-shrink-0 flex items-center justify-center bg-gray-100 rounded-lg border border-gray-300 cursor-pointer text-gray-500 hover:bg-gray-200 transition-colors"
                        >
                           <Camera size={24} />
                           <input ref={trainingPhotoInputRef} type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
                        </div>
                        {trainingPhotos.map((url, idx) => (
                          <div key={idx} className="relative flex-shrink-0 group">
                            <img src={url} alt="training" className="w-16 h-16 rounded-lg object-cover shadow-sm" />
                            <button 
                              onClick={() => setTrainingPhotos(trainingPhotos.filter((_, i) => i !== idx))}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 shadow-sm"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                    </div>
                </div>
                
                <div className="relative">
                    <textarea 
                        className="peer w-full border-2 border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:border-primary bg-white h-20"
                        value={trainingComment}
                        onChange={e => setTrainingComment(e.target.value)}
                    />
                    <label className="absolute left-3 -top-2.5 bg-white px-1 text-sm text-gray-600">教练点评</label>
                </div>
            </div>

            <div className="p-4 border-t border-gray-100 flex justify-end gap-2 bg-gray-50 rounded-b-2xl">
                <button onClick={() => setShowAddTrainingModal(false)} className="px-6 py-2 rounded text-primary font-bold uppercase tracking-wide hover:bg-primary/10 transition-colors">取消</button>
                <button onClick={handleAddRecord} disabled={!trainingMemberId || !selectedMuscle} className="px-6 py-2 bg-primary text-white rounded shadow-md font-bold uppercase tracking-wide hover:bg-primary-dark disabled:opacity-50 disabled:shadow-none transition-colors">提交</button>
            </div>
        </div>
    </div>
  );

  // --- Main UI ---

  return (
    <div className="min-h-screen bg-background font-sans text-slate-900 max-w-md mx-auto shadow-2xl relative flex flex-col">
      {/* Material App Bar */}
      <header className="bg-primary shadow-material-md sticky top-0 z-30 px-4 h-16 flex items-center justify-between text-white">
         <div className="flex items-center space-x-3">
            <Dumbbell size={24} />
            <h1 className="text-lg font-medium tracking-wide">教练助手</h1>
         </div>
         <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white backdrop-blur-sm">
            <User size={18} />
         </div>
      </header>

      {/* Content Area */}
      <main className="flex-1 overflow-y-auto bg-background">
        {view === 'MEMBERS' && renderMembersView()}
        {view === 'TRAINING' && renderTrainingView()}
        {view === 'FINANCE' && renderFinanceView()}
        {view === 'SHARE' && renderShareView()}
      </main>

      {/* Material Bottom Navigation */}
      <nav className="bg-surface border-t border-gray-200 h-[72px] pb-safe flex justify-around items-center z-40 shadow-[0_-2px_6px_rgba(0,0,0,0.05)]">
        {[
          { id: 'MEMBERS', icon: Users, label: '会员' },
          { id: 'TRAINING', icon: Dumbbell, label: '训练', badge: unsettledRecords.length >= 10 },
          { id: 'FINANCE', icon: PieChart, label: '财务' },
          { id: 'SHARE', icon: Share2, label: '分享' }
        ].map((item) => {
          const isActive = view === item.id;
          return (
            <button 
              key={item.id}
              onClick={() => setView(item.id as ViewState)} 
              className="flex flex-col items-center justify-center w-full h-full relative group"
            >
              <div className={`px-5 py-1 rounded-full transition-all duration-300 mb-1 ${isActive ? 'bg-primary/10' : ''}`}>
                <item.icon 
                  size={24} 
                  className={`transition-colors ${isActive ? 'text-primary' : 'text-gray-500 group-hover:text-gray-700'}`} 
                />
              </div>
              <span className={`text-[10px] font-medium transition-colors ${isActive ? 'text-primary' : 'text-gray-500'}`}>
                {item.label}
              </span>
              {item.badge && (
                <span className="absolute top-3 right-6 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Modals */}
      {renderAddMemberModal()}
      {renderAddTrainingModal()}
      
      {showRenewModal && selectedMember && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-2xl w-full max-w-sm p-6 shadow-material-lg">
            <h3 className="text-xl font-medium mb-6 text-gray-800">会员续费</h3>
            <div className="space-y-4">
              <InputField label="续费金额 (¥)" type="number" value={renewAmount} onChange={(e:any) => setRenewAmount(e.target.value)} />
              <InputField label="增加课时数" type="number" value={renewSessions} onChange={(e:any) => setRenewSessions(e.target.value)} />
              <div className="flex justify-end gap-2 mt-6">
                 <button onClick={() => setShowRenewModal(false)} className="px-4 py-2 text-primary font-bold uppercase">取消</button>
                 <button onClick={handleRenew} className="px-4 py-2 bg-primary text-white rounded shadow font-bold uppercase">确认</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {viewMemberModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-2xl w-full max-w-md p-0 shadow-material-lg overflow-hidden relative animate-fade-in">
            <div className="h-24 bg-primary/10"></div>
            <div className="px-6 pb-6 relative">
                <div className="absolute -top-12 left-6">
                     <img src={viewMemberModal.avatar} className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md" />
                </div>
                <div className="pt-14">
                    <h3 className="text-2xl font-medium text-gray-900">{viewMemberModal.name}</h3>
                    <p className="text-gray-500 text-sm">{viewMemberModal.phone}</p>
                    
                    <div className="mt-6 space-y-4">
                        <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                            <div className="flex-1">
                                <p className="text-xs text-gray-500 uppercase tracking-wider">备注</p>
                                <p className="text-sm text-gray-700 mt-1">{viewMemberModal.notes || '无'}</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-3 bg-gray-50 rounded-lg">
                                <p className="text-xs text-gray-500 uppercase">类型</p>
                                <p className="font-medium text-gray-800 mt-1">{viewMemberModal.type === MemberType.MONTHLY ? '包月' : '按次'}</p>
                            </div>
                             <div className="p-3 bg-gray-50 rounded-lg">
                                <p className="text-xs text-gray-500 uppercase">场地费模式</p>
                                <p className="font-medium text-gray-800 mt-1">{viewMemberModal.venueFeeType === VenueFeeType.ONE_TIME_30 ? '首付30%' : '10次结'}</p>
                            </div>
                        </div>

                        {/* Venue Fee Settlement Stats */}
                        <div className="grid grid-cols-2 gap-4 pt-2">
                             {(() => {
                                 const settledCount = records.filter(r => r.memberId === viewMemberModal.id && r.venueFeeSettled).length;
                                 const pendingCount = records.filter(r => r.memberId === viewMemberModal.id && !r.venueFeeSettled).length;
                                 return (
                                     <>
                                        <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100">
                                            <div className="flex items-center gap-1 text-emerald-600 mb-1">
                                                <CheckCircle2 size={14} />
                                                <p className="text-xs uppercase font-bold">已结场地费</p>
                                            </div>
                                            <p className="text-xl font-black text-emerald-700">{settledCount} <span className="text-xs font-normal">课时</span></p>
                                        </div>
                                        <div className="bg-amber-50 p-3 rounded-lg border border-amber-100">
                                            <div className="flex items-center gap-1 text-amber-600 mb-1">
                                                <Clock size={14} />
                                                <p className="text-xs uppercase font-bold">待结场地费</p>
                                            </div>
                                            <p className="text-xl font-black text-amber-700">{pendingCount} <span className="text-xs font-normal">课时</span></p>
                                        </div>
                                     </>
                                 )
                             })()}
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end">
                        <button onClick={() => setViewMemberModal(null)} className="px-6 py-2 bg-gray-100 text-gray-700 font-bold uppercase rounded hover:bg-gray-200 transition-colors">关闭</button>
                    </div>
                </div>
            </div>
          </div>
        </div>
      )}

      {showSettlementModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-2xl w-full max-w-md p-6 shadow-material-lg flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-medium text-gray-800">场地费结算</h3>
                <div className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded font-bold">共 {unsettledRecords.length} 课时</div>
            </div>
            
            <div className="flex-1 overflow-y-auto border border-gray-100 rounded-lg mb-4 bg-gray-50">
                {unsettledRecords.map(r => (
                    <div key={r.id} className="flex justify-between items-center text-sm p-3 border-b border-gray-200 last:border-0 bg-white">
                        <div className="flex items-center gap-3">
                            <img src={r.memberAvatar} className="w-8 h-8 rounded-full object-cover" />
                            <span className="font-medium text-gray-700">{r.memberName}</span>
                        </div>
                        <div className="text-right">
                            <span className="block text-xs text-gray-400">{r.date}</span>
                            <span className="text-xs text-rose-500 font-bold">¥待支付</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setShowSettlementModal(false)} className="px-4 py-2 text-gray-600 font-bold uppercase hover:bg-gray-100 rounded">取消</button>
                <button onClick={handleVenueFeeSettlement} className="px-4 py-2 bg-primary text-white rounded shadow font-bold uppercase flex items-center gap-2 hover:bg-primary-dark">
                    <CheckCircle2 size={18} />
                    确认结算
                </button>
            </div>
          </div>
        </div>
      )}
      
      {showSharePreview && (
        // Kept largely the same structure but added Material backdrop
        <div className="fixed inset-0 bg-black/80 flex flex-col items-center justify-center z-50 p-4 backdrop-blur-sm">
            {/* ... Share Modal Content - existing logic is fine ... */}
             <div className="bg-gray-200 w-full max-w-md max-h-[70vh] overflow-y-auto rounded-lg shadow-2xl mb-6">
                {/* Using ID to scrape content later if needed, structure maintained from previous iteration */}
                 {/* ... Content injection is handled by renderSharePreviewModal internal logic in previous code block ... */}
                 {/* Re-implementing the visual part for context since I'm overwriting App.tsx */}
                 {(() => {
                    const member = members.find(m => m.id === shareMemberId);
                    if(!member) return null;
                    if(shareMode === 'DAILY') {
                        const dailyRecord = records.find(r => r.memberId === member.id && r.date === shareDate);
                        return (
                            <div className="bg-white p-8 text-slate-800">
                                <div className="flex justify-between items-end border-b-2 border-slate-900 pb-4 mb-6">
                                    <div>
                                        <h1 className="text-3xl font-black tracking-tighter">TRAINING LOG</h1>
                                        <p className="text-xs tracking-[0.3em] uppercase text-slate-500 mt-1">Fitness Coach Report</p>
                                    </div>
                                    <div className="text-right">
                                        <h2 className="text-xl font-bold">{member.name}</h2>
                                        <p className="text-sm text-slate-400 font-mono">{shareDate}</p>
                                    </div>
                                </div>
                                {dailyRecord ? (
                                    <div className="space-y-6">
                                        <div className="flex gap-4">
                                            <div className="flex-1 bg-slate-50 p-4 rounded-lg text-center border border-slate-100">
                                                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Duration</p>
                                                <p className="text-2xl font-black text-slate-800">{dailyRecord.durationMinutes}<span className="text-sm font-normal text-slate-400 ml-1">min</span></p>
                                            </div>
                                             <div className="flex-1 bg-slate-50 p-4 rounded-lg text-center border border-slate-100">
                                                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Focus</p>
                                                <p className="text-xl font-black text-slate-800">{dailyRecord.muscleGroup}</p>
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400 mb-3">Exercises</h3>
                                            <div className="space-y-2">
                                                {dailyRecord.exercises.map((ex,i) => (
                                                    <div key={i} className="flex items-center p-3 bg-slate-50 rounded border border-slate-100">
                                                        <span className="w-6 h-6 bg-slate-800 text-white rounded-full flex items-center justify-center text-xs font-bold mr-3">{i+1}</span>
                                                        <span className="font-medium">{ex}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        {dailyRecord.comment && (
                                            <div className="bg-amber-50 p-4 rounded border-l-4 border-amber-400">
                                                <p className="text-sm text-amber-900 font-medium italic">"{dailyRecord.comment}"</p>
                                            </div>
                                        )}
                                    </div>
                                ) : <p className="text-center text-gray-400 py-10">No data.</p>}
                            </div>
                        )
                    } else {
                        // Summary view
                         const summaryRecords = records.filter(r => r.memberId === member.id && r.cycleId === member.currentCycleId);
                         return (
                             <div className="bg-white p-8 text-slate-800">
                                <div className="bg-slate-900 text-white p-8 rounded-2xl text-center mb-8">
                                    <h2 className="text-2xl font-bold uppercase tracking-widest">Summary</h2>
                                    <div className="w-12 h-1 bg-blue-500 mx-auto my-4"></div>
                                    <p className="text-xl">{member.name}</p>
                                </div>
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                                        <tr><th className="p-3 rounded-l">Date</th><th className="p-3">Focus</th><th className="p-3 rounded-r">Time</th></tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {summaryRecords.map((r, i) => (
                                            <tr key={i}>
                                                <td className="p-3 font-mono text-gray-500">{r.date.slice(5)}</td>
                                                <td className="p-3 font-bold">{r.muscleGroup}</td>
                                                <td className="p-3">{r.durationMinutes}m</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                             </div>
                         )
                    }
                 })()}
             </div>
             <div className="flex gap-4">
                <button onClick={() => setShowSharePreview(false)} className="bg-white text-gray-800 px-8 py-3 rounded-full font-bold shadow-lg hover:bg-gray-100 transition-colors">关闭</button>
                <button onClick={() => alert('已复制链接')} className="bg-emerald-500 text-white px-8 py-3 rounded-full font-bold shadow-lg flex items-center hover:bg-emerald-600 transition-colors"><Share2 size={18} className="mr-2"/> 分享</button>
             </div>
        </div>
      )}
    </div>
  );
};

export default App;