// ===== 角色 =====
// 与后端对齐：登录时按角色查对应的表（student / admin）
export enum Role {
  STUDENT = 0,
  ADMIN = 1,
}

export const RoleLabel: Record<Role, string> = {
  [Role.STUDENT]: '学生',
  [Role.ADMIN]: '教务老师',
};

// ===== 会议室状态（原 meeting_room.status，重命名以区分申请状态）=====
export enum RoomStatus {
  AVAILABLE = 0, // 可用
  BOOKED = 1, // 已预定
  DISABLED = 2, // 停用 / 维护中
}

export const RoomStatusLabel: Record<RoomStatus, string> = {
  [RoomStatus.AVAILABLE]: '可用',
  [RoomStatus.BOOKED]: '已预定',
  [RoomStatus.DISABLED]: '停用',
};

// ===== 申请审核状态（原 apply_record.verify_status，重命名）=====
export enum ApplyStatus {
  PENDING = 0, // 待审核
  APPROVED = 1, // 通过
  REJECTED = 2, // 驳回
}

export const ApplyStatusLabel: Record<ApplyStatus, string> = {
  [ApplyStatus.PENDING]: '待审核',
  [ApplyStatus.APPROVED]: '已通过',
  [ApplyStatus.REJECTED]: '已驳回',
};

// ===== 实体 =====
export interface MeetingRoom {
  id: number;
  name: string;
  location: string;
  capacity: number; // 容量（人）
  status: RoomStatus;
  startAvailableTime: string; // ISO 字符串
  endAvailableTime: string;
}

export interface ApplyRecord {
  id: number;
  roomId: number;
  roomName: string;
  bookerId: string; // 学号
  bookerName: string;
  bookerPhone: string;
  bookReason: string;
  status: ApplyStatus;
  startTime: string;
  endTime: string;
  createTime: string;
  updateTime: string;
  verifyNote?: string; // 审核意见（已审核时由后端附带返回，作为学生侧"通知"）
}

// 审核记录：一次申请对应一次审核（1:1）
export interface VerifyRecord {
  id: number;
  applyId: number;
  approverName: string;
  approverPhone: string;
  result: ApplyStatus.APPROVED | ApplyStatus.REJECTED;
  description: string; // 审核意见
  bookerName: string;
  roomName: string;
  createTime: string;
}

// 预定记录：审核通过后落库
export interface BookRecord {
  id: number;
  roomId: number;
  roomName: string;
  bookerId: string;
  bookerName: string;
  bookReason: string;
  startTime: string;
  endTime: string;
  createTime: string;
}

// ===== 会话用户 =====
export interface SessionUser {
  userId: string;
  name: string;
  role: Role;
  phone?: string;
}

// ===== 后端统一响应包 Result =====
export interface Result<T> {
  code: number;
  msg: string;
  data: T;
}

// ===== 输入 / 查询对象 =====
export interface LoginInput {
  userId: string;
  password: string;
  role: Role;
}

export interface RoomQuery {
  keyword?: string;
  status?: RoomStatus;
}

export interface RoomInput {
  name: string;
  location: string;
  capacity: number;
  status: RoomStatus;
  startAvailableTime: string;
  endAvailableTime: string;
}

export interface ApplyInput {
  roomId: number;
  roomName: string;
  bookerId: string;
  bookerName: string;
  bookerPhone: string;
  bookReason: string;
  startTime: string;
  endTime: string;
}

export interface ReviewInput {
  result: ApplyStatus.APPROVED | ApplyStatus.REJECTED;
  description: string;
  approverName: string;
  approverPhone: string;
}
