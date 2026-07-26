# 开发规范

## 包管理器

**必须使用 pnpm**，禁止使用 npm 或 yarn（`preinstall` 脚本会阻止）。

```bash
pnpm install                 # 安装所有依赖（postinstall 自动执行 weapp-tw patch）
pnpm add <package>           # 安装生产依赖
pnpm add -D <package>        # 安装开发依赖
pnpm remove <package>        # 移除依赖
```

## 开发 & 构建命令

```bash
pnpm dev                     # 同时启动 H5 前端 (port 5000) + NestJS 后端 (port 3000)
pnpm dev:web                 # 仅 H5 前端
pnpm dev:weapp               # 仅微信小程序（watch 模式）
pnpm dev:server              # 仅后端
pnpm build                   # lint + tsc + 构建全部（web + weapp + tt + server）
pnpm build:web               # 构建 H5 → dist-web
pnpm build:weapp             # 构建小程序 → dist
pnpm build:server            # 构建后端
pnpm new                     # 交互式创建页面/组件（Taro 脚手架）
pnpm kill:all                # 清理残留的 dev 进程
pnpm validate                # 在提交前运行：lint:build（--max-warnings=0 --quiet）+ tsc --noEmit --skipLibCheck
```

## 项目结构速览

- 前端在 `src/`：Taro 4 + React 18 + Tailwind CSS 4 + Zustand 5
- 后端在 `server/`：NestJS 10 + Drizzle ORM + Zod 4 + PostgreSQL
- 路径别名 `@/*` → 前端 `src/*`，后端 `server/src/*`
- 输出目录：weapp → `dist/`，tt → `dist-tt/`，h5 → `dist-web/`

## 网络请求 (Critical)

- **禁止**使用 `Taro.request`/`Taro.uploadFile`/`Taro.downloadFile` — 必须用 `Network.request`/`uploadFile`/`downloadFile`（ESLint enforce）
- **禁止**硬编码域名或 `localhost`，始终用相对路径 `/api/xxx`；Network 自动拼接 `PROJECT_DOMAIN` 全局常量
- **禁止**在 `src/` 下使用 `process.env`（ESLint enforce）；`PROJECT_DOMAIN` 已在构建时注入为全局常量
- 禁止自行定义 Network 类（ESLint enforce）
- NestJS 后端已设 `app.setGlobalPrefix('api')`，Controller 路由中**禁止**再写 `/api/` 前缀
- POST 请求所有成功响应统一返回 HTTP 200（由全局 `HttpStatusInterceptor` 处理）
- 后端响应包裹为 `{ code, data, message }` 信封格式；前端取值注意**双层 data**：`res.data` 是 HTTP body，`res.data.data` 才是业务数据

## 组件库 (Critical)

**UI 组件**（50 个）位于 `@/components/ui/*`，所有通用 UI（Button/Input/Card/Dialog/Tabs/Modal 等）**必须**优先从该目录导入：

```typescript
// ✅ 正确
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
```

`ls src/components/ui` 可查看全部可用组件。缺失时先补齐到 `src/components/ui/`，再在页面引用；**禁止**在业务代码里手搓通用组件。

**ESLint 会阻止**页面级 `.tsx` 文件从 `@tarojs/components` 直接导入：Button、Input、Textarea、Switch、Label、Slider、Progress。

## 图标 (lucide-react-taro)

- **禁止**使用 `lucide-react`，必须用 `lucide-react-taro`（ESLint enforce：no `currentColor`）
- 小程序端图标实际渲染为 `<Image data:image/svg+xml>`，所以 `className` 的 `text-*`/`w-*`/`h-*` **不会**影响图标内部 stroke/fill/尺寸；设置颜色用 `color` prop，尺寸用 `size` prop
- 查找图标：`npx taro-lucide-find --list`
- 生成 TabBar PNG：`npx taro-lucide-tabbar House Settings -c "#999" -a "#1890ff" -o ./src/assets/tabbar`

## 样式

- Tailwind CSS 4 + weapp-tailwindcss；Tailwind 能表达的样式不允许退回 `style` 或 `.css`
- 禁止 `w-[340px]`、`text-[14px]` 等带 `px` 的 Tailwind 任意值；禁止 `style={{ width: '200px' }}`
- 颜色、间距、圆角等常规样式必须收敛在 Tailwind 类名

## 跨端兼容性 (Critical — 极易踩坑)

| 规则 | 做法 |
|---|---|
| 垂直排列的 `Text` | 加 `block` 类，否则 H5 白屏 |
| `Input`/`Textarea` 样式 | `View` 包裹，样式放 `View` 上（H5 端它们为 inline） |
| Input + Button flex 布局 | flex 放外层 `View`，Input 用 `width: 100%` |
| Fixed + Flex 布局 | 必须 inline `style={{ position: 'fixed', display: 'flex' }}`；Tailwind 的 `fixed` + `flex` 在 H5 失效 |
| 底部固定元素 | `bottom: 50`（避开 TabBar） |
| Camera / Map / Canvas / Video | 检测平台：`Taro.getEnv() === Taro.ENV_TYPE.WEAPP` + H5 降级；禁止 `useState`+`useEffect` 设平台变量 |
| 平台检测 | 直接 `const isWeapp = Taro.getEnv() === Taro.ENV_TYPE.WEAPP`，禁止 `useState`+`useEffect` |

## ESLint 强制规则 (失败则 `pnpm validate` 报错)

ESLint `no-restricted-syntax` 和 `no-restricted-properties` 会拦截以下问题（节省排错时间）：

- 使用 `Taro.request`/`uploadFile`/`downloadFile` → 改用 `Network`
- `src/` 下使用 `process.env` → 改用全局 `PROJECT_DOMAIN`
- Tailwind 颜色不透明度简写 `bg-primary/10` → WXSS 下 opacity 丢失，拆分写
- Tailwind `peer-*` / `group-*` / `has-*` / `:has()` → WXSS 不支持
- Tailwind 小数值类名 `w-0.5` / `space-y-1.5` → 用整数替代
- Tailwind `[&>*]` 模糊子元素选择器 → 改为 `[&>view]` 等明确标签
- CSS `@import url(https://...)` 远程导入 → WXSS 不支持
- `lucide-react-taro` 的 `color="currentColor"` → 小程序端不继承，用显式颜色

## 图片 / 视频

- 所有静态资源（图片、视频等）必须走 TOS 对象存储 URL，禁止打包到项目中
- 唯一例外：TabBar 图标放在 `src/assets/tabbar/`（微信小程序强制要求本地 PNG）
- 禁止占位符 URL、虚构路径、示例域名

## 后端开发

- 新建模块：`cd server && npx nest g resource modules/<name>`（生成完整 CRUD 样板）
- Drizzle ORM + PostgreSQL + Zod 校验
- HMR 端口占用时：`npx kill-port 3000`
