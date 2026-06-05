# repo_q0102__411775fd Prompt Set

仓库：`repo_q0102__411775fd`
项目：预付卡余额迁移与挂失处理交互复核工作台，SolidJS + TypeScript + Vite。
设计原则：任务贴合当前代码，但实际改动保持轻量；代码类 prompt 默认不超过约 3 个文件；不把命令行执行作为模型必须完成项。

## Prompt 1

类别：代码理解与分析
难度：中等
目标文件：`src/stores/mainStore.ts`、`src/services/mockService.ts`、`src/fixtures/seedData.ts`
预期改动：不改代码，输出分析结论。

模型实际 prompt：

请阅读当前预付卡工作台的数据初始化和状态管理链路，重点看 `src/stores/mainStore.ts` 如何初始化本地数据、`src/services/mockService.ts` 如何读写 localStorage、`src/fixtures/seedData.ts` 如何提供 seed 数据。请输出一份简洁但具体的分析，说明预付卡账户从 seed 数据进入页面状态、被创建、更新、删除时分别经过哪些函数；同时指出这个链路中最容易导致测试或页面状态不一致的 2 到 3 个风险点。不要修改代码。

## Prompt 2

类别：Bug 修复 / 调试
难度：中等
目标文件：`src/hooks/useFilteredData.ts`，必要时只补充一个页面调用点。
预期改动：修复过滤 hook 的返回类型和调用方式不一致问题，控制在 1 到 2 个文件。

模型实际 prompt：

当前 `src/hooks/useFilteredData.ts` 中多个过滤 hook 使用 `createMemo` 返回响应式 accessor，但函数签名写成了数组类型，页面侧也需要按照 accessor 使用。请修复这个类型与使用方式不一致的问题，让账户、挂失申请、迁移批次、异常事件的过滤结果在 SolidJS 中保持响应式且类型表达准确。请尽量只修改 hook 文件，只有发现某个页面调用确实不匹配时才改对应页面；不要扩大到 unrelated 组件。

## Prompt 3

类别：功能迭代
难度：中等
目标文件：`src/utils/export.ts`、`src/components/ImportPreviewTable.tsx`
预期改动：增强导入预览对空字段和未映射字段的提示，控制在 2 个文件。

模型实际 prompt：

导入预览表目前能展示 CSV/JSON 解析结果，但字段映射为空时用户只能看到“请选择”。请在 `src/components/ImportPreviewTable.tsx` 中增强交互提示：当存在源字段尚未映射目标字段时，确认按钮应保持不可用，并在表格上方显示简短提示；同时在 `src/utils/export.ts` 的 CSV 解析结果中保留空字段，避免空值列被误判为缺失列。请保持现有 UI 风格，不要引入新依赖，不要改动超过 2 个文件。

## Prompt 4

类别：代码重构
难度：中等
目标文件：`src/utils/ruleEngine.ts`
预期改动：抽取时间窗口判断逻辑，不改变现有业务结果。

模型实际 prompt：

`src/utils/ruleEngine.ts` 里重复出现“最近 30 天申请”和“最近 24 小时消费”的时间窗口判断。请在同一个文件内抽取一个小的辅助函数，让时间窗口判断更清晰，并保持 `calculateMigrationCheck` 的返回结构、文案含义和现有测试预期不变。不要拆新文件，不要重写整个规则引擎。

## Prompt 5

类别：测试
难度：中等
目标文件：`src/utils/export.ts`、`tests/validation.test.ts` 或新增一个小测试文件。
预期改动：补充 CSV 解析边界测试，最多 2 个文件。

模型实际 prompt：

请为 CSV 解析逻辑补充轻量测试，覆盖带引号的逗号、空字段、双引号转义这三类场景。优先复用 `src/utils/export.ts` 中现有的 `parseCsv` 公开函数，不要为了测试暴露过多内部实现。如果需要新增测试文件，请保持命名和现有 `tests/*.test.ts` 风格一致。不要修改业务页面。

## Prompt 6

类别：代码生成
难度：中等
目标文件：`src/utils/format.ts`、`src/components/SlaTimer.tsx`
预期改动：新增一个 SLA 展示格式辅助函数并接入组件，控制在 2 个文件。

模型实际 prompt：

当前 SLA 倒计时展示需要在“正常、预警、紧急”状态下保持一致的文案。请在 `src/utils/format.ts` 中新增一个小的格式化辅助函数，用于把剩余秒数和 SLA 状态转换成统一中文短文案；然后在 `src/components/SlaTimer.tsx` 中使用它。请保持现有视觉结构，只调整文案生成和少量调用代码，不要改动状态计算规则。

## Prompt 7

类别：功能迭代
难度：中等
目标文件：`src/pages/SnapshotManagementPage.tsx`、`src/utils/validation.ts`
预期改动：改善余额快照手工录入校验反馈，控制在 2 个文件。

模型实际 prompt：

余额快照管理页的手工录入表单需要更明确地提示“快照余额、快照时间、来源类型、负责人”这几个关键字段。请基于现有 `BalanceSnapshotSchema` 和页面表单状态，补充轻量校验反馈：提交前发现缺失或格式错误时，在页面内展示简短中文错误提示，并阻止创建无效快照。请不要引入表单库，不要改动 store 或 mockService。

