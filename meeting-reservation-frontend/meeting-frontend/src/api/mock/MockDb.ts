import dayjs from 'dayjs';
import {
  ApplyStatus,
  RoomStatus,
  type ApplyRecord,
  type BookRecord,
  type MeetingRoom,
  type VerifyRecord,
} from '@/types';

interface Account {
  id: string; // 学号 / 工号
  name: string;
  password: string;
  phone: string;
}

interface DbShape {
  students: Account[];
  admins: Account[];
  rooms: MeetingRoom[];
  applies: ApplyRecord[];
  verifies: VerifyRecord[];
  books: BookRecord[];
  seq: number;
}

const KEY = 'mrs.mockdb.v1';

function now(): string {
  return dayjs().format('YYYY-MM-DD HH:mm:ss');
}
function at(dayOffset: number, hour: number): string {
  return dayjs().add(dayOffset, 'day').hour(hour).minute(0).second(0).format('YYYY-MM-DD HH:mm:ss');
}

// 无注册功能：账号在此预置（密码统一 123456，对应文档"身份证后六位"占位）。
function seed(): DbShape {
  const rooms: MeetingRoom[] = [
    { id: 1, name: '学术报告厅', location: '新管理大楼 1F', capacity: 120, status: RoomStatus.AVAILABLE, startAvailableTime: at(0, 8), endAvailableTime: at(30, 22) },
    { id: 2, name: '中会议室 A301', location: '新管理大楼 3F', capacity: 30, status: RoomStatus.AVAILABLE, startAvailableTime: at(0, 8), endAvailableTime: at(30, 22) },
    { id: 3, name: '中会议室 A302', location: '新管理大楼 3F', capacity: 30, status: RoomStatus.BOOKED, startAvailableTime: at(0, 8), endAvailableTime: at(30, 22) },
    { id: 4, name: '小研讨室 B205', location: '新管理大楼 2F', capacity: 12, status: RoomStatus.AVAILABLE, startAvailableTime: at(0, 8), endAvailableTime: at(30, 22) },
    { id: 5, name: '小研讨室 B206', location: '新管理大楼 2F', capacity: 12, status: RoomStatus.DISABLED, startAvailableTime: at(0, 8), endAvailableTime: at(30, 22) },
    { id: 6, name: '路演厅', location: '新管理大楼 1F', capacity: 60, status: RoomStatus.AVAILABLE, startAvailableTime: at(0, 8), endAvailableTime: at(30, 22) },
  ];

  const applies: ApplyRecord[] = [
    { id: 101, roomId: 2, roomName: '中会议室 A301', bookerId: '2022214326', bookerName: '李世其', bookerPhone: '13800000001', bookReason: '大创小组例会', status: ApplyStatus.PENDING, startTime: at(2, 14), endTime: at(2, 16), createTime: now(), updateTime: now() },
    { id: 102, roomId: 4, roomName: '小研讨室 B205', bookerId: '2022211744', bookerName: '仝宇', bookerPhone: '13800000002', bookReason: '论文中期讨论', status: ApplyStatus.PENDING, startTime: at(3, 9), endTime: at(3, 11), createTime: now(), updateTime: now() },
    { id: 103, roomId: 1, roomName: '学术报告厅', bookerId: '2022214326', bookerName: '李世其', bookerPhone: '13800000001', bookReason: '学术讲座筹备', status: ApplyStatus.APPROVED, startTime: at(5, 10), endTime: at(5, 12), createTime: now(), updateTime: now(), verifyNote: '材料齐全，准予使用。' },
    { id: 104, roomId: 6, roomName: '路演厅', bookerId: '2022215391', bookerName: '刘欣婷', bookerPhone: '13800000003', bookReason: '项目路演彩排', status: ApplyStatus.REJECTED, startTime: at(1, 13), endTime: at(1, 15), createTime: now(), updateTime: now(), verifyNote: '该时段已有院级活动，请改约其他时间。' },
  ];

  const verifies: VerifyRecord[] = [
    { id: 201, applyId: 103, approverName: '梁老师', approverPhone: '13900000000', result: ApplyStatus.APPROVED, description: '材料齐全，准予使用。', bookerName: '李世其', roomName: '学术报告厅', createTime: now() },
    { id: 202, applyId: 104, approverName: '梁老师', approverPhone: '13900000000', result: ApplyStatus.REJECTED, description: '该时段已有院级活动，请改约其他时间。', bookerName: '刘欣婷', roomName: '路演厅', createTime: now() },
  ];

  const books: BookRecord[] = [
    { id: 301, roomId: 1, roomName: '学术报告厅', bookerId: '2022214326', bookerName: '李世其', bookReason: '学术讲座筹备', startTime: at(5, 10), endTime: at(5, 12), createTime: now() },
  ];

  return {
    students: [
      { id: '2022214326', name: '李世其', password: '123456', phone: '13800000001' },
      { id: '2022211744', name: '仝宇', password: '123456', phone: '13800000002' },
      { id: '2022215391', name: '刘欣婷', password: '123456', phone: '13800000003' },
    ],
    admins: [{ id: '1001', name: '梁老师', password: '123456', phone: '13900000000' }],
    rooms,
    applies,
    verifies,
    books,
    seq: 1000,
  };
}

// 单例数据库：读写都落 localStorage，刷新后状态不丢，演示更真实。
export class MockDb {
  private static _instance: MockDb;
  private data: DbShape;

  private constructor() {
    const raw = localStorage.getItem(KEY);
    this.data = raw ? (JSON.parse(raw) as DbShape) : seed();
    if (!raw) this.persist();
  }

  static get instance(): MockDb {
    if (!MockDb._instance) MockDb._instance = new MockDb();
    return MockDb._instance;
  }

  private persist(): void {
    localStorage.setItem(KEY, JSON.stringify(this.data));
  }

  get db(): DbShape {
    return this.data;
  }

  nextId(): number {
    this.data.seq += 1;
    this.persist();
    return this.data.seq;
  }

  save(): void {
    this.persist();
  }

  reset(): void {
    this.data = seed();
    this.persist();
  }
}
