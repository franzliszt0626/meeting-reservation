import type {
  ApplyInput,
  ApplyRecord,
  BookRecord,
  LoginInput,
  MeetingRoom,
  ReviewInput,
  RoomInput,
  RoomQuery,
  SessionUser,
  VerifyRecord,
} from '@/types';

// 这些接口是前端与「数据来源」之间唯一的契约。
// mock 实现与真实 HTTP 实现都遵守它，组合根按环境注入其一。
export interface IAuthService {
  login(input: LoginInput): Promise<SessionUser>;
}

export interface IRoomService {
  list(query?: RoomQuery): Promise<MeetingRoom[]>;
  create(input: RoomInput): Promise<MeetingRoom>;
  update(id: number, input: RoomInput): Promise<MeetingRoom>;
  remove(id: number): Promise<void>;
}

export interface IApplyService {
  submit(input: ApplyInput): Promise<ApplyRecord>;
  listByBooker(bookerId: string): Promise<ApplyRecord[]>;
  listPending(): Promise<ApplyRecord[]>;
  cancel(id: number): Promise<void>; // 学生撤销待审核申请
  review(id: number, input: ReviewInput): Promise<void>; // 教务审核
}

export interface IRecordService {
  listBooks(): Promise<BookRecord[]>;
  listVerifies(): Promise<VerifyRecord[]>;
}
