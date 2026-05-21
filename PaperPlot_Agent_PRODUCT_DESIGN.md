# PaperPlot Agent 产品与技术设计草案

## 1. 产品定义

暂定名：`PaperPlot Agent`，也可以后续改成 `ReFigure`, `Data2Figure`, `PlotPilot` 或其他名字。

一句话定义：

> 一个本地运行的 AI 科研绘图过程求解器。用户提供原始数据和目标图，软件自动生成、运行、修正 R 绘图代码，最终输出可运行脚本和生成图。

这个项目不做“AI 版 RStudio”，也不做通用 AI 助手。它只解决一个明确问题：

> 我有数据，也有想模仿的论文图或目标图，帮我生成一份能跑通、能修改、能复用的 R 绘图流程。

## 2. 为什么要独立于 ai4publish

`ai4publish` 更像是论文写作、RStudio 工作流或发表辅助工具。这个新项目的核心不是写作，也不是替代 Posit Assistant，而是让 AI 自动操作本地 R 环境完成一个具体任务。

独立项目的好处：

1. 产品边界更清楚，不容易和官方 IDE assistant 混淆。
2. 技术架构更自由，可以做独立桌面软件，而不是被 RStudio addin 限制。
3. 未来可以作为独立 engine 被 `ai4publish` 调用。
4. 更适合单独做官网、demo、案例库和商业化。
5. 不需要一开始承担论文写作、文献管理、RStudio assistant 等泛化需求。

推荐关系：

```text
paperplot-agent-core
  ├── standalone desktop app
  ├── future ai4publish integration
  ├── future RStudio addin
  ├── future CLI
  └── future cloud version
```

## 3. 参考 multiAI 的技术栈

之前的 `multiAI` 项目可以作为跨平台桌面软件的技术参考。它的核心技术栈适合复用到这个项目里。

确认过的技术栈包括：

| 层级 | multiAI 采用的方案 | 新项目建议 |
|---|---|---|
| 桌面壳 | Electron | 继续使用 Electron |
| 后端运行层 | Electron main process，也就是 Node runtime | 继续用 Electron main process 作为本地 Node backend |
| UI 层 | React renderer | 继续用 React |
| 类型系统 | TypeScript | 继续用 TypeScript |
| 构建工具 | electron-vite | 继续用 electron-vite |
| 打包工具 | electron-builder | 继续用 electron-builder |
| macOS 打包 | dmg, arm64 + x64 | 继续支持 Apple Silicon 和 Intel Mac |
| Windows 打包 | nsis, x64 | 继续支持 Windows x64 |
| 通信方式 | IPC + preload bridge | 继续用 IPC，避免 renderer 直接接触 Node 权限 |

需要注意：`multiAI` 不是一个独立 HTTP backend 架构。它更准确地说是：

> Electron desktop app + Electron main process as Node backend + React renderer + IPC/preload bridge

这个模式正适合新项目。新项目也不需要一开始起一个 Express/Fastify server，除非后续要暴露本地 API。

## 4. 产品形态

第一版推荐：

```text
本地独立桌面软件
macOS + Windows 优先
调用用户本地 R / Rscript
调用模型 API
本地生成图和代码
```

不推荐第一版做纯网页云端版，因为云端版需要维护：

1. R runtime
2. 大量 R 包和版本
3. 用户文件上传和清理
4. 沙盒执行
5. 任务队列
6. 并发和成本控制
7. 安全隔离
8. 数据隐私策略

这个产品的核心是执行 R 代码，所以第一版应该 local-first。

## 5. 核心工作流

用户提供两个输入：

1. 原始数据  
   例如 CSV、TSV、Excel、RDS，后续可以支持 Seurat object、DESeq2 result、enrichResult 导出表等。

2. 目标图  
   例如论文截图、自己之前做过但代码丢失的图、导师给的目标风格图。

系统目标：

```text
input data + target figure
  ↓
inspect data
  ↓
understand target figure
  ↓
generate candidate R script
  ↓
run R script locally
  ↓
capture error / warning / output figure
  ↓
repair code if needed
  ↓
repeat until success or max iterations
  ↓
export final R script + output figure + run log
```

核心产品承诺：

> 生成一份可运行、可修改、尽量接近目标图的 R 绘图流程。

不要承诺：

> 100% 复刻论文图。

## 6. aisdk 的角色

在这个项目里，模型负责“想”，aisdk 或类似的 agent runtime 负责“试”。

可以这样定义：

```text
LLM:
  - 理解目标图
  - 理解用户需求
  - 生成 R 代码假设
  - 根据错误信息修正代码

Local runtime / aisdk-like layer:
  - 读取用户文件
  - 调用本地 Rscript
  - 执行生成的 R 代码
  - 捕获 stdout / stderr / error
  - 检查输出图是否存在
  - 保存中间版本
  - 把错误反馈给模型
```

一句话：

> RStudio 是给人用的 R 操作环境。这个项目要做的是给 AI 用的本地 R 操作环境，并把最终代码和结果交给人。

## 7. 第一版 MVP 范围

第一版只做一个完整闭环：

```text
CSV/TSV/XLSX + 单张目标图
  ↓
生成 ggplot2 R 代码
  ↓
本地运行
  ↓
自动修错
  ↓
输出 plot.R + output.png/pdf + run log
```

第一批支持图类型：

| 优先级 | 图类型 | 推荐 R 包 |
|---:|---|---|
| 1 | scatter plot | ggplot2, ggrepel |
| 2 | boxplot / violin plot | ggplot2, ggpubr |
| 3 | volcano plot | ggplot2, ggrepel |
| 4 | barplot / stacked barplot | ggplot2 |
| 5 | enrichment dotplot | ggplot2 |
| 6 | heatmap | ComplexHeatmap 或 pheatmap |

第一版暂不做：

1. 多 panel figure 自动拆分
2. phylogenetic tree
3. circos plot
4. genome browser track
5. Illustrator 级别复刻
6. 云端运行
7. 自动安装所有 R 包
8. 完整 IDE 功能
9. R console
10. project explorer

## 8. 软件界面设计

主界面建议分为四个区。

### 8.1 输入区

功能：

1. 选择数据文件
2. 上传目标图
3. 选择输出格式
4. 输入自然语言要求

示例要求：

```text
Use ggplot2 if possible.
Make the output similar to the target figure.
Use my real data, not mock data.
Export both PNG and PDF.
Keep the code readable and easy to modify.
```

### 8.2 任务区

显示 agent 当前状态：

```text
1. Checking local R
2. Reading input data
3. Inspecting column names
4. Understanding target figure
5. Generating R code
6. Running R script
7. Fixing error
8. Exporting result
```

### 8.3 结果区

显示：

1. 目标图
2. 当前生成图
3. 最终生成图
4. 运行是否成功
5. warning 和 error 摘要

### 8.4 代码区

显示：

1. 最终 R 代码
2. 数据列解释
3. 修改提示
4. 保存按钮
5. 复制按钮
6. 导出到 Quarto 的按钮

## 9. 推荐目录结构

```text
paperplot-agent/
  package.json
  electron.vite.config.ts
  electron-builder.config.ts
  tsconfig.json
  tsconfig.node.json
  tsconfig.web.json

  src/
    main/
      index.ts
      ipc.ts
      appState.ts

      services/
        r/
          findR.ts
          rRunner.ts
          rPackageCheck.ts
          scriptSandbox.ts

        llm/
          providers.ts
          chatClient.ts
          visionClient.ts
          repairLoop.ts

        project/
          projectStore.ts
          artifactStore.ts
          jobRunner.ts

        security/
          pathGuard.ts
          commandGuard.ts

    preload/
      index.ts

    renderer/
      src/
        App.tsx
        components/
          InputPanel.tsx
          JobTimeline.tsx
          FigureCompare.tsx
          CodeViewer.tsx
          SettingsPanel.tsx
        hooks/
          useJob.ts
          useSettings.ts
        styles/

    shared/
      types.ts
      schemas.ts
      constants.ts

  templates/
    prompts/
      inspect-figure.md
      generate-r-code.md
      repair-r-code.md
      summarize-result.md

    r/
      ggplot-wrapper.R
      safe-runner.R

  examples/
    volcano/
      data.csv
      target.png
    boxplot/
      data.csv
      target.png

  docs/
    PRODUCT_DESIGN.md
    DEV_NOTES.md
    SECURITY.md
```

## 10. 主进程模块设计

### 10.1 R discovery

目标：

1. 找到本地 `Rscript`
2. 检查 R 版本
3. 检查必要包
4. 返回可执行状态

伪代码：

```ts
type RStatus = {
  ok: boolean
  rscriptPath?: string
  version?: string
  missingPackages: string[]
  error?: string
}
```

优先查找：

```text
macOS:
  /usr/local/bin/Rscript
  /opt/homebrew/bin/Rscript
  /Library/Frameworks/R.framework/Resources/bin/Rscript

Windows:
  Registry
  C:\Program Files\R\R-*\bin\Rscript.exe
  PATH

Linux:
  PATH
```

### 10.2 R runner

目标：

1. 把生成的 R 代码写到临时 job 目录
2. 调用本地 `Rscript`
3. 捕获 stdout 和 stderr
4. 设置 timeout
5. 检查输出图片是否存在

伪代码：

```ts
type RRunResult = {
  success: boolean
  exitCode: number | null
  stdout: string
  stderr: string
  outputFiles: string[]
  durationMs: number
}
```

### 10.3 LLM repair loop

目标：

1. 生成第一版 R 代码
2. 执行
3. 如果失败，把错误信息反馈给模型
4. 最多修正 3 到 5 轮
5. 成功后整理最终脚本

伪代码：

```ts
for (let i = 0; i < maxIterations; i++) {
  const code = await generateOrRepairCode(context)
  const result = await runR(code)

  if (result.success && hasExpectedOutput(result)) {
    return finalArtifact(code, result)
  }

  context.previousCode = code
  context.lastError = result.stderr
  context.lastStdout = result.stdout
}

return partialFailureReport(context)
```

### 10.4 Artifact store

每个任务保存到一个 job 目录：

```text
jobs/
  2026-05-20_abc123/
    input/
      data.csv
      target.png
    attempts/
      attempt-01.R
      attempt-01.log
      attempt-01.png
      attempt-02.R
      attempt-02.log
      attempt-02.png
    final/
      plot.R
      output.png
      output.pdf
      report.md
    job.json
```

这样方便 debug，也方便用户回看。

## 11. IPC API 设计

Renderer 不直接访问文件系统或 Node API。所有操作走 preload bridge + IPC。

示例 IPC：

```ts
// renderer -> main
app:select-data-file
app:select-target-image
app:start-job
app:cancel-job
app:get-job-status
app:open-output-folder
app:save-final-script
settings:get
settings:set

// main -> renderer
job:status
job:log
job:attempt
job:finished
job:failed
```

共享类型：

```ts
type StartJobRequest = {
  dataFilePath: string
  targetImagePath: string
  userInstruction: string
  outputFormat: "png" | "pdf" | "both"
  preferredPackage: "ggplot2" | "auto"
  maxIterations: number
}

type JobStatus =
  | "queued"
  | "checking_r"
  | "reading_data"
  | "generating_code"
  | "running_code"
  | "repairing_code"
  | "finished"
  | "failed"
  | "cancelled"
```

## 12. Prompt 设计

### 12.1 inspect-figure.md

目的：让模型先描述目标图，不直接写代码。

输出必须结构化：

```json
{
  "plot_type": "volcano_plot",
  "visual_elements": ["points", "threshold lines", "gene labels"],
  "x_axis": "log2 fold change",
  "y_axis": "-log10 adjusted p-value",
  "facets": false,
  "legend": true,
  "likely_r_packages": ["ggplot2", "ggrepel"]
}
```

### 12.2 generate-r-code.md

目的：根据数据摘要和图像描述生成 R 代码。

要求：

1. 使用用户真实数据文件路径
2. 不使用 mock data
3. 代码必须自包含
4. 输出图片到指定路径
5. 优先使用 tidyverse / ggplot2
6. 保持代码可读
7. 不自动安装包

### 12.3 repair-r-code.md

目的：根据 R 报错修复代码。

输入：

1. 上一版代码
2. stdout
3. stderr
4. 数据列名和类型
5. 目标图描述

要求：

1. 只修复必要问题
2. 不改变输入文件路径
3. 不删除输出逻辑
4. 保持最终脚本可运行

## 13. 安全边界

这个项目会执行 AI 生成的 R 代码，所以必须设置边界。

第一版至少要做：

1. 所有任务在独立 job 目录运行
2. 禁止自动执行 shell 命令
3. R 代码只允许读用户选择的数据文件和 job 目录
4. 默认不允许删除用户文件
5. 默认不允许联网
6. 所有生成代码在执行前保存
7. 用户可以查看每一轮代码
8. 提供 stop/cancel
9. 设置 timeout
10. 设置最大输出文件大小

更严格的版本可以做：

1. 使用容器或 sandbox
2. 使用 R wrapper 限制工作目录
3. 扫描危险函数，例如 `unlink`, `system`, `shell`, `file.remove`
4. 提供 safe mode 和 advanced mode

第一版不需要做到完美 sandbox，但必须清楚告诉用户：

> 本软件会在本地运行 AI 生成的 R 代码。请只处理可信数据，并在运行前检查代码。

## 14. 跨平台注意事项

### 14.1 Windows

重点处理：

1. 空格路径
2. 中文路径
3. OneDrive 路径
4. `\` 和 `/`
5. Rscript 路径发现
6. 文件权限
7. 杀毒软件拦截
8. 长路径限制

### 14.2 macOS

重点处理：

1. Apple Silicon 和 Intel
2. Gatekeeper
3. app sandbox 权限
4. `/opt/homebrew` 和 `/usr/local`
5. R framework 路径
6. 图片设备，例如 cairo/png/pdf

### 14.3 Linux

第一版可以不重点优化。只保证开发者可运行即可。

## 15. 打包策略

沿用 `multiAI` 的思路：

```json
{
  "scripts": {
    "dev": "electron-vite dev",
    "typecheck": "tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json",
    "build": "electron-vite build",
    "validate": "npm run typecheck && npm run build",
    "build:mac": "npm run build && electron-builder --mac",
    "build:win": "npm run build && electron-builder --win",
    "build:all": "npm run build && electron-builder --mac --win"
  }
}
```

打包目标：

```text
macOS:
  dmg
  arm64
  x64

Windows:
  nsis
  x64
```

## 16. 第一周开发计划

### Day 1: 项目骨架

1. 用 Electron + React + TypeScript + electron-vite 建项目
2. 建立 main/preload/renderer/shared 结构
3. 跑通 dev 和 build
4. 加入基本窗口和设置页

### Day 2: R discovery

1. 实现 `findR.ts`
2. 检查 `Rscript --version`
3. 检查 R 包是否存在
4. UI 显示 R 状态

### Day 3: R runner

1. 实现 job 目录
2. 写入临时 R 脚本
3. 调用 `Rscript`
4. 捕获 stdout/stderr
5. 输出测试图片

### Day 4: 文件输入和 artifact store

1. 选择数据文件
2. 选择目标图
3. 保存到 job input
4. 显示 job timeline
5. 打开输出目录

### Day 5: LLM code generation

1. 接入一个模型 provider
2. 输入数据摘要和目标图
3. 生成第一版 R 代码
4. 保存 attempt-01.R
5. 本地运行

### Day 6: repair loop

1. 报错后自动反馈给模型
2. 最多修复 3 轮
3. 成功后保存 final/plot.R 和 output.png
4. UI 展示最终代码

### Day 7: MVP case

1. 做一个 volcano plot 示例
2. 做一个 boxplot 示例
3. 写 README
4. 录一个短 demo
5. 打包 macOS 版本测试

## 17. 第一版验收标准

MVP 成功的标准不是“图像完全一致”，而是：

1. 用户能打开软件
2. 软件能找到本地 R
3. 用户能选择数据文件和目标图
4. 软件能生成 R 代码
5. 软件能本地运行 R 代码
6. 报错时能至少修正一次
7. 成功时能输出图片和 R 脚本
8. 用户能打开输出目录
9. 代码可读、可修改
10. 至少 2 个示例可以稳定跑通

## 18. 后续扩展

后续可以扩展：

1. RStudio addin
2. ai4publish plugin
3. Quarto report export
4. visual comparison score
5. multi-panel figure support
6. user data schema detection
7. model provider switch
8. local model support
9. cloud execution version
10. team / lab shared template library

## 19. 当前最推荐的起步方式

不要先做完整 UI。

先写最小 engine：

```text
given:
  data.csv
  target.png
  instruction.txt

do:
  call model
  generate plot.R
  run Rscript plot.R
  if error, repair
  save final output
```

等 CLI 跑通后，再接 Electron UI。

推荐第一个本地命令：

```bash
npm run dev
```

推荐第一个测试案例：

```text
examples/volcano/data.csv
examples/volcano/target.png
```

第一个目标：

> 让软件在本地自动生成一个能跑通的 volcano plot R 脚本。
