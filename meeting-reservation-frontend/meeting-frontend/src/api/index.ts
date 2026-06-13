import { HttpClient } from './http/HttpClient';
import {
  HttpApplyService,
  HttpAuthService,
  HttpRecordService,
  HttpRoomService,
} from './services/httpServices';
import {
  MockApplyService,
  MockAuthService,
  MockRecordService,
  MockRoomService,
} from './mock/mockServices';
import type {
  IApplyService,
  IAuthService,
  IRecordService,
  IRoomService,
} from './services/contracts';

// 唯一切换点：VITE_USE_MOCK !== 'false' 时走内置 mock。
// 下一轮后端就绪，把 .env 改成 VITE_USE_MOCK=false 即可，无需改业务代码。
const useMock = import.meta.env.VITE_USE_MOCK !== 'false';

const http = new HttpClient('/api');

export const authService: IAuthService = useMock
  ? new MockAuthService()
  : new HttpAuthService(http);

export const roomService: IRoomService = useMock
  ? new MockRoomService()
  : new HttpRoomService(http);

export const applyService: IApplyService = useMock
  ? new MockApplyService()
  : new HttpApplyService(http);

export const recordService: IRecordService = useMock
  ? new MockRecordService()
  : new HttpRecordService(http);

export const isMockMode = useMock;
