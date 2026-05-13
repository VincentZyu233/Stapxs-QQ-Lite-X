搜完了，总结一下发现：
---
搜索结果总结
直接对口的 Skill / Prompt 项目
项目
PlexPt/awesome-chatgpt-prompts-zh (https://github.com/PlexPt/awesome-chatgpt-prompts-zh)
f/prompts.chat (https://github.com/f/prompts.chat)
lguz/humanize-writing-skill (https://github.com/lguz/humanize-writing-skill)
declare-lab/conv-emotion (https://github.com/declare-lab/conv-emotion)
haiker2011/awesome-nlp-sentiment-analysis (https://github.com/haiker2011/awesome-nlp-sentiment-analysis)
核心结论
*没有一个现成项目做"QQ 聊天 AI 分析"*，但 4 个功能的 Prompt 都可以从上述项目"借"：
功能	推荐参考
画像分析	awesome-chatgpt-prompts-zh 的「心理医生」「关系教练」role prompt + conv-emotion 的情绪分类体系
语气检查	humanize-writing-skill 的 3-pass 编辑法 和禁用词列表，改写成中文版
智能回复	prompts.chat 的 「Relationship Coach」+ 你自己定义的 5 种风格
人设记忆	自己设计数据结构，参考 declare-lab/dialogue-understanding 的对话特征抽取思路
---
建议的行动方案
把这些有价值的 Prompt 提炼出来，写入项目文档里，然后开始 Phase 1 代码实现。要不要我先把提炼出的关键 Prompt 写进 docs/20260429-聊天辅助.md 的附录里？