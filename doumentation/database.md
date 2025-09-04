### 分布式系统数据库文档

**数据库名称**：distributed_sys
**数据库版本**：MySQL 8.0.33

### 一、数据库概述

该数据库用于管理分布式系统中的设备、集群、任务、团队等信息，包含 14 张表，主要涉及设备分类、型号参数、实时状态、任务分配及团队关系等数据。

### 二、表结构与数据说明

#### 1. `alembic_version` - 数据库迁移版本表

- **用途**：记录数据库迁移版本号（通过 Alembic 工具管理）。

- 字段说明：

  | 字段名        | 类型        | 约束        | 描述   |
  | ------------- | ----------- | ----------- | ------ |
  | `version_num` | varchar(32) | PRIMARY KEY | 版本号 |

- 数据示例：

  ```sql
  INSERT INTO `alembic_version` VALUES ('0987cc182347');
  ```

#### 2. `cluster` - 集群表

- **用途**：管理设备集群信息，关联团队和任务。

- 字段说明：

  | 字段名   | 类型        | 约束                        | 描述                              |
  | -------- | ----------- | --------------------------- | --------------------------------- |
  | `CNo`    | int         | PRIMARY KEY, AUTO_INCREMENT | 集群编号                          |
  | `name`   | varchar(20) |                             | 集群名称                          |
  | `numUAV` | int         |                             | 无人机数量                        |
  | `numUGV` | int         |                             | 无人车数量                        |
  | `TeamNo` | int         | FOREIGN KEY                 | 所属团队编号（关联`team.TeamNo`） |

- 数据示例

  ```sql
  INSERT INTO `cluster` VALUES (1,'临时侦察队',4,1,1); -- 团队1（我方）的侦察集群
  ```

#### 3. `device` - 设备表

- **用途**：记录设备详细信息，关联设备分类、型号、角色、团队、集群等。

- 字段说明：

  | 字段名         | 类型        | 约束                        | 描述                                   |
  | -------------- | ----------- | --------------------------- | -------------------------------------- |
  | `DNo`          | int         | PRIMARY KEY, AUTO_INCREMENT | 设备编号                               |
  | `name`         | varchar(20) |                             | 设备名称                               |
  | `X_coordinate` | float       |                             | X 坐标                                 |
  | `Y_coordinate` | float       |                             | Y 坐标                                 |
  | `ipaddress`    | varchar(20) |                             | IP 地址                                |
  | img            |             |                             | 图片                                   |
  | `status`       | tinyint(1)  |                             | 状态（1 = 在线，-1 = 离线）            |
  | `DCNo`         | int         | FOREIGN KEY                 | 设备类型编号（关联`deviceclass.DCNo`） |
  | `ModelNo`      | int         | FOREIGN KEY                 | 型号编号（关联`model.ModelNo`）        |
  | `RNo`          | int         | FOREIGN KEY                 | 角色类型编号（关联`role.RNo`）         |
  | `TeamNo`       | int         | FOREIGN KEY                 | 所属团队编号（关联`team.TeamNo`）      |
  | `CNo`          | int         | FOREIGN KEY                 | 所属集群编号（关联`cluster.CNo`）      |
  | last_active    | datetime    |                             | 上次活跃时间                           |

- 数据示例

  ```sql
  INSERT INTO `device` VALUES (1,'计算节点1',1,1,'192.168.1.2',1,1,1,1,1,1); -- 无人机（DCNo=1），型号一（ModelNo=1），侦察角色（RNo=1）
  ```

#### 4. `deviceclass` - 设备分类表

- **用途**：定义设备类型（如无人机、无人车）。

- 字段说明

  | 字段名 | 类型        | 约束                        | 描述                            |
  | ------ | ----------- | --------------------------- | ------------------------------- |
  | `DCNo` | int         | PRIMARY KEY, AUTO_INCREMENT | 分类编号                        |
  | `name` | varchar(20) |                             | 分类名称（如 “无人机”“无人车”） |

- 数据示例

  ```sql
  INSERT INTO `deviceclass` VALUES (1,'无人机'),(2,'无人车');
  ```

#### 5. `model` - 设备型号表

- **用途**：记录设备型号的参数配置。

- 字段说明

  | 字段名            | 类型        | 描述                   |
  | ----------------- | ----------- | ---------------------- |
  | `ModelNo`         | int         | 型号编号（主键）       |
  | `ModelNumber`     | varchar(20) | 型号名称               |
  | `Memory`          | float       | 内存（单位：GB）       |
  | `Calculation`     | float       | 计算能力（单位：TOPS） |
  | `BatteryCapacity` | float       | 电池容量（单位：mAh）  |

- 数据示例

  ```sql
  INSERT INTO `model` VALUES (1,'型号一',30,30,10000,50); -- 内存30GB，计算能力30TOPS的设备型号
  ```

#### 6. `role` - 设备角色表

- **用途**：定义设备的角色类型（如侦察、打击、运输）。

- 字段说明

  | 字段名 | 类型        | 描述             |
  | ------ | ----------- | ---------------- |
  | `RNo`  | int         | 角色编号（主键） |
  | `name` | varchar(20) | 角色名称         |

- 数据示例：

  ```sql
  INSERT INTO `role` VALUES (1,'侦察'),(3,'运输');
  ```

#### 7. `team` - 团队表

- **用途**：管理团队信息（如我方、敌方、友方）。

- 字段说明

  | 字段名   | 类型        | 描述             |
  | -------- | ----------- | ---------------- |
  | `TeamNo` | int         | 团队编号（主键） |
  | `name`   | varchar(20) | 团队名称         |

- 数据示例

  ```sql
  INSERT INTO `team` VALUES (1,'我方'),(2,'敌方');
  ```

#### 8. `numrecord` - 设备数量记录表

- **用途**：按时间记录无人机（UAV）和无人车（UGV）的数量统计。

- 字段说明

  | 字段名 | 类型        | 约束        | 描述                             |
  | ------ | ----------- | ----------- | -------------------------------- |
  | `NRNO` | datetime(6) | PRIMARY KEY | 记录时间（精确到微秒）           |
  | `UAV`  | varchar(20) |             | 无人机数量统计（格式如 “1,4,2”） |
  | `UGV`  | varchar(20) |             | 无人车数量统计（格式如 “2,0,0”） |

- 数据示例

  ```sql
  INSERT INTO `numrecord` VALUES ('2025-02-21 11:12:44.695999','1,4,2','2,0,0');
  ```



#### 9.`realtimeinfo` - 设备实时信息表

- **用途**：存储设备的实时运行状态数据。

- 字段说明：

  | 字段名        | 类型     | 约束        | 描述                         |
  | ------------- | -------- | ----------- | ---------------------------- |
  | `DNO`         | int      | PRIMARY KEY | 设备编号（关联`device.DNo`） |
  | `RecordTime`  | datetime | PRIMARY KEY | 记录时间                     |
  | pos_x         | float    |             | x坐标                        |
  | pos_y         | float    |             | y坐标                        |
  | `CPU_used`    | float    |             | CPU 使用率（%）              |
  | `Mem_used`    | float    |             | 内存使用率（%）              |
  | `Battery`     | float    |             | 电池电量（%）                |
  | `Temperature` | float    |             | 温度（℃）                    |
  | SD_used       | float    |             | sd卡使用率                   |
  | Bandwidth     | float    |             | 带宽                         |
  
  

#### 10.`task` - 任务表

- **用途**：管理任务信息（当前仅有 “空闲” 任务）。

- 字段说明：

  | 字段名            | 类型        | 约束                        | 描述                 |
  | ----------------- | ----------- | --------------------------- | -------------------- |
  | `TaskNo`          | int         | PRIMARY KEY, AUTO_INCREMENT | 任务编号             |
  | `name`            | varchar(30) |                             | 任务名称             |
  | `completion`      | float       |                             | 任务完成度（0–100%） |
  | `TypeID`          | int         | 外键                        | 关联任务类型表       |
  | `CNo`             | int         | FOREIGN KEY → `cluster.CNo` | 所属集群编号         |
  | **`assigned_at`** | datetime    | DEFAULT CURRENT_TIMESTAMP   | 分配时间             |

- 数据示例

  ```sql
  INSERT INTO `task` VALUES (0,'空闲'); -- 固定初始任务 
  ```



#### 11. `region` - 区域表

- **用途**：存储任务相关的地理区域，支持 GeoJSON 格式描述空间区域。
- 字段说明：

| 字段名       | 类型        | 约束                        | 描述                     |
| ------------ | ----------- | --------------------------- | ------------------------ |
| `RegionID`   | int         | PRIMARY KEY, AUTO_INCREMENT | 区域编号                 |
| `name`       | varchar(50) |                             | 区域名称（可选）         |
| `geojson`    | JSON        |                             | 区域的 GeoJSON 描述      |
| `created_at` | datetime    | DEFAULT CURRENT_TIMESTAMP   | 区域创建时间（自动记录） |



------

#### 12. `region_task` - 区域任务联合表

- **用途**：实现任务与区域的多对多映射。
- 字段说明：

| 字段名     | 类型 | 约束                                | 描述     |
| ---------- | ---- | ----------------------------------- | -------- |
| `RegionID` | int  | PRIMARY KEY, FOREIGN KEY → `region` | 区域编号 |
| `TaskNo`   | int  | PRIMARY KEY, FOREIGN KEY → `task`   | 任务编号 |

- 联合主键：`(RegionID, TaskNo)`，防止重复绑定。
- 数据示例：

```
INSERT INTO `region_task` VALUES (1, 2); -- 将区域1与任务2关联
```

#### 13.`tasktype` - 任务类型表

- **用途**：定义任务的类型及说明。

| 字段名        | 类型        | 约束                        | 描述     |
| ------------- | ----------- | --------------------------- | -------- |
| `TypeID`      | int         | PRIMARY KEY, AUTO_INCREMENT | 类型编号 |
| `name`        | varchar(30) |                             | 类型名称 |
| `description` | text        |                             | 类型说明 |

#### 14.`slam_result` — SLAM 结果记录表

- **用途**：用于记录各设备在执行任务中生成的 SLAM（Simultaneous Localization and Mapping）结果文件，方便后续查询、验证与地图还原。

------

- 字段说明


| 字段名        | 类型         | 约束                        | 描述                               |
| ------------- | ------------ | --------------------------- | ---------------------------------- |
| `SlamID`      | int          | PRIMARY KEY, AUTO_INCREMENT | 唯一编号                           |
| `TaskNo`      | int          | FOREIGN KEY                 | 关联任务编号（关联 `task.TaskNo`） |
| `DNo`         | int          | FOREIGN KEY                 | 关联设备编号（关联 `device.DNo`）  |
| `file_path`   | varchar(255) |                             | SLAM 结果文件的存储路径            |
| `finished_at` | datetime     | DEFAULT CURRENT_TIMESTAMP   | 完成时间（记录时间）               |
| `AreaID`      | int          | FOREIGN KEY                 | 区域编号（关联 `area.AreaID`）     |

#### 15.Identification 识别结果记录表

- **用途**：用于记录各设备在执行任务中识别得到的结果，方便后续查询、验证与地图还原。

------

字段说明

| 字段名         | 类型         | 约束                        | 描述                               |
| -------------- | ------------ | --------------------------- | ---------------------------------- |
| `Identity_ID`  | int          | PRIMARY KEY, AUTO_INCREMENT | 唯一编号                           |
| `TaskNo`       | int          | FOREIGN KEY                 | 关联任务编号（关联 `task.TaskNo`） |
| `DNo`          | int          | FOREIGN KEY                 | 关联设备编号（关联 `device.DNo`）  |
| `TargetName`   | varchar(255) |                             | 识别目标名称                       |
| `finished_at`  | datetime     | DEFAULT CURRENT_TIMESTAMP   | 完成时间（记录时间）               |
| `X_coordinate` | float        |                             | X 坐标                             |
| `Y_coordinate` | float        |                             | Y 坐标                             |

#### 16. `task_status` - 任务实时状态记录表

- **用途**：记录任务的状态变更历史与实时状态，便于追踪任务执行过程。

#### 字段说明：

| 字段名       | 类型        | 约束                                  | 描述                                          |
| ------------ | ----------- | ------------------------------------- | --------------------------------------------- |
| `RecordID`   | int         | PRIMARY KEY, AUTO_INCREMENT           | 唯一记录编号                                  |
| `TaskNo`     | int         | FOREIGN KEY REFERENCES `task(TaskNo)` | 关联任务编号                                  |
| `DNo`        | int         | FOREIGN KEY REFERENCES `(CNo)`        | 执行任务的集群编号                            |
| `status`     | varchar(30) |                                       | 当前任务状态（如 `PENDING`, `ASSIGNED`, etc） |
| `updated_at` | datetime    | DEFAULT CURRENT_TIMESTAMP             | 状态更新时间戳                                |
| `note`       | text        |                                       | 状态变更说明或附加信息（可选）                |

### 三、表关系图

![image-20250601163018706](database.assets/image-20250601163018706.png)

### 四、关键约束说明

1. 外键关联：
   - `cluster`表通过`TeamNo`关联`team`表，通过`TaskNo`关联`task`表。
   - `device`表通过多个外键关联设备分类、型号、角色、团队、集群等表。
2. 状态标识：
   - `device.status`使用`tinyint`类型，`1`表示在线，`-1`表示离线。
3. 任务：
   - 一个集群对应多个任务，一个任务对应多个区域

