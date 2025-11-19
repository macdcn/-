import { Member, TrainingRecord, MemberType, VenueFeeType } from '../types';

const MEMBERS_KEY = 'fittrack_members';
const RECORDS_KEY = 'fittrack_records';

export const getMembers = (): Member[] => {
  const data = localStorage.getItem(MEMBERS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveMember = (member: Member): void => {
  const members = getMembers();
  const index = members.findIndex(m => m.id === member.id);
  if (index >= 0) {
    members[index] = member;
  } else {
    members.push(member);
  }
  localStorage.setItem(MEMBERS_KEY, JSON.stringify(members));
};

export const deleteMember = (id: string): void => {
  const members = getMembers().filter(m => m.id !== id);
  localStorage.setItem(MEMBERS_KEY, JSON.stringify(members));
};

export const getRecords = (): TrainingRecord[] => {
  const data = localStorage.getItem(RECORDS_KEY);
  return data ? JSON.parse(data) : [];
};

export const addRecord = (record: TrainingRecord): void => {
  const records = getRecords();
  records.unshift(record); // Newest first
  localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  
  // Deduct session from member
  const members = getMembers();
  const memberIndex = members.findIndex(m => m.id === record.memberId);
  if (memberIndex >= 0) {
    const member = members[memberIndex];
    if (member.remainingSessions > 0) {
      member.remainingSessions -= 1;
      saveMember(member);
    }
  }
};

export const updateRecords = (updatedRecords: TrainingRecord[]): void => {
    // This replaces the whole list, useful for bulk updates like venue fee settlement
    // In a real app, we would merge, but here records contains all records with modifications
    localStorage.setItem(RECORDS_KEY, JSON.stringify(updatedRecords));
}

// Helper to generate IDs
export const generateId = () => Math.random().toString(36).substr(2, 9);
