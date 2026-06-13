-- ============================================================
-- 会议室预定系统 · 数据库初始化脚本
-- MySQL 8.0 / InnoDB / utf8mb4
--
-- 设计约定（与前端、约定方案一致）：
--   1. 审核表正名为 verify_record（文档中误写成 meeting_room）。
--   2. apply_record 与 verify_record 一对一：一次申请对应一次审核
--      （verify_record.apply_id 唯一约束）。
--   3. 两套状态字段含义不同，已分别注释：
--        meeting_room.status        0=可用 1=已预定 2=停用
--        apply_record.verify_status 0=待审核 1=通过 2=驳回
--   4. 新增 book_record 表存放审核通过后的正式预定。
--   5. meeting_room 增加 capacity（容量）列，对应前端展示。
--   6. 去掉 JWT/加密，密码明文存储（占位 123456，对应"身份证后六位"）。
--   7. room_id 等跨表引用采用"冗余名称 + 普通索引"，不加会议室外键，
--      以便教务删除会议室时不被历史记录阻塞；审核/预定与申请之间
--      用外键级联保证一致性。
-- ============================================================

DROP DATABASE IF EXISTS meeting_reservation;
CREATE DATABASE meeting_reservation
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_unicode_ci;
USE meeting_reservation;

-- ------------------------------------------------------------
-- 删除顺序（先删有外键依赖的子表）
-- ------------------------------------------------------------
DROP TABLE IF EXISTS book_record;
DROP TABLE IF EXISTS verify_record;
DROP TABLE IF EXISTS apply_record;
DROP TABLE IF EXISTS meeting_room;
DROP TABLE IF EXISTS student;
DROP TABLE IF EXISTS admin;

-- ============================================================
-- 1. 管理员（教务老师）
-- ============================================================
CREATE TABLE admin (
                       id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
                       admin_id    BIGINT          NOT NULL COMMENT '工号（登录账号，学校库可查）',
                       name        VARCHAR(64)     NOT NULL COMMENT '姓名',
                       password    VARCHAR(255)    NOT NULL COMMENT '密码（明文占位，默认身份证后六位）',
                       phone       VARCHAR(20)              DEFAULT NULL COMMENT '联系电话',
                       create_time DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
                       update_time DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
                       PRIMARY KEY (id),
                       UNIQUE KEY uk_admin_id (admin_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教务管理员';

-- ============================================================
-- 2. 学生
-- ============================================================
CREATE TABLE student (
                         id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
                         student_id  BIGINT          NOT NULL COMMENT '学号（登录账号，学校库可查）',
                         name        VARCHAR(64)     NOT NULL COMMENT '姓名',
                         password    VARCHAR(255)    NOT NULL COMMENT '密码（明文占位，默认身份证后六位）',
                         phone       VARCHAR(20)              DEFAULT NULL COMMENT '联系电话',
                         create_time DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
                         update_time DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
                         PRIMARY KEY (id),
                         UNIQUE KEY uk_student_id (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生用户';

-- ============================================================
-- 3. 会议室
-- ============================================================
CREATE TABLE meeting_room (
                              id                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
                              name                 VARCHAR(128)    NOT NULL COMMENT '会议室名称',
                              location             VARCHAR(128)    NOT NULL COMMENT '位置',
                              capacity             INT             NOT NULL DEFAULT 0 COMMENT '容量（人）',
                              status               TINYINT         NOT NULL DEFAULT 0 COMMENT '状态：0=可用,1=已预定,2=停用',
                              start_available_time DATETIME        NOT NULL COMMENT '开放起始时间',
                              end_available_time   DATETIME        NOT NULL COMMENT '开放结束时间',
                              create_time          DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
                              update_time          DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
                              PRIMARY KEY (id),
                              KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会议室';

-- ============================================================
-- 4. 申请记录
-- ============================================================
CREATE TABLE apply_record (
                              id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
                              room_id       BIGINT UNSIGNED NOT NULL COMMENT '会议室 id',
                              room_name     VARCHAR(128)    NOT NULL COMMENT '会议室名称（冗余，便于展示）',
                              booker_id     BIGINT          NOT NULL COMMENT '预定人学号',
                              booker_name   VARCHAR(64)     NOT NULL COMMENT '预定人姓名',
                              booker_phone  VARCHAR(20)     NOT NULL COMMENT '预定人电话',
                              book_reason   VARCHAR(512)    NOT NULL COMMENT '预定事由',
                              verify_status TINYINT         NOT NULL DEFAULT 0 COMMENT '审核状态：0=待审核,1=通过,2=驳回',
                              start_time    DATETIME        NOT NULL COMMENT '期望开始时间',
                              end_time      DATETIME        NOT NULL COMMENT '期望结束时间',
                              create_time   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '申请创建时间',
                              update_time   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最终修改时间',
                              PRIMARY KEY (id),
                              KEY idx_booker (booker_id),
                              KEY idx_room (room_id),
                              KEY idx_verify_status (verify_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预定申请记录';

-- ============================================================
-- 5. 审核记录（与申请一对一）
-- ============================================================
CREATE TABLE verify_record (
                               id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
                               apply_id       BIGINT UNSIGNED NOT NULL COMMENT '对应的申请 id（一对一）',
                               approver_name  VARCHAR(64)     NOT NULL COMMENT '审核人姓名',
                               approver_phone VARCHAR(20)              DEFAULT NULL COMMENT '审核人电话',
                               result         TINYINT         NOT NULL COMMENT '审核结果：1=通过,2=驳回',
                               description    VARCHAR(512)    NOT NULL COMMENT '审核意见',
                               booker_name    VARCHAR(64)              DEFAULT NULL COMMENT '申请人姓名（冗余）',
                               room_name      VARCHAR(128)             DEFAULT NULL COMMENT '会议室名称（冗余）',
                               create_time    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '审核时间',
                               PRIMARY KEY (id),
                               UNIQUE KEY uk_apply_id (apply_id),
                               CONSTRAINT fk_verify_apply FOREIGN KEY (apply_id)
                                   REFERENCES apply_record (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审核记录';

-- ============================================================
-- 6. 预定记录（审核通过后落库）
-- ============================================================
CREATE TABLE book_record (
                             id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
                             apply_id    BIGINT UNSIGNED          DEFAULT NULL COMMENT '来源申请 id',
                             room_id     BIGINT UNSIGNED NOT NULL COMMENT '会议室 id',
                             room_name   VARCHAR(128)    NOT NULL COMMENT '会议室名称（冗余）',
                             booker_id   BIGINT          NOT NULL COMMENT '预定人学号',
                             booker_name VARCHAR(64)     NOT NULL COMMENT '预定人姓名',
                             book_reason VARCHAR(512)             DEFAULT NULL COMMENT '预定事由',
                             start_time  DATETIME        NOT NULL COMMENT '使用开始时间',
                             end_time    DATETIME        NOT NULL COMMENT '使用结束时间',
                             create_time DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '生成时间',
                             PRIMARY KEY (id),
                             KEY idx_room (room_id),
                             KEY idx_booker (booker_id),
                             CONSTRAINT fk_book_apply FOREIGN KEY (apply_id)
                                 REFERENCES apply_record (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='正式预定记录';

-- ============================================================
-- 种子数据（测试数据，密码统一 123456）
-- 时间用 TIMESTAMP(日期, 时间) 相对今天生成，脚本随时执行都有效。
-- ============================================================

-- 教务老师
INSERT INTO admin (admin_id, name, password, phone) VALUES
                                                        (1001, '王老师', '123456', '13900000001'),
                                                        (1002, '陈老师', '123456', '13900000002');

-- 学生
INSERT INTO student (student_id, name, password, phone) VALUES
                                                            (2023010001, '张三', '123456', '13800000001'),
                                                            (2023010002, '李四', '123456', '13800000002'),
                                                            (2023010003, '王五', '123456', '13800000003'),
                                                            (2023010004, '赵六', '123456', '13800000004');

-- 会议室（开放窗口：今天 08:00 起，至 30 天后 22:00）
INSERT INTO meeting_room (id, name, location, capacity, status, start_available_time, end_available_time) VALUES
                                                                                                              (1, '学术报告厅',     '新管理大楼 1F', 120, 0, TIMESTAMP(CURDATE(), '08:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 30 DAY), '22:00:00')),
                                                                                                              (2, '中会议室 A301',  '新管理大楼 3F', 30,  0, TIMESTAMP(CURDATE(), '08:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 30 DAY), '22:00:00')),
                                                                                                              (3, '中会议室 A302',  '新管理大楼 3F', 30,  1, TIMESTAMP(CURDATE(), '08:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 30 DAY), '22:00:00')),
                                                                                                              (4, '小研讨室 B205',  '新管理大楼 2F', 12,  0, TIMESTAMP(CURDATE(), '08:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 30 DAY), '22:00:00')),
                                                                                                              (5, '小研讨室 B206',  '新管理大楼 2F', 12,  2, TIMESTAMP(CURDATE(), '08:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 30 DAY), '22:00:00')),
                                                                                                              (6, '路演厅',         '新管理大楼 1F', 60,  0, TIMESTAMP(CURDATE(), '08:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 30 DAY), '22:00:00'));

-- 申请记录
--   id=1,2,5 待审核；id=3 已通过；id=4 已驳回
--   注意：id=5（张三 / 学术报告厅 / 5天后 11:00-13:00）与已通过的预定
--         id=3（5天后 10:00-12:00，同为学术报告厅）时间重叠，
--         教务尝试"通过" id=5 时应被冲突检测拦下，可用于联调演示。
INSERT INTO apply_record
(id, room_id, room_name, booker_id, booker_name, booker_phone, book_reason, verify_status, start_time, end_time) VALUES
                                                                                                                     (1, 2, '中会议室 A301', 2023010001, '张三', '13800000001', '小组例会',       0, TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 2 DAY), '14:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 2 DAY), '16:00:00')),
                                                                                                                     (2, 4, '小研讨室 B205', 2023010002, '李四', '13800000002', '论文中期讨论',   0, TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 3 DAY), '09:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 3 DAY), '11:00:00')),
                                                                                                                     (3, 1, '学术报告厅',     2023010003, '王五', '13800000003', '学术讲座筹备',   1, TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 5 DAY), '10:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 5 DAY), '12:00:00')),
                                                                                                                     (4, 6, '路演厅',         2023010004, '赵六', '13800000004', '项目路演彩排',   2, TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 1 DAY), '13:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 1 DAY), '15:00:00')),
                                                                                                                     (5, 1, '学术报告厅',     2023010001, '张三', '13800000001', '社团活动',       0, TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 5 DAY), '11:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 5 DAY), '13:00:00'));

-- 审核记录（一对一：仅对已处理的申请 id=3、id=4）
INSERT INTO verify_record
(apply_id, approver_name, approver_phone, result, description, booker_name, room_name) VALUES
                                                                                           (3, '王老师', '13900000001', 1, '材料齐全，准予使用。',                 '王五', '学术报告厅'),
                                                                                           (4, '王老师', '13900000001', 2, '该时段已有院级活动，请改约其他时间。', '赵六', '路演厅');

-- 预定记录（由已通过的申请 id=3 生成）
INSERT INTO book_record
(apply_id, room_id, room_name, booker_id, booker_name, book_reason, start_time, end_time) VALUES
    (3, 1, '学术报告厅', 2023010003, '王五', '学术讲座筹备',
     TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 5 DAY), '10:00:00'),
     TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 5 DAY), '12:00:00'));