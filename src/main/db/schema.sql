-- =====================================================
-- 周边游行程助手 数据库表结构（SQLite 方言）
-- =====================================================

-- 1. destinations 目的地
CREATE TABLE IF NOT EXISTS destinations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,                -- 目的地名称
    region TEXT,                       -- 所属地区
    description TEXT,                  -- 简介
    suggested_days INTEGER,            -- 建议游玩天数
    best_season TEXT,                  -- 最佳季节
    peak_tip TEXT,                     -- 淡旺季说明
    climate_warning TEXT,              -- 气候风险提醒
    longitude REAL,                    -- 经度
    latitude REAL,                     -- 纬度
    created_at TEXT                    -- 创建时间
);

-- 2. attractions 景点
CREATE TABLE IF NOT EXISTS attractions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    destination_id INTEGER NOT NULL,   -- 关联 destinations.id
    name TEXT NOT NULL,                -- 景点名称
    category TEXT,                     -- 分类：自然风光/人文历史/美食街区/亲子/休闲娱乐
    description TEXT,                  -- 简介
    suggested_duration TEXT,           -- 建议游玩时长
    best_season TEXT,                  -- 最佳季节
    ticket_info TEXT,                  -- 门票信息
    open_hours TEXT,                   -- 开放时间
    rating REAL,                       -- 推荐指数
    sort_weight INTEGER,               -- 排序权重
    longitude REAL,                    -- 经度
    latitude REAL,                     -- 纬度
    FOREIGN KEY (destination_id) REFERENCES destinations(id)
);

-- 3. best_time_tips 出行时间建议
CREATE TABLE IF NOT EXISTS best_time_tips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    destination_id INTEGER NOT NULL,   -- 关联 destinations.id
    season_or_month TEXT,              -- 月份/季节
    climate TEXT,                      -- 气候特点
    crowd_level TEXT,                  -- 人流等级
    risk_tip TEXT,                     -- 风险提示
    avoid_tip TEXT,                    -- 避坑建议
    FOREIGN KEY (destination_id) REFERENCES destinations(id)
);

-- 4. itineraries 攻略（本地保存）
CREATE TABLE IF NOT EXISTS itineraries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    destination_id INTEGER NOT NULL,   -- 关联 destinations.id
    origin_lng REAL,                   -- 起点经度
    origin_lat REAL,                   -- 起点纬度
    travel_date TEXT,                  -- 出行日期
    holiday_tag TEXT,                  -- 节假日标签，可为空
    days INTEGER,                      -- 行程天数
    content TEXT,                      -- 行程内容，JSON 文本，按天存储
    budget_tier TEXT,                  -- 预算档次：低/中/高
    source TEXT,                       -- 来源：AI / 本地模板
    created_at TEXT,                   -- 创建时间
    FOREIGN KEY (destination_id) REFERENCES destinations(id)
);

-- 5. reviews 评价
CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    target_type TEXT NOT NULL,         -- destination / attraction
    target_id INTEGER NOT NULL,
    user_nickname TEXT,                -- 匿名化昵称
    rating INTEGER,                    -- 评分 1-5
    content TEXT,                      -- 评价内容
    travel_date TEXT,                  -- 出行日期
    period_tag TEXT,                   -- 时段标签：旺季/淡季/节假日
    images TEXT,                       -- 图片地址 JSON 文本，可为空
    like_count INTEGER DEFAULT 0,      -- 点赞数
    source TEXT,                       -- UGC / 示例
    created_at TEXT                    -- 创建时间
);

-- 6. favorites 收藏
CREATE TABLE IF NOT EXISTS favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    target_type TEXT NOT NULL,         -- destination / attraction
    target_id INTEGER NOT NULL,
    created_at TEXT                    -- 创建时间
);
