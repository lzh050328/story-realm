# 幕境 · Story Realm

AI 漫剧 Studio 的项目作品集。围绕一条 60 秒单集的生产线，展示从选题、市场、故事、分镜、资产到费用与出片的当前进度。

## 页面内容

- **六页工作台**：项目、市场、故事、分镜、资产、费用六个可逐门确认的界面。
- **目前的进度**：7 态状态机、9 个人工门、12 镜 / 60 秒、19 / 19 Java 测试、23 / 23 Python 测试、510 / 600 积分。
- **技术架构**：可拖拽旋转的四部件轨道，以及控制面、内容运行时、工作台、媒体网关四张说明卡。
- **设计系统**：亮场 / 暗场两套外观，Sora 字体，纸、墨、余烬红的单强调色系统。
- **本地运行**：控制面、工作台和回归测试的命令。

页面内截图来自本地运行的 AI 漫剧 Demo，生成内容使用 Mock provider。演示工程源码暂未公开，本仓库只包含作品集页面。

## 本地预览

直接打开 `index.html` 可以查看静态内容；需要测试完整交互时，建议启动一个本地静态服务器：

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

然后访问 `http://127.0.0.1:4173/`。

## 目录

```text
├─ index.html
├─ styles.css
├─ main.js
├─ assets/
│  ├─ screens/        工作台页面截图
│  ├─ fonts/          Sora 子集字体与 OFL 许可
│  ├─ mark.png
│  ├─ favicon.png
│  └─ og.png
├─ .nojekyll
└─ README.md
```

## 部署

本仓库计划作为 GitHub Pages 站点发布：

- 仓库：`https://github.com/lzh050328/story-realm`
- 公开地址：`https://lzh050328.github.io/story-realm/`
- 发布来源：`main` 分支根目录

## 字体与素材

- 英文与数字使用 `Sora`（SIL Open Font License 1.1），许可文件在 `assets/fonts/OFL.txt`。
- 页面截图为本项目本地运行工作台后的真实截图。
- 页面不调用真实外部模型，不包含密钥。
