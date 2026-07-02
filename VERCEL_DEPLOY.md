# Vercel 最稳部署方式

## GitHub 正确结构

仓库根目录必须直接看到：

```text
index.html
app.js
styles.css
README.md
supabase-schema.sql
```

不要上传外层文件夹。

## Vercel 设置

导入项目后：

- Framework Preset：Other
- Build Command：留空
- Output Directory：留空或 `.`
- Install Command：留空

然后点击 Deploy。

这个版本是纯静态网站，不需要构建，所以部署成功率最高。
