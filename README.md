# 会议室预定系统（Meeting Room Reservation System）

> 合肥工业大学管理学院 · 课程设计作品。面向「学生」与「教务老师」两类角色的会议室在线预约与审核管理系统。

前端 React + 后端 Spring Boot + MySQL 全栈实现。学生提交预约申请，教务老师审核放行，审核结果以"通知"形式回流给学生；审核通过前自动做时间冲突检测，避免同一会议室重复预定。

---

## ✨ 功能特性

按角色划分，登录后进入各自的工作台：

**学生**

- 浏览会议室列表（按名称 / 位置关键词、状态过滤）
- 提交预约申请（选择会议室、时间段、填写事由）
- 查看「我的申请」，实时看到审核状态与教务的审核意见
- 撤销尚未审核的申请

**教务老师**

- 会议室管理：新增、修改、删除、停用
- 预约审核：通过 / 驳回，并填写审核意见
- 审核通过前自动检测时间冲突，重叠则拒绝放行
- 查看全量预定记录与历史审核记录

---

## 🧱 技术栈

| 层 | 技术 |
| --- | --- |
| 前端 | React 18、Vite、TypeScript、Ant Design 5、Axios |
| 后端 | Java 17、Spring Boot 3.3、MyBatis-Plus 3.5、Hutool |
| 数据库 | MySQL 8（兼容 MariaDB 10.11 / MySQL 5.7）|
| 构建 | Maven、npm |

---

## 🗂️ 仓库结构

建议按如下 monorepo 布局组织（三个交付物分别落位）：

```
meeting-reservation/
├── frontend/        # React + Vite 前端（meeting-frontend）
├── backend/         # Spring Boot 后端（meeting-backend）
├── sql/
│   └── init.sql     # 建库 + 建表 + 种子数据
└── README.md
```

---

## 🏛️ 系统架构

```mermaid
flowchart LR
    subgraph Client["前端 React + antd"]
        S["学生工作台"]
        A["教务工作台"]
    end
    subgraph Server["后端 Spring Boot"]
        C["Controller 层<br/>角色守卫拦截器"]
        SV["Service 层<br/>策略·工厂·冲突检测"]
        M["Mapper 层<br/>MyBatis-Plus"]
    end
    DB[("MySQL")]

    S -->|/api 代理| C
    A -->|/api 代理| C
    C --> SV --> M --> DB
```

请求经 Vite 代理 `/api` 转发到后端。后端统一挂在 `/api` 上下文路径，分层处理后落库。

---

## 🚀 快速开始

### 1. 准备数据库

```bash
mysql -uroot -p < sql/init.sql
```

脚本会创建数据库 `meeting_reservation`、六张表并灌入测试数据。

### 2. 启动后端

修改 `backend/src/main/resources/application.yml` 中的数据库账号密码（默认 `root/root`），然后：

```bash
cd backend
mvn spring-boot:run
```

后端运行在 `http://localhost:8080/api`。

### 3. 启动前端

```bash
cd frontend
npm install
# 接入真实后端：将 .env 中的 VITE_USE_MOCK 设为 false
npm run dev
```

前端默认 `http://localhost:5173`，已配置 `/api` 代理到后端，无需额外设置。

> 前端内置演示数据模式（`VITE_USE_MOCK=true`），不连后端也能独立预览全部页面与交互。

---

## 👤 演示账号

种子数据预置账号，密码统一 `123456`：

| 角色 | 账号 | 姓名 |
| --- | --- | --- |
| 教务老师 | `1001` | 王老师 |
| 教务老师 | `1002` | 陈老师 |
| 学生 | `2023010001` | 张三 |
| 学生 | `2023010002` | 李四 |
| 学生 | `2023010003` | 王五 |
| 学生 | `2023010004` | 赵六 |

---

## 📡 接口一览

后端上下文路径已含 `/api`。

| 方法 | 路径 | 角色 | 说明 |
| --- | --- | --- | --- |
| POST | `/auth/login` | 公开 | 登录，按角色查对应账号表 |
| GET | `/rooms` | 已登录 | 会议室列表（keyword / status 过滤）|
| POST | `/rooms` | 教务 | 新增会议室 |
| PUT | `/rooms/{id}` | 教务 | 修改会议室 |
| DELETE | `/rooms/{id}` | 教务 | 删除会议室 |
| POST | `/applies` | 学生 | 提交预约申请 |
| GET | `/applies?bookerId=` | 学生 | 我的申请（含审核意见）|
| DELETE | `/applies/{id}` | 学生 | 撤销待审核申请 |
| GET | `/applies/pending` | 教务 | 待审核列表 |
| PUT | `/applies/{id}/review` | 教务 | 审核（通过 / 驳回）|
| GET | `/books` | 教务 | 预定记录 |
| GET | `/verifies` | 教务 | 审核历史 |

---

## 🗃️ 数据库设计

六张表，核心关系如下：

```mermaid
erDiagram
    admin ||--o{ verify_record : "审核"
    student ||--o{ apply_record : "提交"
    apply_record ||--|| verify_record : "1:1 审核"
    apply_record ||--o| book_record : "通过后生成"
    meeting_room ||..o{ apply_record : "冗余名称引用"

    admin {
        bigint admin_id "工号"
        varchar name
    }
    student {
        bigint student_id "学号"
        varchar name
    }
    meeting_room {
        bigint id
        varchar name
        int capacity
        tinyint status "0可用 1已预定 2停用"
    }
    apply_record {
        bigint id
        bigint room_id
        bigint booker_id
        tinyint verify_status "0待审 1通过 2驳回"
        datetime start_time
        datetime end_time
    }
    verify_record {
        bigint apply_id "唯一"
        tinyint result "1通过 2驳回"
        varchar description "审核意见"
    }
    book_record {
        bigint apply_id
        bigint room_id
        datetime start_time
        datetime end_time
    }
```

设计约定：

- `apply_record` 与 `verify_record` **一对一**（`apply_id` 唯一约束 + 外键级联），一次申请对应一次审核。
- 审核通过后写入 `book_record` 作为正式预定。
- `verify_record`、`book_record` 对 `apply_record` 加外键保证一致性；跨 `meeting_room` 仅用冗余 `room_name` + 索引，不加外键，使删除会议室不被历史记录阻塞。
- 两套状态字段语义分离：`meeting_room.status`（可用 / 已预定 / 停用）与 `apply_record.verify_status`（待审核 / 通过 / 驳回）。

---

## 💡 设计亮点

**登录：策略 + 工厂模式。** `LoginStrategy` 接口，`StudentLoginStrategy` 与 `AdminLoginStrategy` 各查各的账号表，`LoginStrategyFactory` 启动时按角色建立索引。新增角色只需增加一个策略实现，不触碰已有代码。

**权限：轻量角色守卫。** 不引入 Spring Security。自定义 `@RequireRole` 注解搭配 `RoleInterceptor` 拦截器，从请求头解析登录用户写入 `UserContext`（ThreadLocal），按注解校验角色。学生与教务的接口以类级注解隔离。

**冲突检测：独立域服务。** `BookingConflictChecker` 在审核通过前校验同一会议室的已有预定时段是否与本次重叠，重叠判据为 `start < existedEnd && existedStart < end`。

**审核：事务一致性。** 单个 `@Transactional` 方法内完成「更新申请状态 → 写审核记录 →（通过时）写预定记录并锁定会议室」。

**统一契约。** 后端统一返回 `Result(code, msg, data)`，`code=200` 表示成功；`@RestControllerAdvice` 全局兜底。`LocalDateTime` 统一格式化为 `yyyy-MM-dd HH:mm:ss`，与前端对齐。

---

## 🧪 联调演示：冲突检测

种子数据预置了一组重叠场景：申请 `id=5`（学术报告厅，5 天后 11:00–13:00）与已通过的预定 `id=3`（同会议室 10:00–12:00）时间重叠。教务在「预约审核」中尝试通过 `id=5` 时，会被冲突检测拦下并提示时间冲突，可直接用于演示。

---

## 📄 说明

本项目为合肥工业大学管理学院课程设计作品，仅供学习与交流使用。