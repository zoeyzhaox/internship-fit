// Interface copy only. Never translate user-entered content.
const messages={
  "AI 请求超过 320 KiB，请缩短岗位说明或清空不需要发送的经历描述。": {
    "en": "This AI request exceeds 320 KiB. Shorten the job description or clear experience bullets you do not need to send.",
    "zh": "AI 请求超过 320 KiB，请缩短岗位说明或清空不需要发送的经历描述。"
  },
  "请将发送的岗位名称缩短至 300 字符以内。": {
    "en": "Shorten the outgoing job title to 300 characters or fewer.",
    "zh": "请将发送的岗位名称缩短至 300 字符以内。"
  },
  "请将发送的岗位说明缩短至 30,000 字符以内。": {
    "en": "Shorten the outgoing job description to 30,000 characters or fewer.",
    "zh": "请将发送的岗位说明缩短至 30,000 字符以内。"
  },
  "经历": {
    "en": "Experience",
    "zh": "经历"
  },
  "请将经历标题缩短至 200 字符以内。": {
    "en": "Shorten the experience title to 200 characters or fewer.",
    "zh": "请将经历标题缩短至 200 字符以内。"
  },
  "请缩短或清空部分描述，合计最多 6,000 字符。": {
    "en": "Shorten or clear bullets for this experience to stay within 6,000 characters total.",
    "zh": "请缩短或清空部分描述，合计最多 6,000 字符。"
  },
  "教育经历应为列表。": {"en": "Education entries must be a list.", "zh": "教育经历应为列表。"},
  "教育经历条目格式无效。": {"en": "Invalid education entry.", "zh": "教育经历条目格式无效。"},
  "教育经历字段应为文字。": {"en": "Education fields must be text.", "zh": "教育经历字段应为文字。"},
  "简历栏目顺序无效。": {"en": "Invalid resume section order.", "zh": "简历栏目顺序无效。"},
  "简历草稿格式无效。": {"en": "Invalid resume draft.", "zh": "简历草稿格式无效。"},
  "简历草稿列表无效。": {"en": "Invalid resume drafts.", "zh": "简历草稿列表无效。"},
  "保存的简历版本无效。": {"en": "Invalid saved resume.", "zh": "保存的简历版本无效。"},
  "此简历样式版本暂不受支持。": {"en": "Unsupported resume style version.", "zh": "此简历样式版本暂不受支持。"},

  "历史草稿中所选描述与当前经历库不同，请先在经历库核实原文。": {"en":"The selected historical wording differs from your current experience library. Check the original facts there before requesting suggestions.","zh":"历史草稿中所选描述与当前经历库不同，请先在经历库核实原文。"},
  "来源历史格式无效。": {"en": "Invalid posting history or field data.", "zh": "来源历史格式无效。"},
  "来源返回重复或不一致的岗位标识。": {"en": "The board returned duplicate or inconsistent posting IDs.", "zh": "来源返回重复或不一致的岗位标识。"},
  "来源标识与已有岗位冲突，未修改工作区。": {"en": "A source ID conflicts with an existing posting. The workspace was not changed.", "zh": "来源标识与已有岗位冲突，未修改工作区。"},
  "请使用 Greenhouse 或全球 Lever 的招聘板网址或公司标识。": {"en": "Enter a Greenhouse or global Lever board URL or a company board ID.", "zh": "请使用 Greenhouse 或全球 Lever 的招聘板网址或公司标识。"},

  "AI 提示词过长。": {
    "en": "Enter a style preference of up to 4,000 characters.",
    "zh": "AI 提示词过长。"
  },
  "带数量的描述必须逐字保留原句。": {
    "en": "A suggestion changed a quantitative statement. Keep the full original line, including what each number counts.",
    "zh": "带数量的描述必须逐字保留原句。"
  },
  "建议加入了原句未出现的工具或领导职责。": {
    "en": "A suggestion added a tool or leadership responsibility absent from its cited line. The changes were rejected.",
    "zh": "建议加入了原句未出现的工具或领导职责。"
  },
  "每条建议都需要对应一行经历原文。": {
    "en": "Each proposed bullet must reference one distinct source line from that experience.",
    "zh": "每条建议都需要对应一行经历原文。"
  },
  "每个文本框保留一条描述。": {
    "en": "Keep each experience bullet on a single line.",
    "zh": "每个文本框保留一条描述。"
  },
  "岗位改写历史格式错误。": {
    "en": "The job-specific wording history is invalid.",
    "zh": "岗位改写历史格式错误。"
  },
  "已撤销一批改写": {
    "en": "Undid one batch",
    "zh": "已撤销一批改写"
  },
  "已接受的岗位改写": {
    "en": "Accepted wording for this job",
    "zh": "已接受的岗位改写"
  },
  "发送前可逐行检查和脱敏。": {
    "en": "Review and redact individual lines before sending.",
    "zh": "发送前可逐行检查和脱敏。"
  },
  "此处未配置 AI，仍可制作和保存简历。": {
    "en": "AI is unavailable here. You can still build and save resumes.",
    "zh": "此处未配置 AI，仍可制作和保存简历。"
  },
  "撤销最近一批改写": {
    "en": "Undo latest batch",
    "zh": "撤销最近一批改写"
  },
  "本岗位改写历史": {
    "en": "Wording history for this job",
    "zh": "本岗位改写历史"
  },
  "发送内容包括下方岗位、选中经历与偏好。联系方式字段不会附加，但正文可能含个人信息。请检查每行，删除或替换敏感文字。": {
    "en": "The job, experience lines and style preference below will go to the configured AI provider. Contact fields are excluded, but these texts may contain personal details. Edit or remove sensitive text before sending.",
    "zh": "发送内容包括下方岗位、选中经历与偏好。联系方式字段不会附加，但正文可能含个人信息。请检查每行，删除或替换敏感文字。"
  },
  "发送的描述": {
    "en": "Outgoing bullet",
    "zh": "发送的描述"
  },
  "遮盖常见联系方式与档案姓名": {
    "en": "Mask common contact details and profile name",
    "zh": "遮盖常见联系方式与档案姓名"
  },
  "遮盖后请再次检查姓名、地址与其他可识别信息。清空一行可将其排除。": {
    "en": "Check again for names, addresses and other identifying details after masking. Clear a bullet to exclude it.",
    "zh": "遮盖后请再次检查姓名、地址与其他可识别信息。清空一行可将其排除。"
  },
  "实际发送的 JSON": {
    "en": "Exact request JSON",
    "zh": "实际发送的 JSON"
  },
  "按行核对动作、对象、工具、职责和结果。系统可检查引用与部分改动，每条事实仍需你确认。只有勾选的句子会用于当前岗位。": {
    "en": "Check the action, object, tools, responsibility and outcome against each original line. Automated checks cover citations and certain changes. Select only the statements you can support for this job.",
    "zh": "按行核对动作、对象、工具、职责和结果。系统可检查引用与部分改动，每条事实仍需你确认。只有勾选的句子会用于当前岗位。"
  },
  "经历库原句": {
    "en": "Original experience line",
    "zh": "经历库原句"
  },
  "本次发送的依据": {
    "en": "Source text sent for this request",
    "zh": "本次发送的依据"
  },
  "建议表述": {
    "en": "Proposed wording",
    "zh": "建议表述"
  },
  "保留所发原句。": {
    "en": "Matches the line sent.",
    "zh": "保留所发原句。"
  },
  "表述已改动，请逐项核对事实。": {
    "en": "Wording changed. Check each claim against the source.",
    "zh": "表述已改动，请逐项核对事实。"
  },
  "我已核对这句话的事实与含义": {
    "en": "I checked the facts and meaning in this line",
    "zh": "我已核对这句话的事实与含义"
  },
  "应用到本岗位简历": {
    "en": "Apply to this job’s resume",
    "zh": "应用到本岗位简历"
  },
  "请重新选择岗位并审阅。": {
    "en": "Select the job and review the suggestions again.",
    "zh": "请重新选择岗位并审阅。"
  },
  "经历或所选描述已变更，请重新审阅。": {
    "en": "The experience or selected bullets changed. Review the current draft again.",
    "zh": "经历或所选描述已变更，请重新审阅。"
  },
  "已应用到本岗位简历，可在改写历史旁撤销。": {
    "en": "Applied to this resume. Undo is available beside its wording history.",
    "zh": "已应用到本岗位简历，可在改写历史旁撤销。"
  },
  "已撤销最近一批岗位改写。": {
    "en": "Undid the latest accepted wording for this job.",
    "zh": "已撤销最近一批岗位改写。"
  },
  "收到录用意向": {"en": "Offer received", "zh": "收到录用意向"},
  "未记录结果": {"en": "Outcome unrecorded", "zh": "未记录结果"},
  "已接受录用": {"en": "Offer accepted", "zh": "已接受录用"},
  "已谢绝录用": {"en": "Offer declined", "zh": "已谢绝录用"},
  "申请未获通过": {"en": "Rejected", "zh": "申请未获通过"},
  "主动撤回": {"en": "Withdrawn", "zh": "主动撤回"},
  "岗位已关闭": {"en": "Role closed", "zh": "岗位已关闭"},
  "申请日期无效，请输入有效的年月日。": {"en": "Enter a valid calendar date for the application.", "zh": "申请日期无效，请输入有效的年月日。"},
  "申请阶段或结果无效。": {"en": "The application stage or outcome is invalid.", "zh": "申请阶段或结果无效。"},
  "记录最终结果时，请将申请阶段设为已结束。": {"en": "Choose Closed as the stage when saving a final outcome.", "zh": "记录最终结果时，请将申请阶段设为已结束。"},
  "未填写": {"en": "Not recorded", "zh": "未填写"},
  "原始招聘链接": {"en": "Original posting", "zh": "原始招聘链接"},
  "按公司或岗位搜索": {"en": "Search by company or role", "zh": "按公司或岗位搜索"},
  "申请阶段": {"en": "Stage", "zh": "申请阶段"},
  "全部阶段": {"en": "All stages", "zh": "全部阶段"},
  "申请结果": {"en": "Outcome", "zh": "申请结果"},
  "全部结果": {"en": "All outcomes", "zh": "全部结果"},
  "待办时间": {"en": "Due dates", "zh": "待办时间"},
  "全部记录": {"en": "All records", "zh": "全部记录"},
  "七天内截止": {"en": "Closing in 7 days", "zh": "七天内截止"},
  "今天或之前需跟进": {"en": "Follow-up due", "zh": "今天或之前需跟进"},
  "已过截止日": {"en": "Past deadline", "zh": "已过截止日"},
  "排列顺序": {"en": "Sort by", "zh": "排列顺序"},
  "最近活动优先": {"en": "Latest activity first", "zh": "最近活动优先"},
  "最早截止优先": {"en": "Earliest deadline first", "zh": "最早截止优先"},
  "最早跟进优先": {"en": "Earliest follow-up first", "zh": "最早跟进优先"},
  "最近投递优先": {"en": "Most recently applied", "zh": "最近投递优先"},
  "还没有申请记录": {"en": "No applications yet", "zh": "还没有申请记录"},
  "收藏岗位后，可以在这里记录申请进度。": {"en": "Save a role to start tracking your application.", "zh": "收藏岗位后，可以在这里记录申请进度。"},
  "浏览岗位": {"en": "Browse jobs", "zh": "浏览岗位"},
  "没有符合条件的申请": {"en": "No applications match these filters", "zh": "没有符合条件的申请"},
  "清除申请筛选": {"en": "Clear filters", "zh": "清除申请筛选"},
  "符合条件的申请数": {"en": "Matching applications", "zh": "符合条件的申请数"},
  "申请阶段与结果": {"en": "Stage and outcome", "zh": "申请阶段与结果"},
  "申请截止日": {"en": "Deadline", "zh": "申请截止日"},
  "下一步": {"en": "Next action", "zh": "下一步"},
  "最近活动": {"en": "Last activity", "zh": "最近活动"},
  "申请详情": {"en": "Application details", "zh": "申请详情"},
  "查看记录": {"en": "View record", "zh": "查看记录"},
  "投递日期": {"en": "Date applied", "zh": "投递日期"},
  "下次跟进日期": {"en": "Follow-up date", "zh": "下次跟进日期"},
  "查看岗位详情": {"en": "View job details", "zh": "查看岗位详情"},
  "未记录原始链接": {"en": "No posting link recorded", "zh": "未记录原始链接"},
  "编辑申请记录": {"en": "Edit application", "zh": "编辑申请记录"},
  "选择最终结果后，阶段会设为已结束。结束原因未知时可留为未记录。": {"en": "Choosing a final outcome sets the stage to Closed. Leave the outcome unrecorded when the reason is unknown.", "zh": "选择最终结果后，阶段会设为已结束。结束原因未知时可留为未记录。"},
  "保存申请记录": {"en": "Save application", "zh": "保存申请记录"},
  "申请记录不存在。": {"en": "This application no longer exists.", "zh": "申请记录不存在。"},
  "申请记录已保存": {"en": "Application saved", "zh": "申请记录已保存"},
  "未能读取本机数据，已使用空白档案。原存储未被自动覆盖。": {
    "en": "We couldn't load your saved workspace. Your existing browser data has not been overwritten.",
    "zh": "没能读取上次保存的内容，已暂时打开空白资料。原来的数据没有被覆盖。"
  },
  "岗位工作台": {
    "en": "Find internships",
    "zh": "找实习"
  },
  "从合适的岗位开始": {
    "en": "Find a good place to start",
    "zh": "从适合你的岗位开始"
  },
  "我的经历": {
    "en": "My experience",
    "zh": "我的经历"
  },
  "让真实经历成为你的优势": {
    "en": "Make the most of what you've done",
    "zh": "把你的经历讲清楚"
  },
  "一页简历": {
    "en": "Resume builder",
    "zh": "制作简历"
  },
  "为这次机会选择重点": {
    "en": "Choose what matters for this role",
    "zh": "突出这份岗位看重的经历"
  },
  "申请记录": {
    "en": "Applications",
    "zh": "申请进度"
  },
  "每一步，都有记录": {
    "en": "Keep track of every application",
    "zh": "随时查看申请进展"
  },
  "定制工具": {
    "en": "Customize",
    "zh": "个性化设置"
  },
  "把工具改成适合你的样子": {
    "en": "Make this workspace your own",
    "zh": "按自己的习惯来设置"
  },
  "本机存储失败，请导出备份后再关闭页面。": {
    "en": "Couldn't save to this browser. Download a backup before closing the page.",
    "zh": "保存失败了，请先下载备份，再关闭页面。"
  },
  "工作区文件格式错误。": {
    "en": "This workspace file isn't valid.",
    "zh": "这个备份文件无法识别，请检查文件是否完整。"
  },
  "岗位 ID 重复。": {
    "en": "Some jobs have duplicate IDs.",
    "zh": "文件中有重复的岗位编号，请检查后重新导入。"
  },
  "未说明 / 待确认": {
    "en": "Not specified / needs checking",
    "zh": "未说明，待确认"
  },
  "是": {
    "en": "Yes",
    "zh": "是"
  },
  "否": {
    "en": "No",
    "zh": "否"
  },
  " · 实习申请工作台": {
    "en": " · Internship workspace",
    "zh": " · 实习申请助手"
  },
  "已启用本机保存": {
    "en": "Saved on this device",
    "zh": "已开启本机保存"
  },
  "仅当前会话": {
    "en": "Session only",
    "zh": "暂未开启自动保存"
  },
  "导出备份": {
    "en": "Download backup",
    "zh": "下载备份"
  },
  "主要导航": {
    "en": "Main navigation",
    "zh": "主导航"
  },
  "筛选、排序、模板，都由你决定。": {
    "en": "Choose your filters, priorities and resume style.",
    "zh": "筛选什么岗位、优先看什么，都由你决定。"
  },
  "v0.1 · 可自行部署": {
    "en": "v0.1 · Run your own copy",
    "zh": "v0.1 · 支持自行部署"
  },
  "本机工作区，无账户同步": {
    "en": "Stored on this device, not synced to an account",
    "zh": "资料保存在本机，不会跨设备同步"
  },
  "个人工作区 / ": {
    "en": "My workspace / ",
    "zh": "我的工作区 / "
  },
  "找到值得投入的机会": {
    "en": "Find your next opportunity",
    "zh": "找到适合你的实习"
  },
  "先核对资格，再看你的经历如何契合。排序分数只反映已知偏好。": {
    "en": "Check the requirements, then see how your experience fits. Scores reflect your preferences, not hiring odds.",
    "zh": "先看自己是否符合要求，再看哪些经历能派上用场。推荐分数仅供排序参考，不代表录取机会。"
  },
  "导入岗位": {
    "en": "Add a job",
    "zh": "添加岗位"
  },
  "填写我的档案": {
    "en": "Set up my profile",
    "zh": "填写我的资料"
  },
  "使用虚构档案体验": {
    "en": "Try a sample profile",
    "zh": "用示例资料试一试"
  },
  "从你的经历开始。": {
    "en": "Start with your experience.",
    "zh": "先让我们了解你。"
  },
  " 填写档案后，技能与偏好会参与排序。": {
    "en": " Add your profile to get more useful skill matches and rankings.",
    "zh": " 填写资料后，就能根据你的技能和偏好筛选岗位。"
  },
  "调整筛选与排序": {
    "en": "Filters & priorities",
    "zh": "筛选与排序设置"
  },
  " 条被你的筛选条件隐藏。 ": {
    "en": " jobs hidden by your filters. ",
    "zh": " 个岗位被当前筛选条件隐藏。"
  },
  "公司未填写": {
    "en": "Company not provided",
    "zh": "公司名称未填写"
  },
  "地点未说明": {
    "en": "Location not specified",
    "zh": "工作地点未说明"
  },
  "带薪": {
    "en": "Paid",
    "zh": "带薪"
  },
  "无薪": {
    "en": "Unpaid",
    "zh": "无薪"
  },
  "报酬待确认": {
    "en": "Pay not specified",
    "zh": "薪资待确认"
  },
  "虚构示例": {
    "en": "Fictional example",
    "zh": "虚构示例"
  },
  "已人工核对条件": {
    "en": "Requirements reviewed",
    "zh": "已核对岗位要求"
  },
  "条件待核对": {
    "en": "Requirements to review",
    "zh": "岗位要求待核对"
  },
  "存在硬性冲突": {
    "en": "Requirement conflict",
    "zh": "有条件不符合"
  },
  " 项待确认": {
    "en": " items to check",
    "zh": " 项需要确认"
  },
  "偏好排序 / 100": {
    "en": "Preference score / 100",
    "zh": "推荐分数 / 100"
  },
  "没有符合当前筛选的岗位": {
    "en": "No jobs match these filters",
    "zh": "暂时没有符合筛选条件的岗位"
  },
  "可以调整筛选，或导入新的招聘说明。": {
    "en": "Try changing your filters or adding another job description.",
    "zh": "可以放宽筛选条件，或者添加新的岗位。"
  },
  "<div class=\"empty\">选择一个岗位查看条件与依据。</div>": {
    "en": "<div class=\"empty\">Select a job to review its requirements and evidence.</div>",
    "zh": "<div class=\"empty\">选中一个岗位，就能查看要求和判断依据。</div>"
  },
  "当前可见岗位": {
    "en": "Jobs shown",
    "zh": "当前显示"
  },
  "需要确认条件": {
    "en": "Jobs needing review",
    "zh": "有条件待确认"
  },
  "已收藏 / 跟进": {
    "en": "Saved & tracked",
    "zh": "已收藏或跟进"
  },
  "搜索岗位": {
    "en": "Search jobs",
    "zh": "搜索岗位"
  },
  "搜索岗位、公司或技能": {
    "en": "Search roles, companies or skills",
    "zh": "搜索岗位名称、公司或技能"
  },
  "显示虚构示例": {
    "en": "Show sample jobs",
    "zh": "显示示例岗位"
  },
  "虚构案例不代表真实招聘；导入岗位后请核对原始招聘说明。": {
    "en": "Sample jobs are fictional. Always check the original posting before applying.",
    "zh": "示例岗位仅供体验，不是真实招聘。申请前请查看原始招聘页面。"
  },
  "学校用于教育经历与明确资格核对；不按学校声望或性别推断招聘偏好。这里的核对不保证面试、录取或工作授权。": {
    "en": "School information is used for education and explicit eligibility checks, not prestige rankings. Gender is not used. These checks don't determine hiring outcomes or work authorization.",
    "zh": "学校信息只用于填写教育经历和核对明确的申请要求，不按学校名气或性别打分。这里的结果不代表录取，也不能确定你是否具备工作许可。"
  },
  "教学案例": {
    "en": "Sample job",
    "zh": "示例岗位"
  },
  "岗位核对": {
    "en": "Job review",
    "zh": "岗位详情"
  },
  "先处理硬性冲突": {
    "en": "Review the conflict first",
    "zh": "先确认不符合的条件"
  },
  "逐项确认后决定": {
    "en": "Review before applying",
    "zh": "确认要求后再申请"
  },
  "已在申请记录": {
    "en": "Already saved",
    "zh": "已收藏"
  },
  "收藏岗位": {
    "en": "Save job",
    "zh": "收藏岗位"
  },
  "准备简历": {
    "en": "Prepare resume",
    "zh": "为这个岗位准备简历"
  },
  "核对 / 修改": {
    "en": "Review / edit",
    "zh": "核对或修改"
  },
  "已确认": {
    "en": "Confirmed",
    "zh": "已确认"
  },
  "冲突": {
    "en": "Conflict",
    "zh": "不符合"
  },
  "待确认": {
    "en": "Check needed",
    "zh": "待确认"
  },
  "待补充": {
    "en": "Add details",
    "zh": "待补充"
  },
  "记录的依据：": {
    "en": "Source wording: ",
    "zh": "原文依据："
  },
  "暂无": {
    "en": "None yet",
    "zh": "暂无"
  },
  "打开原始岗位 ↗": {
    "en": "View original posting ↗",
    "zh": "查看原始招聘页面 ↗"
  },
  "删除此岗位": {
    "en": "Delete job",
    "zh": "删除岗位"
  },
  "接口获取 / 检查时间：": {
    "en": "Last retrieved: ",
    "zh": "上次获取时间："
  },
  "。请在投递前打开原始页面确认。": {
    "en": ". Check the original page before applying.",
    "zh": "。申请前请再次确认岗位是否仍在招聘。"
  },
  "资格与条件": {
    "en": "Requirements checklist",
    "zh": "申请条件逐项核对"
  },
  "为什么排在这里？": {
    "en": "Why this ranking?",
    "zh": "为什么这样推荐？"
  },
  "技能命中：": {
    "en": "Matching skills: ",
    "zh": "相关技能："
  },
  "兴趣命中：": {
    "en": "Matching interests: ",
    "zh": "相关兴趣："
  },
  "权重：技能 ": {
    "en": "Weights — skills: ",
    "zh": "排序权重：技能 "
  },
  " · 兴趣 ": {
    "en": " · interests: ",
    "zh": " · 兴趣 "
  },
  " · 地点 ": {
    "en": " · location: ",
    "zh": " · 地点 "
  },
  "。没有输入或数据的维度不计分；分数不是录取概率。": {
    "en": ". Missing information is excluded. This isn't a hiring probability.",
    "zh": "。信息不足的项目不计分，分数也不代表录取概率。"
  },
  "查看招聘说明全文": {
    "en": "Read the full job description",
    "zh": "查看完整招聘说明"
  },
  "把你做过的事，整理清楚": {
    "en": "Tell the story of your experience",
    "zh": "整理你做过的事"
  },
  "课程项目、研究和社团经历都可以记录。只填写能够确认的事实。": {
    "en": "Add coursework, research, volunteering and work. Include only facts you can stand behind.",
    "zh": "课程项目、研究、社团和工作经历都可以写。只填写你实际做过、能够确认的内容。"
  },
  "姓名": {
    "en": "Name",
    "zh": "姓名"
  },
  "电子邮箱": {
    "en": "Email",
    "zh": "邮箱"
  },
  "电话（可选）": {
    "en": "Phone (optional)",
    "zh": "电话（选填）"
  },
  "作品集 / 个人链接（可选）": {
    "en": "Portfolio / personal link (optional)",
    "zh": "作品集或个人主页（选填）"
  },
  "学校": {
    "en": "School",
    "zh": "学校"
  },
  "专业": {
    "en": "Major",
    "zh": "专业"
  },
  "预计毕业年份": {
    "en": "Expected graduation year",
    "zh": "预计毕业年份"
  },
  "例如 2028": {
    "en": "For example, 2028",
    "zh": "例如：2028"
  },
  "所在地点": {
    "en": "Current location",
    "zh": "目前所在地"
  },
  "可工作时间": {
    "en": "Availability",
    "zh": "可以实习的时间"
  },
  "例如 2027 年 6–8 月，每周 30 小时": {
    "en": "For example, June–August 2027, 30 hours per week",
    "zh": "例如：2027 年 6—8 月，每周可工作 30 小时"
  },
  "已具备的技能": {
    "en": "Your skills",
    "zh": "你掌握的技能"
  },
  "用逗号分隔，例如 Python, Excel, Research。匹配使用这里已确认的技能。": {
    "en": "Separate skills with commas, e.g. Python, Excel, Research. Only listed skills are used for matching.",
    "zh": "用逗号分隔，例如 Python, Excel, Research。系统会用这里填写的技能与岗位要求进行对照。"
  },
  "添加经历": {
    "en": "Add experience",
    "zh": "添加经历"
  },
  "编辑": {
    "en": "Edit",
    "zh": "编辑"
  },
  "删除": {
    "en": "Delete",
    "zh": "删除"
  },
  "<div class=\"empty\"><h3>从一个真实项目开始</h3><p>你负责了什么？用了什么方法？留下了什么成果？</p></div>": {
    "en": "<div class=\"empty\"><h3>Start with one real project</h3><p>What did you do, how did you do it, and what came out of it?</p></div>",
    "zh": "<div class=\"empty\"><h3>先写一段你熟悉的经历</h3><p>你负责了什么？用了什么方法？最后做出了什么？</p></div>"
  },
  "个人资料默认只在当前会话中使用。你可以在设置中启用本机保存，或导出备份。不会自动上传个人档案。": {
    "en": "Your profile stays in this session unless you enable browser saving or download a backup. It isn't automatically uploaded.",
    "zh": "资料默认只在当前页面保留，不会自动上传。想下次继续使用，可以在设置里开启本机保存，或下载一份备份。"
  },
  "基本信息": {
    "en": "Personal details",
    "zh": "基本资料"
  },
  "改完后点击保存。": {
    "en": "Save when you're done editing.",
    "zh": "修改完成后，记得保存。"
  },
  "保存档案": {
    "en": "Save profile",
    "zh": "保存资料"
  },
  "经历库 ": {
    "en": "Experience library ",
    "zh": "我的经历 "
  },
  "一页，呈现最相关的经历": {
    "en": "Make your strongest experience count",
    "zh": "用一页简历突出你的优势"
  },
  "默认使用经历库原文。AI 建议需要单独审阅，不会自动替换你的事实。": {
    "en": "Your original experience text is used by default. AI suggestions require your review before any changes are made.",
    "zh": "默认使用你填写的真实经历。AI 改写需要你逐条核对，不会直接替换原文。"
  },
  "保存版本": {
    "en": "Save version",
    "zh": "保存这一版"
  },
  "打印 / 保存 PDF": {
    "en": "Print / save PDF",
    "zh": "打印或另存为 PDF"
  },
  "目标岗位": {
    "en": "Target role",
    "zh": "申请的岗位"
  },
  "（示例）": {
    "en": " (sample)",
    "zh": "（示例）"
  },
  "简历模板": {
    "en": "Resume template",
    "zh": "简历模板"
  },
  "Classic · 经典衬线": {
    "en": "Classic · Serif",
    "zh": "经典版 · 衬线字体"
  },
  "Compact · 紧凑无衬线": {
    "en": "Compact · Sans serif",
    "zh": "紧凑版 · 无衬线字体"
  },
  "修改姓名与经历": {
    "en": "Edit my profile",
    "zh": "修改个人资料和经历"
  },
  " 项岗位技能关联": {
    "en": " related job skills",
    "zh": " 项技能与岗位相关"
  },
  "按实际相关性选择": {
    "en": "Choose based on relevance",
    "zh": "按与岗位的相关程度选择"
  },
  "<p class=\"small-text dim\">请先添加真实经历。</p>": {
    "en": "<p class=\"small-text dim\">Add an experience to get started.</p>",
    "zh": "<p class=\"small-text dim\">先去“我的经历”添加内容，再来制作简历。</p>"
  },
  "服务已配置。点击后将发送选中岗位和经历，不发送姓名、邮箱、电话。": {
    "en": "AI is connected. Only the selected job and experiences will be sent, not your name, email or phone.",
    "zh": "AI 已连接。生成建议时只发送选中的岗位和经历，不发送姓名、邮箱或电话。"
  },
  "尚未连接 AI。核心核对与简历功能可独立使用；自行部署时可配置兼容模型。": {
    "en": "AI isn't connected. You can still review jobs and build resumes. Connect a compatible model when running your own copy.",
    "zh": "暂未连接 AI，不影响核对岗位和制作简历。自行部署后，可以接入你选择的模型。"
  },
  "审阅 AI 改写建议": {
    "en": "Review AI suggestions",
    "zh": "生成并查看 AI 建议"
  },
  "这次申请": {
    "en": "Resume setup",
    "zh": "简历设置"
  },
  "英文栏目适用于美国实习申请。经历文字保持你填写的语言。": {
    "en": "Resume headings stay in English for US applications. Your experience text keeps its original language.",
    "zh": "简历栏目保留英文，方便申请美国岗位。你填写的经历不会随界面语言自动翻译。"
  },
  "选择经历": {
    "en": "Choose experiences",
    "zh": "选择要放进简历的经历"
  },
  "每一条描述均来自经历库，未自动加入岗位要求中的技能。": {
    "en": "Descriptions come from your experience library. Job requirements aren't added as skills you already have.",
    "zh": "简历内容来自你填写的经历，不会把岗位要求直接写成你已经具备的能力。"
  },
  "可选 AI 建议": {
    "en": "Optional AI assistance",
    "zh": "AI 改写（可选）"
  },
  "打印建议：Letter 纸张、100% 缩放、关闭浏览器页眉页脚。若超过一页，请删减经历或使用紧凑模板。": {
    "en": "Print on Letter paper at 100% scale with browser headers and footers off. If it runs over one page, shorten the content or use Compact.",
    "zh": "打印时请选择 Letter 纸张、100% 缩放，并关闭页眉页脚。超过一页时，可以精简内容或切换到紧凑版。"
  },
  "一页是版式目标，不会静默截掉内容。打印前请检查姓名、日期、每条事实和页数。": {
    "en": "Content isn't silently cut to fit. Check every fact, date and page before sending.",
    "zh": "内容过长时不会被自动删掉。发送前请检查事实、日期和最终页数。"
  },
  "已收藏": {
    "en": "Saved",
    "zh": "已收藏"
  },
  "材料已准备": {
    "en": "Materials ready",
    "zh": "材料已备齐"
  },
  "已投递": {
    "en": "Applied",
    "zh": "已投递"
  },
  "面试中": {
    "en": "Interviewing",
    "zh": "面试中"
  },
  "已结束": {
    "en": "Closed",
    "zh": "已结束"
  },
  "让每次申请都有记录": {
    "en": "Keep your applications in order",
    "zh": "每份申请，进展一目了然"
  },
  "这里记录你手动更新的进度，不会向招聘方自动投递。": {
    "en": "Update your progress here. Changing a status doesn't submit an application.",
    "zh": "在这里记录和更新申请进度。更改状态不会替你投递。"
  },
  "查看": {
    "en": "View",
    "zh": "查看"
  },
  "准备材料": {
    "en": "Prepare materials",
    "zh": "准备材料"
  },
  "移除记录": {
    "en": "Remove record",
    "zh": "移除记录"
  },
  " 进度": {
    "en": " status",
    "zh": "的申请状态"
  },
  " 备注": {
    "en": " notes",
    "zh": "的备注"
  },
  "例如：9 月 30 日跟进": {
    "en": "For example, follow up on September 30",
    "zh": "例如：9 月 30 日发邮件跟进"
  },
  " 个版本 ": {
    "en": " versions ",
    "zh": " 个版本 "
  },
  "岗位": {
    "en": "Role",
    "zh": "岗位"
  },
  "进度": {
    "en": "Status",
    "zh": "申请状态"
  },
  "备注": {
    "en": "Notes",
    "zh": "备注"
  },
  "简历版本": {
    "en": "Resume versions",
    "zh": "简历版本"
  },
  "操作": {
    "en": "Actions",
    "zh": "操作"
  },
  "<div class=\"empty\"><h3>还没有申请记录</h3><p>在岗位工作台收藏一个岗位，或保存一份简历版本。</p></div>": {
    "en": "<div class=\"empty\"><h3>No applications tracked yet</h3><p>Save a job or a resume version to start tracking it here.</p></div>",
    "zh": "<div class=\"empty\"><h3>还没有申请记录</h3><p>先收藏一个岗位，或保存一版简历，就能在这里跟进。</p></div>"
  },
  "你的工具，你来定义": {
    "en": "Make it work your way",
    "zh": "按你的需要来设置"
  },
  "配置可以分享给社团或同学。导出的配置不包含个人档案、简历或申请记录。": {
    "en": "Share a configuration with friends or your student organization. It won't include profiles, resumes or application records.",
    "zh": "把设置分享给同学或社团，大家就能使用同一套规则。分享的配置不包含个人资料、简历和申请记录。"
  },
  "导入配置": {
    "en": "Import settings",
    "zh": "导入配置"
  },
  "导出配置": {
    "en": "Export settings",
    "zh": "导出配置"
  },
  "通用实习": {
    "en": "General internships",
    "zh": "通用实习"
  },
  "研究与政策": {
    "en": "Research & policy",
    "zh": "研究与政策"
  },
  "社团与运营": {
    "en": "Community & operations",
    "zh": "社团与运营"
  },
  "工具名称": {
    "en": "Workspace name",
    "zh": "工具名称"
  },
  "服务对象": {
    "en": "Who it's for",
    "zh": "面向的人群"
  },
  "优先地点关键词": {
    "en": "Preferred location keyword",
    "zh": "优先考虑的地点"
  },
  "感兴趣的岗位关键词": {
    "en": "Role interests",
    "zh": "感兴趣的方向"
  },
  "逗号分隔；例如 research, policy, data。": {
    "en": "Separate keywords with commas, e.g. research, policy, data.",
    "zh": "用逗号分隔关键词，例如 research, policy, data。"
  },
  "只保留带薪机会": {
    "en": "Paid opportunities only",
    "zh": "只看带薪岗位"
  },
  "只保留远程机会": {
    "en": "Remote opportunities only",
    "zh": "只看远程岗位"
  },
  "筛选时同时隐藏报酬 / 远程状态未知的岗位": {
    "en": "Also hide jobs with unknown pay or remote status when filtering",
    "zh": "同时隐藏未说明薪资或远程安排的岗位"
  },
  "隐藏已确认存在硬性冲突的岗位": {
    "en": "Hide jobs with confirmed requirement conflicts",
    "zh": "隐藏已确认不符合硬性要求的岗位"
  },
  "透明计算": {
    "en": "See how it's calculated",
    "zh": "计算规则公开"
  },
  "技能关联": {
    "en": "Relevant skills",
    "zh": "技能匹配"
  },
  "方向兴趣": {
    "en": "Role interests",
    "zh": "方向兴趣"
  },
  "地点偏好": {
    "en": "Location preference",
    "zh": "地点偏好"
  },
  "权重": {
    "en": " weight",
    "zh": "权重"
  },
  "模板": {
    "en": "Template",
    "zh": "模板"
  },
  "栏目顺序": {
    "en": "Section order",
    "zh": "栏目顺序"
  },
  "教育 → 经历 → 技能": {
    "en": "Education → Experience → Skills",
    "zh": "教育经历 → 项目与工作 → 技能"
  },
  "经历 → 教育 → 技能": {
    "en": "Experience → Education → Skills",
    "zh": "项目与工作 → 教育经历 → 技能"
  },
  "技能 → 经历 → 教育": {
    "en": "Skills → Experience → Education",
    "zh": "技能 → 项目与工作 → 教育经历"
  },
  "自定义顺序": {
    "en": "Custom order",
    "zh": "自定义顺序"
  },
  "同步": {
    "en": "Sync",
    "zh": "获取岗位"
  },
  "移除": {
    "en": "Remove",
    "zh": "移除"
  },
  "<p class=\"help\">还未添加真实岗位来源。</p>": {
    "en": "<p class=\"help\">No company sources added yet.</p>",
    "zh": "<p class=\"help\">还没有添加公司招聘页面。</p>"
  },
  "添加公司来源": {
    "en": "Add a company source",
    "zh": "添加公司招聘来源"
  },
  "已连接模型": {
    "en": "Model connected",
    "zh": "模型已连接"
  },
  "未连接模型": {
    "en": "No model connected",
    "zh": "暂未连接模型"
  },
  "AI 改写偏好": {
    "en": "AI writing preferences",
    "zh": "AI 改写要求"
  },
  "自定义风格不会取消“不编造事实”的固定要求。": {
    "en": "Your style preferences can't override the rule against inventing facts.",
    "zh": "可以指定语气和重点，但不能要求 AI 编造经历。"
  },
  "导出完整备份": {
    "en": "Download full backup",
    "zh": "下载完整备份"
  },
  "导入完整备份": {
    "en": "Restore from backup",
    "zh": "从备份恢复"
  },
  "清空个人工作区": {
    "en": "Clear workspace",
    "zh": "清空工作区"
  },
  "从一个配置开始：": {
    "en": "Try a preset:",
    "zh": "试试现成的方案："
  },
  " 只改变名称、偏好和模板，保留你的经历与岗位。": {
    "en": " Change the style and priorities while keeping your profile and jobs.",
    "zh": " 切换名称、偏好和模板，已有资料和岗位不会被删除。"
  },
  "身份与偏好": {
    "en": "Your preferences",
    "zh": "基本设置与求职偏好"
  },
  "主题强调色": {
    "en": "Accent color",
    "zh": "主题颜色"
  },
  "筛选方式": {
    "en": "Job filters",
    "zh": "岗位筛选"
  },
  "默认保留未知条件，提醒你核对，而不是替你认定不符合。": {
    "en": "Unknown requirements stay visible by default so you can check them rather than miss an opportunity.",
    "zh": "默认保留信息不全的岗位，方便你进一步确认，避免错过机会。"
  },
  "推荐优先级": {
    "en": "What matters most?",
    "zh": "你更看重什么？"
  },
  "权重按有效维度自动归一化。提高偏好权重，不会取消已确认的资格冲突。": {
    "en": "Weights are normalized using available information. Preferences never override confirmed eligibility conflicts.",
    "zh": "权重会按已有信息自动计算。即使某个岗位分数很高，也不会忽略已确认不符合的申请条件。"
  },
  "简历样式": {
    "en": "Resume layout",
    "zh": "简历排版"
  },
  "岗位来源": {
    "en": "Job sources",
    "zh": "岗位来源"
  },
  "添加使用 Greenhouse 或 Lever 的公司招聘板标识。获取公开岗位后，本科资格仍需核对。只同步你添加的公司，不代表全网搜索。": {
    "en": "Add a company's Greenhouse or Lever board ID. Only your selected companies are synced. Check undergraduate eligibility for each posting.",
    "zh": "填写公司在 Greenhouse 或 Lever 上的招聘页面标识，就能获取该公司的公开岗位。这里只查询你添加的公司；每个岗位是否接受本科生，仍需核对。"
  },
  "网络或浏览器跨域限制可能导致同步失败；可以改用粘贴招聘说明或本地服务器。": {
    "en": "Network or browser restrictions can prevent syncing. Paste the job description instead, or use the local server.",
    "zh": "如果受网络或浏览器限制，暂时无法获取岗位，可以直接粘贴招聘说明，或使用本地服务器。"
  },
  "模型与改写规则": {
    "en": "AI model & writing rules",
    "zh": "AI 模型与改写设置"
  },
  "密钥由自行部署的服务器读取，不放在网页、配置导出或 GitHub 中。支持兼容 Chat Completions 的 HTTPS 服务。": {
    "en": "Credentials stay on your own server, not in the page, exported settings or GitHub. Compatible HTTPS Chat Completions services are supported.",
    "zh": "密钥保存在你自行部署的服务器上，不写入网页、分享配置或 GitHub。支持兼容 Chat Completions 的 HTTPS 服务。"
  },
  "自行部署时如何连接": {
    "en": "Connect a model when self-hosting",
    "zh": "自行部署后，怎样接入模型？"
  },
  "在本地 .env 中填写自己的服务设置，然后启动项目服务器。体验版不含付费模型调用。": {
    "en": "Add your provider settings to the local .env file, then start the server. The hosted demo doesn't include paid model calls.",
    "zh": "在本地 .env 文件里填写模型服务信息，再启动服务器。在线体验版没有接入付费模型。"
  },
  "修改上方设置后保存生效。": {
    "en": "Save to apply your changes.",
    "zh": "修改完成后，点击保存即可生效。"
  },
  "保存定制设置": {
    "en": "Save settings",
    "zh": "保存设置"
  },
  "个人数据": {
    "en": "Your data",
    "zh": "资料保存与备份"
  },
  "将工作区保存在此浏览器，下次打开继续使用": {
    "en": "Save this workspace in this browser so I can return later",
    "zh": "在这个浏览器里保存资料，下次打开继续使用"
  },
  "本机保存包含个人资料和简历记录。同设备其他使用者可能访问；不会跨设备同步。关闭后会删除本机保存副本，当前会话继续保留。": {
    "en": "Browser saving includes your profile and resume history. Other people using this device may access it. It doesn't sync across devices. Turning it off removes the saved copy but keeps the current session.",
    "zh": "保存内容包括个人资料和简历记录，同一设备的其他使用者也可能看到。资料不会跨设备同步。关闭后会删除本机保存的副本，但当前页面仍可继续使用。"
  },
  "关闭对话框": {
    "en": "Close dialog",
    "zh": "关闭窗口"
  },
  "核对与修改岗位": {
    "en": "Review and edit job",
    "zh": "核对和修改岗位"
  },
  "导入一条岗位": {
    "en": "Add a job",
    "zh": "添加一个岗位"
  },
  "岗位名称": {
    "en": "Job title",
    "zh": "岗位名称"
  },
  "公司 / 机构": {
    "en": "Company / organization",
    "zh": "公司或机构"
  },
  "原始岗位链接（可选）": {
    "en": "Original posting URL (optional)",
    "zh": "原始招聘链接（选填）"
  },
  "地点": {
    "en": "Location",
    "zh": "工作地点"
  },
  "招聘说明原文": {
    "en": "Original job description",
    "zh": "招聘说明原文"
  },
  "请保留完整条件，系统不会自动将关键词推断成硬性资格。": {
    "en": "Keep the full requirements. Keywords won't automatically become mandatory qualifications.",
    "zh": "请尽量粘贴完整内容。系统不会仅凭一个关键词就认定它是硬性要求。"
  },
  "从原文提取技能关键词": {
    "en": "Find skill keywords",
    "zh": "提取技能关键词"
  },
  "提及的技能": {
    "en": "Skills mentioned",
    "zh": "招聘说明中提到的技能"
  },
  "逗号分隔，参与偏好排序": {
    "en": "Comma-separated; used for preference ranking",
    "zh": "用逗号分隔，这些技能会参与推荐排序"
  },
  "明确必需的技能": {
    "en": "Required skills",
    "zh": "明确要求必须掌握的技能"
  },
  "原文没有明确要求时留空": {
    "en": "Leave blank if the posting doesn't say they're required",
    "zh": "原文没写明必须具备，就先留空"
  },
  "明确接受本科生": {
    "en": "Accepts undergraduate students",
    "zh": "是否接受本科生"
  },
  "专业关键词（可选）": {
    "en": "Major keywords (optional)",
    "zh": "专业要求关键词（选填）"
  },
  "毕业年份下限（可选）": {
    "en": "Earliest graduation year (optional)",
    "zh": "最早毕业年份（选填）"
  },
  "毕业年份上限（可选）": {
    "en": "Latest graduation year (optional)",
    "zh": "最晚毕业年份（选填）"
  },
  "远程": {
    "en": "Remote",
    "zh": "是否支持远程"
  },
  "资格判断的原文依据": {
    "en": "Exact eligibility wording",
    "zh": "申请条件的原文依据"
  },
  "复制支持上述条件的招聘原句。": {
    "en": "Copy the lines that support the requirements above.",
    "zh": "复制能说明上述条件的招聘原句，方便之后核对。"
  },
  "工作授权 / 赞助原文（可选）": {
    "en": "Work authorization / sponsorship wording (optional)",
    "zh": "工作许可或签证支持的原文说明（选填）"
  },
  "只记录原文，不根据雇主历史推定当前岗位资格。": {
    "en": "Record the posting's wording. Don't infer this role's eligibility from company history.",
    "zh": "按岗位原文记录，不根据这家公司过去的招聘情况推测。"
  },
  "招聘状态": {
    "en": "Posting status",
    "zh": "岗位招聘状态"
  },
  "未确认 / 尚未发现关闭": {
    "en": "Not checked / no closure found",
    "zh": "尚未确认是否关闭"
  },
  "已关闭": {
    "en": "Closed",
    "zh": "已停止招聘"
  },
  "导入岗位 JSON": {
    "en": "Import job JSON",
    "zh": "导入岗位 JSON 文件"
  },
  "仅提取常见技能词；必需 / 加分性质请依据原文确认。": {
    "en": "This finds common skill terms only. Check whether each is required or preferred.",
    "zh": "这里只提取常见技能词。“必须具备”还是“优先考虑”，请对照原文确认。"
  },
  "我已逐项核对结构化条件与招聘原文": {
    "en": "I've checked these requirements against the original posting",
    "zh": "我已对照招聘原文，核对以上条件"
  },
  "未核对条件保持“待确认”。": {
    "en": "Unreviewed conditions stay marked as needing a check.",
    "zh": "没有核对的条件会继续标为“待确认”。"
  },
  "保存岗位": {
    "en": "Save job",
    "zh": "保存岗位"
  },
  "也支持导入项目格式的 JSON 岗位数组。": {
    "en": "You can also import an array of jobs in this project's JSON format.",
    "zh": "也可以导入符合本项目格式的 JSON 岗位文件。"
  },
  "编辑经历": {
    "en": "Edit experience",
    "zh": "编辑经历"
  },
  "添加真实经历": {
    "en": "Add an experience",
    "zh": "添加一段经历"
  },
  "经历 / 项目标题": {
    "en": "Experience / project title",
    "zh": "经历或项目名称"
  },
  "机构 / 课程": {
    "en": "Organization / course",
    "zh": "所属机构或课程"
  },
  "日期": {
    "en": "Dates",
    "zh": "起止时间"
  },
  "用到的技能": {
    "en": "Skills used",
    "zh": "实际用到的技能"
  },
  "你实际做过什么": {
    "en": "What you actually did",
    "zh": "你具体做了什么"
  },
  "每行一条。英文简历请填写英文描述；不确定的数据不要填。": {
    "en": "One point per line. Use English for an English resume. Leave out numbers you can't verify.",
    "zh": "每行写一点。准备英文简历时请用英文填写；不确定的数字不要写。"
  },
  "这里的原文会用于默认简历。": {
    "en": "Your original wording is used in the resume by default.",
    "zh": "制作简历时，默认使用你在这里填写的原文。"
  },
  "保存经历": {
    "en": "Save experience",
    "zh": "保存经历"
  },
  "文件超过 5 MB，请拆分后导入。": {
    "en": "The file is over 5 MB. Split it into smaller files before importing.",
    "zh": "文件超过了 5 MB，请拆分后再导入。"
  },
  "无法读取文件": {
    "en": "Couldn't read the file.",
    "zh": "文件读取失败，请检查格式。"
  },
  "取消": {
    "en": "Cancel",
    "zh": "取消"
  },
  "确认": {
    "en": "Confirm",
    "zh": "确认"
  },
  "已提取常见技能。请人工核对要求性质和遗漏。": {
    "en": "Skill keywords found. Check for missing terms and whether each is required.",
    "zh": "已提取技能关键词，请核对有无遗漏，以及哪些是硬性要求。"
  },
  "同步中…": {
    "en": "Syncing…",
    "zh": "正在获取…"
  },
  "岗位来源返回 ": {
    "en": "The job source returned ",
    "zh": "招聘来源返回错误代码 "
  },
  "，请核对公司标识。": {
    "en": ". Check the company board ID.",
    "zh": "，请检查公司招聘页面标识是否正确。"
  },
  "岗位来源返回格式不符合预期。": {
    "en": "The job source returned an unexpected format.",
    "zh": "招聘来源返回的内容无法识别。"
  },
  "分页同步失败，现有岗位未修改。": {
    "en": "Couldn't fetch all pages. Existing jobs haven't changed.",
    "zh": "没能获取完整列表，已有岗位没有被修改。"
  },
  "岗位分页格式异常。": {
    "en": "A page of jobs had an unexpected format.",
    "zh": "部分岗位内容无法识别，请稍后重试。"
  },
  "此招聘板超过同步上限，未执行部分更新。": {
    "en": "This board exceeds the sync limit. No partial update was applied.",
    "zh": "这家公司的岗位数量超过了获取上限，本次没有更新，避免遗漏。"
  },
  "获取 ": {
    "en": "Retrieved ",
    "zh": "已获取 "
  },
  " 条标题含实习关键词的岗位；本科资格请继续核对。": {
    "en": " roles with internship keywords in the title. Check undergraduate eligibility.",
    "zh": " 个名称中包含实习关键词的岗位，请继续核对本科生是否可以申请。"
  },
  "同步超时，请稍后重试。": {
    "en": "Sync timed out. Please try again later.",
    "zh": "获取岗位超时，请稍后再试。"
  },
  "无法连接来源，可能受网络或跨域限制。可粘贴岗位，或使用本地服务器。": {
    "en": "Couldn't reach the source. Network or browser restrictions may be blocking it. Try pasting the description or running the local server.",
    "zh": "暂时连不上招聘来源，可能是网络或浏览器限制。你可以先粘贴招聘说明，或使用本地服务器。"
  },
  "请先选择岗位。": {
    "en": "Choose a job first.",
    "zh": "请先选择要申请的岗位。"
  },
  "请先选择经历。": {
    "en": "Choose at least one experience first.",
    "zh": "请先选中要放进简历的经历。"
  },
  "发送哪些内容？": {
    "en": "What will be sent?",
    "zh": "生成建议前，先确认发送内容"
  },
  "发送并生成建议": {
    "en": "Send and generate suggestions",
    "zh": "确认发送并生成建议"
  },
  "仅将当前岗位说明、选中经历的标题和描述、改写偏好发送到部署者配置的 AI 服务。不会发送姓名、联系方式或完整档案。": {
    "en": "Only the selected job description, experience titles and descriptions, and writing preferences go to the configured AI provider. Your name, contact details and full profile aren't sent.",
    "zh": "只会把当前岗位说明、选中经历的名称与描述，以及改写要求发送给配置好的 AI 服务。不会发送姓名、联系方式或完整个人资料。"
  },
  "输出是待审阅草稿。接受前请逐条检查，不要保留没有事实支持的内容。": {
    "en": "Suggestions are drafts. Check each one and reject anything that isn't supported by your experience.",
    "zh": "生成结果只是草稿。请逐条核对，没有事实依据的内容不要采用。"
  },
  "正在生成…": {
    "en": "Generating…",
    "zh": "正在生成…"
  },
  "模型调用失败": {
    "en": "The model request failed.",
    "zh": "AI 暂时未能生成建议。"
  },
  "审阅建议 · 不会自动写入档案": {
    "en": "Review suggestions before applying them",
    "zh": "核对 AI 建议后再采用"
  },
  "原始事实：": {
    "en": "Your original text: ",
    "zh": "你填写的原文："
  },
  "理由：": {
    "en": "Why this helps: ",
    "zh": "改写理由："
  },
  "我已核对，接受这条改写": {
    "en": "I've checked the facts and want to use this version",
    "zh": "我已核对事实，采用这条改写"
  },
  "放弃建议": {
    "en": "Discard suggestions",
    "zh": "不采用这些建议"
  },
  "应用已核对建议": {
    "en": "Apply selected suggestions",
    "zh": "采用已勾选的建议"
  },
  "接受后更新经历库原文。建议先导出备份；未勾选的建议不会应用。": {
    "en": "Accepted suggestions replace the original experience text. Download a backup first if needed. Unselected suggestions won't be applied.",
    "zh": "采用后会替换“我的经历”中的原文。如需保留旧版，请先下载备份。未勾选的建议不会生效。"
  },
  "重试": {
    "en": "Try again",
    "zh": "重试"
  },
  "已加入申请记录": {
    "en": "Added to your application tracker.",
    "zh": "已加入申请记录。"
  },
  "加载虚构档案": {
    "en": "Try the sample profile",
    "zh": "载入示例资料"
  },
  "这会替换当前个人档案与经历库。示例不代表你的真实经历；请勿直接用于投递。": {
    "en": "This replaces your current profile and experiences with fictional examples. Don't use them in a real application.",
    "zh": "这会用虚构示例替换当前的个人资料和经历。示例仅供体验，请不要用于真实投递。"
  },
  "已载入虚构档案，请勿直接投递。": {
    "en": "Sample profile loaded. Don't use it in a real application.",
    "zh": "示例资料已载入，仅供体验，请勿用于真实申请。"
  },
  "删除岗位": {
    "en": "Delete this job?",
    "zh": "确定删除这个岗位吗？"
  },
  "同时移除此岗位的申请记录与简历版本。": {
    "en": "This also removes its application record and saved resume versions.",
    "zh": "这个岗位对应的申请记录和简历版本也会一起删除。"
  },
  "删除经历": {
    "en": "Delete this experience?",
    "zh": "确定删除这段经历吗？"
  },
  "此操作删除经历库条目，已保存的简历版本仍保留原文。": {
    "en": "This removes the experience from your library. Previously saved resume versions keep their original text.",
    "zh": "这段经历会从资料中删除，但已保存的简历版本不受影响。"
  },
  "移除申请记录": {
    "en": "Remove this application record?",
    "zh": "确定移除这条申请记录吗？"
  },
  "此岗位的进度、备注和简历版本会被移除，岗位本身保留。": {
    "en": "Its status, notes and saved resume versions will be removed. The job itself stays.",
    "zh": "申请进度、备注和简历版本会被删除，岗位本身仍保留。"
  },
  "请先填写姓名并选择至少一条经历。": {
    "en": "Add your name and select at least one experience first.",
    "zh": "请先填写姓名，并选择至少一段经历。"
  },
  "请先填写姓名、选择岗位与经历。": {
    "en": "Add your name, choose a job and select experiences first.",
    "zh": "请先填写姓名、选择岗位，并勾选要使用的经历。"
  },
  "简历版本已保存到申请记录": {
    "en": "Resume version saved in Applications.",
    "zh": "这一版简历已保存，可到“申请进度”中查看。"
  },
  "已保存的简历版本": {
    "en": "Saved resume versions",
    "zh": "已保存的简历版本"
  },
  "下载 HTML": {
    "en": "Download HTML",
    "zh": "下载网页版简历"
  },
  "版本 ": {
    "en": "Version ",
    "zh": "版本 "
  },
  "已导出配置，不含个人资料": {
    "en": "Settings exported without personal information.",
    "zh": "配置已导出，不包含个人资料。"
  },
  "配置已导入": {
    "en": "Settings imported.",
    "zh": "配置已导入。"
  },
  "已应用配置；档案、岗位和来源保留": {
    "en": "Preset applied. Your profile, jobs and sources are unchanged.",
    "zh": "方案已应用，个人资料、岗位和招聘来源均已保留。"
  },
  "备份包含个人资料，请私下保管，不要上传公开仓库。": {
    "en": "This backup contains personal information. Keep it private and don't upload it to a public repository.",
    "zh": "备份中包含个人资料，请妥善保管，不要上传到公开仓库。"
  },
  "恢复备份": {
    "en": "Restore a backup",
    "zh": "恢复备份"
  },
  "确认恢复": {
    "en": "Restore backup",
    "zh": "确认恢复"
  },
  "将替换当前档案、": {
    "en": "This will replace your profile and ",
    "zh": "这会替换当前资料及 "
  },
  " 条岗位及申请记录。导入 ": {
    "en": " jobs and application records. The backup contains ",
    "zh": " 个岗位和申请记录。备份中包含 "
  },
  " 条岗位、": {
    "en": " jobs and ",
    "zh": " 个岗位、"
  },
  " 条经历。": {
    "en": " experiences.",
    "zh": " 段经历。"
  },
  "已恢复备份": {
    "en": "Backup restored.",
    "zh": "备份已恢复。"
  },
  "将清除档案、岗位、申请记录及本机保存副本，恢复虚构示例。建议先导出备份。": {
    "en": "This clears your profile, jobs, application records and saved browser copy, then restores the sample jobs. Download a backup first if needed.",
    "zh": "个人资料、岗位、申请记录和本机备份都会被清除，页面会恢复为示例状态。如需保留内容，请先下载备份。"
  },
  "请导入最多 2000 条的岗位数组。": {
    "en": "Import a job array containing no more than 2,000 entries.",
    "zh": "请导入岗位列表文件，一次最多 2000 条。"
  },
  "导入 ": {
    "en": "Imported ",
    "zh": "已导入 "
  },
  " 条岗位": {
    "en": " jobs",
    "zh": " 个岗位"
  },
  "添加公开招聘板": {
    "en": "Add a company job board",
    "zh": "添加公司招聘来源"
  },
  "招聘系统": {
    "en": "Recruiting platform",
    "zh": "招聘系统"
  },
  "Lever（全球实例）": {
    "en": "Lever (global instance)",
    "zh": "Lever（全球版）"
  },
  "公司招聘板标识": {
    "en": "Company board ID",
    "zh": "公司招聘页面标识"
  },
  "例如招聘 URL 中的公司标识，不是整条网址。": {
    "en": "Use the company segment from its recruiting URL, not the full URL.",
    "zh": "填写招聘网址中的公司标识，不需要粘贴完整网址。"
  },
  "显示名称": {
    "en": "Display name",
    "zh": "显示名称"
  },
  "只读取公开岗位，不自动投递。": {
    "en": "Only public jobs are retrieved. No applications are submitted.",
    "zh": "只读取公开岗位，不会替你投递。"
  },
  "添加来源": {
    "en": "Add source",
    "zh": "添加来源"
  },
  "请先勾选已核对的建议。": {
    "en": "Select the suggestions you've reviewed first.",
    "zh": "请先勾选你已经核对、决定采用的建议。"
  },
  "已应用你核对过的改写": {
    "en": "Your selected edits have been applied.",
    "zh": "已采用你勾选的改写。"
  },
  "操作失败": {
    "en": "Something went wrong. Please try again.",
    "zh": "操作没有完成，请重试。"
  },
  "进度已更新": {
    "en": "Status updated.",
    "zh": "申请状态已更新。"
  },
  "已删除本机保存副本，当前会话仍可使用": {
    "en": "Saved browser data removed. You can keep using the current session.",
    "zh": "本机保存的副本已删除，当前页面仍可继续使用。"
  },
  "毕业年份请填 2000–2099 的四位年份。": {
    "en": "Enter a four-digit graduation year between 2000 and 2099.",
    "zh": "毕业年份请填写 2000—2099 之间的四位数字。"
  },
  "个人档案已更新": {
    "en": "Profile updated.",
    "zh": "个人资料已保存。"
  },
  "经历已保存": {
    "en": "Experience saved.",
    "zh": "经历已保存。"
  },
  "请记录资格条件的原文依据，再勾选已核对。": {
    "en": "Add the exact eligibility wording before marking the requirements as reviewed.",
    "zh": "请先填写申请条件的原文依据，再勾选“已核对”。"
  },
  "岗位已保存": {
    "en": "Job saved.",
    "zh": "岗位已保存。"
  },
  "定制设置已生效": {
    "en": "Settings saved.",
    "zh": "设置已保存并生效。"
  },
  "来源已添加，点击同步获取岗位": {
    "en": "Source added. Select Sync to retrieve jobs.",
    "zh": "来源已添加，点击“获取岗位”即可查看。"
  },
  "请检查输入": {
    "en": "Check your entries and try again.",
    "zh": "请检查填写的内容后再试。"
  },
  "查看岗位匹配": {
    "en": "View internship matches",
    "zh": "查看岗位匹配结果"
  },
  "第一次找实习的本科生": {
    "en": "For your first internship",
    "zh": "陪你找到第一份实习"
  },
  "配置版本应为 1。": {
    "en": "This configuration must use version 1.",
    "zh": "配置文件版本不支持，请使用版本 1。"
  },
  "配置文字无效：": {
    "en": "Invalid setting text: ",
    "zh": "这项设置的文字格式不正确："
  },
  "主题色应为六位十六进制颜色。": {
    "en": "Use a six-digit hex color, such as #2b54ed.",
    "zh": "请使用六位颜色代码，例如 #2b54ed。"
  },
  "筛选条件格式错误。": {
    "en": "A filter setting has an invalid format.",
    "zh": "筛选设置的格式不正确。"
  },
  "权重必须在 0–100 之间。": {
    "en": "Weights must be between 0 and 100.",
    "zh": "权重请设置在 0—100 之间。"
  },
  "至少设置一个大于 0 的权重。": {
    "en": "Set at least one weight above zero.",
    "zh": "至少有一项权重需要大于 0。"
  },
  "未知简历模板。": {
    "en": "This resume template isn't supported.",
    "zh": "暂不支持这个简历模板。"
  },
  "简历栏目必须包含教育、经历、技能，且不重复。": {
    "en": "Include Education, Experience and Skills exactly once in the section order.",
    "zh": "栏目中需要包含教育、经历和技能，各出现一次。"
  },
  "最多配置 20 个岗位来源。": {
    "en": "You can configure up to 20 job sources.",
    "zh": "最多可以添加 20 个招聘来源。"
  },
  "岗位来源类型或公司标识无效。": {
    "en": "The source type or company board ID isn't valid.",
    "zh": "招聘系统或公司页面标识填写不正确。"
  },
  "岗位条件": {
    "en": "Job requirements",
    "zh": "岗位要求"
  },
  "导入内容尚未由你核对，结构化条件不作硬性结论。": {
    "en": "These imported requirements haven't been reviewed yet, so they aren't treated as confirmed eligibility rules.",
    "zh": "这些条件还没有核对，暂时不能据此判断你是否符合要求。"
  },
  "本科资格": {
    "en": "Undergraduate eligibility",
    "zh": "是否接受本科生"
  },
  "你确认岗位接受本科生": {
    "en": "You've confirmed that this role accepts undergraduates.",
    "zh": "你已确认，这个岗位接受本科生申请。"
  },
  "你确认岗位不接受本科生": {
    "en": "You've confirmed that this role doesn't accept undergraduates.",
    "zh": "你已确认，这个岗位不接受本科生申请。"
  },
  "未确认是否接受本科生": {
    "en": "It isn't confirmed whether undergraduates can apply.",
    "zh": "还不清楚本科生是否可以申请。"
  },
  "毕业年份": {
    "en": "Graduation year",
    "zh": "毕业年份"
  },
  "请补充预计毕业年份": {
    "en": "Add your expected graduation year.",
    "zh": "请先填写预计毕业年份。"
  },
  "不限下限": {
    "en": "No lower limit",
    "zh": "未设下限"
  },
  "不限上限": {
    "en": "No upper limit",
    "zh": "未设上限"
  },
  "你的年份：": {
    "en": "Your graduation year: ",
    "zh": "你的毕业年份："
  },
  "；岗位范围：": {
    "en": "; role's range: ",
    "zh": "；岗位要求："
  },
  "未确认毕业年份限制": {
    "en": "Graduation-year requirements haven't been confirmed.",
    "zh": "毕业年份要求尚未确认。"
  },
  "关键词匹配只供参考；未匹配到不代表不具资格。": {
    "en": "This is a keyword check only. Missing a keyword doesn't mean you're ineligible.",
    "zh": "这里只做关键词对照。没有匹配上，不代表你的专业一定不符合要求。"
  },
  "未确认专业限制": {
    "en": "Major requirements haven't been confirmed.",
    "zh": "专业要求尚未确认。"
  },
  "必需技能": {
    "en": "Required skills",
    "zh": "必备技能"
  },
  "个人档案尚未列出：": {
    "en": "Not yet listed in your profile: ",
    "zh": "你的资料里还没有写明："
  },
  "档案包含所有已确认的必需技能": {
    "en": "Your profile lists all confirmed required skills.",
    "zh": "你的资料中已列出岗位明确要求的全部技能。"
  },
  "未确认哪些技能为必需条件": {
    "en": "It isn't confirmed which skills are mandatory.",
    "zh": "还没有确认哪些技能是必须具备的。"
  },
  "工作授权": {
    "en": "Work authorization",
    "zh": "工作许可"
  },
  "岗位未说明或尚未核对，需向招聘方确认": {
    "en": "The posting doesn't say, or it hasn't been checked. Confirm with the employer.",
    "zh": "岗位没有说明，或尚未核对，需要向招聘方确认。"
  },
  "时间安排": {
    "en": "Schedule",
    "zh": "实习时间"
  },
  "你的可工作时间：": {
    "en": "Your availability: ",
    "zh": "你可以实习的时间："
  },
  "；请与岗位时间逐项核对": {
    "en": "; compare this with the role's schedule.",
    "zh": "；请再与岗位安排核对。"
  },
  "请补充可工作时间并核对岗位安排": {
    "en": "Add your availability and check the role's schedule.",
    "zh": "请填写可以实习的时间，再与岗位安排对照。"
  },
  "此岗位已标记为关闭": {
    "en": "This posting has been marked as closed.",
    "zh": "这个岗位已标记为停止招聘。"
  },
  "虚构教学案例，不是在招岗位": {
    "en": "This is a fictional example, not a live opening.",
    "zh": "这是虚构示例，不是真实招聘岗位。"
  },
  "手动导入，不保证仍在招聘": {
    "en": "This was added manually. Check whether applications are still open.",
    "zh": "这是手动添加的岗位，请确认现在是否仍接受申请。"
  },
  "时间未知": {
    "en": "Date unknown",
    "zh": "时间不详"
  },
  "公开岗位接口曾返回此岗位（": {
    "en": "Found on the public job board (",
    "zh": "上次从公开招聘页面获取（"
  },
  "）；投递前仍需核对": {
    "en": "); check again before applying.",
    "zh": "），申请前请再次确认。"
  },
  "不符合带薪偏好": {
    "en": "Doesn't meet your paid-only preference.",
    "zh": "不符合“只看带薪岗位”的设置。"
  },
  "不符合远程偏好": {
    "en": "Doesn't meet your remote-only preference.",
    "zh": "不符合“只看远程岗位”的设置。"
  },
  "未确认筛选条件": {
    "en": "A selected filter condition hasn't been confirmed.",
    "zh": "有筛选条件尚未确认。"
  },
  "岗位需要 title 和 description 文字字段。": {
    "en": "Each job needs text fields named title and description.",
    "zh": "每个岗位都需要填写 title（岗位名称）和 description（招聘说明）。"
  },
  "岗位 ID 无效。": {
    "en": "This job ID isn't valid.",
    "zh": "岗位编号无效。"
  },
  "毕业年份应为 2000–2099。": {
    "en": "Graduation years must be between 2000 and 2099.",
    "zh": "毕业年份需要在 2000—2099 之间。"
  },
  "毕业年份下限不能大于上限。": {
    "en": "The earliest graduation year can't be later than the latest year.",
    "zh": "最早毕业年份不能晚于最晚毕业年份。"
  },
  "技能必须是文字数组。": {
    "en": "Skills must be an array of text values.",
    "zh": "技能字段需要是文字列表。"
  },
  "个人档案格式错误。": {
    "en": "The profile format isn't valid.",
    "zh": "个人资料的文件格式不正确。"
  },
  "个人档案字段必须是文字。": {
    "en": "Profile fields must contain text.",
    "zh": "个人资料字段需要填写文字。"
  },
  "经历列表格式错误或超过 100 条。": {
    "en": "The experience list is invalid or contains more than 100 entries.",
    "zh": "经历列表格式不正确，或超过了 100 条。"
  },
  "经历格式错误。": {
    "en": "An experience has an invalid format.",
    "zh": "有一段经历的格式不正确。"
  },
  "经历 ID 重复。": {
    "en": "Some experiences have duplicate IDs.",
    "zh": "经历编号重复，请检查后再导入。"
  },
  "招聘来源返回错误：": {
    "en": "The recruiting source returned an error: ",
    "zh": "招聘来源返回错误："
  },
  "招聘系统或公司标识无效。": {
    "en": "The recruiting platform or company board ID isn't valid.",
    "zh": "招聘系统或公司页面标识填写不正确。"
  },
  "岗位接口格式异常。": {
    "en": "The job service returned an unexpected format.",
    "zh": "招聘接口返回的内容无法识别。"
  },
  "岗位接口缺少名称或 ID。": {
    "en": "The job service response is missing a title or ID.",
    "zh": "返回的岗位缺少名称或编号。"
  },
  "请求过大。": {
    "en": "The request is too large.",
    "zh": "发送的内容太多，请精简后重试。"
  },
  "JSON 格式错误。": {
    "en": "The JSON isn't valid.",
    "zh": "JSON 文件格式不正确。"
  },
  "请选择 1–10 条经历及一个岗位。": {
    "en": "Choose one job and between 1 and 10 experiences.",
    "zh": "请选择一个岗位，以及 1—10 段经历。"
  },
  "岗位说明过长。": {
    "en": "The job description is too long.",
    "zh": "招聘说明过长，请适当精简。"
  },
  "经历字段无效或过长。": {
    "en": "An experience field is invalid or too long.",
    "zh": "经历内容格式不正确，或文字过长。"
  },
  "AI 没有返回可审阅的建议。": {
    "en": "The model didn't return any usable suggestions.",
    "zh": "AI 没有返回可用的建议，请重试。"
  },
  "AI 输出格式或经历引用不正确，未应用任何更改。": {
    "en": "The model response or experience references are invalid. Nothing was changed.",
    "zh": "AI 返回的格式或引用经历有误，没有修改你的资料。"
  },
  "AI 改写包含原始经历中没有的数字，已拒绝。": {
    "en": "The model added a number that wasn't in your original experience. That rewrite was rejected.",
    "zh": "AI 改写中出现了原文没有的数字，这次建议已被拦截。"
  },
  "此服务器只接受本机访问。": {
    "en": "This server accepts local access only.",
    "zh": "这个服务器只接受本机访问。"
  },
  "不接受跨站请求。": {
    "en": "Cross-site requests aren't accepted.",
    "zh": "不接受跨站请求。"
  },
  "部署者尚未配置 AI 服务。": {
    "en": "AI hasn't been configured on this server.",
    "zh": "服务器还没有配置 AI 服务。"
  },
  "已有请求正在运行，请稍后重试。": {
    "en": "A request is already running. Please wait and try again.",
    "zh": "已有请求正在处理，请稍等后再试。"
  },
  "需要 application/json。": {
    "en": "The request must use application/json.",
    "zh": "请求需要使用 application/json 格式。"
  },
  "AI 服务地址必须是无凭据的 HTTPS 基础地址。": {
    "en": "Use an HTTPS base URL without embedded credentials for the AI service.",
    "zh": "AI 服务地址需要使用 HTTPS，且不能在网址中包含密钥或账号信息。"
  },
  "模型服务调用失败（": {
    "en": "The model request failed (",
    "zh": "模型调用失败（"
  },
  "），请检查服务配置或额度。": {
    "en": "). Check your provider settings and usage allowance.",
    "zh": "），请检查服务设置和可用额度。"
  },
  "AI 返回内容为空。": {
    "en": "The model returned no content.",
    "zh": "AI 返回的内容为空。"
  },
  "AI 未返回有效 JSON，未应用任何更改。": {
    "en": "The model didn't return valid JSON. Nothing was changed.",
    "zh": "AI 返回的格式不正确，没有修改任何内容。"
  },
  "未找到接口。": {
    "en": "Endpoint not found.",
    "zh": "没有找到这个接口。"
  },
  "请求超时，请稍后再试。": {
    "en": "The request timed out. Please try again.",
    "zh": "请求超时，请稍后再试。"
  },
  "外部服务暂时无法连接。": {
    "en": "Couldn't connect to the external service.",
    "zh": "暂时无法连接外部服务。"
  }
};
let language='en';
export const getLanguage=()=>language;
export function setLanguage(value){language=value==='zh'?'zh':'en';}
export function tr(key){return messages[key]?.[language]??key;}
export function translateMessage(message){
 if(messages[message])return tr(message);
 for(const copy of Object.values(messages))if(copy.en===message)return copy[language];
 return message;
}
