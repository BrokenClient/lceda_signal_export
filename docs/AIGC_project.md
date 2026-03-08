# 导出信号连接插件技术方案

## 1. 项目目标

开发一个运行于嘉立创EDA / EasyEDA 专业版的原理图扩展插件，面向“多器件信号梳理”和“接口关系核对”场景，完成以下目标：

1. 用户在原理图中选中多个器件后，插件自动分析这些器件引脚所在网络。
2. 导出这些器件之间的有效连接关系，结果以 `DeviceName:PinName [PinNumber]` 的形式展示。
3. 支持两种导出样式：列表样式和表格样式。
4. 允许用户在结果面板中忽略指定网络，例如 `GND`、`VCC`、`3V3`。

当前目标已经从早期的“连接关系 + 上下拉识别”收敛为“选中器件后快速导出连接关系，并在结果面板中做样式切换和网络过滤”。

## 2. 当前需求同步

根据最新的 `docs/project.md`，需求已经明确为以下形式：

### 2.1 基础导出

用户选中多个器件后，导出同一网络上的连接关系。

导出结果的基础格式为：

```md
<IO1>
- A.DeviceName:PA6 [pin_id]
- B.DeviceName:led_io [pin_id]
```

当前代码中对应为：

- 网络标题：`<NET_NAME>`
- 成员项：`DeviceName:PinName [PinNumber]`
- `DeviceName` 取自 `JLCEDA_PRO` 网表中的 `props.DeviceName`

### 2.2 导出样式

项目文档新增了两种输出样式：

#### 列表样式

```md
<IO1>
- A.DeviceName:PA6 [pin_id]
- B.DeviceName:led_io [pin_id]
```

#### 表格样式

```md
| id  | net | A.DeviceName | B.DeviceName |
| --- | --- | ------------ | ------------ |
| 0   | IO1 | PA6          | led_io       |
```

因此，当前实现需要提供两种格式化能力，而不是只输出单一列表格式。

## 3. 技术路线

### 3.1 数据来源

当前实现统一只使用 `JLCEDA_PRO` 网表，不再使用 `PADS` 网表。

原因：

- `JLCEDA_PRO` 网表为 JSON 结构，解析更稳定。
- 同一份网表里同时包含：
  - `Designator`
  - `DeviceName`
  - `pinInfoMap[number].net`
- 这样可以一次性完成：
  - `Designator + PinNumber -> NetName`
  - `Designator -> DeviceName`

### 3.2 运行时 API

当前实现依赖的核心 API 为：

- `eda.sch_SelectControl.refactorGetAllSelectedPrimitives()`
- `eda.sch_SelectControl.getAllSelectedPrimitives()`
- `eda.sch_PrimitiveComponent.get(primitiveId)`
- `eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(primitiveId)`
- `eda.sch_ManufactureData.getNetlistFile(fileName, ESYS_NetlistType.JLCEDA_PRO)`
- `eda.sys_I18n.getCurrentLanguage()`
- `eda.sys_IFrame.openIFrame(languageResolvedPage, ...)`

由于运行时对象与类型定义存在差异，代码中已经通过适配层兼容了：

- getter 方法访问
- 裸字段访问

## 4. 当前代码架构

### 4.1 模块划分

- `src/core/selection.ts`：读取选择集、器件、引脚
- `src/core/eda-access.ts`：兼容运行时对象字段/方法差异
- `src/core/netlist-loader.ts`：导出并读取 `JLCEDA_PRO` 网表文本
- `src/core/netlist-parser.ts`：解析 JSON 网表，建立 `pin -> net` 和 `designator -> DeviceName` 映射
- `src/core/relation-builder.ts`：构建连接分组
- `src/core/formatter.ts`：格式化为列表样式和表格样式
- `src/core/result-view.ts`：把结构化结果写入本地存储，并根据立创语言加载中文或英文 iframe
- `iframe/index.html`：中文结果/配置面板
- `iframe/index.en.html`：英文结果/配置面板

### 4.2 结构化中间模型

当前核心模型是：

```ts
type NetConnectionGroup = {
  netName: string
  members: ResolvedPinConnection[]
  attachments: NetAttachment[]
}

type ResolvedPinConnection = {
  designator: string
  componentName: string
  pinNumber: string
  pinName: string
  netName: string
}
```

在当前版本里：

- `componentName` 已经是最终展示名
- `attachments` 字段保留，但当前主流程不再强调上下拉识别

## 5. 结果展示设计

### 5.1 IFrame 面板

当前结果不再导出到本地文件，而是在 iframe 中展示，并根据立创系统语言自动加载中文或英文页面。

展示方式：

- `Signal Connections` 页：只显示结果文本框
- `Ignored Networks` 页：配置忽略网络和输出样式

### 5.2 结果页行为

结果页当前具备以下能力：

- 使用文本框展示结果
- 支持 `Ctrl+A` / `Cmd+A` 全选
- 支持 `Copy` 复制当前结果
- 支持列表 / 表格两种输出样式切换

### 5.3 配置页行为

配置页当前具备以下能力：

- 输入需要忽略的网络名
- 输入框上方展示用户指定的所有忽略网络
- 若该网络当前结果中存在，则徽标显示为绿色
- 若该网络当前结果中不存在，则徽标显示为黄色
- 支持 `Ctrl+S` / `Cmd+S` 保存配置
- 支持清空忽略网络
- 支持切换输出样式：`List` / `Table`

## 6. 输出格式设计

### 6.1 列表样式

由 `formatConnectionGroupsAsList()` 生成：

```md
<IO1>
- CH32V203C8T6:PA6 [29]
- PM254V-12-10P-H85:4 [4]
```

适合场景：

- 快速浏览网络成员
- 多器件网络关系核对
- 复制到 IM / Markdown 文档中

### 6.2 表格样式

由 `formatConnectionGroupsAsTable()` 生成：

```md
| id | net | CH32V203C8T6 | PM254V-12-10P-H85 |
| --- | --- | --- | --- |
| 0 | IO1 | PA6 [29] | 4 [4] |
```

适合场景：

- 对比多个器件在同一网络上的引脚对应关系
- 复制到文档后继续整理
- 生成接口矩阵视图

表格列规则：

- 固定前两列：`id`、`net`
- 后续列：按当前结果中的器件展示名顺序生成
- 同一器件在同一网络上若存在多个引脚，则以 ` / ` 拼接

## 7. 当前实现结论

当前实现已经与最新需求保持一致的部分：

- 只使用 `JLCEDA_PRO` 网表
- `DeviceName` 作为器件展示名
- 结果使用 iframe 展示
- 支持忽略网络
- 支持列表样式
- 支持表格样式

当前不再作为主目标的内容：

- `PADS` 网表解析
- 上下拉识别作为主输出能力
- 导出到本地文件作为主交互

## 8. 后续建议

若继续迭代，建议优先级如下：

1. 为表格样式增加“列顺序固定为用户选择顺序”支持。
2. 为重复 `DeviceName` 增加更稳妥的列名去重策略，例如 `U1.CH32V203C8T6`。
3. 增加结果搜索与网络过滤框。
4. 增加“复制当前样式结果”和“复制原始列表结果”的区分。
