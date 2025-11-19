import React from 'react';
import { TrainingRecord } from '../types';
import { Clock, Dumbbell, CheckCircle2 } from 'lucide-react';

interface Props {
  record: TrainingRecord;
}

const TrainingRecordCard: React.FC<Props> = ({ record }) => {
  return (
    <div className="bg-surface rounded-xl shadow-material-sm mb-4 overflow-hidden">
      {/* Header */}
      <div className="p-4 flex items-center gap-4">
        <img 
          src={record.memberAvatar} 
          alt={record.memberName} 
          className="w-10 h-10 rounded-full object-cover shadow-sm"
        />
        <div className="flex-1">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-medium text-gray-900">{record.memberName}</h3>
            <span className="text-xs text-gray-500">{record.date}</span>
          </div>
          <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-2">
            <span className="flex items-center">
              <Clock size={12} className="mr-1" /> {record.durationMinutes} min
            </span>
            <span>•</span>
            <span className="font-medium text-primary">{record.muscleGroup}</span>
            
            {record.venueFeeSettled && (
               <span className="text-emerald-600 flex items-center ml-2 bg-emerald-50 px-1.5 py-0.5 rounded text-[10px]">
                 <CheckCircle2 size={10} className="mr-0.5" /> 场地已结
               </span>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 pb-4">
        {/* Chips for Exercises */}
        <div className="flex flex-wrap gap-2 mb-3">
          {record.exercises.map((ex, idx) => (
            <span key={idx} className="text-xs font-medium text-gray-700 bg-gray-100 px-3 py-1 rounded-full border border-transparent">
              {ex}
            </span>
          ))}
        </div>

        {/* Comment */}
        {record.comment && (
          <p className="text-sm text-gray-600 mb-3 leading-relaxed bg-gray-50 p-3 rounded-lg border-l-4 border-primary-light">
            {record.comment}
          </p>
        )}

        {/* Photos */}
        {record.photos && record.photos.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {record.photos.map((photo, idx) => (
              <img 
                key={idx} 
                src={photo} 
                alt="Training" 
                className="w-24 h-24 rounded-lg object-cover shadow-sm flex-shrink-0"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainingRecordCard;