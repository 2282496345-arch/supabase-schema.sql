# Maya Prompt Studio Ultimate

终极正式版 AI Prompt 管理网站。

## 特点

这是一个稳定、可直接部署到 Vercel 的静态 SaaS 风格应用：

- 无需 npm install
- 无需 npm run build
- 上传 GitHub 后 Vercel 直接部署
- 不会因为 Next.js 构建错误失败
- 可本地使用，也可配置 Supabase 云同步

## 功能

- Prompt 新增 / 编辑 / 删除
- 全文搜索
- 模型、文件夹、标签筛选
- 收藏、热门排行
- 版本历史
- 图片链接 / 本地图片关联
- CSV / JSON / Markdown 批量导入
- JSON / Markdown 导出备份
- AI 优化、英文翻译、改写增强
- 一键复制 Prompt
- 一键打开 ChatGPT / Claude / Gemini / Midjourney / Flux / 可灵 / 即梦 / 豆包
- Supabase 登录注册
- Supabase 云端同步

## 部署到 Vercel

1. 解压 zip
2. 上传解压后的文件到 GitHub 根目录
3. Vercel 导入 GitHub 仓库
4. Framework 选择 Other / Static
5. 不需要 Build Command
6. Output Directory 留空或填 `.`
7. Deploy

## Supabase 云同步

1. 打开 Supabase
2. 新建项目
3. SQL Editor 执行 `supabase-schema.sql`
4. 进入网站右侧「云端设置」
5. 填入 Supabase URL 和 Anon Key
6. 注册 / 登录
7. 点击同步到云端

## 重要

如果你只想快速得到在线网站，不配置 Supabase 也可以直接使用，数据会保存在浏览器本地。
