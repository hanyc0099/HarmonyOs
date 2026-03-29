-- ============================================================
-- 基于 HarmonyOS 的文学阅读社交平台 - 数据库表结构
-- 数据库：SQLite
-- 说明：无外键约束，字段含注释（以 -- 标注）
-- ============================================================


-- ------------------------------------------------------------
-- 用户表（统一存储用户/管理员/作家，通过 role 区分）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,          -- 用户ID
    phone       TEXT    NOT NULL UNIQUE,                    -- 手机号（登录账号）
    password    TEXT    NOT NULL,                           -- 密码（加密存储）
    nickname    TEXT,                                       -- 昵称
    avatar      TEXT,                                       -- 头像URL
    role        TEXT    NOT NULL DEFAULT 'user',            -- 角色：user/admin/author
    status      TEXT    NOT NULL DEFAULT 'normal',          -- 账号状态：normal/warned/muted/banned
    is_private  INTEGER NOT NULL DEFAULT 0,                 -- 是否开启隐私模式：0否/1是
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')), -- 注册时间
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))  -- 更新时间
);


-- ------------------------------------------------------------
-- 作家认证申请表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS author_apply (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,          -- 申请ID
    user_id     INTEGER NOT NULL,                           -- 申请用户ID
    intro       TEXT,                                       -- 创作简介
    status      TEXT    NOT NULL DEFAULT 'pending',         -- 审核状态：pending/approved/rejected
    remark      TEXT,                                       -- 审核备注
    reviewed_by INTEGER,                                    -- 审核管理员ID
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')), -- 申请时间
    reviewed_at TEXT                                        -- 审核时间
);


-- ------------------------------------------------------------
-- 书籍表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS book (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,          -- 书籍ID
    title         TEXT    NOT NULL,                           -- 书名
    author_id     INTEGER NOT NULL,                           -- 作者用户ID
    cover         TEXT,                                       -- 封面图URL
    description   TEXT,                                       -- 书籍简介
    category      TEXT,                                       -- 分类（如：玄幻/言情/科幻）
    status        TEXT    NOT NULL DEFAULT 'pending',         -- 状态：pending/published/offline/rejected
    is_serial     INTEGER NOT NULL DEFAULT 1,                 -- 是否连载：1连载/0完结
    word_count    INTEGER NOT NULL DEFAULT 0,                 -- 总字数
    read_count    INTEGER NOT NULL DEFAULT 0,                 -- 阅读量
    collect_count INTEGER NOT NULL DEFAULT 0,                 -- 收藏数
    created_at    TEXT    NOT NULL DEFAULT (datetime('now')), -- 创建时间
    updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))  -- 更新时间
);


-- ------------------------------------------------------------
-- 章节表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS chapter (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,          -- 章节ID
    book_id     INTEGER NOT NULL,                           -- 所属书籍ID
    title       TEXT    NOT NULL,                           -- 章节标题
    content     TEXT    NOT NULL,                           -- 章节正文
    order_num   INTEGER NOT NULL DEFAULT 0,                 -- 章节序号
    status      TEXT    NOT NULL DEFAULT 'pending',         -- 状态：pending/published/offline
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')), -- 创建时间
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))  -- 更新时间
);


-- ------------------------------------------------------------
-- 阅读进度表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS read_progress (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,          -- 记录ID
    user_id      INTEGER NOT NULL,                           -- 用户ID
    book_id      INTEGER NOT NULL,                           -- 书籍ID
    chapter_id   INTEGER NOT NULL,                           -- 当前章节ID
    progress     REAL    NOT NULL DEFAULT 0.0,               -- 章节内阅读进度（0~1）
    shelf_status TEXT    NOT NULL DEFAULT 'reading',         -- 书架状态：want/reading/finished
    updated_at   TEXT    NOT NULL DEFAULT (datetime('now')), -- 最后更新时间
    UNIQUE(user_id, book_id)
);


-- ------------------------------------------------------------
-- 读书笔记/书评/求书帖表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS note (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,          -- 笔记ID
    user_id       INTEGER NOT NULL,                           -- 发布用户ID
    book_id       INTEGER,                                    -- 关联书籍ID（求书帖可为空）
    content       TEXT    NOT NULL,                           -- 内容
    type          TEXT    NOT NULL DEFAULT 'note',            -- 类型：note笔记/review书评/post求书帖
    like_count    INTEGER NOT NULL DEFAULT 0,                 -- 点赞数
    comment_count INTEGER NOT NULL DEFAULT 0,                 -- 评论数
    status        TEXT    NOT NULL DEFAULT 'normal',          -- 状态：normal/hidden/deleted
    created_at    TEXT    NOT NULL DEFAULT (datetime('now'))  -- 发布时间
);


-- ------------------------------------------------------------
-- 评论表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS comment (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,          -- 评论ID
    user_id     INTEGER NOT NULL,                           -- 评论用户ID
    target_type TEXT    NOT NULL,                           -- 目标类型：note/book/chapter
    target_id   INTEGER NOT NULL,                           -- 目标ID
    parent_id   INTEGER,                                    -- 父评论ID（回复时使用）
    content     TEXT    NOT NULL,                           -- 评论内容
    like_count  INTEGER NOT NULL DEFAULT 0,                 -- 点赞数
    status      TEXT    NOT NULL DEFAULT 'normal',          -- 状态：normal/hidden/deleted
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))  -- 评论时间
);


-- ------------------------------------------------------------
-- 点赞表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS like_record (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,          -- 记录ID
    user_id     INTEGER NOT NULL,                           -- 点赞用户ID
    target_type TEXT    NOT NULL,                           -- 目标类型：note/comment
    target_id   INTEGER NOT NULL,                           -- 目标ID
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')), -- 点赞时间
    UNIQUE(user_id, target_type, target_id)
);


-- ------------------------------------------------------------
-- 书友关注关系表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS follow (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,          -- 记录ID
    follower_id INTEGER NOT NULL,                           -- 关注者用户ID
    followee_id INTEGER NOT NULL,                           -- 被关注者用户ID
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')), -- 关注时间
    UNIQUE(follower_id, followee_id)
);


-- ------------------------------------------------------------
-- 私信表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS message (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,          -- 消息ID
    sender_id   INTEGER NOT NULL,                           -- 发送者用户ID
    receiver_id INTEGER NOT NULL,                           -- 接收者用户ID
    content     TEXT    NOT NULL,                           -- 消息内容
    msg_type    TEXT    NOT NULL DEFAULT 'text',            -- 消息类型：text/image
    is_read     INTEGER NOT NULL DEFAULT 0,                 -- 是否已读：0未读/1已读
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))  -- 发送时间
);


-- ------------------------------------------------------------
-- 读书小组表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS book_group (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,          -- 小组ID
    name         TEXT    NOT NULL,                           -- 小组名称
    description  TEXT,                                       -- 小组简介
    creator_id   INTEGER NOT NULL,                           -- 创建者用户ID
    book_id      INTEGER,                                    -- 共读书籍ID
    member_count INTEGER NOT NULL DEFAULT 1,                 -- 成员数量
    created_at   TEXT    NOT NULL DEFAULT (datetime('now')), -- 创建时间
    updated_at   TEXT    NOT NULL DEFAULT (datetime('now'))  -- 更新时间
);


-- ------------------------------------------------------------
-- 读书小组成员表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS group_member (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,          -- 记录ID
    group_id  INTEGER NOT NULL,                           -- 小组ID
    user_id   INTEGER NOT NULL,                           -- 用户ID
    role      TEXT    NOT NULL DEFAULT 'member',          -- 角色：owner/member
    joined_at TEXT    NOT NULL DEFAULT (datetime('now')), -- 加入时间
    UNIQUE(group_id, user_id)
);


-- ------------------------------------------------------------
-- 活动表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS activity (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,          -- 活动ID
    title       TEXT    NOT NULL,                           -- 活动标题
    description TEXT,                                       -- 活动描述
    type        TEXT    NOT NULL,                           -- 活动类型：checkin打卡/coread共读/signin签到
    creator_id  INTEGER NOT NULL,                           -- 创建管理员ID
    start_time  TEXT    NOT NULL,                           -- 开始时间
    end_time    TEXT    NOT NULL,                           -- 结束时间
    status      TEXT    NOT NULL DEFAULT 'active',          -- 状态：active/ended/cancelled
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))  -- 创建时间
);


-- ------------------------------------------------------------
-- 活动参与记录表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS activity_record (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,          -- 记录ID
    activity_id INTEGER NOT NULL,                           -- 活动ID
    user_id     INTEGER NOT NULL,                           -- 用户ID
    is_finished INTEGER NOT NULL DEFAULT 0,                 -- 是否完成：0否/1是
    checkin_days INTEGER NOT NULL DEFAULT 0,                -- 打卡天数
    joined_at   TEXT    NOT NULL DEFAULT (datetime('now')), -- 参与时间
    finished_at TEXT,                                       -- 完成时间
    UNIQUE(activity_id, user_id)
);


-- ------------------------------------------------------------
-- 举报表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS report (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,          -- 举报ID
    reporter_id INTEGER NOT NULL,                           -- 举报用户ID
    target_type TEXT    NOT NULL,                           -- 目标类型：user/book/note/comment
    target_id   INTEGER NOT NULL,                           -- 目标ID
    reason      TEXT    NOT NULL,                           -- 举报原因
    description TEXT,                                       -- 详细描述
    status      TEXT    NOT NULL DEFAULT 'pending',         -- 处理状态：pending/processed/ignored
    handler_id  INTEGER,                                    -- 处理管理员ID
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')), -- 举报时间
    handled_at  TEXT                                        -- 处理时间
);


-- ------------------------------------------------------------
-- 敏感词表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sensitive_word (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,          -- 记录ID
    word       TEXT    NOT NULL UNIQUE,                    -- 敏感词
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))  -- 添加时间
);


-- ------------------------------------------------------------
-- 通知表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notification (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,          -- 通知ID
    user_id    INTEGER NOT NULL,                           -- 接收用户ID
    type       TEXT    NOT NULL,                           -- 通知类型：system/activity/like/comment/follow
    title      TEXT    NOT NULL,                           -- 通知标题
    content    TEXT    NOT NULL,                           -- 通知内容
    is_read    INTEGER NOT NULL DEFAULT 0,                 -- 是否已读：0未读/1已读
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))  -- 发送时间
);


-- ------------------------------------------------------------
-- 期刊/专栏表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS journal (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,          -- 期刊ID
    title           TEXT    NOT NULL,                           -- 期刊标题
    cover           TEXT,                                       -- 封面图URL
    description     TEXT,                                       -- 简介
    creator_id      INTEGER NOT NULL,                           -- 创建管理员ID
    subscribe_count INTEGER NOT NULL DEFAULT 0,                 -- 订阅数
    status          TEXT    NOT NULL DEFAULT 'active',          -- 状态：active/inactive
    created_at      TEXT    NOT NULL DEFAULT (datetime('now')), -- 创建时间
    updated_at      TEXT    NOT NULL DEFAULT (datetime('now'))  -- 更新时间
);


-- ------------------------------------------------------------
-- 期刊订阅表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS journal_subscribe (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,          -- 记录ID
    user_id    INTEGER NOT NULL,                           -- 用户ID
    journal_id INTEGER NOT NULL,                           -- 期刊ID
    created_at TEXT    NOT NULL DEFAULT (datetime('now')), -- 订阅时间
    UNIQUE(user_id, journal_id)
);
