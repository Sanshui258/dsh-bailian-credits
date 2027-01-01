# 阿里云百炼 Token Plan 个人版 · 权限绑定操作守则

**适用对象：** 给 `bailian-credits`（百炼额度）DSH 插件配置阿里云 AccessKey 的操作人  
**适用账号：** 已实名认证、已订阅 **Token Plan 个人版**（华北2·北京）的阿里云账号  
**目标：** 用最小权限创建一个只读 RAM 用户，并让插件可以查询：
- 当前周期剩余/已用 Credits
- 当前周期重置时间
- 今日 Tokens（官方 Token Plan 用量详情）
- 今日 Credits 消耗（估算）

**版本：** 2027-01-01 · SOP v1.0  
**配套策略文件：** 同目录的 `DSHBailianCreditsConsoleToken.json`

**推荐搭配：** 如果使用 DSH，可以在插件页启用官方 **Computer use（电脑操作）** 插件，让 DSH 助手按本守则协助操作 RAM 与百炼控制台页面。Computer use 不是本守则的依赖；阿里云登录和手机号 / 扫脸安全验证仍需本人完成。到显示或创建 **AccessKey Secret** 的步骤时请暂停自动化，由本人接手复制并直接填入 DSH 设置；不要把 Secret 贴进对话、文档或截图。授权完成后可按需关闭 Computer use。

---

## 0. 操作守则（先读）

1. **主账号只负责授权。** 不要把主账号 AccessKey 填进插件；插件使用下面的只读 RAM 用户。
2. **只给最小权限。** 不授予 `AdministratorAccess`、`AliyunTokenPlanFullAccess`、`AliyunBSSFullAccess`、`AliyunBailianFullAccess`。
3. **一人一用户、一人一插件。** 不要多人共用一个 AccessKey，也不要把 AccessKey 写进仓库、脚本、文档、群聊或截图。
4. **安全验证由主账号持有人完成。** 创建自定义策略、创建 AccessKey 时通常会出现手机号或扫脸验证。
5. **关闭控制台密码登录。** RAM 用户只需“使用永久 AccessKey 访问”；不需要登录密码。
6. **权限名称有歧义时停下来核对。** 页面权限要选 **`智能体-操作`**，不是 `组件管理_智能体-操作`。
7. **按第 6 节复核、按第 7 节撤销。** 人员离开或不再使用时，先撤销云端权限，再卸载插件。
8. **不要把 API Key 当 AccessKey。** `sk-sp-` 开头的 Token Plan 模型 Key 不能查询额度。

---

## 1. 权限清单

生效后，这个 RAM 用户必须有 **3 个 RAM 策略** 和 **2 个百炼控制台页面权限**。少一个都会导致额度或今日用量读取失败。

| 位置 | 必须授予 | 作用 | 缺少时常见现象 |
| --- | --- | --- | --- |
| RAM → 系统策略 | `AliyunTokenPlanReadOnlyAccess` | 只读 Token Plan；包含 `modelstudio:GetSubscriptionStats` | 读取额度失败；`NoPermission` |
| RAM → 系统策略 | `AliyunBSSReadOnlyAccess` | 费用中心只读；百炼“我的订阅”页面可见性所必需 | 百炼“我的订阅”页面为空 |
| RAM → **自定义策略** | 仅包含 `modelstudio:GenerateCLIAccessToken` | 换取百炼 CLI 控制台的临时令牌（个人版额度读取必需） | 插件报 `GenerateCLIAccessToken` / `NoPermission` |
| 百炼控制台 → 账号管理 → 页面权限 | `订阅套餐` | 查看 Token Plan 订阅/额度 | 控制台权益或额度接口无权限 |
| 百炼控制台 → 账号管理 → 页面权限 | `智能体-操作` | 调用百炼 CLI 控制台网关所需的控制台权限 | `BailianGateway.AuthorityPolicies.NoPermission` / “缺少百炼控制台页面权限：智能体-操作” |

### 不需要的权限

- 不需要主账号 AccessKey；不需要 `AdministratorAccess`
- 不需要 `AliyunTokenPlanFullAccess`、`AliyunBSSFullAccess`、`AliyunBailianFullAccess`
- 不需要 RAM 用户的登录密码/控制台密码
- 不需要 `sk-sp-` 模型 API Key（它是调用模型用的，不是权限凭据）

> 官方文档允许给 RAM 用户“管理员或订阅套餐”权限。本守则选择最小权限路线：只给 `订阅套餐` 和 `智能体-操作`，不选更宽的管理员权限。

---

## 2. 操作前检查

- [ ] 已用**阿里云主账号**登录控制台
- [ ] 主账号已完成实名认证，并已购买/生效 Token Plan 个人版
- [ ] 订阅地域为华北2（北京），且处于有效期内
- [ ] 主账号持有人可以在旁边完成手机号 / 扫脸安全验证
- [ ] 已确定唯一负责人和 RAM 用户名（建议 `dsh-bailian-credits`）

---

## 3. 绑定步骤

### 3.1 创建只读 RAM 用户

打开 <https://ram.console.aliyun.com/users> →「创建用户」：

| 字段 | 建议值 |
| --- | --- |
| 登录名称 | `dsh-bailian-credits`（也可以自定义，但后续保持一致） |
| 显示名称 | `DSH 百炼额度只读` |
| 访问方式 | 只勾选「使用永久 AccessKey 访问」，**不要**启用控制台登录密码 |
| 确认项 | 勾选「我确认必须创建 AccessKey」 |

提交后按提示完成安全验证。**先创建用户**；AccessKey 可以在第 3.5 步再创建。

### 3.2 绑定两个系统策略

进入该 RAM 用户详情 →「权限管理」→「新增授权」：

1. 搜索 **`AliyunTokenPlanReadOnlyAccess`**，勾选并加入。
2. 搜索 **`AliyunBSSReadOnlyAccess`**，勾选并加入。
3. 确认提交。

**成功标准：** 权限列表中可见这两个系统策略；提交页面显示“已执行 N / N 个权限策略绑定操作，其中 N 个成功，0 个失败”。

### 3.3 创建并绑定自定义策略

打开 <https://ram.console.aliyun.com/policies> →「创建权限策略」→「脚本编辑」。

把下面的 JSON 粘贴进去（也可以直接打开 `DSHBailianCreditsConsoleToken.json`）：

```json
{
  "Version": "1",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "modelstudio:GenerateCLIAccessToken"
      ],
      "Resource": "*"
    }
  ]
}
```

后续步骤：

1. 点击「确定」。
2. 策略名称填 **`DSHBailianCreditsConsoleToken`**（可自定义，但之后要一致）。
3. 备注可写：`Allow the DSH Bailian credits widget to mint a CLI console token`。
4. 再次确认；阿里云可能要求手机号/扫脸验证。
5. 回到 RAM 用户详情 →「权限管理」→「新增授权」→ 搜索 `DSHBailianCreditsConsoleToken` → 勾选 → 确认新增授权。

**为什么必须单独建策略：** `modelstudio:GenerateCLIAccessToken` 不在 `AliyunTokenPlanReadOnlyAccess` 或 `AliyunBSSReadOnlyAccess` 中。它用于换取百炼 CLI 控制台令牌，个人版 Credits 需要走这条链路；即使已经绑定前两个系统策略，少了这个 action 仍会报 `NoPermission`。

**成功标准：** 该 RAM 用户的权限列表中共有 3 个策略：两个系统策略 + `DSHBailianCreditsConsoleToken`。

### 3.4 在百炼控制台分配账号页面权限

用**主账号**打开：<https://bailian.console.aliyun.com/cn-beijing/settings/user-management>

1. 进入“账号管理”页面，点击「添加用户」。
2. 选择「RAM用户」类型，在下拉框中选择刚才创建的 `dsh-bailian-credits`。
3. 点击「确定」。显示名称/登录名称会自动带出。
4. 在用户列表里找到该用户，点击「权限管理」。
5. 若显示“暂未配置权限”，点「添加权限」；若已有权限，点「编辑」。
6. 选择业务空间「**默认业务空间**」，进入下一步。
7. 在「页面权限」中搜索/找到并勾选：
   - **`订阅套餐`**（通常在“其他”分类）
   - **`智能体-操作`**（在“应用”分类；不要勾选 `组件管理_智能体-操作`）
8. 点击确定/完成保存。
9. 重新打开该用户的「权限管理」，确认“权限详情”中包含这两项。

**成功标准：** 权限详情显示 `订阅套餐` 和 `智能体-操作`，没有“暂未配置权限”。

> 如果创建 RAM 用户时已顺手创建了 AccessKey，仍要继续完成上面的授权；现有 AccessKey 会自动继承该用户后续绑定的权限，不需要换 Key。

### 3.5 创建/交付 AccessKey

在 RAM 用户详情或“用户”列表中找到该用户 → 创建 AccessKey：

1. 确认只创建“使用永久 AccessKey 访问”的 AccessKey。
2. 按提示完成安全验证。
3. 只复制一次显示的 **AccessKey ID** 和 **AccessKey Secret**。
4. 尽快交给使用人，由本人在 DSH 的 **设置 → 百炼额度** 中填写并保存；不要在聊天、文档或工单里记录 Secret。

**交接规则：**

- 只交给实际使用人；不要转发给无关人员。
- 交接时只确认最后 4 位/创建日期用于资产登记，不要在共享文档中记录完整 Secret。
- AccessKey Secret 不写入脚本或 shell 历史；不要使用共享明文仓库。
- 如果 Secret 出现在聊天、截图、日志或群聊中：立刻删除该 AccessKey 并新建一个（权限会自动继承，只需在插件里更新）。

### 3.6 验收

由使用人打开 DSH 的 **设置 → 百炼额度**，填写 AccessKey ID / Secret 并保存：

- [ ] 页面显示 `AccessKey 已配置`
- [ ] 能看到 `剩余 Credits`、`总额度`、`已用`、`本周期重置`、`订阅结束`
- [ ] 点击「立即刷新」后更新时间变化
- [ ] 对话底部组件显示 `百炼 剩余/总额度`
- [ ] 点击它打开「百炼额度详情」，能看到今日 Tokens、今日 Credits 估算、下次重置日期

只有当设置页没有权限报错、并且能读到额度，才算绑定完成。**AccessKey 创建成功 ≠ 权限绑定成功。**

---

## 4. 固定资产登记（建议）

不要登记 Secret，只登记以下字段：

| 项目 | 填写 |
| --- | --- |
| 授权日期 | YYYY-MM-DD |
| 操作人 | （主账号持有人/管理员） |
| RAM 用户名 | `dsh-bailian-credits` |
| 显示名称 | `DSH 百炼额度只读` |
| 绑定的策略 | `AliyunTokenPlanReadOnlyAccess`、`AliyunBSSReadOnlyAccess`、`DSHBailianCreditsConsoleToken` |
| 百炼页面权限 | `订阅套餐`、`智能体-操作` |
| AccessKey ID 后 4 位 / 创建日期 | （不要记录完整 Secret） |
| 使用人 / 用途 | （例如：DSH 百炼额度插件） |
| 下次复核/轮换日期 | 建议不超过 90 天 |

---

## 5. 常见报错与处理

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `AccessKey 未配置` | ID/Secret 没填或没填全 | 在设置页同时填写并保存 |
| `AccessKey ID 或 Secret 无效` | Key 写错、已删除/停用、有多余空白 | 重新复制或新建 AccessKey；不要用 `sk-sp-` 模型 Key |
| `AccessKey 有效，但缺少查询所需的权限。 [NoPermission]: 需要为 RAM 用户授予 modelstudio:GenerateCLIAccessToken 权限……` | 自定义策略没创建、没绑定，或刚绑定尚未生效 | 完成 3.3；确认策略已绑定；等 1 分钟后点「立即刷新」 |
| `BailianGateway.AuthorityPolicies.NoPermission` + `缺少百炼控制台页面权限：智能体-操作` | 3.4 的页面权限没加对 | 重新完成 3.4；检查是否选成了 `组件管理_智能体-操作` |
| 百炼“我的订阅”页面为空 | 缺费用中心只读权限 | 绑定 `AliyunBSSReadOnlyAccess` |
| `接口调用成功，但没有返回 Token Plan 权益数据……` | 账号无有效订阅、地域不对，或授权不完整 | 确认个人版 Token Plan 有效、地域为华北2（北京）；核对 3.1–3.4 |
| 弹窗“今日用量统计暂不可用” | 百炼用量接口失败或缺“智能体-操作”权限 | 看设置页的错误；检查网络和 3.4；稍后点弹窗「刷新」 |
| 弹窗“今日 Credits 暂时无法估算” | 本周期 Tokens 查询失败、起始时间缺失或数据暂不完整 | 点「刷新」重试；检查权限和网络；今日 Tokens、本周期 Credits 仍可显示 |
| `无法连接阿里云接口` | 网络、代理或防火墙 | 确认能访问 `modelstudio.cn-beijing.aliyuncs.com` 和 `bailian-cs.console.aliyun.com` |
| `阿里云接口限流，请稍后再试` | 请求过多 | 稍后点「立即刷新」 |

**权限生效时间：** 绑定后如仍报旧错误，等约 1 分钟，点击设置页「立即刷新」或重新打开 DSH；仍未恢复则逐项核对策略和页面权限。

---

## 6. 定期复核与轮换

建议每 90 天复核一次，人员离开或怀疑泄露时立即做。

- [ ] 查看 RAM 用户仍只有 3 个策略，没有新增宽权限
- [ ] 查看百炼控制台页面权限仍为 `订阅套餐`、`智能体-操作`
- [ ] 确认 AccessKey 没有被多人使用、没有写入仓库/文档
- [ ] 轮换时：在同一个 RAM 用户下创建新 AccessKey（会自动继承现有权限）→ 在插件中填入新 Key → 刷新成功 → 删除旧 AccessKey
- [ ] 人员离开：删除 AccessKey、撤销策略、从百炼账号管理移除该 RAM 用户

---

## 7. 撤销（卸载/交接时）

按顺序执行：

1. **DSH 插件：** 设置 → 百炼额度 →「清除」AccessKey；在插件页移除「百炼额度」。
2. **RAM：** 删除/停用该用户的 AccessKey。
3. **RAM：** 解除该用户的 `AliyunTokenPlanReadOnlyAccess`、`AliyunBSSReadOnlyAccess`、`DSHBailianCreditsConsoleToken`；如该自定义策略不再被任何人使用，可删除它。
4. **RAM：** 如该用户不再使用，删除该 RAM 用户。
5. **百炼控制台：** 账号管理 → 删除该 RAM 用户（或移除其页面权限）。

> 只卸载插件或只点“清除 AccessKey”并不等于撤销云端授权；AccessKey 可能仍然有效。完成第 2–5 步才算真正撤销。

---

## 8. 参考

- [Token Plan 权限与使用规范](https://help.aliyun.com/zh/model-studio/token-plan-permissions-and-usage)
- [GetSubscriptionStats（获取订阅席位与额度统计）](https://help.aliyun.com/zh/model-studio/get-subscription-stats)
- [AliyunTokenPlanReadOnlyAccess](https://www.alibabacloud.com/help/en/ram/developer-reference/aliyuntokenplanreadonlyaccess)
- [bailian-cli issue #202：GenerateCLIAccessToken 所需权限](https://github.com/modelstudioai/cli/issues/202)
- [RAM 控制台](https://ram.console.aliyun.com/users)
- [百炼控制台账号管理](https://bailian.console.aliyun.com/cn-beijing/settings/user-management)

---

**守则一句话：** 创建一个只读 RAM 用户 → 两个系统策略 → 一条 `GenerateCLIAccessToken` 自定义策略 → 百炼账号管理里加两个页面权限 → 用它自己的 AccessKey；主账号不参与插件，Secret 不入库、不截图、不转发。
