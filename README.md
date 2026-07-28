# Strength Lab

把仓库里的 4 份训练 Excel 重构成无需后端、可直接部署到 GitHub Pages 的中文训练工具：

- Ripped Body 新手增肌：8 周、4 天分化、达标后线性加重
- TSA Beginner Approach：9 周基础周期 + 4 周可选比赛峰值、RPE/e1RM 负荷换算
- Starting Strength：5 个新手变体、1RM/5RM 估算、热身与线性进阶
- Jeff Seid Bodybuilding：6 周高容量分化、逐组训练容量记录

四份原始工作簿位于 [`reference/`](reference/)，总计约 1.94 MB，也可从网页底部直接下载。

## 本地预览

这是零依赖静态网页。可以直接打开 `index.html`，或在仓库目录运行：

```powershell
python -m http.server 8000
```

然后访问 `http://localhost:8000/`。

训练参数和日志保存在浏览器 `localStorage` 中，不会上传服务器。网页内可导出/恢复 JSON 备份；使用“打印 / PDF”可导出当前周计划。

## GitHub Pages

仓库已包含 Pages 工作流。推送到 `main` 后，在仓库 **Settings → Pages** 将 Source 设为 **GitHub Actions**；工作流会发布仓库根目录。

项目地址：`https://csaizbc.github.io/Strength/`

## 算法映射

- Starting Strength 1RM：`weight / (1.0278 - 0.0278 × reps)`；5RM 使用同一系数回算。
- Starting Strength 热身：工作重量的 40% / 60% / 80%，向下取整；工作组按选择的重置百分比和每次加重量推进。
- Ripped Body：首周主项由 1RM 百分比计算并向下取整；完成全部次数后下周增加一个最小增量，否则保持。
- TSA：使用原表完整的 RPE × 次数百分比矩阵；轻重量与常规重量采用不同的装片取整步长。
- Jeff Seid：容量为实际次数 × 重量；网页按动作汇总本地记录。

原始 `.xlsx` 保留在仓库中，方便核对。

> 说明：原始表中有少量缺失公式、错误单元格引用和被误存为日期的次数区间。网页按原方法重建计算，并对这些明显模板问题做了统一修正；它不是逐单元格的 Excel 模拟器。
