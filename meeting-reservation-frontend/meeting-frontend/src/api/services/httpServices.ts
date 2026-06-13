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
import type { HttpClient } from '@/api/http/HttpClient';
import type {
  IApplyService,
  IAuthService,
  IRecordService,
  IRoomService,
} from './contracts';

export class HttpAuthService implements IAuthService {
  constructor(private readonly http: HttpClient) {}
  login(input: LoginInput): Promise<SessionUser> {
    return this.http.post<SessionUser>('/auth/login', input);
  }
}

export class HttpRoomService implements IRoomService {
  constructor(private readonly http: HttpClient) {}
  list(query?: RoomQuery): Promise<MeetingRoom[]> {
    return this.http.get<MeetingRoom[]>('/rooms', query as Record<string, unknown>);
  }
  create(input: RoomInput): Promise<MeetingRoom> {
    return this.http.post<MeetingRoom>('/rooms', input);
  }
  update(id: number, input: RoomInput): Promise<MeetingRoom> {
    return this.http.put<MeetingRoom>(`/rooms/${id}`, input);
  }
  remove(id: number): Promise<void> {
    return this.http.delete<void>(`/rooms/${id}`);
  }
}

export class HttpApplyService implements IApplyService {
  constructor(private readonly http: HttpClient) {}
  submit(input: ApplyInput): Promise<ApplyRecord> {
    return this.http.post<ApplyRecord>('/applies', input);
  }
  listByBooker(bookerId: string): Promise<ApplyRecord[]> {
    return this.http.get<ApplyRecord[]>('/applies', { bookerId });
  }
  listPending(): Promise<ApplyRecord[]> {
    return this.http.get<ApplyRecord[]>('/applies/pending');
  }
  cancel(id: number): Promise<void> {
    return this.http.delete<void>(`/applies/${id}`);
  }
  review(id: number, input: ReviewInput): Promise<void> {
    return this.http.put<void>(`/applies/${id}/review`, input);
  }
}

export class HttpRecordService implements IRecordService {
  constructor(private readonly http: HttpClient) {}
  listBooks(): Promise<BookRecord[]> {
    return this.http.get<BookRecord[]>('/books');
  }
  listVerifies(): Promise<VerifyRecord[]> {
    return this.http.get<VerifyRecord[]>('/verifies');
  }
}
