<!--
 * @author: BC
 * @date: 26/03/07
 * @lastEditTime: 26/03/09
 * @description:
 * @note:
 * @version: 0.1.0
-->

# 导出信号连接

# 基本

用户选中多个器件，可以导出 相同网络的连接情况，例如

器件A
```md
| id  | net | desc |
| --- | --- | ---- |
|     | IO1 | PA6  |
|     | IO2 | PA7  |
```

器件B
```md
| id  | net | desc   |
| --- | --- | ------ |
|     | IO1 | led_io |
|     | IO3 | out_io |
```

能够导出信息
```md
<IO1>
- A.DeviceName:PA6 [pin_id]
- B.DeviceName:led_io [pin_id]
```

# 导出样式

## 列表
<IO1>
- A.DeviceName:PA6 [pin_id]
- B.DeviceName:led_io [pin_id]

## 表格

| id  | net | A.DeviceName | B.DeviceName |
| --- | --- | ------------ | ------------ |
| 0   | IO1 | PA6          | led_io       |
