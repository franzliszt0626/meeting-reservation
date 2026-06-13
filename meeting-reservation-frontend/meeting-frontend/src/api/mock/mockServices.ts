import dayjs from 'dayjs';
import {
  ApplyStatus,
  Role,
  RoomStatus,
  type ApplyInput,
  type ApplyRecord,
  type BookRecord,
  type LoginInput,
  type MeetingRoom,
  type ReviewInput,
  type RoomInput,
  type RoomQuery,
  type SessionUser,
  type VerifyRecord,
} from '@/types';
import { MockDb } from './MockDb';
import type {
  IApplyService,
  IAuthService,
  IRecordService,
  IRoomService,
} from '@/api/services/contracts';

// 模拟网络延迟，让加载态可见。
function delay<T>(value: T, ms = 320): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}
function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

export class MockAuthService implements IAuthService {
  async login(input: LoginInput): Promise<SessionUser> {
    const { db } = MockDb.instance;
    const table = input.role === Role.ADMIN ? db.admins : db.students;
    const found = table.find((a) => a.id === input.userId && a.password === input.password);
    if (!found) {
      throw new Error('账号或密码错误');
    }
    return delay<SessionUser>({
      userId: found.id,
      name: found.name,
      role: input.role,
      phone: found.phone,
    });
  }
}

export class MockRoomService implements IRoomService {
  async list(query?: RoomQuery): Promise<MeetingRoom[]> {
    const { db } = MockDb.instance;
    let rows = clone(db.rooms);
    if (query?.keyword) {
      const k = query.keyword.trim();
      rows = rows.filter((r) => r.name.includes(k) || r.location.includes(k));
    }
    if (query?.status !== undefined) {
      rows = rows.filter((r) => r.status === query.status);
    }
    return delay(rows);
  }

  async create(input: RoomInput): Promise<MeetingRoom> {
    const store = MockDb.instance;
    const room: MeetingRoom = { id: store.nextId(), ...input };
    store.db.rooms.unshift(room);
    store.save();
    return delay(clone(room));
  }

  async update(id: number, input: RoomInput): Promise<MeetingRoom> {
    const store = MockDb.instance;
    const idx = store.db.rooms.findIndex((r) => r.id === id);
    if (idx < 0) throw new Error('会议室不存在');
    store.db.rooms[idx] = { ...store.db.rooms[idx], ...input };
    store.save();
    return delay(clone(store.db.rooms[idx]));
  }

  async remove(id: number): Promise<void> {
    const store = MockDb.instance;
    store.db.rooms = store.db.rooms.filter((r) => r.id !== id);
    store.save();
    return delay(undefined);
  }
}

export class MockApplyService implements IApplyService {
  async submit(input: ApplyInput): Promise<ApplyRecord> {
    const store = MockDb.instance;
    if (dayjs(input.endTime).isBefore(dayjs(input.startTime))) {
      throw new Error('结束时间不能早于开始时间');
    }
    const record: ApplyRecord = {
      id: store.nextId(),
      ...input,
      status: ApplyStatus.PENDING,
      createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    };
    store.db.applies.unshift(record);
    store.save();
    return delay(clone(record));
  }

  async listByBooker(bookerId: string): Promise<ApplyRecord[]> {
    const { db } = MockDb.instance;
    return delay(clone(db.applies.filter((a) => a.bookerId === bookerId)));
  }

  async listPending(): Promise<ApplyRecord[]> {
    const { db } = MockDb.instance;
    return delay(clone(db.applies.filter((a) => a.status === ApplyStatus.PENDING)));
  }

  async cancel(id: number): Promise<void> {
    const store = MockDb.instance;
    const apply = store.db.applies.find((a) => a.id === id);
    if (!apply) throw new Error('申请不存在');
    if (apply.status !== ApplyStatus.PENDING) throw new Error('仅可撤销待审核的申请');
    store.db.applies = store.db.applies.filter((a) => a.id !== id);
    store.save();
    return delay(undefined);
  }

  async review(id: number, input: ReviewInput): Promise<void> {
    const store = MockDb.instance;
    const apply = store.db.applies.find((a) => a.id === id);
    if (!apply) throw new Error('申请不存在');

    // 通过前做时间冲突检测：同一会议室、已存在的预定时间段若与本次重叠则拒绝放行。
    if (input.result === ApplyStatus.APPROVED) {
      const conflict = store.db.books.some(
        (b) =>
          b.roomId === apply.roomId &&
          dayjs(apply.startTime).isBefore(dayjs(b.endTime)) &&
          dayjs(b.startTime).isBefore(dayjs(apply.endTime)),
      );
      if (conflict) {
        throw new Error('该会议室在此时间段已被预定，存在冲突，无法通过');
      }
    }

    apply.status = input.result;
    apply.updateTime = dayjs().format('YYYY-MM-DD HH:mm:ss');
    apply.verifyNote = input.description;

    const verify: VerifyRecord = {
      id: store.nextId(),
      applyId: apply.id,
      approverName: input.approverName,
      approverPhone: input.approverPhone,
      result: input.result,
      description: input.description,
      bookerName: apply.bookerName,
      roomName: apply.roomName,
      createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    };
    store.db.verifies.unshift(verify);

    if (input.result === ApplyStatus.APPROVED) {
      const book: BookRecord = {
        id: store.nextId(),
        roomId: apply.roomId,
        roomName: apply.roomName,
        bookerId: apply.bookerId,
        bookerName: apply.bookerName,
        bookReason: apply.bookReason,
        startTime: apply.startTime,
        endTime: apply.endTime,
        createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      };
      store.db.books.unshift(book);
      const room = store.db.rooms.find((r) => r.id === apply.roomId);
      if (room && room.status === RoomStatus.AVAILABLE) room.status = RoomStatus.BOOKED;
    }

    store.save();
    return delay(undefined);
  }
}

export class MockRecordService implements IRecordService {
  async listBooks(): Promise<BookRecord[]> {
    const { db } = MockDb.instance;
    return delay(clone(db.books));
  }
  async listVerifies(): Promise<VerifyRecord[]> {
    const { db } = MockDb.instance;
    return delay(clone(db.verifies));
  }
}
