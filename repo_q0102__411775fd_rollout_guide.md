# repo_q0102__411775fd Rollout Guide

## 当前阶段

- 作业目录：`/Users/qiaotengteng/Desktop/work/privateProject24/repo_q0102__411775fd`
- 源仓库：`/Users/qiaotengteng/Desktop/work/private_repo/repo_q0102__411775fd`
- 源提交：`cda24fc`
- 当前为 prep-only：不启动 `model-1..model-5`，不占用 `2221..2225` 端口。
- `final_submission/Dockerfile` 和 `final_submission/repo.zip` 已在准备阶段生成；后续 prompt、评分、表格和 patch 汇总阶段不再改这两个文件，除非用户要求或提供飞书失败日志。

## 本地基线

- 依赖安装：`npm install --package-lock=false`
- 生产构建门槛：Vite build 通过。
- 单测：26 个测试通过。
- Lint：通过。
- 严格 `tsc` 仍暴露一批既有类型债务，所以上传 Dockerfile 使用 Vite 生产构建作为门槛，不把全量 TypeScript strict check 放入 Docker build。

## 模型映射

等用户明确要求起容器后再启动：

- `model-1` -> SSH `2221`
- `model-2` -> SSH `2222`
- `model-3` -> SSH `2223`
- `model-4` -> SSH `2224`，对应 `doubao-seed-2.0-code`
- `model-5` -> SSH `2225`

## 轮次收尾

每个 prompt 跑完五个模型后，按固定顺序处理：

1. 保存五个 rollout 的 patch 到 `rollout_artifacts/patches/`。
2. 保存有代码改动 rollout 的验证日志到 `rollout_artifacts/verify_logs/`。
3. 分析类无代码改动时，也生成内容为 `analysis-only, no code changes` 的占位 patch。
4. 全部保存后再 reset 五个环境。
5. 然后进入下一轮 prompt。

## Prompt 执行原则

- 默认 `7 prompts x 5 models = 35 rollouts`。
- 任务实际范围保持轻量，优先 1 到 3 个文件。
- prompt 正文不强制模型跑命令；如模型自查，只要求它说明自查思路或结果。
- 代码类任务优先围绕当前仓库已有页面、hook、工具函数和测试展开，不做大范围重构。

