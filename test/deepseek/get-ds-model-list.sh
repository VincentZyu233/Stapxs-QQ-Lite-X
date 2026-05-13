#!/bin/bash
# chmod +x ./get-ds-model-list.sh
# export DEEPSEEK_API_KEY="你的实际Key"
# ./get-ds-model-list.sh

# 检查是否传入了环境变量
if [ -z "$DEEPSEEK_API_KEY" ]; then
    echo "错误: 请先设置环境变量 DEEPSEEK_API_KEY"
    echo "示例: export DEEPSEEK_API_KEY='your_key_here'"
    exit 1
fi

echo "正在从 DeepSeek 获取模型列表..."

# 调用 API
# -s 保持静默模式
# -H 传入鉴权头
curl -s https://api.deepseek.com/models \
  -H "Authorization: Bearer $DEEPSEEK_API_KEY" \
  -H "Content-Type: application/json" | \
  # 使用 python 的 json 模块来美化输出（如果系统没装 jq 的话）
  python3 -m json.tool || \
  # 如果没有 python3，就直接输出原始文本
  cat