# Agent 提交规范

所有代码、文档和配置提交必须遵守以下规范。

## 提交信息格式

必须使用 Conventional Commits 风格，并且描述使用中文：

```text
<type>(<scope>): <中文描述>
```

其中 `scope` 可选；如果没有明确模块，可以省略。

## 允许的 Type

| Type | 用途 |
|------|------|
| `feat` | 新功能 |
| `fix` | 修复问题 |
| `docs` | 文档变更 |
| `style` | 代码格式调整，不影响逻辑 |
| `refactor` | 重构 |
| `perf` | 性能优化 |
| `test` | 测试相关 |
| `build` | 构建系统或依赖变更 |
| `ci` | CI/CD 配置变更 |
| `chore` | 其他维护性变更 |
| `revert` | 回滚提交 |

## 描述要求

- 必须使用中文，简明说明“做了什么”。
- 不得使用 `update`、`修改`、`fix bug` 等模糊描述。
- 描述末尾不加句号。
- 一个提交只处理一件事。
- 提交前检查 `git diff`，确认没有误改文件。
- 禁止提交 `.env`、密钥、令牌、`node_modules` 和构建产物。

## 示例

```text
fix: 修复图片上传失败的问题
feat(album): 新增相册排序功能
docs: 更新本地开发文档
refactor: 重构存储配置读取逻辑
chore: 将项目名称统一为 WmhPhoto
```

## 分支要求

- 不要直接向 `main` 提交代码。
- 新功能使用 `feat/<topic>`，问题修复使用 `fix/<topic>`，其他维护使用 `chore/<topic>`。
- 如果不需要 Pull Request，可以在功能分支提交后本地合并到 `main`，再推送并删除功能分支。
