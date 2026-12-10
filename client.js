// 下班倒计时 · 客户端半边。
// 三个席位：
//   1. conversation.session.header.utilities —— 对话头部右对齐的 utilities 行（默认）；
//   2. shell.overlay —— 官方 Frame-wide floating layer，可拖动的浮动胶囊；
//   3. settings.section —— 设置页（宿主不提供自动表单）。
// 胶囊默认显示「倒计时 + 当前天气」，悬停展开详情面板（未来 24 小时横滑 + 未来 3 天）。
window.__ModuleLoader__.load({
  id: 'dsh-my-moyu',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    // 配置命名空间 = cordis.patch.yml 里这一行的 id（宿主按 entry id 投影配置）
    const NS = 'work-countdown';

    // 内置字典：locale 服务未就绪时也能出中文，界面永不残留键名
    const DICT = {
      zh: {
        'label.pill': '下班倒计时',
        'label.start': '上班',
        'label.end': '下班',
        'state.before': '距上班',
        'state.down': '距下班',
        'state.done': '已下班',
        'state.rest': '休息日',
        'wx.clear': '晴',
        'wx.partly': '多云',
        'wx.cloudy': '阴',
        'wx.fog': '雾',
        'wx.drizzle': '毛毛雨',
        'wx.rain': '雨',
        'wx.snow': '雪',
        'wx.shower': '阵雨',
        'wx.snowshower': '阵雪',
        'wx.storm': '雷雨',
        'wx.unknown': '—',
        'panel.today': '今天',
        'panel.tomorrow': '明天',
        'panel.after': '后天',
        'panel.feels': '体感',
        'panel.refresh': '刷新天气',
        'panel.error': '天气更新失败：',
        'panel.empty': '暂无天气数据，请在设置里填写城市',
        'panel.stale': '天气更新失败，显示的是上次结果',
        'panel.work.start': '上班时间',
        'panel.work.end': '下班时间',
        'usage.5h': '5小时',
        'usage.week': '本周',
        'usage.month': '本月',
        'usage.hint': '未配置 OpenCode Go Key',
        'usage.loading': '正在获取用量…',
        'usage.title': 'OpenCode Go 用量情况',
        'usage.refresh': '刷新用量',
        'usage.error': '用量更新失败：',
        // 工具卡中文标签：固定 8 个，顺序与工具行一致（木鱼·算卦·塔罗牌·便笺·农场·取色·时间戳·Base64）
        'tool.fish': '木鱼',
        'tool.tube': '算卦',
        'tool.tarot': '塔罗牌',
        'tool.note': '便笺',
        'tool.farm': '农场',
        'tool.rgb': '取色',
        'tool.ts': '时间戳',
        'tool.b64': 'Base64',
        'fish.title': '敲一下',
        'fish.merit': '功德+1',
        'tube.title': '摇一卦',
        'tarot.title': '抽三张塔罗',
        'tarot.spread': '过去 · 现在 · 未来',
        'tarot.spread.en': 'Past · Present · Future',
        'tarot.past': '过去',
        'tarot.present': '现在',
        'tarot.future': '未来',
        'tarot.upright': '正位',
        'tarot.reversed': '逆位',
        'tarot.sum.0': '三张全正位：牌面顺，事情本身没有卡点，你缺的只是把已经决定的事做完。',
        'tarot.sum.1': '一张逆位：整体在推进，但有一处卡着——那张逆位的牌说的就是卡点在哪。',
        'tarot.sum.2': '两张逆位：阻力明显，多半先要处理自己的犹豫和回避，再谈事情本身。',
        'tarot.sum.3': '三张全逆位：现在不适合硬推。先把三张牌里反复出现的那件事想清楚，再动手。',
        'gua.num': '第',
        'gua.primary': '本卦',
        'gua.changed': '变卦',
        'gua.moves': '动爻',
        'gua.pos.0': '初爻',
        'gua.pos.1': '二爻',
        'gua.pos.2': '三爻',
        'gua.pos.3': '四爻',
        'gua.pos.4': '五爻',
        'gua.pos.5': '上爻',
        'gua.still': '六爻皆静，没有动爻，直接看本卦',
        'gua.close': '关闭',
        'gua.foot': '仅供文化娱乐，不构成任何建议',
        'settings.volume': '音量',
        'settings.volume.desc': '敲木鱼的音量（0 为静音，只保留动画）',
        'settings.usage': '显示用量',
        'settings.usage.desc': '胶囊与详情里显示 OpenCode Go 的 5 小时 / 本周 / 本月已用百分比',
        'keymap.open': '键盘农场',
        'note.title': '便笺',
        'note.ph': '写点什么…',
        'note.done': '办完了',
        'note.close': '关闭',
        'rgb.title': '颜色转换',
        'rgb.ph': '输入或粘贴吸色值',
        'rgb.bad': '格式像 65,118,230 这样（QQ 吸色复制的那串）',
        'rgb.copy': '复制',
        'rgb.copied': '已复制',
        'rgb.grid': '相近色',
        'rgb.axisY': '深浅 -80% → +80%',
        'rgb.axisX': '浓度 -80% → +80%',
        'rgb.custom': '自定义颜色',
        'rgb.cellDone': '已复制 {c}',
        'rgb.pick': '屏幕取色',
        'rgb.flatS': '这个颜色没有彩色分量，横向的浓度轴不会变化',
        'rgb.flatL': '颜色接近纯黑或纯白，纵向两端会重复',
        'ts.title': '时间戳转换',
        'ts.ph': '输入或粘贴时间戳',
        'ts.bad': '只认纯数字的时间戳，秒和毫秒都行',
        'ts.tag': '时间',
        'ts.unit.sec': '按秒解析',
        'ts.unit.ms': '按毫秒解析',
        'b64.title': 'Base64 转换',
        'b64.ph.text': '原文',
        'b64.ph.b64': 'Base64 密文',
        'b64.encode': '编码 ↓',
        'b64.decode': '解码 ↑',
        'b64.bad': '这不是合法的 Base64，或者解出来不是文本',
        // 猜百科
        'tool.encyclopedia': '猜百科',
        'tool.sudoku': '数独',
        'tool.draw': '像素画',
        'tool.poke': '宝',
        'poke.title': '宝可梦属性',
        'poke.search': '查宝可梦',
        'poke.manual': '手动组合',
        'poke.ph': '输入中文名或拼音',
        'poke.hint': '点属性选主属性，再点一格选副属性，再点取消',
        'poke.evo': '进化链',
        'poke.note': '仅按属性计算，特性免疫（如飘浮免疫地面）不包含；数据截至第九世代。',
        'pix.title': '像素画',
        'pix.pen': '画笔',
        'pix.eraser': '橡皮',
        'pix.clear': '清空',
        'pix.export': '导出 PNG',
        'pix.custom': '自定义',
        'pix.bg': '背景',
        'pix.transparent': '透明',
        'sud.title': '数独',
        'sud.new': '新题',
        'sud.dered': '去红',
        'sud.demark': '标记',
        'sud.undo': '撤销',
        'sud.redo': '重做',
        'sud.clear': '清除',
        'sud.win': '填完了，全对',
        'sud.easy': '简单',
        'sud.mid': '中等',
        'sud.hard': '困难',
        'sud.diff': '难度',
        'sud.diffNow': '难度：{v}',
        'sud.draft': '草稿',
        'enc.title': '猜百科',
        'enc.loading': '正在从求闻百科取题…',
        'enc.attempt': '第 {n} 次尝试',
        'enc.new': '换一篇',
        'enc.giveup': '放弃',
        'enc.guess': '猜',
        'enc.all': '全猜',
        'enc.right': '中了',
        'enc.wrong': '这个字不在文章里',
        'enc.dup': '这个字已经猜过了',
        'enc.punct': '标点不用猜',
        'enc.win': '恭喜你猜对了',
        'enc.stats': '猜了 {n} 次 · 命中 {r}%',
        'enc.cat': '分类：{c}',
        'enc.bad.fetch': '取题失败，网络或求闻那边出问题了',
        'enc.bad.title': '标题不是 2–7 个汉字',
        'enc.bad.short': '正文太短，讲不出东西',
        'enc.bad.long': '正文太长，猜起来会累死',
        'enc.bad.char': '标题里的字没在正文中出现',
        'enc.bad.head': '正文里夹着小标题',
        'enc.retry': '换下一篇',
        'keymap.ripe': '可收获',
        'keymap.harvest': '点击收获',
        'keymap.reap': '一键收割',
        'settings.keymap': '键盘统计',
        'settings.keyAnim': '植物摇摆',
        'settings.keySize': '键盘尺寸',
        'settings.keySize.desc': '键盘农场整体大小；屏幕不够会自动收窄',
        'settings.keySize.small': '小',
        'settings.keySize.medium': '中',
        'settings.keySize.large': '大',
        'settings.keyAnim.desc': '键盘农场里的植物轻轻摆动；关掉可以省一点显卡和电',
        'settings.keymap.desc': '只统计 DSH 窗口内按键的累计次数，数据存在本机配置里，不上传',
        'settings.keymap.reset': '清空数据',
        'settings.keymap.total': '总计',
        'settings.keymap.confirm': '确定清空所有按键次数？此操作不可恢复。',
        'settings.title': 'my Moyu',
        'settings.intro': '显示距离下班的倒计时。改完保存立即生效。',
        'settings.start': '上班时间',
        'settings.start.desc': '24 小时制，例如 09:00',
        'settings.end': '下班时间',
        'settings.end.desc': '24 小时制，例如 18:00',
        'settings.days': '工作日',
        'settings.days.desc': '0=周日 … 6=周六；可写 1,2,3,4,5 或 1-5',
        'settings.seconds': '显示秒',
        'settings.seconds.desc': '关闭后只显示到分钟',
        'settings.float': '悬浮胶囊',
        'settings.float.desc': '离开对话头部，变成可拖动的浮窗；位置拖到哪记到哪',
        'settings.city': '天气城市',
        'settings.city.desc': '中文城市名，如 杭州；留空则不显示天气',
        'settings.timeout': '请求超时（秒）',
        'settings.timeout.desc': '直连和代理两条通道都超过这个时间才算失败，默认 30 秒',
        'settings.weather': '显示天气',
        'settings.weather.desc': '胶囊上显示当前天气与温度，悬停展开 24 小时与 3 天',
        'settings.save': '保存',
        'settings.saving': '保存中…',
        'settings.saved': '已保存',
        'settings.failed': '保存失败',
        'settings.noService': '配置服务不可用，当前无法保存',
        'settings.invalid': '下班时间必须晚于上班时间',
        'settings.encPresets': '百科预猜测词组',
        'settings.encPresets.desc': '英文逗号分隔，如：一个,东南西北,年月日；每组在猜百科输入框下方生成按钮，点一下等于连猜组内每个字',
      },
      en: {
        'label.pill': 'Work countdown',
        'label.start': 'Start',
        'label.end': 'End',
        'state.before': 'Starts in',
        'state.down': 'Ends in',
        'state.done': 'Off work',
        'state.rest': 'Day off',
        'wx.clear': 'Clear',
        'wx.partly': 'Partly cloudy',
        'wx.cloudy': 'Overcast',
        'wx.fog': 'Fog',
        'wx.drizzle': 'Drizzle',
        'wx.rain': 'Rain',
        'wx.snow': 'Snow',
        'wx.shower': 'Showers',
        'wx.snowshower': 'Snow showers',
        'wx.storm': 'Thunderstorm',
        'wx.unknown': '—',
        'panel.today': 'Today',
        'panel.tomorrow': 'Tomorrow',
        'panel.after': 'Day after',
        'panel.feels': 'Feels',
        'panel.refresh': 'Refresh weather',
        'panel.error': 'Weather update failed: ',
        'panel.empty': 'No weather data yet. Set a city in settings.',
        'panel.stale': 'Weather update failed; showing the last result',
        'panel.work.start': 'Work start',
        'panel.work.end': 'Work end',
        'usage.5h': '5h',
        'usage.week': 'Week',
        'usage.month': 'Month',
        'usage.hint': 'No OpenCode Go key configured',
        'usage.loading': 'Fetching usage…',
        'usage.title': 'OpenCode Go usage',
        'usage.refresh': 'Refresh usage',
        'usage.error': 'Usage update failed: ',
        'tool.fish': 'Mokugyo',
        'tool.tube': 'Gua',
        'tool.tarot': 'Tarot',
        'tool.note': 'Note',
        'tool.farm': 'Farm',
        'tool.rgb': 'Color',
        'tool.ts': 'Time',
        'tool.b64': 'Base64',
        'fish.title': 'Knock',
        'fish.merit': 'Merit +1',
        'tube.title': 'Draw a hexagram',
        'tarot.title': 'Draw three tarot cards',
        'tarot.spread': 'Past · Present · Future',
        'tarot.spread.en': 'Past · Present · Future',
        'tarot.past': 'Past',
        'tarot.present': 'Present',
        'tarot.future': 'Future',
        'tarot.upright': 'Upright',
        'tarot.reversed': 'Reversed',
        'tarot.sum.0': 'All upright: the line is clear, nothing is stuck — you just need to finish what you already decided.',
        'tarot.sum.1': 'One reversed: things are moving, with one snag; that card is where it is.',
        'tarot.sum.2': 'Two reversed: resistance is real — deal with your own hesitation before the matter itself.',
        'tarot.sum.3': 'All reversed: do not force it now. Get clear on the thing that keeps repeating, then move.',
        'gua.num': 'No.',
        'gua.primary': 'Primary',
        'gua.changed': 'Changed',
        'gua.moves': 'Moving lines',
        'gua.pos.0': 'line 1',
        'gua.pos.1': 'line 2',
        'gua.pos.2': 'line 3',
        'gua.pos.3': 'line 4',
        'gua.pos.4': 'line 5',
        'gua.pos.5': 'line 6',
        'gua.still': 'No moving line — read the primary hexagram as it stands',
        'gua.close': 'Close',
        'gua.foot': 'For cultural entertainment only; not advice of any kind',
        'settings.volume': 'Volume',
        'settings.volume.desc': 'Knock volume (0 = silent, animation only)',
        'settings.usage': 'Show usage',
        'settings.usage.desc': 'Show OpenCode Go usage (5h / week / month, used %) in the pill and the panel',
        'keymap.open': 'Keyboard farm',
        'note.title': 'Sticky note',
        'note.ph': 'Jot something down…',
        'note.done': 'Done',
        'note.close': 'Close',
        'rgb.title': 'Color converter',
        'rgb.ph': 'Paste a picked color',
        'rgb.bad': 'Format like 65,118,230 (what the eyedropper copies)',
        'rgb.copy': 'Copy',
        'rgb.copied': 'Copied',
        'rgb.grid': 'Nearby shades',
        'rgb.axisY': 'Light -80% → +80%',
        'rgb.axisX': 'Saturation -80% → +80%',
        'rgb.custom': 'Custom color',
        'rgb.cellDone': 'Copied {c}',
        'rgb.pick': 'Pick from screen',
        'rgb.flatS': 'No colorful component: the horizontal axis will not change',
        'rgb.flatL': 'Near pure black or white: both vertical ends repeat',
        'ts.title': 'Timestamp',
        'ts.ph': 'Paste a timestamp',
        'ts.bad': 'Digits only — seconds or milliseconds',
        'ts.tag': 'Time',
        'ts.unit.sec': 'Read as seconds',
        'ts.unit.ms': 'Read as milliseconds',
        'b64.title': 'Base64 converter',
        'b64.ph.text': 'Plain text',
        'b64.ph.b64': 'Base64',
        'b64.encode': 'Encode ↓',
        'b64.decode': 'Decode ↑',
        'b64.bad': 'Not valid Base64, or it does not decode to text',
        // 猜百科
        'tool.encyclopedia': 'Quiz',
        'tool.sudoku': 'Sudoku',
        'tool.draw': 'Pixels',
        'tool.poke': 'Poké',
        'poke.title': 'Pokémon Types',
        'poke.search': 'Search',
        'poke.manual': 'Manual',
        'poke.ph': 'Chinese name or pinyin',
        'poke.hint': 'Tap a type for primary, another for secondary, again to clear',
        'poke.evo': 'Evolution',
        'poke.note': 'Type chart only; ability immunities (e.g. Levitate vs Ground) excluded. Data up to Gen IX.',
        'pix.title': 'Pixel Art',
        'pix.pen': 'Pen',
        'pix.eraser': 'Eraser',
        'pix.clear': 'Clear',
        'pix.export': 'Export PNG',
        'pix.custom': 'Custom',
        'pix.bg': 'BG',
        'pix.transparent': 'Transparent',
        'sud.title': 'Sudoku',
        'sud.new': 'New',
        'sud.dered': 'Clear red',
        'sud.demark': 'Mark all',
        'sud.undo': 'Undo',
        'sud.redo': 'Redo',
        'sud.clear': 'Clear',
        'sud.win': 'Solved, all correct',
        'sud.easy': 'Easy',
        'sud.mid': 'Mid',
        'sud.hard': 'Hard',
        'sud.diff': 'Level',
        'sud.diffNow': 'Level: {v}',
        'sud.draft': 'Notes',
        'enc.title': 'Guess the Article',
        'enc.loading': 'Fetching an article from Qiuwen…',
        'enc.attempt': 'attempt {n}',
        'enc.new': 'Next',
        'enc.guess': 'Guess',
        'enc.all': 'All',
        'enc.giveup': 'Give up',
        'enc.right': 'Hit',
        'enc.wrong': 'That character is not in the article',
        'enc.dup': 'You already guessed that one',
        'enc.punct': 'Punctuation is free',
        'enc.win': 'You got it',
        'enc.stats': '{n} guesses · {r}% hit',
        'enc.cat': 'Category: {c}',
        'enc.bad.fetch': 'Fetch failed — network or Qiuwen is down',
        'enc.bad.title': 'Title is not 2–7 Chinese characters',
        'enc.bad.short': 'Body is too short',
        'enc.bad.long': 'Body is too long',
        'enc.bad.char': 'Title characters are missing from the body',
        'enc.bad.head': 'Body contains sub-headings',
        'enc.retry': 'Next article',
        'keymap.ripe': 'Ripe',
        'keymap.harvest': 'Click to harvest',
        'keymap.reap': 'Harvest all',
        'settings.keymap': 'Keyboard stats',
        'settings.keyAnim': 'Plant sway',
        'settings.keySize': 'Keyboard size',
        'settings.keySize.desc': 'Overall size of the keyboard farm; it shrinks automatically if the screen is too narrow',
        'settings.keySize.small': 'Small',
        'settings.keySize.medium': 'Medium',
        'settings.keySize.large': 'Large',
        'settings.keyAnim.desc': 'Plants in the keyboard farm sway gently; turning it off saves a little GPU and battery',
        'settings.keymap.desc': 'Counts key presses inside this DSH window only; stored locally as plugin config',
        'settings.keymap.reset': 'Reset all',
        'settings.keymap.total': 'Total',
        'settings.keymap.confirm': 'Clear all key counts? This cannot be undone.',
        'settings.title': 'my Moyu',
        'settings.intro': 'Shows the remaining time until the end of the workday. Changes apply as soon as you save.',
        'settings.start': 'Start time',
        'settings.start.desc': '24-hour clock, for example 09:00',
        'settings.end': 'End time',
        'settings.end.desc': '24-hour clock, for example 18:00',
        'settings.days': 'Workdays',
        'settings.days.desc': '0 = Sunday … 6 = Saturday; accepts 1,2,3,4,5 or 1-5',
        'settings.seconds': 'Show seconds',
        'settings.seconds.desc': 'When off, the countdown shows hours and minutes only',
        'settings.float': 'Floating capsule',
        'settings.float.desc': 'Detach from the conversation header into a draggable pill',
        'settings.city': 'Weather city',
        'settings.city.desc': 'Chinese city name, for example 杭州; leave empty to hide weather',
        'settings.timeout': 'Request timeout (s)',
        'settings.timeout.desc': 'Fail only when both the direct and proxied request exceed this; 30s by default',
        'settings.weather': 'Show weather',
        'settings.weather.desc': 'Current condition and temperature in the pill; hover to expand 24 hours and 3 days',
        'settings.save': 'Save',
        'settings.saving': 'Saving…',
        'settings.saved': 'Saved',
        'settings.failed': 'Save failed',
        'settings.noService': 'The settings service is unavailable, so nothing can be saved',
        'settings.invalid': 'The end time must be later than the start time',
        'settings.encPresets': 'Encyclopedia preset guesses',
        'settings.encPresets.desc': 'Comma-separated groups, e.g. one,东南西北,年月日; each becomes a button under the encyclopedia guess input that guesses every character at once',
      },
    };

    // 六十四卦：卦序 / 卦名 / 六爻（自下而上，1=阳）/ 上下卦象 / 卦辞 / 白话总述
    // 卦辞为《周易》原文（公有领域）；白话为本次自撰。原始数据集按综卦位反转校正后逐卦核验。
    var GUA = [
      [1, "乾", "111111", "天天", "元亨，利贞。", "六爻全阳，天上只有一条龙在跑，从头到尾没歇过。这卦讲的是劲头：想法多、动作快，开新局、抢主位、扛硬活都是你的场子。但龙的毛病也在劲上——冲得太急容易越级顶撞，亮得太足容易招人眼红。真正难的不是往前跑多久，而是知道哪一步该收。心里有底气，嘴上留三分；夜里翻来覆去想的那些事，白天别拿去跟人争。撑得住的人，最后才笑。"],
      [2, "坤", "000000", "地地", "元亨，利牝马之贞。君子有攸往，先迷后得主，利西南得朋，东北丧朋。安贞，吉。", "六爻全阴，像大地一样只承受、不争夺。这卦不催你出头，而是让你把根扎在别人看不见的地方：上面的意思你能落地，下面的人你能带住，节奏别自己去抢。感情里多照顾、少主张，钱上踏实攒、别赌，跟人相处跟对人比争第一有用。坤的难处在于容易委屈自己，忍着忍着就成了没有声音的人。厚不是没有边界，是知道自己能让，也知道什么时候不让。"],
      [3, "屯", "100010", "水雷", "元亨，利贞，勿用有攸往，利建侯。", "雷在水下，万物刚冒头，什么都别扭。新工作、新关系、新项目的第一段路都是这个样子：计划赶不上变化，问谁都说不上话，钱也周转不开。这卦不是让你放弃，而是让你别急着开花。先把眼前最小的一件麻烦解决掉，再去找一个真能搭手的人。起步期最怕两件事，一是硬扛，二是乱许诺。扛过这一段，后面反而顺，因为根已经扎下去了。"],
      [4, "蒙", "010001", "山水", "亨。匪我求童蒙，童蒙求我。初筮告，再三渎，渎则不告。利贞。", "山下有雾，看不清路，这卦说的就是不懂。不懂不丢人，装懂才要命。该请教就请教，找一个真在行的人带一带，比你自己瞎摸半年强。但有个分寸：同一个问题问到第三遍，人家就懒得理你了，问之前先自己想过。感情上还没看清对方，别急着投入；钱上不懂的东西一律别碰，该花的咨询费别省。雾散不散不全看天，也看你愿不愿意往前走一步。"],
      [5, "需", "111010", "水天", "有孚，光亨，贞吉。利涉大川。", "云在天上，雨还没落下来。这卦的功课只有一个字，等。等批复、等回音、等对方先表态，急着催反而坏事。能力你有，条件也差不多，缺的就是那个时间点。等的时候别闲着：把材料备齐，把手感练热，关系别断。感情上别急着表白或者摊牌，火候没到，说了就是逼人。钱上等得起的才是你的，提前透支的都是别人的。"],
      [6, "讼", "010111", "天水", "有孚，窒。惕中吉。终凶。利见大人，不利涉大川。", "天往上走，水往下流，两边越走越远，这就是争。争端起来了，第一件事不是争赢，是留证据、找中间人、把话摊在明面上。撕破脸最简单，也最贵，就算赢了官司，人情、时间、心气全搭进去。感情里吵架别翻旧账，翻一次少一分。钱上有纠纷早清算，拖着的利息比本金还狠。这一卦真正教的是：有时候少说一句，比说对一百句都值。"],
      [7, "师", "010000", "地水", "贞，丈人，吉无咎。", "地里有水，是藏着的兵。带队伍、做项目、扛一件事，靠的不是你最能打，而是规矩清、赏罚明、有人服。谁负责什么先说清楚，出了问题就按事先讲好的办，别临时讲情面。感情也一样，关系要有分工，一个人全包早晚会累垮。钱上大额支出要提前计划，别拍脑袋。最怕队伍里搞小圈子，人心一散，仗就没法打了。"],
      [8, "比", "000010", "水地", "吉。原筮元永贞，无咎。不宁方来，后夫凶。", "水在地上，一滴一滴汇成一片。这卦讲的是靠近：找人合伙、找靠山、找同伴，都要趁早，来得晚的，位置已经被人坐了。选人要选正的，别因为对方热情就贴上去，热情最容易变。合伙的账要清楚，越亲近越要写明白。感情上该主动就主动，别等别人先动了手再后悔。这卦最实在的一句是：你对谁好，要早一点让人知道。"],
      [9, "小畜", "111011", "风天", "亨。密云不雨，自我西郊。", "风在天上吹，云聚起来了却下不成雨。方向没错，就是火候和资源都差一口气。这时候能做小事，不能接大活：先把流程跑顺、把手感练熟、把人脉铺开，别硬上大项目。感情上小摩擦不断，别每件都上纲上线，忍一忍就过去了，忍不住就成了大吵。钱上正是攒的时候，别看着别人赚就跟着下重注。"],
      [10, "履", "110111", "天泽", "履虎尾，不咥人，亨。", "踩在老虎尾巴上，老虎却没回头咬你。这卦说的是一种很窄的处境：位置不对、靠得太近、随时可能出事，但只要守着规矩、把话说得客气、把事做得周全，就能平安过去。这种时候最忌讳创新和逞能，越想显本事越容易翻车。感情上措辞要小心，一句话说重了就是一道疤。钱上别碰擦边的事。礼数到位，麻烦自然就少。"],
      [11, "泰", "111000", "地天", "小往大来，吉亨。", "地在上面，天在下面，阴阳换了个位置，反而通了。上下通气、里外顺畅，这是难得的好时候：该争取的争取，该推进的推进，别因为怕出错而错过窗口。感情顺的时候正适合谈未来，钱上可以适度扩张，人际正是攒情分的时候。但泰后面跟着否，顺到极处就要转，所以顺的时候留一手，别把话说满，也别把力气用尽。"],
      [12, "否", "000111", "天地", "否之匪人，不利君子贞，大往小来。", "天在上面自顾自往上，地在下面自顾自往下，中间就断了。想推的事推不动，想见的人见不着，说什么都被误读。这时候硬推，只会把自己耗干。该做的是守：守住现金流，守住身体，守住在意的那点关系，把内功练起来。感情冷下来了别追问，越追越远，各自安静几天反而好。社交也收一收，别硬凑热闹。"],
      [13, "同人", "101111", "天火", "同人于野，亨。利涉大川，利君子贞。", "火在天上，照着所有人，不分远近。这卦讲的是把事摆在公处：合作、结盟、做事，要公开、要讲公心，别在底下去拉扯算计。你越透明，人越敢跟你合伙。感情上朋友圈里可能真有戏，但暧昧不清最伤人，也最耗时间。钱上一起赚可以，账要晒出来。这一卦的底气来自一句：我不占你便宜，你也别想占我的。"],
      [14, "大有", "111101", "火天", "元亨。", "火在天上，照得万物都亮。收获、成绩、被看见，这卦是顺的，但顺得越明显，越要会分。功劳别独占，钱别独吞，人情让出去一点，位置才坐得稳。你可能会被捧着，被夸多了人就容易飘，一飘就开始做错判断。感情上对方在仰视你，记得蹲下来一点。钱上分出去的那部分不是损失，是保险。"],
      [15, "谦", "001000", "地山", "亨，君子有终。", "山藏在地底下，明明有高度却不露出来。这是六十四卦里最少凶险的一卦：有本事不显摆，机会自己会来；让一步，路反而宽。感情上低姿态有优势，越不急越有人愿意靠近。钱上稳中有进，别暴进暴退。跟人相处，这一卦几乎不会得罪人。但谦不是自卑，心里得真知道自己有本事，只是不必说出口。"],
      [16, "豫", "000100", "雷地", "利建侯，行师。", "雷从地里冒出来，先闷响一声，接着万物都松快了。顺势、顺心、顺人意的时期，适合布局，也适合把拖了很久的事办掉。但乐容易过头：一高兴就许诺，一热闹就忘了正事，手上有点闲钱就乱花。这一卦真正的提醒是，趁现在高兴，把后面的坑先填了。感情里轻松愉快是好事，但别许下自己做不到的承诺。"],
      [17, "随", "100110", "泽雷", "元亨利贞，无咎。", "泽里藏着雷，秋天该收的收，冬天该藏的藏。这卦讲的是跟着走：势头往哪边去，你就往哪边站，别在别人都转身的时候自己另起炉灶。但跟随不是盲从，动身之前先把规矩说清楚，谁说了算、做到什么份上、出问题怎么办。感情里顺着对方的节奏，硬掰只会掰断。钱上随大流可以，但先看清大流到底去哪。跟对人，比说对话更重要。"],
      [18, "蛊", "011001", "山风", "元亨，利涉大川。先甲三日，后甲三日。", "山下起风，东西放久了生虫。这卦讲的是积弊：拖着的旧账、放坏的流程、将就了很久的关系，现在到了该动手的时候。不修它会继续烂，修的时候疼，但修完就是新的。感情里旧账该谈一次谈清，谈完别再翻。钱上该止损的止损，该舍的舍。最忌讳的是知道了还捂着，捂着只会更烂，烂到最后连根都要挖掉。"],
      [19, "临", "110000", "地泽", "元，亨，利，贞。至于八月有凶。", "地上面是泽，土厚水润，万物往上长。你正站在一个有势的位置上，说话有人听、做事有人跟。这时候的功课是往下看：对下面的人厚道一点，别拿位置压人。感情上主动靠近是好事，但别居高临下。钱上进项在涨，注意别冲太快，涨的时候最容易把风险看小。你现在说的话权重比以前大，慎言就是修行。"],
      [20, "观", "000011", "风地", "盥而不荐，有孚顒若。", "风吹过大地，什么都看得见。这卦讲的是观察：先看，再动。看别人怎么做，别只听他怎么说；看自己哪里虚，别光看哪里强。感情上多观察对方的行为习惯，那比甜言蜜语准得多。钱上还在观察期，别下重注。跟人相处，你的示范比你的嘴更有说服力，别人学的是你怎么做，不是你怎么讲。"],
      [21, "噬嗑", "100101", "火雷", "亨。利用狱。", "雷声底下夹着电，嘴里咬着硬东西，得使劲咬断。这卦讲的是卡点：有个问题绕不过去，讲情面讲不通，只能按规矩硬啃下来。该讲道理就讲道理，该走程序就走程序，拖一天多一天的利息。感情上有疙瘩就说开，说开可能会疼，但总比耗着强。钱上该清算的清算，别指望它自己消失。把话说到透，比绕一百个弯子都省事。"],
      [22, "贲", "101001", "山火", "亨。小利有攸往。", "山下有火，光照在石头上，好看但不深。这卦讲的是包装：适度的修饰能加分，能让人愿意靠近你；但装得太过，反而盖住了里面真正的东西。感情上仪式感有用，但只靠仪式撑不住关系。钱上别把钱花在面子上，面子是最不保值的资产。跟人相处，体面重要，真诚更重要，两样都有才稳。"],
      [23, "剥", "000001", "山地", "不利有攸往。", "山压在地上，一层一层往下剥。这卦讲的是消退：手里的东西正在变少，位置正在被削弱，说不上是谁的错，就是时候到了。这时候别争、别冒头、别硬撑，越挣扎掉得越快。感情上关系在掉温，硬拉只会更凉。钱上别投、别借出。要做的事只有一件：把自己稳住，等这一阵风过去，风过去了你还在，就是赢。"],
      [24, "复", "100000", "地雷", "亨。出入无疾，朋来无咎。反复其道，七日来复，利有攸往。", "雷在地底下动了一下，一阳回来了。最冷的时候过去了，转机已经出现，但还很小，像刚冒头的芽。这时候最该做的是回头：把之前丢下的功课补上，把断掉的联系接回去，把错过的道歉补上。感情上分开的还有可能，但别急，急就毁了。钱上慢慢回血，别一看见回暖就一把梭。转机是给有耐心的人准备的。"],
      [25, "无妄", "100111", "天雷", "元亨，利贞。其匪正有眚，不利有攸往。", "天下打雷，万物各按各的本分长。这卦讲的是不妄为：该做的做，不该伸手的地方别伸。耍小聪明最伤，因为小聪明总在关键处露馅。感情上别试探、别演，真诚是最省力的活法。钱上意外之财别贪，意外之灾也不全是你的错。跟人相处，不惹事，事也不来惹你，这就是最大的顺。"],
      [26, "大畜", "111001", "山天", "利贞，不家食吉，利涉大川。", "山里有天，藏得下很大的东西。这卦讲的是蓄：攒本事、攒资源、攒信用，都到了该往深处走的时候。这段时间不适合出手，适合变强，因为出手的机会只有那么几次，你现在的分量还不够。感情上把关系往深里做，别求快。钱上存得住才是你的，存不住的都只是路过。平时多帮人，关键时刻才有人帮你。"],
      [27, "颐", "100001", "山雷", "贞吉。观颐，自求口实。", "山下有雷，嘴在动，边吃边说。这卦讲的是养：靠自己的本事吃饭，别指望别人喂你；嘴上也要有分寸，不该说的话咽回去。感情上日常的照顾比豪言壮语管用得多，一碗热汤胜过十句承诺。钱上量入为出，挣多少花多少最稳。跟人相处，管住嘴，不传话，很多麻烦本来就不该发生。"],
      [28, "大过", "011110", "泽风", "栋桡，利有攸往，亨。", "泽水淹过树顶，梁已经弯了。这卦讲的是超载：担子已经比你能扛的重，硬撑下去只会塌。要么减负，要么换方法，要么认输重来，三条路都比硬扛强。感情上关系正在承压，别再加码，先把多余的要求放下。钱上杠杆太高，先降下来。非常时期可以用非常办法，别怕破一次例，规矩是为人服务的。"],
      [29, "坎", "010010", "水水", "习坎，有孚，维心亨，行有尚。", "水一个坑接一个坑，坑里还是水。这卦讲的是险：麻烦不是一件事，是一串事，处理完一个马上来下一个。这时候唯一的办法是一次只解决一个，别想着一把全清。感情上反复摩擦，别在情绪最上头的时候做决定，等心平了再说。钱上现金为王，别冒险。跟人相处少承诺、多守约，信用是险中唯一能带走的东西。"],
      [30, "离", "101101", "火火", "利贞，亨。畜牝牛，吉。", "火在火上，两团火互相照着，才烧得久。这卦讲的是依附：你一个人亮不了太久，得靠平台、靠团队、靠一个能托住你的东西。但依附不等于寄生，你得先自己有光，别人才愿意让你靠。感情上热烈是好事，可光靠激情烧不久，得有日常的柴。钱上靠主业稳一点，别指望偏财。你的光要能照到别人，才有人愿意跟。"],
      [31, "咸", "001110", "泽山", "咸，亨，利贞，取女吉。", "山上有泽，山是硬的，泽是软的，一硬一软之间就通了。这卦讲的是感应：不是靠道理说服，是靠气场和默契。有些事你按流程推不动，换成私下聊一次反而通了。感情上正是来电的时候，顺势而为，别用力过猛。钱上跟着直觉走可以，但别全押。跟人相处，真诚的感染力比技巧强得多。"],
      [32, "恒", "011100", "雷风", "亨，无咎，利贞，利有攸往。", "雷在风里响，风一直在吹，雷一直在响。这卦讲的是恒：不是某一次做对，是每一次都还愿意做。长期主义最枯燥，也最值钱，换赛道换得勤的人，永远在起跑线上。感情上稳定压倒一切，别折腾，折腾一次要修很久。钱上是定投式的耐心，别追求一夜翻倍。老朋友比新人脉值钱，因为时间已经替你们筛过了。"],
      [33, "遁", "001111", "天山", "亨，小利贞。", "天在上，山在下，山往后退，天还在。这卦讲的是退：不是败退，是主动退出。位置不对、势头不对、人心不对的时候，退一步反而是保全。留着力气，才有下一次出手的机会。感情上给彼此空间，别死盯着，盯得越紧跑得越快。钱上落袋为安，别贪最后一口。退场要退得体面，别撕破脸，日后的路还长。"],
      [34, "大壮", "111100", "雷天", "利贞。", "雷在天上，声势大得吓人。这卦讲的是壮：势头正猛，力气正足，做什么都有底气。但壮有两面，用得好是威慑，用不好是伤人伤己。最容易犯的错是仗着强就横冲直撞，撞到最后自己先断。感情上你太强势，对方会一点点往后退。钱上别加杠杆。赢了道理、输了关系，这笔账永远不划算。"],
      [35, "晋", "000101", "火地", "康侯用锡马蕃庶，昼日三接。", "太阳从地上升起来，光照得越来越远。这卦讲的是上：上升期，适合主动争取，适合露脸，别缩在后面等被看见。但上升要靠正当，光明正大地来，别走后门，因为上升期做的每件事都会被翻出来看。感情上关系适合往前推一步，别停在原地。钱上收入在涨，可以规划，但别把未来说得太满。"],
      [36, "明夷", "101000", "地火", "利艰贞。", "太阳掉进地里，光被埋住了。这卦讲的是藏：环境不好，说了没人听，出头就被打。这时候不是认输，是把锋芒收起来，把证据留好，把话咽下去，等天再亮。感情上被误解了别急着辩，越辩越像有鬼。钱上别露财，别显摆。跟人相处低调一点，等这一阵过去，你现在忍住没说的那些话，将来都会算数。"],
      [37, "家人", "101011", "风火", "利女贞。", "风从火里生出来，火在屋里烧，光只照自己家。这卦讲的是内：家里的事、团队的事，先安排明白。谁负责什么，什么能做、什么不能做，先立规矩，规矩立好了，日子就太平。感情上家内事讲和睦，别翻旧账，翻一次薄一分。钱上家庭账目要清，糊涂账最伤感情。内部稳了，外面再大的风也吹不动。"],
      [38, "睽", "110101", "火泽", "小事吉。", "火往上烧，泽往下流，两个背对着走。这卦讲的是分歧：想法不一样，走不到一处去。这时候别指望说服对方，也别说「我们本来可以」，先把能一起做的事做了，做不了的就各干各的。感情上三观有差就是有差，别骗自己能改得动谁。钱上各管各的更省事。求同存异不是妥协，是承认人和人本来就不一样。"],
      [39, "蹇", "001010", "水山", "利西南，不利东北；利见大人，贞吉。", "山上有水，路断了，前面走不过去。这卦讲的是阻：硬要往前闯，只会把自己弄得满身伤。这时候正确的做法是往回走，不是逃，是重新找路，或者找明白人问一句，一句话可能省你半年。感情上别硬来，先冷一冷。钱上别投。这一卦最珍贵的是那句老话：行有不得，反求诸己。"],
      [40, "解", "010100", "雷水", "利西南，无所往，其来复吉。有攸往，夙吉。", "雷在雨里，雨落下来，结的疙瘩松开了。这卦讲的是解：憋着的事终于有出口，僵住的局终于能动。松开之后最要紧的是收尾，别拖出第二波，也别人一松就又回头去碰旧账。感情上误会解开了就往前看，别反复提，反复提等于把它又系上。钱上解套了就别再回去。该道歉的赶早道歉，迟了就变味。"],
      [41, "损", "110001", "山泽", "损：有孚，元吉，无咎，可贞，利有攸往。曷之用，二簋可用享。", "山下有泽，泽往上升，山往下让，损了上面补了下面。这卦讲的是舍：舍掉低效的事、舍掉不必要的关系、舍掉撑场面的花销，换来的是真正重要的东西。舍的时候要真心，边舍边算账，那就白舍了。感情上让一步不是输，是换一条更长的路。钱上该花的钱别省，该省的别乱花。"],
      [42, "益", "100011", "风雷", "利有攸往，利涉大川。", "风雷相益，上面让利给下面，下面长出力气。这卦讲的是益：势头在往好的方向走，趁这个时候多做一点，收益会放大。但你拿了好处，别忘分出去，只顾自己拿的人，下一次就没人愿意一起做。感情上你正被爱着，记得回馈，别把对方的好当理所当然。钱上进项好，记得留一部分，别全花在当下。"],
      [43, "夬", "111110", "泽天", "扬于王庭，孚号，有厉，告自邑，不利即戎，利有攸往。", "泽水漫到天上，水气顶不住了要决口。这卦讲的是决：该断的事必须断，该说的话必须说，拖着只会让事情发酵成更大的祸。但决也有分寸，把人逼到墙角，他反手就是一刀。留一条退路给对方，也是留给自己。感情上该断的关系要断，但要体面。钱上别一冲动就清仓或者梭哈，决断不等于赌博。"],
      [44, "姤", "011111", "天风", "女壮，勿用取女。", "天下有风，风吹到哪儿都遇得上。这卦讲的是遇：不期而遇的机会，或者不请自来的诱惑。看着好的人和事，先查底细，热情来得太快的东西，往往凉得也快。感情上有诱惑出现，先想清楚后果再靠近。钱上看上去稳的局，多问一句。跟人相处，突然热络起来的，观察一阵再说。"],
      [45, "萃", "000110", "泽地", "亨。王假有庙，利见大人，亨，利贞。用大牲吉，利有攸往。", "泽在地上，水聚成一片。这卦讲的是聚：人聚起来了，资源凑齐了，正是办事的时候。但人一多，没有主事的人就会散，规矩要在聚之前定，别等起了争执再立规矩。感情上朋友多不是坏事，但别乱了分寸。钱上合伙、集资要走规范，越熟越要有字据。人心聚起来很慢，散起来很快。"],
      [46, "升", "011000", "地风", "元亨，用见大人，勿恤，南征吉。", "地上面长树，一寸一寸往上。这卦讲的是升：一步一步往上走，别跳级。跳级看起来快，实际上把该打的基础都跳过去了，迟早要回来补。感情上慢慢加深，别急着一步到位。钱上稳步增长最可靠，别赌。跟人相处靠口碑一点点攒，口碑是一寸一寸长出来的，也是最不容易塌的。"],
      [47, "困", "010110", "泽水", "亨，贞，大人吉，无咎，有言不信。", "泽里的水漏光了，只剩下困。这卦讲的是困：卡住了，说什么都没人信，做什么都被怀疑。这时候最忌讳的是拼命解释，越说越乱。正确做法是少说多做，用结果说话，把能控制的一点点做好。感情上说什么都像在吵架，先安静几天。钱上现金吃紧，别外借。困到极处会转过，但转之前你得撑住。"],
      [48, "井", "011010", "水风", "改邑不改井，无丧无得，往来井井。汔至，亦未繘井，羸其瓶，凶。", "木在水的下面，井打在很深的地方。这卦讲的是井：把自己这口井淘干净，别老想着换地方。换个地方还是那口井，问题不在环境，在你有没有把水淘清。感情上日常的养护比激情重要，激情会退，井水不会。钱上稳定的造血比一夜暴富可靠。有用的人，永远有人来找，这就是最稳的资本。"],
      [49, "革", "101110", "泽火", "巳日乃孚，元亨利贞，悔亡。", "泽里有火，水火相争，非得变个样子才能共存。这卦讲的是革：该改就改，但变革最讲究时机，早了没人跟，晚了来不及。改之前先把人沟通好，把规矩说清楚，别一边改一边解释。感情上要么改模式，要么散，反复横跳最伤。钱上该调整结构就调整，别硬撑着老路子。"],
      [50, "鼎", "011101", "火风", "元吉，亨。", "木上有火，架锅煮饭，把生的煮成熟的。这卦讲的是鼎：换了新锅，也得先把底下的火点稳。进新局、换新岗、起新项目，先打地基，再用人。人放错位置，锅再好也煮不熟。感情上关系升级，双方都得让出一点位置来。钱上新项目起步期别铺太大，火还没稳就摊大，容易糊。"],
      [51, "震", "100100", "雷雷", "亨。震来虩虩，笑言哑哑。震惊百里，不丧匕鬯。", "雷声突然炸开，震得人腿软。这卦讲的是震：突发的变故，谁都躲不开。第一反应不该是恐慌，而是稳住，先站稳，再看清了，再动。被吓一跳的误会，别越扩越大。钱上别被消息吓着乱操作，慌里慌张做的决定，九成是错的。你惊到的人，先去安抚，镇得住场的人才配得上机会。"],
      [52, "艮", "001001", "山山", "艮其背，不获其身，行其庭，不见其人，无咎。", "两座山叠在一起，谁也过不去。这卦讲的是止：该停就停，停不是懒，是看清。一直往前冲的人，往往不知道自己已经冲到了什么地方。感情上别追得太紧，给个暂停，暂停之后再看还剩下什么。钱上暂停投入。跟人相处，该拒绝就拒绝，痛快地说不，比拖着答应省事。"],
      [53, "渐", "001011", "风山", "女归吉，利贞。", "山上有木，树一点一点长高。这卦讲的是渐：按部就班，别想着一夜成事。渐的力量在于不停，慢不要紧，停了才要紧。感情上慢慢来，急了会散，散得比慢慢来还快。钱上慢慢积累，别指望暴富。跟人相处，关系是一步步处出来的，跳过的步骤迟早要补回来。"],
      [54, "归妹", "110100", "雷泽", "征凶，无攸利。", "泽上有雷，姑娘出嫁了，位置却不太对。这卦讲的是位：你进了一个局，位置比你想要的低，或者名分还没定下来。这时候别急着上位，越急越被看轻。感情上别为了凑合而凑合，凑合出来的关系最耗人。钱上别拿未来的钱办现在的事。名分没定之前，别投入太多。"],
      [55, "丰", "101100", "雷火", "亨，王假之，勿忧，宜日中。", "雷在火上，火在雷上，光盛到了极点。这卦讲的是丰：正当年景最好的时候，该办的大事抓紧办。但丰后面跟着的是旅，盛极就要转，所以越是旺越要想回落，把该留的后路留好。感情上热得发烫的时候留一点余地，别把话说死。钱上赚得到不算本事，守得住才算。热闹的时候别忘了老朋友，散场时只有他们还在。"],
      [56, "旅", "001101", "火山", "小亨，旅贞吉。", "山上有火，火烧得快，走得也快。这卦讲的是旅：人在外头，客居他乡，没有根基。这时候守规矩、客气、别越位，走到哪儿都方便；一旦逞能，就是给自己找麻烦。感情上异地或者漂泊期，别许兑现不了的承诺。钱上出门在外别露财。人在别人地盘上，姿态低一点不吃亏。"],
      [57, "巽", "011011", "风风", "小亨，利攸往，利见大人。", "风跟着风，一层一层往里钻。这卦讲的是入：不用硬碰，用渗透，把话说软，把事做硬，慢慢渗进去，比正面冲撞有效得多。感情上顺毛捋比讲道理管用，人是被顺出来的，不是被说服的。钱上慢慢渗透市场，别猛推，猛推只会把人推远。跟人相处，说软话，办硬事。"],
      [58, "兑", "110110", "泽泽", "亨，利贞。", "两片泽连在一起，水相互滋润，看着就让人高兴。这卦讲的是悦：开心、受欢迎、气氛好。但悦有两面，靠讨好换来的笑维持不久，靠嘴皮子撑起来的关系一戳就破。感情上开心就好，别把话说得太重。钱上别因为开心就乱花。跟人相处，会说话的人缘好，但别飘，飘起来就没人敢跟你说真话了。"],
      [59, "涣", "010011", "风水", "亨。王假有庙，利涉大川，利贞。", "风在水上吹，水被吹散了。这卦讲的是涣：人心散了，钱散了，力气散了。这时候别急着办事，先聚拢：把人找回来，把话说开，把隔阂化掉。感情上隔阂要主动去化，别等对方先低头。钱上散了先收口，别再往外撤。该组的局，主动组一次，很多事就在一顿饭里解开了。"],
      [60, "节", "110010", "水泽", "亨。苦节，不可贞。", "泽上有水，水满则溢，所以要有个度。这卦讲的是节：有节奏、有节制，别一阵猛一阵停，也别省到把自己省垮。感情上给关系定个度，太黏会窒息，太远会凉。钱上该省省，但别省出病来。跟人相处也要有距离感，距离感不是生分，是让彼此都喘得动气。"],
      [61, "中孚", "110011", "风泽", "豚鱼吉，利涉大川，利贞。", "风吹在泽上，水面有波纹，是里面在动。这卦讲的是孚：诚信。说到的做到，答应过的兑现，时间久了别人信你，很多事就不用反复解释了。感情上真心换真心，玩心眼的早晚被发现。钱上信誉就是资产，急用钱的时候，能借到的都是过去攒下的信用。被人信任，比什么都值钱。"],
      [62, "小过", "001100", "雷山", "亨，利贞，可小事，不可大事。飞鸟遗之音，不宜上，宜下，大吉。", "山上有雷，雷声不大，却停不下来。这卦讲的是小过：小事上可以稍微过一点，大事上千万别。越了界的小事是好意，越了界的大事是祸。飞得低比飞得高安全，姿态放低比强出头安全。感情上小的让步可以有，原则别丢。钱上小钱可以花，大钱别动。跟人相处低调一点，别越级说话。"],
      [63, "既济", "101010", "水火", "亨，小利贞，初吉终乱。", "水在火上，水火各归其位，事情成了。这卦讲的是既济：办成了、安顿好了。但成了之后才是最危险的时候，因为人会松。松一次，之前所有的功夫都在收尾处翻车。感情上稳了就更要用心，别觉得稳了就不用管。钱上保住比扩张重要。跟人相处别因为熟了就不客气，最容易出事的恰恰是自己人。"],
      [64, "未济", "010101", "火水", "亨，小狐汔济，濡其尾，无攸利。", "火在水上，水火还没遇上，事情还没成。这卦讲的是未济：就差最后一步，却始终差着。这时候最怕两件事，一是急，二是松。急的人在最后一步摔，松的人在最后一步漏。感情上还没到定局的时候，别急着摊牌。钱上别在最后一刻冒险。最后一步别失礼，很多关系毁在一句不客气的话上。"],
    ];

    // WMO 天气码 → 文案组（组名对应字典 wx.*）
    const WX_GROUP = {
      0: 'clear', 1: 'clear', 2: 'partly', 3: 'cloudy',
      45: 'fog', 48: 'fog',
      51: 'drizzle', 53: 'drizzle', 55: 'drizzle', 56: 'drizzle', 57: 'drizzle',
      61: 'rain', 63: 'rain', 65: 'rain', 66: 'rain', 67: 'rain',
      71: 'snow', 73: 'snow', 75: 'snow', 77: 'snow',
      80: 'shower', 81: 'shower', 82: 'shower', 85: 'snowshower', 86: 'snowshower',
      95: 'storm', 96: 'storm', 99: 'storm',
    };

    // 24 小时时段底色：深夜深、白天淡蓝、黄昏橙黄；每格纯色，相邻格自然连成过渡
    const HOUR_TINT = [
      '#1c2438', '#1e263c', '#212a42', '#243049', '#283550', '#2d3a58',
      '#4a5a7d', '#a9bcd8',
      '#cfe0f5', '#dceaf9', '#e6f0fb', '#edf4fd', '#f1f7fe', '#f3f8ff',
      '#eef5fd', '#e6effa', '#f6e6c8', '#f9ddb6', '#f2c59a', '#b9a6c4',
      '#5f5878', '#33324d', '#252a40', '#1f2338',
    ];
    function hourTint(h) {
      var n = ((Number(h) || 0) % 24 + 24) % 24;
      return HOUR_TINT[n] || '#f3f8ff';
    }
    // 清晨前与入夜后的底色偏深，文字必须换浅色，否则看不见
    function hourTone(h) {
      var n = ((Number(h) || 0) % 24 + 24) % 24;
      return n <= 6 || n >= 20 ? 'night' : 'day';
    }


    // 配置读不到时的缺省值，与 index.js 的 schema 默认值保持一致
    const FALLBACK = {
      workStart: '09:00',
      workEnd: '18:00',
      workdays: '1,2,3,4,5',
      showSeconds: true,
      float: false,
      anchorX: 'right',
      anchorY: 'top',
      offsetX: 16,
      offsetY: 56,
      city: '',
      requestTimeoutSeconds: 30,
      weatherVisible: true,
      weather: null,
      usageVisible: true,
      usage: null,
      almanac: null,
      volume: 70,
      keyStats: '',
      keyAnim: true,
      keySize: 'medium',
      keyCrops: '',
      cropStock: '',
      notes: '',
      keyPanelDX: 0,
      keyPanelDY: 0,
      encPresets: '',
    };

    // 只用 Theme 服务列出的 --dsw-alias-* 令牌：跟随亮色 / 暗色主题，不写死颜色
    const CSS = [
      // —— 胶囊：状态点 + 倒计时 + 天气 ——
      // 按需求统一成纯白卡面：这套配色是本组件自带的浅色主题，不随宿主亮暗翻转，
      // 白底必须配固定的深色文字，否则暗色主题下会白字白底。
      '.wcd-pill,.wcd-panel,.wcd-mask,.wcd-kbd-win{--wcd-bg:#fff;--wcd-fg:#1f2328;--wcd-muted:#6b7280;',
      '--wcd-line:#e8eaed;--wcd-hover:#f4f5f7;--wcd-blue:#4c8dff;--wcd-green:#16a34a;',
      // 键盘田园配色：土 / 叶 / 花 / 果实
      '--wcd-soil:#d3a066;--wcd-soil-dark:#b07f4c;--wcd-leaf:#6fbf5c;--wcd-leaf-dark:#4e9a44;',
      '--wcd-flower:#f6c445;--wcd-fruit:#ef7a3d;--wcd-plot:#f4f0e5}',
      '.wcd-pill{position:relative;display:inline-flex;align-items:center;gap:8px;height:28px;',
      'padding:0 12px;border-radius:999px;font-size:13px;line-height:20px;white-space:nowrap;',
      'color:var(--wcd-muted);background:var(--wcd-bg);border:1px solid var(--wcd-line);',
      'font-variant-numeric:tabular-nums;user-select:none;-webkit-user-select:none;',
      'cursor:pointer;transition:box-shadow .16s ease,border-color .16s ease}',
      '.wcd-count{display:inline-flex;align-items:baseline;gap:6px}',
      // 胶囊内部两组：左边倒计时、右边天气，整行 space-evenly 均分留白
      '.wcd-left,.wcd-right{display:inline-flex;align-items:center;gap:5px}',
      '.wcd-row1{display:flex;align-items:center;justify-content:space-evenly;gap:6px}',
      // 只有卡片形态才把第一行撑满；头部形态保持收缩到内容宽度
      '.wcd-float .wcd-row1{width:100%}',
      // 首行字号比基础 13px 各加一号：标签 14、数字 15、天气 14
      '.wcd-label{font-size:14px;letter-spacing:.1px}',
      '.wcd-num{font-size:15px;font-weight:600;letter-spacing:.3px;color:var(--wcd-fg)}',
      '.wcd-wx-text{font-size:14px}',
      '.wcd-wx-temp{font-size:14px;font-weight:600;color:var(--wcd-fg)}',
      // 用量三环：只在详情面板里出现，三列排开；环心是整数百分比，环下是小标签
      '.wcd-usage-item{display:inline-flex;flex-direction:column;align-items:center;gap:1px}',
      '.wcd-usage-label{font-size:10px;line-height:12px;color:var(--wcd-muted);letter-spacing:.2px}',
      '.wcd-usage-reset{font-size:11px;line-height:14px;color:var(--wcd-muted)}',
      '.wcd-ring{display:block}',
      '.wcd-almanac{padding-bottom:10px;margin:0;border-bottom:1px solid var(--wcd-line)}',
      '.wcd-al-top{display:flex;align-items:baseline;gap:8px}',
      '.wcd-al-date{font-size:14px;font-weight:600;color:var(--wcd-fg)}',
      '.wcd-al-lunar{font-size:11px;color:var(--wcd-muted)}',
      '.wcd-al-meta{display:flex;flex-wrap:wrap;gap:10px;font-size:11px;color:var(--wcd-muted);margin-top:4px}',
      '.wcd-al-row{display:flex;gap:6px;margin-top:8px;align-items:flex-start}',
      '.wcd-al-tag{flex:none;width:18px;height:18px;line-height:18px;text-align:center;border-radius:5px;',
      'font-size:11px;font-weight:600}',
      '.wcd-al-tag[data-k="yi"]{color:#15803d;background:rgba(21,128,61,.12)}',
      '.wcd-al-tag[data-k="ji"]{color:#b91c1c;background:rgba(185,28,28,.12)}',
      '.wcd-al-items{display:flex;flex-wrap:wrap;gap:4px;font-size:11.5px;color:var(--wcd-fg);line-height:18px}',
      '.wcd-al-item{padding:0 5px;border-radius:4px;background:var(--wcd-hover)}',
      '.wcd-usage-block{display:block}',
      '.wcd-usage-title{display:flex;align-items:center;gap:6px;',
      'font-size:12px;line-height:16px;font-weight:600;color:var(--wcd-muted);',
      'text-align:left;margin-bottom:10px}',
      '.wcd-usage-row{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;',
      'padding-bottom:10px;margin:0;border-bottom:1px solid var(--wcd-line)}',
      '.wcd-usage-row .wcd-usage-item{gap:3px}',
      '.wcd-usage-row .wcd-usage-label{font-size:12px;line-height:15px}',
      // 工具网格：一行 3 个，8 个工具排成 3+3+2；grid 从第一列起铺，最后一行不足 3 个自然靠左
      '.wcd-fish-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding-top:2px}',
      // 浮窗里的工具行由「详情页是否活着」驱动，而不是纯 :hover——
      // 这样它和详情页共用同一套 200ms 防抖，收起时两者一起淡出
      '.wcd-float > .wcd-fish-row{margin-top:0;padding-top:0;max-height:0;opacity:0;overflow:hidden;',
      'transition:max-height .16s ease,padding-top .16s ease,margin-top .16s ease,opacity .16s ease}',
      // 四行按钮的高度上限：单行 44（上下各 6 + 图标 32）×4 + 行距 6×3 + 2 padding = 196，留 4px 余量
      '.wcd-float[data-expand="true"] > .wcd-fish-row{max-height:200px;padding-top:2px;margin-top:12px;opacity:1;',
      // 展开后放开裁剪：功德 +1 要往上飘到三环上面，overflow:hidden 会把它切掉
      'overflow:visible}',
      // 单个工具按钮：图标贴左、文字占满剩余空间并水平居中，各自一块圆角；width:100% 撑满网格列，三列等宽
      '.wcd-tool-card{display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:4px;',
      'box-sizing:border-box;width:100%;min-width:0;padding:6px 3px;border-radius:9px;background:#f7f8fa;',
      'cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .16s ease,transform .12s ease}',
      '.wcd-tool-card:hover{background:#eef0f4}',
      '.wcd-tool-card:active{transform:scale(.97);background:#e7eaef}',
      // 文字吃掉图标右边的全部剩余宽度并居中：flex:1 + text-align:center
      // 12px 加粗：列宽 88px 时图标右侧还剩 46px，「时间戳」约 37px、「Base64」约 42px，都放得下
      // min-width:0 是 flex 收缩的前提，缺了它 nowrap 文本会把按钮撑爆而不是出省略号
      '.wcd-tool-label{display:block;flex:1 1 auto;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;',
      'white-space:nowrap;text-align:center;font-size:12px;line-height:16px;font-weight:600;color:var(--wcd-muted);',
      'letter-spacing:.1px;pointer-events:none}',
      // 工具按钮统一 32×32 盒子：像素图 16×16 正好整数 2 倍放大，不会出现像素粗细不均
      '.wcd-tool{display:inline-flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;',
      'position:relative;transition:transform .12s ease;width:32px;height:32px;flex:none}',
      '.wcd-tool-dot{position:absolute;top:-2px;right:-2px;pointer-events:none}',
      // 抬升/按压只作用在图标上，卡片本身不位移，避免和「功德+1」飘字错位
      '.wcd-tool-card:hover .wcd-tool{transform:translateY(-1px)}',
      '.wcd-tool-card:active .wcd-tool{transform:translateY(0) scale(.96)}',
      '.wcd-tool[data-shake="true"] svg,.wcd-tool[data-shake="true"] img{animation:wcd-shake .5s ease-in-out}',
      '.wcd-tarot[data-spin="true"] svg,.wcd-tarot[data-spin="true"] img{animation:wcd-spin .55s cubic-bezier(.32,.72,.32,1);transform-origin:50% 50%}',
      '@keyframes wcd-spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}',
      '@keyframes wcd-shake{0%,100%{transform:rotate(0)}20%{transform:rotate(-7deg)}',
      '45%{transform:rotate(6deg)}70%{transform:rotate(-3deg)}}',
      // 木鱼「功德+1」飘字：定位在图标上方，随机横向偏移，连敲时各自独立上浮
      '.wcd-fish-wrap{position:relative;display:inline-flex;align-items:center;justify-content:center}',
      '.wcd-merit-layer{position:absolute;left:0;right:0;bottom:calc(100% - 14px);height:0;pointer-events:none;z-index:2}',
      '.wcd-merit{position:absolute;left:calc(50% + var(--dx,0px));bottom:2px;white-space:nowrap;',
      'font-size:12px;font-weight:700;letter-spacing:.2px;color:#c08a2e;',
      'text-shadow:0 1px 0 rgba(255,255,255,.75);',
      'transform:translate(-50%,0);animation:wcd-merit .9s cubic-bezier(.22,.61,.36,1) forwards}',
      '@keyframes wcd-merit{',
      '0%{opacity:0;transform:translate(-50%,6px) scale(.75)}',
      '16%{opacity:1;transform:translate(-50%,-2px) scale(1)}',
      '100%{opacity:0;transform:translate(-50%,-28px) scale(.98)}}',
      '@keyframes wcd-merit-fade{0%{opacity:0}20%{opacity:1}100%{opacity:0}}',
      '@media (prefers-reduced-motion:reduce){.wcd-merit{animation:wcd-merit-fade .9s ease-out forwards}}',
      '.wcd-fish{display:inline-flex;cursor:pointer;-webkit-tap-highlight-color:transparent}',
      '.wcd-tool svg,.wcd-tool img{display:block}',
      // 图标铺满盒子；红点是绝对定位的小圆，不能被撑成 32×32
      '.wcd-tool > svg:not(.wcd-tool-dot),.wcd-tool > img{width:100%;height:100%}',
      '.wcd-tool .wcd-tool-dot{width:10px;height:10px}',
      // 便笺层：整层不吃鼠标事件，只有便笺本体接收；层级在主面板之上、弹窗之下
      '.wcd-note-layer{position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:44}',
      '.wcd-note{position:absolute;width:240px;pointer-events:auto;box-sizing:border-box;',
      'background:#fff6bf;border:1px solid #ecd98d;border-radius:10px;',
      // 阴影跟主面板同一档（.07），便笺小、叠在内容上，收紧模糊半径别让它看着比面板还重
      'box-shadow:0 10px 20px rgba(15,23,42,.07);display:flex;flex-direction:column;overflow:hidden}',
      '.wcd-note-head{position:relative;height:26px;flex:none;display:flex;align-items:center;justify-content:center;',
      'cursor:grab;touch-action:none;border-bottom:1px solid rgba(196,168,74,.22)}',
      '.wcd-note-head:active{cursor:grabbing}',
      '.wcd-note-grip{display:flex;flex-direction:column;align-items:center;gap:2px}',
      '.wcd-note-grip-bar{display:block;width:14px;height:1.5px;border-radius:1px;background:rgba(120,96,30,.45)}',
      '.wcd-note-close{position:absolute;right:3px;top:2px;width:21px;height:21px;border:0;padding:0;',
      'background:transparent;color:#a08a4a;font-size:15px;line-height:21px;cursor:pointer;border-radius:6px}',
      '.wcd-note-close:hover{background:rgba(160,138,74,.16);color:#7a6528}',
      '.wcd-note-body{width:100%;box-sizing:border-box;border:0;background:transparent;resize:none;overflow:hidden;',
      'padding:6px 11px 12px;font:inherit;font-size:12.5px;line-height:19px;color:#5b4a1d;outline:none;min-height:52px;',
      'font-family:inherit}',
      '.wcd-note-body::placeholder{color:rgba(120,96,30,.4)}',
      // —— 颜色转换小窗：屏幕正中的小卡片，输入 QQ 截图吸到的 r,g,b ——
      '.wcd-rgb{box-sizing:border-box;width:300px;max-width:calc(100vw - 32px);padding:16px 18px 14px;',
      'max-height:calc(100vh - 24px);overflow-y:auto;',
      'border-radius:16px;background:var(--wcd-bg);border:1px solid var(--wcd-line);',
      'box-shadow:0 20px 48px rgba(15,23,42,.28);color:var(--wcd-fg);cursor:default;animation:wcd-pop .18s ease-out}',
      '.wcd-rgb-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}',
      '.wcd-rgb-title{font-size:13px;font-weight:600}',
      '.wcd-rgb-close{width:22px;height:22px;border:none;background:transparent;color:var(--wcd-muted);font-size:16px;',
      'line-height:1;cursor:pointer;border-radius:6px;padding:0}',
      '.wcd-rgb-close:hover{background:var(--wcd-hover);color:var(--wcd-fg)}',
      '.wcd-rgb-top{display:flex;align-items:center;gap:8px}',
      '.wcd-rgb-input{flex:1;min-width:0;box-sizing:border-box;height:32px;padding:0 9px;border-radius:8px;',
      'border:1px solid var(--wcd-line);background:var(--wcd-hover);color:var(--wcd-fg);font-size:13px;',
      'font-family:inherit;font-variant-numeric:tabular-nums;outline:none}',
      '.wcd-rgb-input:focus{border-color:var(--wcd-blue)}',
      '.wcd-rgb-chip{width:32px;height:32px;flex:none;border-radius:8px;border:1px solid var(--wcd-line)}',
      // 屏幕取色按钮：宿主是 Electron，原生 EyeDropper 可用；万一没有就 display:none 藏掉
      // 图标用内联 SVG 滴管（斜杆+方头+尾帽），包围盒中心算准在 (8,8)，不吃字体的亏
      '.wcd-rgb-drop{flex:none;width:28px;height:28px;border:1px solid var(--wcd-line);border-radius:7px;background:#fff;color:var(--wcd-fg);cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}',
      '.wcd-rgb-drop-svg{width:14px;height:14px;display:block}',
      '.wcd-rgb-drop:hover{border-color:var(--wcd-blue);color:var(--wcd-blue);background:#f7faff}',
      '.wcd-rgb-drop:disabled{display:none}',
      // 取色期间整块蒙版隐身，页面露真容；visibility 保布局不动，取完自动回来
      '.wcd-mask[data-picking="true"]{visibility:hidden}',
      '.wcd-rgb-row{display:flex;align-items:center;gap:8px;margin-top:9px}',
      '.wcd-rgb-tag{flex:none;width:32px;font-size:11px;color:var(--wcd-muted)}',
      '.wcd-rgb-val{flex:1;min-width:0;font-size:12.5px;font-variant-numeric:tabular-nums;',
      'overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.wcd-rgb-val[data-empty="true"]{color:var(--wcd-muted)}',
      '.wcd-rgb-copy{flex:none;height:24px;padding:0 9px;border-radius:7px;border:1px solid var(--wcd-line);',
      'background:transparent;color:var(--wcd-fg);font-size:11.5px;cursor:pointer}',
      '.wcd-rgb-copy:hover{background:var(--wcd-hover)}',
      '.wcd-rgb-copy[data-done="true"]{color:#2f9e44;border-color:rgba(47,158,68,.5)}',
      '.wcd-rgb-bad{margin-top:8px;font-size:11px;line-height:15px;color:#d14343}',
      // 相近色卡：横轴 ±80% 浓度、纵轴 ±80% 深浅，一格一色，点一下就复制
      '.wcd-rgb-pick{box-sizing:border-box;margin-top:12px;padding-top:10px;border-top:1px solid var(--wcd-line)}',
      '.wcd-rgb-axes{display:flex;align-items:center;justify-content:space-between;margin-bottom:5px;',
      'font-size:10px;line-height:14px;color:var(--wcd-muted)}',
      '.wcd-rgb-grid{display:grid;grid-template-columns:repeat(9,24px);gap:2px;justify-content:center}',
      '.wcd-rgb-cell{position:relative;width:24px;height:24px;padding:0;border:none;border-radius:3px;cursor:pointer;',
      'box-shadow:inset 0 0 0 1px rgba(0,0,0,.07);transition:transform .1s ease}',
      '.wcd-rgb-cell:hover{transform:scale(1.16);z-index:2}',
      '.wcd-rgb-cell[data-center="true"]{z-index:1;box-shadow:0 0 0 2px #fff,0 0 0 3px #1f2328}',
      '.wcd-rgb-hint{height:15px;margin-top:6px;font-size:10.5px;line-height:15px;',
      'color:var(--wcd-muted);text-align:center}',
      '.wcd-rgb-custom{position:relative;display:flex;align-items:center;justify-content:center;height:24px;',
      'margin-top:8px;border-radius:7px;border:1px solid var(--wcd-line);background:#fff;',
      'font-size:11.5px;color:var(--wcd-fg);cursor:pointer}',
      '.wcd-rgb-custom:hover{background:var(--wcd-hover)}',
      '.wcd-rgb-colorin{position:absolute;left:0;top:0;width:1px;height:1px;padding:0;border:none;opacity:0}',
      '.wcd-ts-unit{margin-top:7px;font-size:11px;line-height:15px;color:var(--wcd-muted)}',
      // Base64：比通用小窗更宽，双文本域 + 主/次操作按钮
      '.wcd-b64{width:340px;padding:16px 18px 15px}',
      '.wcd-b64-title{font-size:13px;font-weight:600;letter-spacing:.2px}',
      // 文本域：浅灰底 + 细边，聚焦时才提亮到白底并出现蓝色光晕
      '.wcd-b64-in{display:block;width:100%;height:auto;min-height:76px;padding:9px 11px;line-height:19px;',
      'border-radius:10px;background:#f7f8fa;resize:none;overflow:auto;',
      'font-family:"Microsoft YaHei","PingFang SC",sans-serif;font-size:11.5px;',
      'transition:border-color .16s ease,box-shadow .16s ease,background-color .16s ease}',
      '.wcd-b64-in::placeholder{color:#a6adb9;letter-spacing:.2px}',
      '.wcd-b64-in:hover{border-color:#dde1e7}',
      '.wcd-b64-in:focus{border-color:var(--wcd-blue);background:#fff;box-shadow:0 0 0 3px rgba(76,141,255,.13)}',
      // 长密文的滚动条收细，别在小白卡里抢视线
      '.wcd-b64-in::-webkit-scrollbar{width:8px;height:8px}',
      '.wcd-b64-in::-webkit-scrollbar-thumb{background:#d6dae1;border:2px solid transparent;border-radius:8px;background-clip:content-box}',
      '.wcd-b64-in::-webkit-scrollbar-track{background:transparent}',
      // 中间动作：编码是主按钮（蓝底），解码是次按钮（白底描边）
      '.wcd-b64-actions{display:flex;gap:8px;margin:10px 0}',
      '.wcd-b64-act{flex:1;height:32px;display:inline-flex;align-items:center;justify-content:center;gap:5px;',
      'border-radius:9px;border:1px solid var(--wcd-line);background:#fff;color:var(--wcd-fg);',
      'font-size:12.5px;font-weight:500;letter-spacing:.2px;cursor:pointer;padding:0 10px;',
      'transition:background-color .16s ease,border-color .16s ease,color .16s ease,box-shadow .16s ease,transform .08s ease}',
      '.wcd-b64-act:hover{background:var(--wcd-hover)}',
      '.wcd-b64-act:active{transform:translateY(1px)}',
      '.wcd-b64-act:focus-visible{outline:none;box-shadow:0 0 0 3px rgba(76,141,255,.16)}',
      '.wcd-b64-act:first-child{background:linear-gradient(180deg,#5b99ff,#4c8dff);border-color:#4c8dff;color:#fff;',
      'box-shadow:0 1px 2px rgba(38,86,190,.22)}',
      '.wcd-b64-act:first-child:hover{background:linear-gradient(180deg,#4f90ff,#3f80f5);border-color:#3f80f5}',
      // 校验失败：柔和红底条，不抢焦点但能一眼看到
      '.wcd-b64 .wcd-rgb-bad{margin-top:10px;padding:7px 10px;border-radius:8px;',
      'background:rgba(209,67,67,.08);color:#c33;font-size:11.5px;line-height:16px}',
      // 猜百科：浅灰棋盘里铺文章，未猜的字只留底色，猜中翻绿，揭晓转灰
      '.wcd-enc{width:800px;max-width:calc(100vw - 28px);padding:18px 20px 16px}',
      '.wcd-enc-head{display:flex;align-items:center;gap:8px}',
      '.wcd-enc-title{flex:1;min-width:0;font-size:13px;font-weight:600;letter-spacing:.2px}',
      '.wcd-enc-cat{flex:none;max-width:132px;font-size:11px;color:var(--wcd-muted);overflow:hidden;',
      'text-overflow:ellipsis;white-space:nowrap}',
      // 类别值平时用黑块盖住，鼠标移到这行才显形；固定 78px（最长「中国现当代名人」7 字 × 11px）
      // 是为了所有类别的黑条一样长，避免玩家靠条子长度反推类别
      '.wcd-enc-catv{display:inline-block;box-sizing:border-box;width:78px;padding:0;text-align:center;',
      'border-radius:4px;background:#000;color:transparent;transition:background-color .16s ease,color .16s ease}',
      '.wcd-enc-cat:hover .wcd-enc-catv,.wcd-enc-catv:hover{background:transparent;color:var(--wcd-muted)}',
      '.wcd-enc-stat{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:7px;',
      'font-size:11px;line-height:16px;color:var(--wcd-muted)}',
      '.wcd-enc-new{flex:none;height:24px;padding:0 9px;border-radius:7px;border:1px solid var(--wcd-line);',
      'background:#fff;color:var(--wcd-fg);font-size:11.5px;cursor:pointer;transition:background-color .16s ease}',
      '.wcd-enc-new:hover{background:var(--wcd-hover)}',
      '.wcd-enc-acts{display:inline-flex;gap:6px}',
      '.wcd-enc-new:disabled{opacity:.45;cursor:default}',
      '.wcd-enc-body{position:relative;margin-top:10px;box-sizing:border-box;',
      'padding:14px 14px 12px;border-radius:10px;background:#f7f8fa;border:1px solid #eef0f4}',
      // 段落按行排，格子之间留 4px 间隙，整篇对齐成方阵
      '.wcd-enc-p{display:flex;flex-wrap:wrap;gap:2px;margin:0 0 2px}',
      '.wcd-enc-p[data-title="true"]{margin-bottom:12px;padding-bottom:10px;border-bottom:1px dashed #d8dce3}',
      // 所有字（含标点）同一宽高；没猜出来是纯黑描边空框，猜中绿底白字
      '.wcd-enc-c{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;',
      'width:24px;height:24px;padding:0;border:1px solid transparent;border-radius:0;font-size:13px;line-height:1;',
      'transition:background-color .14s ease,color .14s ease,border-color .14s ease}',
      '.wcd-enc-p[data-title="true"] .wcd-enc-c{font-size:15px;font-weight:700}',
      // 0 标点常显（透明框占位）；1 未猜：黑框空字；2 猜中：绿底白字；3 揭晓：灰字浅框
      '.wcd-enc-c[data-s="0"]{border-color:transparent;color:#98a0ab;background:transparent}',
      '.wcd-enc-c[data-s="1"]{border-color:#000;color:transparent;background:#000}',
      '.wcd-enc-c[data-s="2"]{border-color:#007f2f;color:#fff;background:#007f2f;font-weight:600}',
      '.wcd-enc-c[data-s="3"]{border-color:#e3e6ea;color:#6b7280;background:#fff}',
      // 底部：猜错的字浅红底配白字，不刺眼；排一行，猜多了自动换行
      '.wcd-enc-miss{display:flex;flex-wrap:wrap;align-items:center;gap:4px;min-height:18px;margin-top:9px}',
      '.wcd-enc-miss span{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;',
      'width:24px;height:24px;padding:0;border-radius:5px;background:#ec8d8d;color:#fff;font-size:13px;line-height:1;font-weight:600}',
      '.wcd-enc-load{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;',
      'min-height:380px;height:100%;font-size:12px;line-height:17px;color:var(--wcd-muted);text-align:center;padding:0 8px}',
      '.wcd-enc-load[data-bad="true"]{color:#c33}',
      // 数独：9×9 方格，每 3 格一条粗线；给定数字深色，自己填的蓝色，重复冲突红底
      '.wcd-sud{width:372px;max-width:calc(100vw - 28px);padding:16px 18px 14px}',
      '.wcd-sud-bar{display:flex;align-items:center;gap:8px;margin-top:9px;',
      'font-size:11.5px;line-height:16px;color:var(--wcd-muted)}',
      '.wcd-sud-gap{flex:1}',
      '.wcd-sud-new{flex:none;height:24px;padding:0 9px;border-radius:7px;border:1px solid var(--wcd-line);',
      'background:#fff;color:var(--wcd-fg);font-size:11.5px;cursor:pointer}',
      '.wcd-sud-new:hover{background:var(--wcd-hover)}',
      '.wcd-sud-acts{display:inline-flex;gap:6px;flex:none}',
      '.wcd-sud-ud{flex:none;width:24px;height:24px;padding:0;border-radius:7px;border:1px solid var(--wcd-line);',
      'background:#fff;color:var(--wcd-fg);cursor:pointer;display:inline-flex;align-items:center;justify-content:center}',
      '.wcd-sud-ud:disabled{opacity:.4;cursor:default}',
      '.wcd-sud-ud:not(:disabled):hover{background:var(--wcd-hover);color:#4c8dff}',
      '.wcd-sud-grid{position:relative;display:grid;grid-template-columns:repeat(9,36px);grid-template-rows:repeat(9,36px);user-select:none;',
      'margin:10px auto 0;border:2px solid #1f2328;border-radius:8px;overflow:hidden;background:#fff}',
      '.wcd-sud-c{box-sizing:border-box;display:flex;align-items:center;justify-content:center;',
      'border-right:1px solid #e8eaed;border-bottom:1px solid #e8eaed;font-size:18px;line-height:1;',
      'color:var(--wcd-blue);cursor:pointer;user-select:none}',
      '.wcd-sud-c[data-given="true"]{color:#1f2328;font-weight:600}',
      // Ctrl 多选集合的弱高亮，比选中格浅一档
      // 选中格统一色 A（焦点格与拖选格同色）；相同数字提示色 B 比 A 浅一档，且仅在单选时显示
      '.wcd-sud-c[data-multi="true"]{background:#d2e2fe}',
      '.wcd-sud-c[data-same="true"]{background:#e2ebfd}',
      '.wcd-sud-c[data-sel="true"]{background:#d2e2fe}',
      '.wcd-sud-c[data-bad="true"]{background:rgba(209,67,67,.12);color:#d14343}',
      // 胜利后锁盘：格子不再是可点样式
      '.wcd-sud[data-won="true"] .wcd-sud-c{cursor:default}',
      // 3×3 的粗线单独画一层压在格子上，避免被相邻格子的 1px 灰线盖住
      '.wcd-sud-line{position:absolute;background:#1f2328;pointer-events:none;z-index:3}',
      '.wcd-sud-pad{display:flex;justify-content:center;gap:4px;margin-top:10px}',
      '.wcd-sud-key{width:28px;height:28px;padding:0;border-radius:7px;border:1px solid var(--wcd-line);',
      'background:#fff;color:var(--wcd-fg);font-size:13px;cursor:pointer}',
      '.wcd-sud-key:hover{background:var(--wcd-hover)}',
      // 草稿模式开关按下时的蓝底态（放在 hover 后面，同优先级后来者胜）
      '.wcd-sud-key[data-on="true"]{background:#4c8dff;border-color:#4c8dff;color:#fff}',
      // 草稿小字：居中一行显示，字数越多字号越小
      '.wcd-sud-mk{color:#9aa3b0;font-size:11px;font-weight:600;line-height:1;letter-spacing:.5px}',
      '.wcd-sud-mk[data-mk="long"]{font-size:9px;letter-spacing:.3px}',
      '.wcd-sud-mk[data-mk="full"]{font-size:7px;letter-spacing:0}',
      // 草稿里撞上同行/列/宫正式值的数字：红字提醒，其余草稿保持灰
      '.wcd-sud-mk .wcd-sud-mk-bad{color:#d14343}',
      // 数字已在盘面填满 9 个就隐身，只藏不删、不影响两侧按键的位置
      '.wcd-sud-key[data-done="true"]{visibility:hidden}',
      '.wcd-sud-key[data-wide="true"]{width:44px;font-size:11.5px}',
      // 胜利文案：标题右侧的绿色小字
      '.wcd-sud-win{margin-left:8px;font-size:11.5px;line-height:16px;font-weight:600;color:#2f9e44}',
      // ===== 像素画板 =====
      '.wcd-pix{width:424px;max-width:calc(100vw - 28px);padding:16px 18px 14px}',
      // 画布 16×24=384px + 外框 4px = 388，加左右 padding 恰好撑满 424 卡宽；
      // justify-content:center 让轨道在容器内居中——块级 grid 宽度 auto 会撑满父级，
      // 列轨道从左排起会把余量全甩到右侧（之前右侧空缺的根因）
      '.wcd-pix-grid{display:grid;grid-template-columns:repeat(16,24px);grid-template-rows:repeat(16,24px);justify-content:center;',
      'margin:10px auto 0;border:2px solid #1f2328;border-radius:8px;overflow:hidden;user-select:none;touch-action:none}',
      // 透明格用棋盘底示意（奇偶相间），有色格 inline 背景直接盖掉；hover 描蓝提示落点
      '.wcd-pix-c{background:#fff;cursor:crosshair}',
      '.wcd-pix-c[data-alt="1"]{background:#f0f0f1}',
      '.wcd-pix-c:hover{box-shadow:inset 0 0 0 2px #4c8dff}',
      '.wcd-pix-tools{display:flex;align-items:center;gap:8px;margin-top:10px}',
      '.wcd-pix-tool{height:26px;padding:0 10px;border-radius:7px;border:1px solid var(--wcd-line);',
      'background:#fff;color:var(--wcd-fg);font-size:11.5px;cursor:pointer}',
      '.wcd-pix-tool:hover{background:var(--wcd-hover)}',
      // 当前工具按下的蓝底态（数独草稿开关同款）
      '.wcd-pix-tool[data-on="true"]{background:#4c8dff;border-color:#4c8dff;color:#fff}',
      // 导出按钮推到最右，主按钮蓝渐变（与猜百科「猜」同款）
      '.wcd-pix-save{margin-left:auto;background:linear-gradient(180deg,#5b99ff,#4c8dff);border-color:#4c8dff;color:#fff;font-weight:600}',
      // ---- 宝可梦属性查询 ----
      '.wcd-poke{width:480px;height:620px;max-height:calc(100vh - 24px);padding:18px 20px 16px;display:flex;flex-direction:column;box-sizing:border-box;overflow:hidden}',
      '.wcd-poke-body{flex:1;min-height:0;overflow-y:auto}',
      '.wcd-poke-tabs{display:flex;gap:8px;margin:10px 0 12px}',
      '.wcd-poke-tab{height:28px;padding:0 12px;border:1px solid var(--wcd-line);border-radius:8px;background:#fff;color:var(--wcd-muted);font-size:12px;cursor:pointer}',
      '.wcd-poke-tab[data-on="true"]{border-color:var(--wcd-blue);color:#fff;background:linear-gradient(180deg,#5b99ff,#4c8dff);font-weight:600}',
      // 属性徽章统一固定宽度：全 18 属性都是两个字，「超能」不再是三字宽
      '.wcd-poke-badge{display:inline-block;width:50px;padding:2px 0;border-radius:6px;font-size:11px;font-weight:600;line-height:16px;text-align:center;white-space:nowrap;margin:1px 2px;box-sizing:border-box}',
      '.wcd-poke-in{display:block;width:100%;height:32px;box-sizing:border-box;padding:0 11px;border:1px solid var(--wcd-line);border-radius:10px;background:#f7f8fa;font-size:12.5px;color:var(--wcd-fg);outline:none}',
      '.wcd-poke-in:focus{border-color:var(--wcd-blue);background:#fff;box-shadow:0 0 0 3px rgba(76,141,255,.13)}',
      '.wcd-poke-list{margin-top:4px;background:#fff;border:1px solid var(--wcd-line);border-radius:10px;box-shadow:0 8px 24px rgba(31,35,40,.14)}',
      '.wcd-poke-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;cursor:pointer;font-size:12.5px}',
      '.wcd-poke-item:hover{background:var(--wcd-hover)}',
      // 上下键高亮的候选行
      '.wcd-poke-item[data-on="true"]{background:var(--wcd-hover)}',
      // 属性小图标（徽章/色块共用）
      '.wcd-poke-tico{width:12px;height:12px;display:inline-block;vertical-align:-1px;margin-right:3px}',
      // 已选态的胶囊条：外观同输入框，内容换成 名 + 徽章 + 清除
      '.wcd-poke-in.wcd-poke-inbar{display:flex;align-items:center;gap:4px;padding:0 6px 0 8px}',
      '.wcd-poke-pill{display:flex;align-items:center;gap:2px;font-size:13px;font-weight:600}',
      '.wcd-poke-clear{margin-left:auto;width:20px;height:20px;border:0;border-radius:6px;background:transparent;color:var(--wcd-muted);cursor:pointer;font-size:14px;line-height:1;padding:0}',
      '.wcd-poke-clear:hover{background:var(--wcd-hover);color:var(--wcd-fg)}',
      '.wcd-poke-forms{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 2px}',
      '.wcd-poke-form{height:26px;padding:0 10px;border:1px solid var(--wcd-line);border-radius:8px;background:#fff;font-size:11.5px;color:var(--wcd-muted);cursor:pointer}',
      '.wcd-poke-form[data-on="true"]{border-color:var(--wcd-blue);color:var(--wcd-blue);font-weight:600}',
      '.wcd-poke-rows{margin-top:10px}',
      '.wcd-poke-row{display:flex;align-items:flex-start;gap:8px;margin:8px 0;font-size:12px}',
      '.wcd-poke-cells{display:flex;flex-wrap:wrap;gap:2px 0;flex:1;min-width:0}',
      '.wcd-poke-mult{flex:none;min-width:40px;height:22px;line-height:22px;text-align:center;border-radius:6px;font-weight:700;font-size:11.5px;color:#fff;padding:0 4px}',
      '.wcd-poke-grid{display:flex;flex-wrap:wrap;gap:6px}',
      '.wcd-poke-cell{width:62px;height:28px;padding:0;border:0;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;opacity:.9;display:flex;align-items:center;justify-content:center}',
      '.wcd-poke-cell:hover{opacity:1}',
      // 选中描边用 inset box-shadow 画在格内，不向容器外溢出，永不触发裁剪
      '.wcd-poke-cell[data-s="1"],.wcd-poke-cell[data-s="2"]{box-shadow:inset 0 0 0 2px #1f2328;opacity:1}',
      '.wcd-poke-note{margin-top:12px;font-size:10.5px;line-height:15px;color:var(--wcd-muted)}',
      // 进化链：小标题 + 每条根→叶路径一行，节点按钮可点击跳转
      '.wcd-poke-chain{margin-top:12px}',
      '.wcd-poke-chain-t{font-size:11px;color:var(--wcd-muted);margin-bottom:2px}',
      '.wcd-poke-crow{display:flex;flex-wrap:wrap;align-items:center;margin:4px 0;font-size:12px}',
      '.wcd-poke-cnode{height:24px;padding:0 8px;border:1px solid var(--wcd-line);border-radius:7px;background:#fff;font-size:12px;color:var(--wcd-fg);cursor:pointer}',
      '.wcd-poke-cnode[data-on="true"]{border-color:var(--wcd-blue);color:var(--wcd-blue);font-weight:600}',
      '.wcd-poke-cnode:hover{border-color:var(--wcd-blue);color:var(--wcd-blue)}',
      '.wcd-poke-ccond{color:var(--wcd-muted);font-size:10.5px;margin:0 4px}',
      '.wcd-poke-carr{color:var(--wcd-muted);margin:0 2px;font-size:11px}',
      '.wcd-pix-save:hover{background:linear-gradient(180deg,#4c8dff,#3f7bef)}',
      '.wcd-pix-colors{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px}',
      // 常用色圆点：选中态白圈+蓝圈双描边
      '.wcd-pix-dot{width:18px;height:18px;padding:0;border-radius:50%;border:1px solid rgba(31,35,40,.2);cursor:pointer}',
      '.wcd-pix-dot[data-on="true"]{box-shadow:0 0 0 2px #fff,0 0 0 4px #4c8dff}',
      // 自定义色 / 背景色：原生 <input type=color> 小方块 + 文案
      '.wcd-pix-custom{display:inline-flex;align-items:center;gap:5px;margin-left:2px;font-size:11px;color:var(--wcd-muted);cursor:pointer}',
      '.wcd-pix-custom input,.wcd-pix-bg input{width:18px;height:18px;padding:0;border:none;border-radius:4px;cursor:pointer;background:none}',
      '.wcd-pix-bg{display:flex;align-items:center;gap:6px;margin-top:10px;font-size:11px;color:var(--wcd-muted)}',
      // 背景行的「透明」小钮：复用工具钮样式，默认态淡一点表示未激活
      '.wcd-pix-bgt{margin:0 2px;height:22px;padding:0 8px;font-size:11px;color:var(--wcd-muted);background:#fff;border-color:var(--wcd-line)}',
      '.wcd-pix-bgt[data-on="true"]{background:#4c8dff;border-color:#4c8dff;color:#fff}',
      '.wcd-enc-attempt{font-size:10.5px;color:#a6adb9}',
      '.wcd-enc-bar{display:flex;gap:8px;margin-top:8px}',
      '.wcd-enc-in{flex:1;min-width:0;height:32px;box-sizing:border-box;padding:0 10px;border-radius:9px;',
      'border:1px solid var(--wcd-line);background:#fff;color:var(--wcd-fg);font-size:13px;text-align:center;',
      'outline:none;',
      'transition:border-color .16s ease,box-shadow .16s ease}',
      '.wcd-enc-in::placeholder{color:#a6adb9;font-size:11.5px;letter-spacing:.2px}',
      '.wcd-enc-in:focus{border-color:var(--wcd-blue);box-shadow:0 0 0 3px rgba(76,141,255,.13)}',
      '.wcd-enc-go{flex:none;width:64px;height:32px;border-radius:9px;border:1px solid #4c8dff;',
      'background:linear-gradient(180deg,#5b99ff,#4c8dff);color:#fff;font-size:12.5px;font-weight:500;',
      'cursor:pointer;box-shadow:0 1px 2px rgba(38,86,190,.22);transition:background-color .16s ease,transform .08s ease}',
      '.wcd-enc-go:hover{background:linear-gradient(180deg,#4f90ff,#3f80f5);border-color:#3f80f5}',
      '.wcd-enc-go:active{transform:translateY(1px)}',
      '.wcd-enc-go:disabled{opacity:.45;cursor:default;box-shadow:none}',
      // 预猜测词组按钮行：跟「猜」按钮同高的小白钮，换行铺开
      '.wcd-enc-presets{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
      '.wcd-enc-preset{height:26px;padding:0 10px;border-radius:8px;border:1px solid var(--wcd-line);',
      'background:#fff;color:var(--wcd-fg);font-size:12px;cursor:pointer;',
      'transition:background-color .16s ease,border-color .16s ease,transform .08s ease}',
      '.wcd-enc-preset:hover{background:var(--wcd-hover);border-color:var(--wcd-blue)}',
      '.wcd-enc-preset:active{transform:translateY(1px)}',
      '.wcd-enc-preset:disabled{opacity:.45;cursor:default}',
      // 全猜：与「猜」按钮同款蓝渐变主按钮
      '.wcd-enc-preset-all{border-color:#4c8dff;background:linear-gradient(180deg,#5b99ff,#4c8dff);',
      'color:#fff;font-weight:500;box-shadow:0 1px 2px rgba(38,86,190,.22)}',
      '.wcd-enc-preset-all:hover{background:linear-gradient(180deg,#4f90ff,#3f80f5);border-color:#3f80f5}',
      '.wcd-fish svg,.wcd-fish img{transform-origin:50% 85%}',
      '.wcd-fish[data-bonk="true"] svg,.wcd-fish[data-bonk="true"] img{animation:wcd-bonk .26s cubic-bezier(.2,.9,.3,1)}',
      '@keyframes wcd-bonk{0%{transform:scale(1)}28%{transform:scale(.85) translateY(2px)}',
      '62%{transform:scale(1.08) translateY(-2px)}100%{transform:scale(1)}}',
      '@media (prefers-reduced-motion:reduce){.wcd-fish[data-bonk="true"] svg,.wcd-fish[data-bonk="true"] img{animation:none}}',
      '.wcd-usage-hint{display:block;font-size:11px;color:var(--wcd-muted);text-align:center;',
      'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;',
      'padding:4px 0 10px;margin:0;border-bottom:1px solid var(--wcd-line)}',
      // —— 浮动形态：两行「简单页」卡片（320 宽），与详情页水平居中；位移只走 transform ——
      '.wcd-float{position:fixed;z-index:30;pointer-events:auto;cursor:default;touch-action:none;',
      'box-sizing:border-box;display:flex;flex-direction:column;align-items:stretch;gap:0;',
      // 240 → 320：工具一行 3 个「图标 32 + 12px 加粗中文」，并和详情面板（W=320）对齐同宽
      // 上下内边距都取 16：收起态底部不再比顶部少 6px，两边的留白一致
      'width:320px;height:auto;padding:16px 12px;border-radius:14px;',
      'border:1px solid var(--wcd-line);box-shadow:0 10px 24px rgba(15,23,42,.07)}',
      // 顶部拖拽把手：只在浮窗形态里出现，hover 淡入；拖动只认这一小块，位置固定不动
      '.wcd-grip{position:absolute;top:3px;left:50%;width:40px;height:12px;transform:translateX(-50%);',
      'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;',
      'cursor:grab;opacity:0;transition:opacity .16s ease;touch-action:none}',
      '.wcd-grip-bar{display:block;width:14px;height:1.5px;border-radius:1px;background:var(--wcd-muted)}',
      '.wcd-float:hover .wcd-grip,.wcd-float[data-dragging="true"] .wcd-grip{opacity:.6}',
      '.wcd-float[data-dragging="true"] .wcd-grip{cursor:grabbing}',
      '.wcd-float:hover,.wcd-float[data-open="true"]{box-shadow:0 14px 31px rgba(15,23,42,.07)}',
      '.wcd-float[data-dragging="true"]{box-shadow:0 18px 36px rgba(15,23,42,.07)}',
      // —— 详情面板：同一张白卡的下半部分 ——
      '.wcd-panel{position:fixed;z-index:40;box-sizing:border-box;padding:12px 14px;border-radius:14px;',
      'background:var(--wcd-bg);border:1px solid var(--wcd-line);',
      'box-shadow:0 20px 37px rgba(15,23,42,.07);color:var(--wcd-fg);font-size:13px;line-height:1.45;',
      'user-select:none;-webkit-user-select:none;cursor:default;animation:wcd-pop .14s ease-out}',
      '@keyframes wcd-pop{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}',
      // 关闭：蒙版淡出、卡片往回缩一点，方向和时间都跟打开对称
      '.wcd-mask[data-closing="true"]{animation:wcd-fade-out .16s ease-in forwards;pointer-events:none}',
      '.wcd-mask[data-closing="true"] > *{animation:wcd-pop-out .16s ease-in forwards}',
      '@keyframes wcd-pop-out{from{opacity:1;transform:none}to{opacity:0;transform:translateY(-4px)}}',
      // 淡出：先挂 data-out 播完动画再卸载，不做「瞬间消失」
      '.wcd-panel[data-out="true"]{animation:wcd-fade-out .16s ease-in forwards;pointer-events:none}',
      '@keyframes wcd-fade-out{from{opacity:1}to{opacity:0}}',
      '@media (prefers-reduced-motion:reduce){.wcd-panel,.wcd-panel[data-out="true"]{animation:none}}',
      // 块间距统一：相邻块之间只靠 margin-top 10px，块自身不再写 margin-bottom
      '.wcd-panel > * + *{margin-top:10px}',
      // 手动刷新按钮：两个半圆弧箭头，转圈表示请求还在飞
      // 对勾和按钮包在一组里：组靠右，对勾自然落在按钮左边
      '.wcd-refresh-group{display:inline-flex;align-items:center;gap:2px;flex:none;margin-left:auto}',
      '.wcd-refresh{flex:none;display:inline-flex;align-items:center;justify-content:center;',
      'width:18px;height:18px;padding:0;border:0;border-radius:5px;background:transparent;',
      'color:var(--wcd-muted);cursor:pointer;transition:background-color .16s ease,color .16s ease}',
      '.wcd-refresh:hover{background:var(--wcd-hover);color:var(--wcd-fg)}',
      '.wcd-refresh:active{color:var(--wcd-blue)}',
      '.wcd-panel-head .wcd-refresh-group{margin-right:-2px}',
      // 刷新成功：按钮左侧一枚绿色对勾，一秒后由组件卸载掉
      '.wcd-refresh-ok{color:#2f9e44;animation:wcd-ok-pop .22s ease-out}',
      '@keyframes wcd-ok-pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}',
      '@media (prefers-reduced-motion:reduce){.wcd-refresh-ok{animation:none}}',
      '.wcd-refresh[data-spin="true"] .wcd-refresh-ico{animation:wcd-refresh-spin .9s linear infinite}',
      '@keyframes wcd-refresh-spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}',
      '@media (prefers-reduced-motion:reduce){.wcd-refresh[data-spin="true"] .wcd-refresh-ico{animation:none}}',
      // 宿主写下的失败原因：红字一行，成功后 error 变空自动消失
      '.wcd-err{font-size:11px;line-height:15px;color:#d14343;margin-top:5px;word-break:break-word}',
      '.wcd-panel-head{display:flex;align-items:center;gap:6px;',
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.wcd-city{font-weight:600;color:var(--wcd-fg)}',
      '.wcd-head-wx{color:var(--wcd-muted)}',
      '.wcd-head-temp{font-weight:600;color:var(--wcd-fg);font-variant-numeric:tabular-nums}',
      '.wcd-head-dim{color:var(--wcd-muted);font-variant-numeric:tabular-nums}',
      // 未来 24 小时：滚动条隐藏，滚轮 / 按住拖动都能滑；右侧渐隐提示「后面还有」
      '.wcd-strip-wrap{position:relative}',
      // 右缘渐隐改用 mask：横条本身是彩色格，白色遮罩会糊成一片白雾
      '.wcd-strip{display:flex;gap:2px;overflow-x:auto;overflow-y:hidden;padding-bottom:2px;',
      'scrollbar-width:none;-ms-overflow-style:none;touch-action:pan-y;',
      '-webkit-mask-image:linear-gradient(to right,#000 calc(100% - 26px),transparent);',
      'mask-image:linear-gradient(to right,#000 calc(100% - 26px),transparent)}',
      '.wcd-strip::-webkit-scrollbar{display:none;width:0;height:0}',
      '.wcd-cell{flex:none;width:46px;display:flex;flex-direction:column;align-items:center;gap:1px;',
      'padding:6px 0;border-radius:8px;transition:filter .12s ease}',
      '.wcd-cell:hover{filter:brightness(.96)}',
      '.wcd-cell-time{font-size:12px;color:var(--wcd-muted);font-variant-numeric:tabular-nums}',
      '.wcd-cell-temp{font-size:14px;font-weight:600;color:var(--wcd-fg);font-variant-numeric:tabular-nums}',
      '.wcd-cell-wx{font-size:12px;color:var(--wcd-muted)}',
      // 每格底色按小时给纯色（见 HOUR_TINT），不再给「当前小时」单独铺底
      '.wcd-cell[data-light="night"] .wcd-cell-time{color:rgba(232,238,252,.78)}',
      '.wcd-cell[data-light="night"] .wcd-cell-temp{color:#f4f7ff}',
      '.wcd-cell[data-light="night"] .wcd-cell-wx{color:rgba(232,238,252,.72)}',
      // 当前小时只保留时间加粗高亮，不铺底色
      '.wcd-cell[data-first="true"] .wcd-cell-time{color:var(--wcd-blue);font-weight:600}',
      '.wcd-cell[data-light="night"][data-first="true"] .wcd-cell-time{color:#9db9ff}',
      // 工作时段：最近整点加 1px 内描边，上班蓝、下班绿，不改变格子尺寸
      '.wcd-cell[data-work="start"]{box-shadow:inset 0 0 0 1px var(--wcd-blue)}',
      '.wcd-cell[data-work="end"]{box-shadow:inset 0 0 0 1px var(--wcd-green)}',
      '.wcd-glyph{display:block;margin-top:2px}',
      '.wcd-right .wcd-glyph,.wcd-panel-head .wcd-glyph{margin:0}',
      '.wcd-day .wcd-glyph{margin-top:1px}',
      // 未来 3 天：三列，不滚动
      '.wcd-days{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding-top:10px;',
      'border-top:1px solid var(--wcd-line)}',
      '.wcd-day{display:flex;flex-direction:column;align-items:center;text-align:center;gap:3px;',
      'white-space:nowrap;padding:2px 0}',
      '.wcd-day-name{font-size:12px;color:var(--wcd-muted)}',
      '.wcd-day-temp{font-size:14px;font-weight:600;color:var(--wcd-fg);font-variant-numeric:tabular-nums}',
      '.wcd-day-wx{font-size:12px;color:var(--wcd-muted)}',
      '.wcd-empty{padding:16px 0 6px;text-align:center;color:var(--wcd-muted)}',
      '.wcd-stale{font-size:11px;color:#b45309}',
      // 键盘入口（详情面板底部，面板保持 320 宽不撑肿）
      // 独立键盘浮窗：右下角常驻，24px 格子，够放五位数
      '.wcd-kbd-wrap{position:fixed;right:24px;bottom:24px;z-index:45}',
      // 键盘底部：每种作物的库存，横向排开（在田埂内部，不另起背景）
      '.wcd-stock{display:flex;align-items:center;justify-content:center;gap:18px;padding:0}',
      '.wcd-stock-item{display:inline-flex;align-items:center;gap:5px;font-size:12px;line-height:1;color:#3d4a33}',
      '.wcd-stock-emoji{font-size:14px;line-height:1}',
      '.wcd-stock-num{font-variant-numeric:tabular-nums;font-weight:600;color:#2f3d27}',
      '.wcd-kbd-win{position:relative;box-sizing:border-box;max-width:calc(100vw - 48px);',
      'padding:24px 22px 22px;border:0;background:transparent;color:var(--wcd-fg);',
      'user-select:none;-webkit-user-select:none;transform-origin:bottom right;',
      'animation:wcd-fade .16s ease-out}',
      // 关闭按钮：absolute 落在小键盘第一行最右列的空位
      '.wcd-kbd-close{position:absolute;z-index:3;top:44px;right:38px;width:24px;height:24px;border:0;border-radius:8px;',
      'background:transparent;color:var(--wcd-muted);font-size:18px;line-height:1;cursor:pointer}',
      '.wcd-kbd-close:hover{background:var(--wcd-hover);color:var(--wcd-fg)}',
      // 拖动把手：在叉号左边一格，三横线，按住拖整块浮窗
      '.wcd-kbd-grip{position:absolute;z-index:3;top:44px;right:69px;width:24px;height:24px;border-radius:8px;',
      'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;',
      'cursor:grab;color:var(--wcd-muted);touch-action:none}',
      '.wcd-kbd-grip:hover{background:var(--wcd-hover);color:var(--wcd-fg)}',
      '.wcd-kbd-grip:active{cursor:grabbing}',
      '.wcd-kbd-grip-bar{display:block;width:12px;height:1.5px;border-radius:1px;background:currentColor}',
      // 一键收割按钮：把手左边一格，镰刀图标；没有可收获的作物时置灰
      '.wcd-kbd-reap{position:absolute;z-index:3;top:44px;right:100px;width:24px;height:24px;border:0;border-radius:8px;',
      'background:transparent;color:var(--wcd-muted);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}',
      '.wcd-kbd-reap:hover:not(:disabled){background:var(--wcd-hover);color:var(--wcd-fg)}',
      '.wcd-kbd-reap:disabled{opacity:.3;cursor:default}',
      '.wcd-kbd-reap-svg{width:14px;height:14px;display:block}',
      '.wcd-keymap{position:relative;z-index:1;display:flex;flex-direction:column;gap:10px;overflow:visible;',
      'padding:12px 12px 14px;background:#e9f1dc;border:1px solid #d9e5c7;border-radius:12px;',
      'box-shadow:0 18px 48px rgba(15,23,42,.12)}',
      '.wcd-kb-rows{display:flex;gap:12px;align-items:flex-start}',
      // 主键区：容器宽固定 15 单位；特殊键定宽、其余键 flex:1 均分，六行左右两端都齐
      '.wcd-kb-main{--u:30px;width:calc(var(--u) * 15 + 14 * 3px);display:flex;flex-direction:column;gap:3px}',
      '.wcd-kb-row{display:flex;gap:3px;width:100%}',
      // 辅助区与小键盘：严格 grid，列宽固定
      '.wcd-kb-nav{display:grid;grid-template-columns:repeat(3,32px);grid-auto-rows:40px;gap:3px}',
      '.wcd-kb-pad{display:grid;grid-template-columns:repeat(4,32px);grid-auto-rows:40px;gap:3px}',
      '.wcd-key{flex:1 1 0;min-width:0;height:40px;border-radius:6px;background:var(--wcd-plot);',
      'display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;',
      'overflow:hidden;box-sizing:border-box;font-variant-numeric:tabular-nums}',
      '.wcd-key-ghost,.wcd-key-ghost[data-on="true"]{background:transparent}',
      // grid 区里的键交给单元格拉伸：跨行的 + 和回车才能真正占满两行
      '.wcd-kb-nav .wcd-key,.wcd-kb-pad .wcd-key{height:auto;min-height:40px}',
      // 每一格 = 一块立方体土地：下层是前壁（放键名），上层是土壤面（作物种在上面）
      '.wcd-key.wcd-plot{display:block;position:relative;overflow:visible;background:transparent;',
      'cursor:pointer;border-radius:6px;transition:box-shadow .15s ease}',
      '.wcd-key.wcd-plot:hover{z-index:20;box-shadow:0 3px 8px rgba(0,0,0,.14)}',
      // 果冻：移入轻弹一下，按下幅度更大
      '@keyframes wcd-jelly-soft{0%{transform:scale(1)}35%{transform:scale(1.05)}70%{transform:scale(.99)}100%{transform:scale(1)}}',
      '@keyframes wcd-jelly{0%{transform:scale(1)}25%{transform:scale(.9)}55%{transform:scale(1.08)}80%{transform:scale(.97)}100%{transform:scale(1)}}',
      '.wcd-plot:hover{animation:wcd-jelly-soft .28s ease}',
      '.wcd-plot:active{animation:wcd-jelly .36s cubic-bezier(.2,.9,.3,1)}',
      // 自定义气泡提示（不用原生 title）
      '.wcd-plot::after{content:attr(data-tip);position:absolute;left:50%;top:100%;transform:translateX(-50%);',
      'margin-top:4px;background:rgba(28,24,18,.92);color:#fff;font-size:10px;line-height:14px;',
      'padding:2px 6px;border-radius:5px;white-space:nowrap;pointer-events:none;opacity:0;z-index:5}',
      '.wcd-plot:hover::after{opacity:1}',
      '.wcd-key-ghost::after{display:none}',
      '.wcd-plot-side{position:absolute;left:0;right:0;top:calc(100% - 18px);bottom:0;border-radius:0 0 6px 6px;',
      'background:var(--plot-side,#8a6642)}',
      '.wcd-plot-top{position:absolute;left:0;right:0;top:0;height:calc(100% - 12px);border-radius:6px;',
      'background-color:var(--plot-top,#ccd89a);',
      // 底部一条 6px 深绿边框 = 草根与土层的分界（草地的厚度感）
      'box-shadow:inset 0 -6px 0 color-mix(in srgb, var(--plot-top,#ccd89a) 55%, #2c5a22)}',
      // 作物画布统一 30x60、根统一落在画布底部；整体上移到土壤面中心（上移上层高度的 50%）
      // 固定 30x66 的渲染尺寸，宽键（空格、0）也按同一比例画，所有植物一样大
      '.wcd-sway{position:absolute;left:50%;bottom:calc(6px + 50%);width:30px;height:66px;',
      'transform:translateX(calc(-50% + var(--cx,0px))) translateY(var(--cy,0px)) var(--flip,scaleX(1));',
      'pointer-events:none;z-index:4}',
      '.wcd-crop{display:block;width:100%;height:100%;transform-origin:50% 100%;animation:none}',
      // 只有开启动画时才有名字；具体周期/延时由每格的 inline style 错开
      // 满级植物：金色光晕呼吸，提醒可以点击收获
      '.wcd-sway[data-ripe="true"]{animation:wcd-ripe-pulse 2.4s ease-in-out infinite}',
      '@keyframes wcd-ripe-pulse{',
      '0%,100%{filter:drop-shadow(0 0 3px rgba(255,204,51,.75)) drop-shadow(0 0 1px rgba(255,242,160,.7))}',
      '50%{filter:drop-shadow(0 0 11px rgba(255,204,51,1)) drop-shadow(0 0 3px rgba(255,246,190,.95))}}',
      '@media (prefers-reduced-motion:reduce){.wcd-sway[data-ripe="true"]{animation:none;',
      'filter:drop-shadow(0 0 6px rgba(255,204,51,.9)) drop-shadow(0 0 2px rgba(255,246,190,.8))}}',
      '.wcd-kbd-win[data-anim="true"] .wcd-crop{animation-name:wcd-sway-tilt;',
      'animation-iteration-count:infinite;animation-timing-function:ease-in-out}',
      '@keyframes wcd-sway-tilt{',
      '0%,100%{transform:rotate(calc(-1 * var(--amp,1.8deg)))}50%{transform:rotate(var(--amp,1.8deg))}}',
      '@media (prefers-reduced-motion:reduce){.wcd-crop{animation:none !important}}',
      // 田埂外的小装饰：只做氛围，不吃鼠标
      '.wcd-kbd-deco{position:absolute;inset:0;pointer-events:none}',
      '.wcd-deco{position:absolute;display:block}',
      '.wcd-deco-grass{left:22px;top:4px;width:34px;height:30px;z-index:2}',
      // 栅栏 + 稻草人：卡在右上角，下半截被田埂盖住
      '.wcd-deco-farm{right:10px;top:-6px;width:84px;height:50px}',
      '.wcd-plot-key{position:absolute;left:50%;bottom:2px;transform:translateX(-50%);z-index:3;',
      'font-size:9px;line-height:10px;color:#fff;font-weight:700;pointer-events:none;white-space:nowrap;',
      'text-shadow:0 1px 1px rgba(0,0,0,.28)}',
      // 满级：键名换「可收获」，纯金色文字，不发光、不带动画
      '.wcd-plot-key[data-ripe="true"]{color:#e8b31e;font-size:7.5px;letter-spacing:-.2px}',
      '.wcd-nav-deco{position:relative;overflow:hidden;border-radius:6px}',
      '.wcd-nav-svg{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:100%;height:100%;display:block}',
      '.wcd-sprite{position:absolute;width:0;height:0;overflow:hidden}',
      // —— 卦象弹窗 ——
      '.wcd-mask{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;',
      'background:rgba(15,23,42,.28);animation:wcd-fade .16s ease-out}',
      '@keyframes wcd-fade{from{opacity:0}to{opacity:1}}',
      '.wcd-gua{box-sizing:border-box;width:400px;max-width:calc(100vw - 32px);padding:18px 22px 14px;',
      'max-height:86vh;overflow-y:auto;',
      'border-radius:16px;background:var(--wcd-bg);border:1px solid var(--wcd-line);',
      'box-shadow:0 20px 48px rgba(15,23,42,.28);color:var(--wcd-fg);',
      'user-select:none;-webkit-user-select:none;cursor:default;animation:wcd-pop .18s ease-out}',
      '.wcd-gua-head{display:flex;align-items:baseline;gap:8px;margin-bottom:14px}',
      '.wcd-gua-num{font-size:12px;color:var(--wcd-muted)}',
      '.wcd-gua-name{font-size:18px;font-weight:600;letter-spacing:1px}',
      '.wcd-gua-close{margin-left:auto;width:24px;height:24px;border:0;border-radius:8px;background:transparent;',
      'color:var(--wcd-muted);font-size:18px;line-height:1;cursor:pointer}',
      '.wcd-gua-close:hover{background:var(--wcd-hover);color:var(--wcd-fg)}',
      // 卦象：本卦 / 变卦两张爻图并排在上，卦辞与白话在下
      '.wcd-gua-body{display:flex;flex-direction:column;gap:12px}',
      '.wcd-gua-pair{display:flex;gap:32px;align-items:flex-start;justify-content:center}',
      '.wcd-gua-half{display:flex;flex-direction:column;align-items:center;gap:6px}',
      '.wcd-gua-tag{font-size:11px;color:var(--wcd-muted);letter-spacing:1px}',
      '.wcd-gua-move{font-size:12px;line-height:1.6;color:var(--wcd-blue);margin-bottom:8px}',
      '.wcd-gua-change{margin-top:12px;padding-top:10px;border-top:1px solid var(--wcd-line)}',
      '.wcd-yao-row[data-move="true"] .wcd-yao-line,.wcd-yao-row[data-move="true"] .wcd-yao-split i{background:var(--wcd-blue)}',
      '.wcd-yao{display:flex;flex-direction:column;gap:7px;flex:none}',
      '.wcd-yao-row{height:7px}',
      '.wcd-yao-line{display:block;width:76px;height:7px;border-radius:2px;background:var(--wcd-fg)}',
      '.wcd-yao-split{display:flex;gap:12px}',
      '.wcd-yao-split i{display:block;width:32px;height:7px;border-radius:2px;background:var(--wcd-fg)}',
      '.wcd-gua-text{flex:1;min-width:0}',
      '.wcd-gua-judgment{font-size:13px;line-height:1.7;letter-spacing:.3px}',
      '.wcd-gua-gloss{margin-top:10px;font-size:13px;line-height:1.85;color:var(--wcd-muted);',
      'text-align:justify}',
      '.wcd-tarot-en{margin-left:2px;font-size:11px;color:var(--wcd-muted)}',
      // 三张牌阵：横向三列，每列「位置 / 牌面 / 牌名 / 正逆 / 位置专属解读」
      '.wcd-tarot-modal{max-height:86vh;overflow:auto}',
      '.wcd-tarot-spread{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;align-items:start;margin-top:4px}',
      '.wcd-tarot-slot{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0}',
      '.wcd-tarot-slot-name{font-size:11px;color:var(--wcd-muted);letter-spacing:1px}',
      '.wcd-tarot-slot-card{font-size:13px;font-weight:600;line-height:1.3;text-align:center}',
      '.wcd-tarot-slot-text{font-size:11.5px;line-height:1.7;color:var(--wcd-muted);text-align:left}',
      '.wcd-tarot-sum{margin-top:12px;padding-top:10px;border-top:1px solid var(--wcd-line);',
      'font-size:12px;line-height:1.7;color:var(--wcd-fg)}',
      '.wcd-tarot-badge{padding:1px 8px;border-radius:999px;font-size:11px;',
      'color:#8a5a1f;background:rgba(185,128,63,.14);border:1px solid rgba(185,128,63,.35)}',
      '.wcd-tarot-badge[data-rev="true"]{color:#7a4a8a;background:rgba(126,86,158,.14);',
      'border-color:rgba(126,86,158,.35)}',
      '.wcd-tarot-face{flex:none;display:flex;align-items:center;justify-content:center;',
      'width:70px;height:90px}',
      '.wcd-tarot-img{display:block;width:100%;height:100%;object-fit:contain;image-rendering:pixelated;',
      'border-radius:8px;user-select:none;-webkit-user-drag:none}',
      '.wcd-tarot-img[data-rev="true"]{transform:rotate(180deg)}',
      '.wcd-gua-foot{margin-top:14px;padding-top:10px;border-top:1px solid var(--wcd-line);',
      'font-size:11px;color:var(--wcd-muted);text-align:center}',
      '@media (prefers-reduced-motion:reduce){.wcd-mask,.wcd-gua,.wcd-mask[data-closing="true"],.wcd-mask[data-closing="true"] > *{animation:none}}',
      // —— 设置页 ——
      '.wcd-form{display:flex;flex-direction:column;gap:18px;max-width:560px}',
      '.wcd-head{display:flex;flex-direction:column;gap:4px}',
      '.wcd-title{font-size:15px;font-weight:600;color:var(--dsw-alias-label-primary);margin:0}',
      '.wcd-intro{font-size:12px;line-height:1.5;color:var(--dsw-alias-label-secondary);margin:0}',
      '.wcd-field{display:flex;align-items:flex-start;justify-content:space-between;gap:24px}',
      '.wcd-meta{display:flex;flex-direction:column;gap:2px;min-width:0}',
      '.wcd-name{font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary)}',
      '.wcd-desc{font-size:12px;line-height:1.4;color:var(--dsw-alias-label-secondary)}',
      '.wcd-ctl{flex:none;display:flex;align-items:center;gap:8px}',
      '.wcd-input{height:30px;width:112px;padding:0 8px;border-radius:8px;',
      'border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);',
      'color:var(--dsw-alias-label-primary);font-size:13px;font-variant-numeric:tabular-nums;outline:none}',
      '.wcd-input[data-wide="true"]{width:168px}',
      '.wcd-input:focus{border-color:var(--dsw-alias-brand-primary)}',
      '.wcd-range{width:160px;accent-color:var(--dsw-alias-brand-primary);cursor:pointer}',
      '.wcd-range-value{min-width:36px;text-align:right;font-size:12px;',
      'color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}',
      '.wcd-check{width:16px;height:16px;accent-color:var(--dsw-alias-brand-primary);cursor:pointer}',
      '.wcd-actions{display:flex;align-items:center;gap:12px;padding-top:2px}',
      '.wcd-btn{height:30px;padding:0 14px;border-radius:8px;font-size:13px;cursor:pointer;',
      'border:1px solid var(--dsw-alias-brand-primary);background:transparent;color:var(--dsw-alias-brand-primary)}',
      '.wcd-btn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent)}',
      '.wcd-btn:disabled{opacity:.45;cursor:default}',
      '.wcd-status{font-size:12px;color:var(--dsw-alias-label-secondary)}',
      '.wcd-status[data-kind="saved"]{color:var(--dsw-alias-state-success-primary)}',
      '.wcd-status[data-kind="failed"]{color:var(--dsw-alias-state-error-primary)}',
    ].join('');

    function pad2(n) {
      return (n < 10 ? '0' : '') + n;
    }

    // 秒 → HH:MM[:SS]
    function fmtDur(sec, withSeconds) {
      var s = Math.max(0, Math.round(sec));
      var out = pad2(Math.floor(s / 3600)) + ':' + pad2(Math.floor(s / 60) % 60);
      return withSeconds ? out + ':' + pad2(s % 60) : out;
    }

    // 分钟数 → HH:MM
    function fmtHM(min) {
      return pad2(Math.floor(min / 60)) + ':' + pad2(min % 60);
    }

    // 'HH:MM' / '9:30' / 全角冒号都能认；非法返回 -1
    function parseHM(text) {
      if (typeof text !== 'string') return -1;
      var m = /^\s*(\d{1,2})\s*[:：]\s*(\d{1,2})\s*$/.exec(text);
      if (!m) return -1;
      var hh = Number(m[1]);
      var mm = Number(m[2]);
      if (!(hh <= 23) || !(mm <= 59)) return -1;
      return hh * 60 + mm;
    }

    // '1,2,3' 或 '1-5' → 星期号数组；解析不出任何值就退回周一到周五
    function parseDays(text) {
      var days = [];
      var parts = typeof text === 'string' ? text.split(/[,，\s]+/) : [];
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (!p) continue;
        var r = /^(\d)\s*[-~至]\s*(\d)$/.exec(p);
        if (r) {
          var a = Number(r[1]);
          var b = Number(r[2]);
          for (var d = Math.min(a, b); d <= Math.max(a, b); d++) days.push(d);
        } else if (/^\d$/.test(p)) {
          days.push(Number(p));
        }
      }
      return days.length ? days : [1, 2, 3, 4, 5];
    }

    function toNumber(value, fallback) {
      return typeof value === 'number' && isFinite(value) ? value : fallback;
    }

    function normalizeWeather(value) {
      var w = value && typeof value === 'object' ? value : {};
      return {
        city: typeof w.city === 'string' ? w.city : '',
        code: typeof w.code === 'number' ? w.code : -1,
        temp: toNumber(w.temp, 0),
        feels: toNumber(w.feels, 0),
        high: toNumber(w.high, 0),
        low: toNumber(w.low, 0),
        at: typeof w.at === 'string' ? w.at : '',
        error: typeof w.error === 'string' ? w.error : '',
        hours: Array.isArray(w.hours) ? w.hours : [],
        days: Array.isArray(w.days) ? w.days : [],
      };
    }

    function normalizeAlmanac(value) {
      var a = value && typeof value === 'object' ? value : {};
      var str = function (v) { return typeof v === 'string' ? v : ''; };
      var arr = function (v) { return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : []; };
      return {
        date: str(a.date), lunar: str(a.lunar), ganzhi: str(a.ganzhi),
        zhiXing: str(a.zhiXing), xiu: str(a.xiu), xiuLuck: str(a.xiuLuck),
        tianShen: str(a.tianShen), tianShenType: str(a.tianShenType),
        chong: str(a.chong), sha: str(a.sha),
        yi: arr(a.yi), ji: arr(a.ji),
      };
    }

    function normalizeUsage(value) {
      var u = value && typeof value === 'object' ? value : {};
      function win(w) {
        var x = w && typeof w === 'object' ? w : {};
        return {
          percent: typeof x.percent === 'number' ? Math.max(0, Math.min(100, Math.round(x.percent))) : 0,
          resetsAt: typeof x.resetsAt === 'string' ? x.resetsAt : '',
        };
      }
      return {
        rolling: win(u.rolling),
        weekly: win(u.weekly),
        monthly: win(u.monthly),
        at: typeof u.at === 'string' ? u.at : '',
        keyStatus: typeof u.keyStatus === 'string' ? u.keyStatus : '',
        error: typeof u.error === 'string' ? u.error : '',
      };
    }

    function normalize(value) {
      var v = value && typeof value === 'object' ? value : {};
      return {
        workStart: typeof v.workStart === 'string' ? v.workStart : FALLBACK.workStart,
        workEnd: typeof v.workEnd === 'string' ? v.workEnd : FALLBACK.workEnd,
        workdays: typeof v.workdays === 'string' ? v.workdays : FALLBACK.workdays,
        showSeconds: v.showSeconds === undefined ? FALLBACK.showSeconds : v.showSeconds !== false,
        float: v.float === true,
        anchorX: v.anchorX === 'left' ? 'left' : 'right',
        anchorY: v.anchorY === 'bottom' ? 'bottom' : 'top',
        offsetX: toNumber(v.offsetX, FALLBACK.offsetX),
        offsetY: toNumber(v.offsetY, FALLBACK.offsetY),
        city: typeof v.city === 'string' ? v.city : '',
        requestTimeoutSeconds: clamp(toNumber(v.requestTimeoutSeconds, 30), 5, 120),
        weatherVisible: v.weatherVisible !== false,
        weather: normalizeWeather(v.weather),
        usageVisible: v.usageVisible !== false,
        almanac: normalizeAlmanac(v.almanac),
        usage: normalizeUsage(v.usage),
        volume: clamp(toNumber(v.volume, 70), 0, 100),
        keyStats: typeof v.keyStats === 'string' ? v.keyStats : '',
        keyAnim: v.keyAnim !== false,
        keySize: v.keySize === 'small' || v.keySize === 'large' ? v.keySize : 'medium',
        keyCrops: typeof v.keyCrops === 'string' ? v.keyCrops : '',
        cropStock: typeof v.cropStock === 'string' ? v.cropStock : '',
        notes: typeof v.notes === 'string' ? v.notes : '',
        keyPanelDX: toNumber(v.keyPanelDX, 0),
        keyPanelDY: toNumber(v.keyPanelDY, 0),
        encPresets: typeof v.encPresets === 'string' ? v.encPresets : '',
      };
    }

    // 设置页只写这几个字段。锚点与偏移必须原样保留 —— 否则用户拖好的位置会被一次保存冲回默认角。
    function editable(value) {
      var cfg = normalize(value);
      return {
        workStart: cfg.workStart,
        workEnd: cfg.workEnd,
        workdays: cfg.workdays,
        showSeconds: cfg.showSeconds,
        float: cfg.float,
        city: cfg.city,
        requestTimeoutSeconds: cfg.requestTimeoutSeconds,
        weatherVisible: cfg.weatherVisible,
        usageVisible: cfg.usageVisible,
        keyAnim: cfg.keyAnim,
        keySize: cfg.keySize,
        volume: cfg.volume,
        encPresets: cfg.encPresets,
      };
    }

    // <input type="time"> 只认 HH:MM，配置里写了 9:00 也要能显示出来
    function timeInputValue(text) {
      var min = parseHM(text);
      return min < 0 ? '' : fmtHM(min);
    }

    function viewport() {
      return {
        w: typeof window !== 'undefined' && window.innerWidth ? window.innerWidth : 0,
        h: typeof window !== 'undefined' && window.innerHeight ? window.innerHeight : 0,
      };
    }

    // 浮窗席位可用性：'overlay' = 浮层登记成功；'header' = 浮层登记失败，改由头部席位出画浮窗
    var floatSeat = 'overlay';

    function clamp(v, lo, hi) {
      return Math.min(Math.max(v, lo), hi < lo ? lo : hi);
    }

    // 桌面版标题栏高度（win32 上 40px）：窗口按钮画在网页之上，浮窗不能落进这条带子
    function titlebarHeight() {
      try {
        var raw = getComputedStyle(document.documentElement).getPropertyValue('--dsh-windows-titlebar-height');
        var n = parseFloat(raw);
        return isFinite(n) && n > 0 ? n : 0;
      } catch (e) {
        return 0;
      }
    }

    // 纯锚边定位：只算 left/right + top/bottom 与偏移，拖动位移另用 transform 叠加
    function anchorStyle(cfg) {
      var s = {};
      var x = Math.round(cfg.offsetX) + 'px';
      var y = Math.round(cfg.offsetY) + 'px';
      if (cfg.anchorX === 'left') s.left = x;
      else s.right = x;
      if (cfg.anchorY === 'bottom') s.bottom = y;
      else s.top = 'calc(var(--dsh-windows-titlebar-height, 0px) + ' + y + ')';
      return s;
    }

    // 自检：把「席位登记 / 浮窗挂载」的结果写回配置，宿主侧直接可读，不依赖控制台
    function reportDiag(ctx, text) {
      describeNamespace(ctx).then(function (hit) {
        if (!hit) return;
        var current = hit.value && typeof hit.value.diag === 'string' ? hit.value.diag : '';
        if (current === text) return;
        var remote = getRemote(ctx);
        if (!remote || !remote.settings || typeof remote.settings.update !== 'function') return;
        remote.settings.update(NS, { diag: text }, hit.revision).then(function () {}, function () {});
      }).catch(function () { /* 自检写不进去也不能影响主流程 */ });
    }

    function getRemote(ctx) {
      try {
        return ctx.get('remote') || null;
      } catch (e) {
        return null;
      }
    }

    // 读本插件这一行的配置投影（含 revision，保存时要带上）
    function describeNamespace(ctx) {
      var remote = getRemote(ctx);
      if (!remote || !remote.settings || typeof remote.settings.describe !== 'function') {
        return Promise.resolve(null);
      }
      return remote.settings.describe().then(function (res) {
        if (!res || !res.ok) return null;
        var list = (res.value && res.value.namespaces) || [];
        for (var i = 0; i < list.length; i++) {
          if (list[i] && list[i].ns === NS) return list[i];
        }
        return null;
      });
    }

    // 拖动结束后回写锚边偏移。revision 过期就重读再试一次；失败也只是位置没记住。
    function persistOffsets(ctx, offsetX, offsetY, retried) {
      describeNamespace(ctx).then(function (hit) {
        if (!hit) return;
        var remote = getRemote(ctx);
        if (!remote || !remote.settings || typeof remote.settings.update !== 'function') return;
        remote.settings.update(NS, { offsetX: offsetX, offsetY: offsetY }, hit.revision).then(function (res) {
          if (res && res.ok) return;
          var msg = (res && res.error && res.error.message) || '';
          if (!retried && /revision|conflict/i.test(msg)) persistOffsets(ctx, offsetX, offsetY, true);
        }).catch(function () { /* 位置没记住不影响本次拖动 */ });
      }).catch(function () { /* 读不到配置就只移动这一次 */ });
    }

    // —— 键盘统计：只数 DSH 窗口内的按键，按 event.code 累计，节流写回配置 ——
    var KEY_STATS = {};
    var KEY_STATS_DIRTY = false;
    var KEY_STATS_LOADED = false;
    // 每格植物的外观（作物/翻转/偏移/幅度）：第一次按下时随机定下，与次数一起持久化
    var KEY_LOOKS = {};
    var LOOKS_DIRTY = false;
    // 满级阈值：到了就能收获，主面板入口挂红点提醒
    var RIPE_AT = 1000;

    // 每种作物的库存：跨会话累计，键盘底部和设置页都读这里
    var CROP_STOCK = {};
    var STOCK_DIRTY = false;

    function parseStock(raw) {
      var map = parseCrops(raw);
      var out = {};
      for (var k in map) {
        var n = Number(map[k]) || 0;
        if (CROP_KINDS.indexOf(k) >= 0 && n > 0) out[k] = Math.floor(n);
      }
      return out;
    }

    function addStock(crop, n) {
      if (CROP_KINDS.indexOf(crop) < 0) return;
      CROP_STOCK[crop] = (CROP_STOCK[crop] || 0) + Math.max(1, Math.floor(Number(n) || 1));
      STOCK_DIRTY = true;
    }

    function stockTotal() {
      var sum = 0;
      for (var k in CROP_STOCK) sum += Number(CROP_STOCK[k]) || 0;
      return sum;
    }

    // —— 便笺 ——
    // 每张便笺自己记 id / 正文 / 固定定位的 left,top；改一次写一次配置（打字节流 500ms）
    var NOTES = [];
    var NOTES_LOADED = false;
    var NOTES_DIRTY = false;
    var NOTES_TIMER = null;
    var NOTE_SUBS = [];

    function noteId() {
      return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    }

    function noteNotify() {
      for (var i = 0; i < NOTE_SUBS.length; i++) {
        try {
          NOTE_SUBS[i]();
        } catch (e) {
          /* 某个订阅者挂了不影响别人 */
        }
      }
    }

    function parseNotes(raw) {
      if (typeof raw !== 'string' || raw === '') return [];
      try {
        var arr = JSON.parse(raw);
        if (!Array.isArray(arr)) return [];
        var out = [];
        for (var i = 0; i < arr.length; i++) {
          var it = arr[i];
          if (!it || typeof it !== 'object' || typeof it.id !== 'string') continue;
          out.push({
            id: it.id,
            text: typeof it.text === 'string' ? it.text : '',
            x: Number(it.x) || 0,
            y: Number(it.y) || 0,
          });
        }
        return out;
      } catch (e) {
        return [];
      }
    }

    // 便笺写入走和统计同一套 revision 重试
    function persistNotes(ctx, json, retried) {
      describeNamespace(ctx).then(function (hit) {
        if (!hit) return;
        var remote = getRemote(ctx);
        if (!remote || !remote.settings || typeof remote.settings.update !== 'function') return;
        remote.settings.update(NS, { notes: json }, hit.revision).then(function (res) {
          if (res && res.ok) return;
          var msg = (res && res.error && res.error.message) || '';
          if (!retried && /revision|conflict/i.test(msg)) persistNotes(ctx, json, true);
        }).catch(function () { /* 没存上就等下一次改动再写 */ });
      }).catch(function () { /* 配置读不到就只在内存里 */ });
    }

    function flushNotes(ctx) {
      if (!NOTES_DIRTY || !NOTES_LOADED) return;
      NOTES_DIRTY = false;
      persistNotes(ctx, JSON.stringify(NOTES), false);
    }

    // 打字时别一个字符写一次盘
    function scheduleFlushNotes(ctx) {
      if (NOTES_TIMER) clearTimeout(NOTES_TIMER);
      NOTES_TIMER = setTimeout(function () {
        NOTES_TIMER = null;
        flushNotes(ctx);
      }, 500);
    }

    // 主面板点一次就新建一张，位置错开叠放
    function addNote(ctx) {
      var win = typeof window !== 'undefined' ? window : null;
      var vw = (win && win.innerWidth) || 1280;
      var vh = (win && win.innerHeight) || 800;
      var step = (NOTES.length % 6) * 22;
      NOTES.push({
        id: noteId(),
        text: '',
        x: Math.max(12, Math.round(vw / 2 - 120 + step)),
        y: Math.max(56, Math.round(vh / 2 - 140 + step)),
      });
      NOTES_DIRTY = true;
      noteNotify();
      flushNotes(ctx);
    }

    function findNote(id) {
      for (var i = 0; i < NOTES.length; i++) {
        if (NOTES[i].id === id) return NOTES[i];
      }
      return null;
    }

    function setNoteText(ctx, id, text) {
      var n = findNote(id);
      if (!n || n.text === text) return;
      n.text = text;
      NOTES_DIRTY = true;
      scheduleFlushNotes(ctx);
    }

    function setNotePos(ctx, id, x, y) {
      var n = findNote(id);
      if (!n || (n.x === x && n.y === y)) return;
      n.x = x;
      n.y = y;
      NOTES_DIRTY = true;
      flushNotes(ctx);
    }

    // × 表示这件事办完：直接把这张便笺扔掉
    function doneNote(ctx, id) {
      for (var i = 0; i < NOTES.length; i++) {
        if (NOTES[i].id !== id) continue;
        NOTES.splice(i, 1);
        NOTES_DIRTY = true;
        noteNotify();
        flushNotes(ctx);
        return;
      }
    }

    function keyStatsHasRipe() {
      for (var k in KEY_STATS) {
        if (Number(KEY_STATS[k]) >= RIPE_AT) return true;
      }
      return false;
    }

    // 一键收割：把所有满级格子一次收进库存、清回荒地，规则与点击单格收获（tap）相同；返回收了几格
    function harvestAll(ctx) {
      var got = 0;
      for (var k in KEY_STATS) {
        if ((Number(KEY_STATS[k]) || 0) < RIPE_AT) continue;
        var look = KEY_LOOKS[k];
        addStock(look && look.crop ? look.crop : randomLook().crop, 1);
        delete KEY_STATS[k];
        delete KEY_LOOKS[k];
        got++;
      }
      if (got > 0) {
        KEY_STATS_DIRTY = true;
        LOOKS_DIRTY = true;
        flushKeyStats(ctx);
      }
      return got;
    }

    function parseKeyStats(raw) {
      if (typeof raw !== 'string' || raw === '') return {};
      try {
        var obj = JSON.parse(raw);
        return obj && typeof obj === 'object' ? obj : {};
      } catch (e) {
        return {};
      }
    }

    // 与拖动回写同一套 revision 重试；失败只是这一次没存上
    function persistKeyStats(ctx, json, looksJson, stockJson, retried) {
      describeNamespace(ctx).then(function (hit) {
        if (!hit) return;
        var remote = getRemote(ctx);
        if (!remote || !remote.settings || typeof remote.settings.update !== 'function') return;
        remote.settings.update(NS, { keyStats: json, keyCrops: looksJson, cropStock: stockJson }, hit.revision).then(function (res) {
          if (res && res.ok) return;
          var msg = (res && res.error && res.error.message) || '';
          if (!retried && /revision|conflict/i.test(msg)) persistKeyStats(ctx, json, looksJson, stockJson, true);
        }).catch(function () { /* 没存上不影响当前统计 */ });
      }).catch(function () { /* 配置读不到就只在内存里累计 */ });
    }

    function flushKeyStats(ctx) {
      if (!KEY_STATS_DIRTY && !LOOKS_DIRTY && !STOCK_DIRTY) return;
      // 历史数据还没读回来就先不写，否则会把之前的累计覆盖掉
      if (!KEY_STATS_LOADED) return;
      KEY_STATS_DIRTY = false;
      LOOKS_DIRTY = false;
      STOCK_DIRTY = false;
      persistKeyStats(ctx, JSON.stringify(KEY_STATS), JSON.stringify(KEY_LOOKS), JSON.stringify(CROP_STOCK), false);
    }

    // 定时器被系统睡眠打断时，客户端会写这个字段让宿主补刷
    function persistPing(ctx, retried) {
      describeNamespace(ctx).then(function (hit) {
        if (!hit) return;
        var remote = getRemote(ctx);
        if (!remote || !remote.settings || typeof remote.settings.update !== 'function') return;
        remote.settings.update(NS, { ping: String(Date.now()) }, hit.revision).then(function (res) {
          if (res && res.ok) return;
          var msg = (res && res.error && res.error.message) || '';
          if (!retried && /revision|conflict/i.test(msg)) persistPing(ctx, true);
        }).catch(function () { /* 补刷失败不影响渲染 */ });
      }).catch(function () {});
    }

    // 键盘浮窗拖动结束后回写偏移；和拖动胶囊一样带 revision 重试
    function persistKeyPanel(ctx, dx, dy, retried) {
      describeNamespace(ctx).then(function (hit) {
        if (!hit) return;
        var remote = getRemote(ctx);
        if (!remote || !remote.settings || typeof remote.settings.update !== 'function') return;
        remote.settings.update(NS, { keyPanelDX: dx, keyPanelDY: dy }, hit.revision).then(function (res) {
          if (res && res.ok) return;
          var msg = (res && res.error && res.error.message) || '';
          if (!retried && /revision|conflict/i.test(msg)) persistKeyPanel(ctx, dx, dy, true);
        }).catch(function () { /* 没记住也不影响本次拖动 */ });
      }).catch(function () { /* 读不到配置就只移动这一次 */ });
    }

    function keyStatsTotal() {
      var n = 0;
      for (var k in KEY_STATS) n += Number(KEY_STATS[k]) || 0;
      return n;
    }

    // 清空统计（设置页的重置按钮用）
    function resetKeyStats(ctx) {
      KEY_STATS = {};
      KEY_LOOKS = {};
      CROP_STOCK = {};
      KEY_STATS_DIRTY = true;
      LOOKS_DIRTY = true;
      STOCK_DIRTY = true;
      flushKeyStats(ctx);
    }

    // 天气码 → 本地化文案
    function weatherText(code, t) {
      var group = WX_GROUP[code];
      return group ? t('wx.' + group) : t('wx.unknown');
    }

    function tempText(n) {
      return Math.round(Number(n) || 0) + '°C';
    }

    // 用量环：浅灰底环 + 进度弧，弧长按「已用百分比」画；颜色按档位变
    function usageColor(pct) {
      if (pct >= 90) return '#ef4444';
      if (pct >= 70) return '#f59e0b';
      return '#4c8dff';
    }

    function UsageRing(props) {
      var pct = Math.max(0, Math.min(100, Math.round(props.percent || 0)));
      var size = props.size || 26;
      var stroke = props.stroke || 2.6;
      var r = (size - stroke) / 2;
      var c = 2 * Math.PI * r;
      var color = usageColor(pct);
      return h(
        'svg',
        {
          className: 'wcd-ring',
          viewBox: '0 0 ' + size + ' ' + size,
          width: size,
          height: size,
          'aria-hidden': true,
          focusable: false,
        },
        h('circle', { cx: size / 2, cy: size / 2, r: r, fill: 'none', stroke: '#e8eaed', strokeWidth: stroke }),
        h('circle', {
          cx: size / 2,
          cy: size / 2,
          r: r,
          fill: 'none',
          stroke: color,
          strokeWidth: stroke,
          strokeLinecap: 'round',
          strokeDasharray: c,
          strokeDashoffset: c * (1 - pct / 100),
          transform: 'rotate(-90 ' + size / 2 + ' ' + size / 2 + ')',
        }),
        h(
          'text',
          {
            x: size / 2,
            y: size / 2,
            textAnchor: 'middle',
            dominantBaseline: 'central',
            fontSize: props.fontSize || (size >= 32 ? 12 : 10),
            fontWeight: 600,
            fill: '#1f2328',
          },
          String(pct),
        ),
      );
    }

    // 重置时间：今天只显示时刻，别的日子带上月/日
    function resetText(iso) {
      if (typeof iso !== 'string' || !iso) return '';
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      var now = new Date();
      var sameDay =
        d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
      return (sameDay ? '' : (d.getMonth() + 1) + '/' + d.getDate() + ' ') + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    }

    // 木鱼音源：freesound.org/people/Sadiquecat/sounds/742279/
    // 「Temple block - Lunarlander 1969」by Sadiquecat，CC0 1.0 公共领域，时长 1.206s。
    // 高质量预览版（30KB）内嵌成 base64，运行时零网络请求、零额外路由；
    // 原始文件同时留在 assets/knock.mp3，换音色时替换它并重新编码即可。
    var KNOCK_B64 = "//uQZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWGluZwAAAA8AAAAwAAB1agAGBg0NFhYdHSQkLS00NDo6QEBGRktLUVFVVVVbW2BgZGRqam9vdHR5eX5+g4OJiY2NkpKSmJicnKKip6esrLGxtra7u8DAxsbKytDQ0NTU2dne3uPj5+fs7PDw9vb6+v////8AAAA5TEFNRTMuMTAwAroAAAAALEgAADTAJAYATQAAwAAAdWpb6PaRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//vAZAAABaJfTbUx4ABVzvgQoIgAa04jUrndABDwnad/AlAAgAAAJy2vfgJAgEyEQCZVfYcAQHRDIIPQQg6JlOaajhHOaZ1s8hyE4QhTiaDgWIc7AaCEQS2HQ4Q37/cNXmgoKp9D1HHbDkFzMt8higgnOdbmxq9/e/9HivZ7PFY8p701/AYFY4J8eguDgxoeo2eysNM63OA8pl/HiazDvh48pilKU977/9//801m/o8iZgPKa+b3vr+99/++/T3vuAr2feKU1m7w4HxAGFAgsHy5/+XPwwsEOMY//MZCf8hCEb9CEIQ53/P//8hG5CEOf9SEIT//9CEIQ5z//5wAQScOBnfoQhGkJqc9DnP85Cf/Oc5zkIQhGqchCN8mc5zv/oQDAwM7yEEAYGBgZw9gAAAABgghAkOAMwBAJhDEzBkBTC4aAuA5hmHwjAowWEEyiKYxqBY5lKkDDcZSB4HHESiTOnYqgPRGWQl0HF3FMgRRyYGNKgEGkJiwodlNvJN+VYaYnefY0Ywqi8Y5abBWkwbAEYc+Z0CWrCh4xoASDF/y/qMiBsDSOV2TSCBkkZgIhoGLzFHjJmDCxAUqMCMAwFTVhy9G+ZE1mFgZglotVOsSGAUiZcGVAT3odyIYDAbBQQX3QuIqatQyAlHhx8vAr6GYHTDXw3jvqCt1kJVAIjrEka2pmQxarQQ1rOlXQ9cD/ynhyKQ2txL9sj5wLFk7W7vdBUKpo1r8a1qhq81jgzdh8WlkXoIcjk5T17lixK26y2JvBFZTIMs7kFv1Vprlr6uOXd5d3uls/9+L5fYqUkxSy+dv0n/////////8/lySyd8tat2au4I////////////yq87ll+sqygDgEQLADMDqFw8AwAAAAC8ieACmcEmBxmrLFBxqJ3igI5E/WxGODiHyJ9qMOf/tXIKdCf//jgI6n/7+lUBUCoTIUz1pjFR0B1tAUCyUQjI8zjn/+9BkCwZnkFZOh3cgAHnmim7ssAAawbc9LeERwy0zJ/W3m5B+nDx2/DV0QjGscCgJTAsHjQRMRM5gy6DdEwQgZd5sNiQyYJnOixsEF7ww1A4DDp4KSAIIJdPek6n0si7acphiHDEg0miXsBQScUHGoOxJOWDFo0i0iwCDCTchIx0BoOCExQoPApfUmBYY9S7QMcisuiENieONq22IGnXALNNCbogES9g9XMalDoug1xV6E5WpcTQ5U8UEvFTW93uS+xB0buYfaxp8u2cbmErt4d7Z3n37mM9S3e73rl6tUu539dpaDGvU5ncxqX+b59QHRK5wTCAGftd2jT3r6dQYNaQDAAAAABv9e0o+iwKZWkmN0v2JBnhgaa67GSQxUWLEAtUZO1+XUvzlNV4LhFEIICYTyOSA9CVc1kJLXsnXy2ftSmBiZU8wML+tRt02kWkgtp9ntlitqVpstsR1b+Ym2FzrV2lxGgYcGMk/SayoMEy6wE+lyKRN/EFzABKcCELAxIuVoINAktkeR0BaSW7KkiYoHneRhxoMNFYCIXYUkzOHUJbxIFGFwkVe0kvvFG7LG4YR5bx0WBDCBaYyxm4Q9QZiLvikardX8VgL5tfV1G4pATWI8pkgCiNeIJIiEDsOamtKJ93mbzDswwx1yWKOHA0lhmUwqbfKCNw1Cn+f2E5spdVNwkDwPCQEwREMPg5DyRhohWEIcsOKD/KgmSxw+iFUvmU/z1ocPp4WjJzJkVItCmt0R6/EOeeb4u9Y542F0WrS59ZaOKr//nHOd6PURogADN6oYi/JEJqKMFR5HAwwQOGAk65fMu5gc4kgUo6hW0CEPYpsuaGU/WstusPKK1fOXSZTFgbXjAgoCkg8Elw0bGwKAoGrQTKg5fsibu97sSKD6svh2JMAgt9k3aZ3BwFWeiyGF8jtZRGUwnYW8y1YX5oiqdgpDoaCPQ97FalGi2BOKgyiGoc6fpJLsjPd9v1YFPPG8W0b6g0Cbamvet/+Am3cUd+/Q6inUmT0rDfCU/+31eLSF6rnff5nH64ZO/8ZHuuBIfdq//QqUSAAAAAAMisShZe1LlHYwMCQAqwrch4wAFCh+IFo6trEYoRIIYZs//vgRBOGZw1hTuNvNyDY6unbbyx+GZ2dP62w3kNMMKdxthvITf541FwcFIjKfVvLcod3Zd2goYbrRhxmJP4UB5WAGYlgFDRAFl10fyITb0t01xWxmheh6GQM9rwQ9TMGUMOZKXZTMU3SSTdVULEQUhExTEtOgmA7iaBHR6R+HtBZGBiioQom9DDtcj+kOoymFNElMNFqNFIWllfWDaNfuly53pI3/TCjBRG+VSskpn38kE1qwJNDSmNbSR8gpSxxI3Sk5d9itrFQZWdtioz5/zUMSLhIDlY93eLe6h+sg6iAAAABLlComsKgIVyk6uFHdqhUAkcDFh81RaNRozpwozgJFg4iEFMpNActWKrKQAAkFEltGVsnwj/tlXARCpiocR4M9TkYh4MVOCgL9FvgYQXLX4qinIpvLGU2KVusUjSwSZatIQSnw09NwFFMdUfcB3ZcqdTBkcWVXWAcGHmAw+oVEUbBaJZ4SIjIQhoQzImqC6LEMEBDC47SId82EyKASlXsUP4hPxmtJq/n1tS/U5bdQ59Ip+dz/d6kS7H2Jiteu5+TtXbyIFKiaUGwoyhqkrOcQG3+KJrTIADgKCWP3CoDCMASeL8NJZEnuYAEmAkIHkTFjox8LY8PASYzNH5cORr2d9ab+N85K0HyqYT9dgqOKu1xDRUZQBl8wEBt84wkBwhacdhLZlK4rJH7lsBylwY7MLeXE/7Bn7hlDVWhXMC7hu4/roZsyeaVvdVZWosT0Lyt87eYaPQfGkprSoqUEiIkNO0jemSucsrvlf3T874jEVSd5z+FvnsOs3CjESJqZEHWiBong5AaU0ZV2PSXpSZLMnH7vjbrvaIRW79uco7hb6UKFAAEmDInpJgGH0RC3cuQnqFCIKFhs0qIPDVwm2FRlEZSbdXGV8slcxADpTFy1Vk+JM6kjl0TYw+SSyQwVBTFxMQjBgokWjY6tZKiHELkxmTtNVjjsbiUOzUFw67TBaZPl4k9nZvtLWg/bxS5u0NMheKGkO0dYBJX0gYIp8SF5CBUBZqXjFgDRZLw6GQhAdIpHSEssn0SG1sR3qNReBrOxxwGOY33D5nfteAT3ur+u0JP2kx9vjtnft/4atTyyr71db+/9yvATcGUBsiD/mhr++zitTE2AAAAADNSL7mEgANBi4QwEgYVWSmkhPMZFjIhg9HQNd3TSRQiVAgAHhGNLvSJTuX8gmRlLJI5qCu2kw/30uCqxgoMsdAKZCPGDlxEOuiDhF/GorpBQSiqhSgqul35x0ZE1sJ1EqJ8bBmCeF5EMA/hivzURaEIMuRqBgpFMklICpSzs8VTAr4pxxi1RiqYnEvp+RjJNkiWdQsiVLAhjCy6365XLVGg3kXexpwZUsgqI35/REtK0AlBJO0m//vQRF4Gdw1iTmNvNrDha4mrcyaeGkmJN209HIN7rmaht6eQogEueDyhAmPtP/uHTqVFUlv+fPMl5nu6Io1DhQKhN20Ags9H/IKQgAAAAUowqHRoVrGCoQQHIP0yxEHU8CqBTYwnMxVQ1uEACPi5zgNOUTeV7n3Ym24kL0exIN4W/oKXagDCy7zGA5k3LjCVMsMZBLtJ4svDhmHL0Gh2xOpNtzUdZw9LPWGyhqosEw4vaOBlUFgKEtco8CyeNtYLoRaAYMWDZ7TP01qV4UUNT8xJ11y6Ev/KJW2sMLCJVy6PUz/PA4lLYbykqV7GdC/krp5dTyg86gQhoAOGkmJ6jWN3fUyi2vUP4mj61uj0FF6f4u3/3otHpvT2U5agOJgbZhhCG+RKVc0xd5AqEgKQDWxoEy5KlH9hg6DSXEIEVBm1Pn+zmxPCxQInII3hlUXSwEhjEVrs7UsQvGhCjrFafkBt6vglEofIEhARHrCuACFjAFArZCCUMwC5SDadMciqxbLtNihS00kmEAgOiPKF8OA7YJxVnaYdCYBGzkXhCUOMRREZT7qdhiOSHiTDwXUdhYzOILCWVGS83jdJIVrapbYbmbEjKd0KO3QIgvLqWOFlGFFzLTHCoIQLjHg8dOk07mmkOtY9D6W83pclZ77/n+Y4uy2I60mafiRvxHqpkFhBOcmCpQ3yKaQ78MyRrBw8Y6VEVibnWmjjQqQjwYIgN62swE5SbY0QiMTLUJkvtGMtWn0bvURbAQDbV4hIMwCjDQELiyO4NAE4l4pKq+YGIxR9k5oNa7RVFLEuXsaa5S3SIAUzfAeGj9CYajIONWGYMAcZIRmHshRUH8sNC7TK2ljZONBpujDOp1EcKOJ+nykYFWl4TNVmhbrk6XstnzGKjqI12xu4kSkvU2V7vTphuKJFCcsOFk4lCdyFReJNOUV3eMo2zWThuZ68VdQTIDhatAZIoPdAGE/UiuuKqjGgAAAAKm5eVKNSqKjwEjOXJhCqJj5sYVjnmGZiHmDrMxYGDlZM97kfoIT/X+4yVwCHlU3RUVREkvYDdFQpQpxygoywjiQPGRMkyGi3rT1yoA1DVptQLqkRt16HZfhPaSypXYJFLP/70EQzBncCYUzbeTTw643Zm3MonhrJhTUtvNkDbDCmUcyaeKiS68YgSklAYcCmqo87burCtcfx5p1tlh2VSdLKSQPP000yNn6XDgc3g7EaeF4pxtZLNuC1SnrxTc1K+Xq1+Tw/PzUFEKkKXQSp0zKLNfXVN6FG9jUCuVPTnzyMEpPONvG3Gza8bUa/ZrP+/c7tCRPNlYqzaImXdbnanAgAAAAJa8RANCJWyiXIAgsvR+0tTCAZMPjQFg8wKsTaYWMbghegcCG2gqLCAEuWIACKAUBA1NyKtamJJumh8iCblLhgYK/HjCeji0Q5EOCCoQjHRKdZBR9ELxYFjTO4BnoGd+CGmICREmisv9210mAeoA199GESmHn7pIAkyWqy2Qx+WQRDdLAFufd1fsumJiR3Gaq6dtpiwymDfPMvqngGFyiMZ/qvbr2M41LxOpJwNgKHhziAFXjG3vNFii4kVom7MskXFlGhyxkjjTPLuoikfd0ifjm4qdHQew2Yr7ibe5//7t5GLahLxyqkACTkC4OzZSCmal7RFhsngMBDzOi4LtxPOGQlw0oK6TqhvrSnkV+kk6c+janUw1eszK5Ijq3RJNYZBshNzCTYEAo8AAALQlrsPwAHIcMA3CdFwLYhC+djMf51DWDnMIcQ6TSC0gG4RKy6KJfFeJ2yizivBEq0vx5ocr19tU7w93yIQuHlDz2VR4EiwnEuoi/uBovUKxrUDbUfzgnmuEsHrltSyTND6bQ7c/hyJTdcv/2S3Ns5dor76XlU/21u9E2tnb+t3H3j9MMQbE63k3vtYAa97ivsEMIZQgLS2CwFU4FAEyZdLBk9DAIyMTmcOWBs64GGCwCgarWxymcJMJjKAIaBS90DCoIlA0n8rNGuZ9IFHT2huufhpuHCSCPg0gCQAwhprEmgsHkDHVvMud6CYw9T1NMhK6Q5JkLcXfEimjwS8LTIqmQ4KsjysTeURiNZbu7cFxCNy3B/YaZU+laM32zZvA+sIWuwmtC1PQ5dylH2a1+xK6Wfu2LYBYQF6cfZIeWhztXOZGEY6ELjbSaebjqGoNhN3ePG7pUxGZqP7d+zfvbGy81SKNS/m0D/MurpWUAAABQFjID/++BkBAYnX2DLw5lM8LUq2dxpg+QcRYkxjeTTwwIn5q23m5CYswpy5Sne7yWq6DH4yHAqYKAhiifmwhEY6AgkIxCAhYAqLKvXZDRbEuYPAsqEJ7KK0D6ztaEr4BS957AhI0IjiyVRJoCI4cCBqIwCpftuJf+UQUud2JxqkBPWrE8hoElq45HjBAXGMAwzXd9R8IDDD0s4mh3VQb6Ftnl1ShhT8P++jIqrBpE9uCwEaQZi7tq3Q22Bw5lusMymdpbfLcAuHMOrHrtIkTJNslMRzhKclELU71KZOWgqi1F44pBhI8o0IDTlGT6WIdZdcruNethm1WQ/9XGnPCcR2tfig15v6BcxehhzZAKCAAG9x5uqZCQ7URoMlooetgv6OQjrtj1kzxmgsAL4MblkUcF7YxJX8UikIt+RSyGb0xDk9HmkPxEEEZECccVBr5hT6xh+l0xNSnCMxKZp41B0xE4Zj7O3I9bbIAGHsTzyEIpmY1J6o7NThaZI+iQyyXR4OqF1Q+tLRPSk8ur7rWH690wwtestW3howUECtYWZeRdEsiAjhdwZqZuwgSKotkVtsiFOI4Za1AqJ2HDhHTKqUVAAItULEAqAlAaucaCi3io0LSzpiAkZW3jfoYrwGelZhiow0aLQ4NRkV27bBw4GV8LB6IyfbDYesfJeFkwuG1F8Qckbh4PTd94goCydBd+FM3eVct2XtSk0KttYkMPv+ID4dWkos+o8CuVMaCGlr+etuCmjWo41ZYFzp5xIk6D61X8pIYj0iylUelKmtMrthiEpy2YROxDMD1YpZprWeNeGXNq7pq1iTpLseWUWR3cs/4z2CJXoTFdzOk+WdB4hz+CvkY/eyCz2WiffzTiyHe75cUVagwLnQ0KFX5Y6LfUL9YMqAAADqk5EwuOiQoWWXmpkYWAGABpbs09RCt8bSCITVhS9EVdJlan2zxMqgzvy98H2cO5efZt3rX2gAQkF2xYOTWWgrW3BWBRRpz1sCuuhg0SArcQjDWadoq5WkqOMAh0QBCvha3lU6Vx7lhbVYoizaUMLwdL2HGVWDscF8gqniqRZWGlXTFefibb+n1mLJmuILjEiee8NpMXjSZZaCEu7v3lzRt37/+anXp8MUoCqsqDCi58PL7HsXYIW//YtnG01AAAAEgNMEQBTAW0hxbmiKnorpGQUA8w0EMzqHM2bh4wXBkCheJCwDQNEgFQKYMglCwEUTQQMAQVHHinlkc5jGHWABqUKVhjjGfUbbgp0GKlrDGGVQBSyPhMc+4MIVcW0isZdlgbX4aTTQ1YQgmTAQJqNsHJkFA0+HAnIFaQJEt+kIrhYtVrzuNHgiLRqLxe2stpLTYxcb6UPIjYl+XxSpSNZyveilEDMhf2cp+00rmWG1YL/+8BkWgYnoFvKw7lM8KNMOf1liMRXYWM1jTDcg0QwJjHGG8ildhq0mRSXWUQkE0TpkmRy15avSkD/+pRZovERoDy1TczFeMK220l4+slvuk5lyweCYQF2O2nayQlJqMk4uimbGvQAIIAAAT2tPowQKhp0hBBATJ1KlUSFk4mDlOA6z9QLT02NI5srdGPQXD0omJFu9uVyF/VGoGKoAGKEgo41yvTHQtQyeY4fbj9Dfm8KYkpHBOQnjpLW61gTzlDxT9EITWdu2EyQ2Uz24pBJJw4Rs4yb4uqrio0IZhypaxxXNc8XpE36pEY9kJQfZbkMj68jskUIE6CnV2iPUuXZ7jLLb5YVqtRyACygG7DMRGCa+XYY0XwL5mLCJ0GDBn/vGy8m9NmMCtaVghuekbBqRVzEG5XMJY/FW1TuU3G84rIU1DDhwaEXW0afbrH1aevqnLfaPHXSrdm7UqqOiuWBHCnleO0TCeLlY0AqGINjAqls1XuqHrMp17LEC1xg4XBmYHA0CwbJiWWU5wzPx9Vhl51+ZN5dn36evG42fy1zX7ny1aZmJnsyVjCilpsXrU9QgzMmEljA03JiAElxKDx1naPETYAAADaiTdEqGdrJT+IgaVQWWqIA6VAuSEAxBDTSYWIAQHCkuQ5MjUyHAGzFMJjyjzEmKuop6avx9r6hq9HLLIFkiypWGgwCpwK3svSxJQG3NYV9l2PrPvy/16HdxF5VhS/hctt5W09EZ3V0yeYfR3XeaHImROy8LyRshHipOXUhZ4EWoSYeiuxZMwahGhIYzFhkbDzPs2agQymtc4uvmvWiWQ23f5fd3LKlFf91UnbVYTpGRrtpsvibd6Zs25rv8vP2fyNBMch7Bm/TMs6n+tVuQgAgAAA4cgGDaUM+HEkc4qrcXVVTAgwIQm6Hn+UH3CmPEKJJhtCwR9brK1ZVjQ1JsnSefdeZlDguVKlwhxNnyA9FmXsBqP/7wGQjgmXWZszjTB8gwmwZnG3myBYJmTWtsHyCrCum9aSbkfC8jBKKw0iA4jAs9EIdjcLabBj3tNguIJbLteFAyNYAOHRBHUCqhYwQIZXMo32ko+Exe1U7SnagUrKsmS4cj+6qdtTIDW9WjmUHcQFtJL5w/ojdeZ6aQkZigktEsPy5WhsqRfjCzzNQePqu+UciBBVfqPekCQAAAAAA+uWYkWAZcqEcdZS6COJi6SZBPG/JZuIIYMYlmW4vVTxuw4yqEoqK6ge/IsMJzNczXmAIE11g4LGg1yCwApaK3F0HQjE2cpvq54aKKmhsxgkoM07g3huqEfYNA8YEr4uZO40iqepRNqlYXSJpSBGfq9KH9H79iVj1CysQ1sU5/MsJnki++aPYlIc0mX9KOrZzPn+szPrvnx2ZveQ2kfBIUhWpqg7vOeUcztVeNzM+P3zTQ0CqWLEow11lzvUO2AAAAAYutTdcq0U7mAJur3wWYoYHAxkYEcKFA63WZBMDPdPVWxTTT6Vpi8XMkko5nulZEnu5bHlcmAgkqaYxBnau1LXCjTh4U3Oz1q3GqR43Ygd6XfbyIu6vAgHhbO21ZMPw+Wna0+M2XPq80etKHlHsnaxkuh0rKg7E4+O1j8edN4E9fdyrZrguHDPuafDt/M1jkZ1qRQZWKiTMlLECUEICV/g5N/bbWHJGOQ1CLQpZAAnNYPu3ZJxiTQUZmlteMGGFGpn3ZsbQYmR1TOVhiUgbNhL2xwBBMMyj8e/ndj1NQrsVWaSJC4UyiMyNsMEsli7RXYmb9m1Lq9DEZ5pDlP85MmajOtHFDzzZGiApgSFkgoKdgoxhayJETU0wsQtDwBidE5zeMvyN3FrKzvwgoqgMejK4q17H+H7eZDFQ7ue+2nLirTcqIN1mu76tLob7jDu1QFIPuAo7IKpGpVAAEAAAACcQkGIi1dDMdUBij7iwyhIWCZMXgM3MYACMgYBF//vAZBKCJSVWznsvQ/Cq6wmsbSPyVOU3M40wesqXLOa9tg8hnHT71TF+VTfARhCVXlltrzH8XAT8yWI8wRMJ8dRoDuZGnUZKqCseNWJRToYh7m/QmYmcZAJKGxSzwXqvfJxgkyUcPdcWoV6HRIiQLjgZUkQpg67idJbX6uulOuuetL5/RD51ae1pi5Z2Fw9MHW21j5ca5EEocmQkQkhh1lpqoClVoAMEAAb+mgGbMBDBUCGgaMuswtMdfgWBTYZNFgkDl9RWajbwprtVmFgplujLJDTTuNWHZW2rip7igSnashrrjMEWHXRD8JYE/MIl1aTW41vtPaafGX6cl4Halr+scnIZpY/B8am5DLMJVRPgo4mcubE25RWUEGl0B1yJJjYO8NuUVmdqL+cjRCHL+5+iKsEte6E45wOofWOhJD82MyE+t3+z/CCyLrweubTkgAYADr7QRhhaWMHC5IAgk+jAAw4XVMKAMicPEKY6LH13LqdhWFKyEuoxJhzl0rNr8q1vlJGl3X5CPEyQC5cEv03j6NShxrEA4WHvsw9biUFq5VHJYH588AcGAVmtisWTYBpLPF3lnkBcvbvZ7DirWS+pPz7OLHHZkohjf2uRzrnz2sD+dWK+Pe3/WrDMkn5qJxosQVOnt0U7D2LzSljt5C9cV+FZAIscgAEAAFTdy7Nl8igXSDWBMIEgCOIABkEGTU5w7BSWDhpXDTV+w8udknH2hhqDpNjwm8bf3IHicdawoq/iGLyLd3MrCjgekIyocj+1HSbvgNDtDIBNQ2IFKCsSiOb6sHzSO2neau+9Au46Ua4dkU+qglZJycr+trE9v3ztyLrVzQri3hnq5f56A2K/+TuIho5gI+sbh70EU1wfXA//844cpMCcs1UzSBAAEAAAACUUqLRhi7qbRiMdQcEvQFA4htLFC6R4AvirGzlxYm+zn2XnksFPzDWWOOVydlNlxSESZMIJIx3/+7BkH4IlMlZNeyweQJeq6c9lI8hWEU8vjbB8geuw5/2GDbmma4MCBqIwUHT6BBHp8tNeYMRyJgMyohi1ggkptxeqSrVJVN3ClSN69c2UwkQzlbuJky5faDI02Qz2fN3Om08LZYlACJ89C+7GHL9mpumWKFuSRnekv54UFFMNKrocFQioOH0AINu60N4MAAhAAAEOXceqy98yyYK+TApRgZsIBFEhS7gmsqSBJi7KKOj05cOTfI1fv/+pFD8th2ZZk1x7o/Js5OZSDogHyBQoy6lFiJJgbbgVSEhglgR3JCMHlxpEvS1bkHroYwrxNsLPXBVMPJO2c//4T+xv6IXOx4rwsulzhj9HrnNhYsMhO7USIT1ynmDtPqO+z282Xd1K1zZNaAAAAZQkswiW6yho6KrJRAYKLARECEAiTEBydbHgqIMYeSWxNpb+Nhc58Vdwh2ohItbl1t+IfiLAlzmEBwCHV3MmU8rqBoanGDt+z2LQ7fsRGw/k1PzSvFMH/hlrDzBSWlQpqeoKodTsPjM5Vtoob6XySeIGo9gOSU4SSYKDkhmMbh5C7MMMLMD8P7wHxsa0+b6f1d6REfPZTEfc7OvB7QFUiizJhGogKexf2t+noScS4gAiIAOf6jCH3UyAwFQMs48TcSqdERHxhwuENZmLBIPirZckq/M/nIzha6Dwjpz0eykWzlvWIoFOdW+Oz65r72OVqxuikEShQB/7yEnaXww9FmiRuf/fn3I/0aSTyv8/yrp38v2LPJQX/3dQZ6uZNGLhctdwlkKfylUmJAAAAABaST4F8ocfcaGqYQUrc7zNxQSa0cP6CQkYsIGD2f/7sGQRggWDVMvjSTcidmeaHz2GahG5iTnsoHkCN7CnPZYhuRP5TVFIWW0huLNyn49S8yzm2RN/k0cSEgIO4611qxhrzxM3gV+onEYrDO7kxHIrDeDmw859O20qbxMK0NIBs2fNjYZA5wonMPOXVFTkJAZTLGzlriBkROWwxNTO79VZZRu2mkt4fxnnfs/78cox3eZys+ur6KdCKiKW3VlwaorC9SP98CnUyzNs6v//1iaQ7iAmRAAIu3/Fo5KxJycl4bwwmIW0ggxBxjlhxJyJGv6qiVItf6Z9O44sNgcJqSN6xFNKquf5vzdOADmO0go2N6DoEk8jSnxvvecf9/8YBrWejkeP9/tt35xunASGDUC2WDCUPeQgVwxwxdk0phRMf2MO0qYppaDQAQBBUpfgy6iRdg7VE3E1S37UHxdZP42jQUQwFdT9ad13HAgGWUNuWTsqpbHP3lMcsxBfz6OnNRGbrApBc5xxQnyVdDUwVICw8oQAyBMh4WlpNB6Q2NREn+oi6OVA9Ms4Ox8JULWbbr3cKy2WIR/389fMHbbKJK9oCJQfK/84TpFKf/z8/6Q3NFYskTmkAAIBAAATm+xMcMYJAgJIuk19EFhpdgFblHJSWFIel2q8cR2bP3tVENYx85W6hSH4dgyAxpeXIZotInxWrWCuqH6vkOHZZQjERAot9H2iC9Kvdr1ULunZzoYYSRjRMl2n3kyXd2T/JrVbM7Qv/Pj47HfK3bLdks6yk9v983PMyt18rXc9zEGjvLTma2pVqoUCQhAABVvb5BkWSy5bwKWCil01vky1NB3wMQHCKxsjUtiQ7sDyJ7pnQlkN//uwZBcAJHtYTvsMG+KMKZm9ZSPEUi2HOewxDYI9MOb1liIpa7v5O9eAwBqFQ8HZsl48W1J0a57/nvzG4uvNDJp2MrYwdvvbNmQUMT3BC1DMBAkCQfFwv3oYNTgLMSTDlQqhyRTaqQUUNXiBPplFNk7dEtI8+Bg5AnY/vKfLtJocRKoE+q3v6EgQAAA5ddj2D9KPAICGE4kyTKBiqvz9oDsk75Cqu12WQW9tWln4lD8qta3+vqyaGq8DJIupN0z83zJGXXZFJvcnBHtMIhEJWnjBGsS11dQmsgQSZ0yhJMCCtIwhoCHNgT0mLL+QqehwnyaNoWVyPQiIzNy1yo58aDNh6I7S5bxV2sT/H0ddX73fxzeWICUUIACTuEJiaheCHhU5d5NwoGXCGAKyobDDwFFNYAYaEoNhHRhFEWNHcpGapd3X21DxWNA7Doej6sQl5+2cKjlne5Bw1+LKF5MIa2SCal5HNMHEotEVZkosFyIthEWHI489En7ihqfFWn1DvwkRXHHM8jLsbb2vrLviXVr0Vpjm/K7WPn/r5/RzKEeXUlaX7YNCBd38qYN+OiBwcM0rVy8hoCM1NLddiNS3YeUtahDT8RtktVATrL5m1+LyNsHQeHQSkZ0S0pjZTR/OvsGXrBRXeU1nDFjxKEB55gxYuUtYiR1R+gw9w4CJyxURDR01+/I7adJH6zX1UQl1zOsdY65nfioZTpIE6D2ejY/hpOh9KmeJ+6u5nG04PMAidVVHmlECMSAIKU2ZSYM4ZImotshSSyayzdWRW5mCjaCVIgDpRYF44tqeQULS1DsXTDVo/UEEqhKfS9EpM13OY43/+6BkH4AkfVdOeyxDcowtGb9gw9YSqVkzrLBzycypZ32EliA/brZmyfK35xVCGh2qluKmD1tCjZY2XuTXLRx6CagdILKHu0Uk/GPZWaOIu4K2un+amurQdFdVMo1XNu2eRDRKWm8skmuRfTESO7tAXdfm34EMIpAAgYAALk36586kYuaCmlsJQjUCAiFdhBWctQzucqTl69VlkzLasxX/7FbO/EUxWAtdyi+Eowhy5SVpitf18ZpWrLcgsWGjdtyji9tA+MW9VW70cX7ugg5ShxhEd0RG528+PW9BnPcI1Yoct/9Ckfb8yfbVjfdKds/sUmfCZZHocM71SPKy6yU4JN2pAgIAACcrpCAsEhyZFIKAIRMheB6VcAEZCceL4RQj86Vt3n5nWdyKMw/c9UsdrO6wTDNauH4PkMmxJDsGidIhJkOPL0/q3HGI+T6VCcY1p/LoVzSE8+zv3r00tBi7ZmZQvL5+0fe9FSsLvV7HEcNqTba/GsiQ4VnFdJlTLaP6jAmIGhbWcywctlf9x3LC9T4nM+JpAHhQIlIi5t/4e7a7Fz2Xhgv18FzBc5MRxVPUknn27N1YRkovMiWhL1e9CRAYGw+y1GCcmVO7PmbzmGkMcoIKM6I7zzcv1nbUxjOHRIVsGjikvc2RbUc81lMlv8yWSVy3uceg80rEePLHl7aTdba1lHu7Dar/+7BkAAIEZk7Newk0sogKKb9lhmpTkV0rjKRawdeaZzzzCwkCmXABYTAAAUlqIvpNSgZKj2MgaIAhmI+yAMPmSQ3FzGWtxQgdl5nopnSruShD54nj/E6hIVWgDgAMjJ4JDg4ZtuDsh9QQaDxFgAgUEgkNZaeNWllNK9856yd+tVzawOTOddQ2T25mTv+vjvOteRmzl0/7u2b573HpvDFtxa4pj/50+Ry//ztNfkv3a+wKXkABSMAAlzb+6xRXiiNTfAcNBBSozAqMArp8iAuYBuHSYd6CGhGQitnsezmVT2VoZ2MycYHMeZcUyK3Q+ft1loeQ5ysnDUiCRLZsza/bebmZ+7pRdpijy4S1W+mWbK6v9Wa8T+1477v/ncbPj3UPyUwabqNEE8jLTWbOX0bWfkY6+uPgeT50iVAAACu6yKJMnCEThQkSFWc+yZIqaj6fYp58hFpggNddJ7JyVSjCYnHbgrGfwufczpY1bfaBBoROeHInQvFTrvZtSRZ+rti3T0UIUpHmiEEzZKws4s05CQD1gaG8Ya/z1G4RUXn6UlFscUFZI5dGjnt+pzypeFZnMdSO9Pput5FdmlLnFKazLZrUuOUFSGPnHsJxQDJJNOEsz/Z6CCVcgMwEAAFS741wlR2sTwVI2DeAZAsgZJxkhQldKpib1B2W1oEtMb/tDj6mN0/3N9Mz0gOHWgHtm/OfljhjOVqZWzBhN8QqNM12dbNcrEDmBFxVKPXqac/r67XY/3eLib+vTqJEQh/us8s+f7l1vOf/M92v9VVj1kAggAD6PCVA0T6XXIirFcGQofiopN8x5Y+BZppfN92vPzK3av/7sGQTAgUIYErjSRcgbGaZ7wcGHBFxTS+sGHrKM7Dl9YMPkVEOyqQxF25dKeZflUoYddyDGULBlxmSPO/kOww6j3ZQ2/kspZzPkzW7ORt33CjFPVZubWNJQOrkwXbDUTEDOx3prLRhqWH1NoBVmHY7d35nqqvP/d0cJs2zr6uaylVkUgkSBuxDLLBXIzdZTOZ0e7GbXeNqaCUBs/0K6gKJlANRMghp3fBqMSRkdqBU908iqVjzlvot3KJ0UxJKWHYDIppN+3pFFceTJ5aAN76O///PM5D/CI982TzpoKLk4i+s7/7GfsXj4WVWumwHZFAPY+0ABcKL1Dj5YGKOGBho55pTMNdVb0KUooVtkEySnI/woQiNfY2/C6F/2BkaCARiAxRSwsFKN1I9OUrcJdEKlylj87q/h/9tRmbmXpYFDcMTFrPKG4fqXqSxy92Dn2NWJTAhZMAuTyMKw3bt2+4ze6kjLybksHAfOOLJpa+/xGeNirDKoZZ/nZ3IwqESMs/mqkHqvZTIGYe7I5SpjXT9u5+rfhK0d/CAigACE7Pq2HRSHRpT7TvbmjO3ViJpKlIJxYfGK2pY7U5SwTfp39jU9Lc/1qn+tFHgU1aBI6aISiZaK+WG9dr71+//veZWu+7KghKFj16mFguwV13M/HnPviy5UIJHEPMrjz+Xt+c5SzNH50yV/2NA1yBs7OzYtYSnVQQ0jSl/b87/97/CBHHx/kVZBJhgAEFACSpNZUi8DQSsgQSEIotza4mnSio0Fi4ztq9rVFTZ4pXj1PLcJJqpzifN7QXzerhMi9rz19qlE8yu59QL6lZct5EIkUD4URvo//ugZCcABHxTTPsPQ9KH6jl9ZSPEEYVNLaykWQIyKOVxl434iHcUKV1o+CWSmVtJH62CsSGEioqdB0U1NNkcvFVM0/8r9dzM7xEtZiNZnUM0PZqEnMyjtnaYFfze6OG00yV60t/Af+gIUwAAnJ/7q0yQqokr1dLmZI0M2RDLlW2/L+1IxNw5DUpn68CTuOV/PGpD8UqRlp8Tayv93YOrP1QksVWeh6+1DEU7QyVGhOiQKWrGceXtKUZD1IRqdKmHWAwQcOBAQKhAvlDbkM7TyWnpPLM/PLZ5lImC9s9lMISBZZiZZRbeSGFxdb2Rw23IiJAAATjjwiKMwBCFmSPqwcsQOfh6lOC0gUsQlM2V/Hn67Mu3ynuQ5D9JR6/92Zyb2+i+HogSrMTkOLEAQWQoI1tRUkzEjXegbIFx1TYqWhLs3Ocrm7IerWWu6p25sgfOHKZklGEt8ZJIfXiVX12bPbqzpPZro7SWBIMiKgqNH1qq1I61L6Ut/6KANsgSCAA//Uq4s/WDfdcySaLil44CYVx6XA45Kt85BSVdK3bvLCimzE2MYhuNHRqjuF+LC5mEpJzeYO17rLXb3MXu8MD+EpqouMzrESH2HebRGO1tkLQFwEtI5oDPA0CiRQIWbH/0j75uaZ0QSwGXLPgKy00mXe02zU/DgY1qUcW4w+XU1kVaFxg9P+ojeoBl//uwZAIAJCM0y2sMM+KGSNlvZeZqUTzvLawxLoo0GmTxl6WoAEkJySolEoRS7UFYBGEwGdFugSULnRoYmm5hMGagyBV8+cBsygK3JndhXULw0CwmEY4ccTclb9Cda2tZ1dKY3PXT1CVEVws8tSAokr5VNv7+dZmjb5Y0KHs6KApb2GoLRnt2sw8zTk+osQimb8FF9Z+sTj0zkDxvXZZdHO+y+TtAEMogSCAAAKkn656SwFRtWWBKGvEI0x4UFhLNFcGcrTnUjGnIStSMKHqDP/2Pa6keJkfhOnpyrhWi0DC7ElVn7eUZW5LgotlebstGjwL7kfYucYprd5toGJkmIYQvNpvuVD+Yzadm1CKef5x7uSu6xpnvlOJj5VCuuG747vTf71wbxM+Bv+If4AxwAACSSAVbCYPp6oRCRFiM+c1uCMpd5GVTBgDqwwEZq0DUWNGIgnjRkp3+2yQVgmFCEHR0DyUhURobyDryGJbJdGKVUTEV2n7KnZPrmlYzr76u5wv1Xli5lUeQ7IrkZJNXSXbKZq55jrI0gvj0SLcKmLIWHupSWGb9zXjm6f/sdslYz2m5edArYAZI1aw3t4khmq5M1h1iKeCmZ3Qiy4uT2RcJE/z8hImAoFG40gX/bdOEJ+XYfZCE4mkk1xBASlkLz7pXKdnTp171CUkVCw6kzBRJDijSB5ap7cofYXUIfW4rtm3JYgCBEcRFJwAhEiFg69LyalhhN8VNiEYWYZe2tT0R8beokQJCxqXLaP6VPBhxYWVG7ABlAAAGJPyMVH4wGxOPKEvUu8s5LwTcFoLLCbVmK8dlGR0a1yMEM3S/QZrb/o3/+7BkGAAEekhJ6w8z0H/H6b9hJowR/Zcv7CRzyiOo5PGXoajKlsej+FrG8fx3s8NjTq4mlTrU+i7vdnk+mTAUIhp2EyVy6yuZkL186cPnxn3qYbLBaPf/v+2oS3cpF+ij98PNVL1rTjOXUAoAAZhVgPD3NdY8+vyY24YQtMs6tMzu5QiqZQldFIalv2/LW8AoKWLQVGmhGy7SJCFZMd2VTNu4zSY1ABo8SChccST3/GzLVEQjZSanEZEpo8+eVk8q1WYqY09Oxe414oe2shMXBO6aD3MyFfVt5SoK49p+S3fl4U3Z8JzPNSCi596lWzry1J0+AAnWsysOTF0dFVKYcjnsImeAAVNAEGpNIDFKpQdlsPRRz2Xo7XkbVruQha7Le0luH4k7dShgGL6fcWY/jIhWD7aACWESthAnGZLESdylWXWOgnfXbQtbI8sncyAug1uN+MLtp/n4Vq9ge2KSRZirnc97LRKvvhOobNvlmf5mcRopvHNIiUhQlYOwuCqKGjrEU335fLmX/6/SY2uCWxRIBbmCygAL78O16aHIDYhIEVK6BgGCMjpFoM4ii7rhIruGqoMNqQhzYm7WKdmhsbCTNSlJZyY1K0gpEw0mrPSlvoH7EAyxDxHtlG3EGyNdH/n6gqpaaulErjjiB+0rVotxU3DWi3aWzxe3evb1vfH+s1FXMDTRxLFCNJqrelqzgXeSu7Yh/1tktqEWSgDIAC30Flh462HYNeeefpWvUEIfEGgCRNVIZ2Y6B87LIjecwkO7i12c9chDM7sMgZC6HWThI0TP501kf2Z0mvbbTdzRh4/mPI0cMIG3RQZKOV+uzf/7oEQrAQRvPsnjDEuwfyaZPGEmehEdoydsGFkCFZolMYeZsGXGZO+1mtat9wvK2/89fsdqKWjiAGBsZUJhgQHSIIw4OSAzNI+w53vQcQ6tMKhBHLn59aqy6KwkJrSCwwAG6AypEZHi+zSWkzD8TGLDTdc2Dbi8kDSETEaECkmSQuiGk3XCVSNuA48G1SOfjBGPm5NlX3l5ephKZMSSEJAkNBbfldFKF+N/al12cp4rR1zJ6sGFUlUpSo+9YAW5lLAyRDeLFRoNhUH1j0AeM8m6ubMeH1lsBU2N6kZKgYkRD8EdGhV+vDhHUoI0hgXfKTm8ruuS6s7PfBjyP9KKszOyqkmtfVpsoxnOvBJJp+n0t8JhQsNVVaCqO6RDwgkiWZKEV2L3mEjY8xnlytnO8asrsAlol0ZutrvELpn2Su7GlUiKt07mVS2axVV+qlUFMoi1VrXV8jSf39E3yO7vBLr9nvZURNUDCwRf9bYWWt7OtKkipKuZTJpENGcqRiYZxlc/NJSnWYV9sSsUTqNPb+DDhPW8uhUzrcSFlMoxeq9raO8y7v8LTHSUeB/vFE2QPkiQjM7f9+Z8zs4kxIWcoBlAsLqLicJhoaDRbAZ4w0VgwWFW6hCVYfOSq4H1AhW8fHD4eCKWf9tCO5U4AACocwBk3YJPFL9vYw/zhMqGAQwxBxQwd0Dd1Vla1//7sGQQAgVeeUarSR8mbqdJzx3mLxJoyx9svS1J2BpmfPSN/Wxn7DHpuWyh1HXnKSjx1nGKV3GsPUqkstQBs8Iikbm45Eodf6Yhy1PT12W2MJR1Oh7Ienmqwgsk255EoRLllSMgpBGdrTcgbnLVVR1lpg4gIlzrSUoevG/Wz+JWxi5c/p2/vU4RFD7mdPZdfcvzLUtD+fJ+fyr/SX5w8qklTl7FKv73Mw0Dn1pWYEgsAiZYWpoZSKkk1sEhHoYdTsZAirCT1UnMaK6MJ82C5eOpJUORW54PdRgWc/CyN+qjZDd9f53/hLqu3dmebK22tvnhobv/c/4+XVBzCVnFrzcnvenSqdLi559dzjb0sc8+EQsoQLFyjfcxm6vBoV1AOSAoFyToUQDy16uM9jJWUVmsF+hCSSwCDEDXBCSvcTFYUHZz3aGhb9wtrFGKA3QUPG6B3JqX5drtJBE7FCTQK4y3G1S6oYbxAUYwQkyttCVfiUYnKJ9iTrqXqe7s2ZsqipSods+ESAcrM+Wr2RHr9/67037blyjV9s8R/996e//9/qzc6/3u7vhVVcJ9lSkRafswKzwgEyqhC0m3/EysNk66gFuM0apNzfRyKjvVkiwZFSYiNNHryf/2BZAaTOSi6ZsYgjWKL0pefPKcIV1pgj9laI08qiZRZFoWVuHhEudqhTFuYm0uEw118gX1d7MUohaVlHVP3crbPxdSHB737///4L/7Tr+/Mi5KwXICj/NhEYQ0vSyhzYRWU85K0HfANhc1M9Yj/T4MkYgDQFMHpCZkg0/lJNQXbBkJA1MlMtpGFm5FmH3V9e8fOTOjLpzt0u9K//ugRCUABExGSWMpM+CJqgldYSKeEeDrIYzgzUozIiSxliHww/KvP5ypW/76tiQGqnLoUIfH7cmiduU33d/ae3fPmq+81gHFROAxCeGC5qVGExPwLzhJCKzQZYALfCrKUSsY1TbgPOkMxSSPSgiEnwlnT8w7NKUvHNqowCCdqicR84CnIjEYXuxKtg2nCV/p7FKzIyvclWjKAamwyRMZL77tyNrWkbZ79lgskXSRlCs5f1v/LMep1BuUitlW0CPJQrbqcLalboo/S5zN3XZCoh6W9StdMdbRVpbFDVo5whPNDJ0xJng+Ob/t1Tb3hl0BJEACprACYGJTveyurFHmzT/ACxhaI1PPBECS7sQi1eWQrUu1SWv/9ymXVYLhQsVp2crpKzChQN10agzmdiyAXBXgJIhi8jJaFEyzWqNd2crfPdvEmAMSCJyah8btBdUx2fnsbCIPXLZEuXH0LK8kBxVTp/1e3/83FmbrF8b8vqcD/uaxXn64pTqSHXOHXWHSkSv6sFGBENKGzupN9vNZeoWELqnJIJNpauEyAlktSFGOOFFspqptO3fVn7MATKIGnk5ZLTJ5i+99fnd3VkT0cR+ydfI0WUvfHj0WNlgUPHkHRTSYaQBMGvZDuK8dl8PevFb60ulNy1HBgYKvJNueKjhGBryE6hCJ0aVZHEHzaBVBehTOkWrXhh0O//uwZACABHg1yOM6YpCF6mkcZYN+E4HhHYykeQndmaTxlJoYWQStoM1LIzHsORJABKINVoemSRNCkQKgQKY+BFESVmOgE4lIRiZtFsdTVhvPnIZboK5EU8VF1qVo4wKYOrvfnVmqdtq93CUfLP7mDNYqIKvauftcp+0yenJ5+pdWvwPQej9tR1hwQkyhpYGcATGKBMEQoVa02g8UWlIoth6/2TIs5gplBPXnm5MvAwhUFwFJhooghe65X7erxSWQ4h1BMZjsg1Q2aSsYzF1FEMKEkjilKvPxJEwoLEc57aRtl4klglLlU+nalul8rObO8vVmN/gfRJ29m0No6dFbos/+7/zVa4RiBDiynPY2cv73zdIdZXh5Gn7Slk5HDlQ+EWTQIkD7Lb2kiM3bVRf0gRkWYLOY5BEwAUoE0wAGBJU0lA01fli/C8Z+2kEACzFSFBBNlI95G6SKUvM30lsQNILVWZp6Xn3fldmVKOIC2g4QDF8kSx8y01C3Js0lFLQRbjIBhViqGdxRavG4Ivf/hVpQ35lK7GBiTSKNSzaTyMoVb41ChBzBocyRGT1gysnrK0/0J8j+c+zOGchzu2d/L7/OWRWJ/7r/nnlTz6hrDi+GtMNSDJcF48bv788b9S3FbEOL7JBxXNAfKYFYNKZuQRFrUygEBo2K7LP8eog4VOZazlNYXj2fTdv3aS2VKUg6jDscFLWApxZFK8vq8u2F77UXtJQhYfBgHXSaQWm6cumVsMKmYosIjxjGWtcRUK3IFizl7Ey36qmQNqoVARUAgQbJKmpKHIC5RSGblfB3xUYkyAhK/x6Cjc/e22mKV+TssRr/+7BkEwAE6XlG20wccHIHWY9hI28WFdEUrT0NyZ2cJjQXjLwREOn4GuuwiNiYWQ+AgVD071taQMk7LtKu1Yf6iGsiZZjajRuUttnHz5DaQvrT/jpExGovP3do6pAYgQSCaRC0NTLVSOLbu/epFkzcxZfOuUkQ/Oucpk6+XEr+3/kUjGZHlM2SJ10P8l7WOqXCRYc1UiaGVJtBxQA8Owk7OjEo2l/Mu2n8e6M01hWUcO3V1ahxpokEQhLGBQiHAbPl4u/jNhWmgqhcrGSImiibFTLoZc9zcWxNdC1v219oITUSUpwIUUWygw9CUSTiRRkS+bOHMhAMjwE06JVwOEhotGHJih6KGNQv5++m9ABAAFBJqs55EKjMsqRitHX3UfGQAOUHlZA6aKeTFRrl7GTClWVpYL4zv8+0WIXNMrohZ6DyNcXJj0hyHoxApRkuq2x2/iNcByiKUyULmXLEoyAajiBcHgVFyMMB+h9dn3LmigwuM8bRDMPYWIvrp43mFzEqo5ZaapSomain4pUuh0NVTLjltlqJ3T+piN0j1eW+IE8Sj3NwsTNKQTXqN4quR75iizF9KkD5smytZYchYIm3N17TacTUQpt+9UkJJkmN9zhnO7fR7rtsgXYnNTRJpKcYEoMIwETjgpAMWahIRd9SxanQg5pKXARqGQ98l9kyTKYYMDDjKKaVA3R8yB0vIPizA5WVLBy/HGgox7EhlIoH/9Pue4oqBLuJqiINSskE5mwOlFObjNxgCx1HgAcYYxhlvGldDdyqQGo9FZtYyX1UF0Wy3jCG2Ow0mqV+x22dK5VP5FWs92WcdtaFcqBD+uATfP/7oGQmAAR/d0fjLBvghUdJDWGGeFGR5R+NJE/KGiIj8ZYZ4MiUvMiEkZ9Y+EIBBVEn/luSZFtnNy1qSF6vLKi05NfI39X+RbRRFqqrOnyGs+n8/tP8+m3LJ9P8pWOUXtncraUSix0mApIaw4CSmkdyi5jT0L7RCHKqc5rKFIgcDNEfKZeblymc33mhyXwN11M0aMpy+HPqYn2Fwwnt2ehb7NRGkATOHBLIzrHsb2gran3/E4RPq8a59M6NZFTs+G33St76wLPuoiUyf+YQ2zz677U1K2//1pr/K7U4bza/Cen/7vrEW/z7wLEZ0oaThcTAFtUdzASWVhhqHbs5coIm2MLgVokURPq688sSOTP6bQHwFRseNbi6TI6CABwURUxMrjR9h9yl8vNvLjel4xX9XZiU7TvbpdlsiWU6kYQBGGEvJoerXIrHYQVjiis3KzqiqRS3ozmIq5WqZ/Mv3rdditR6FSu3Yz4i7qZvea7F393EHY92RcwawAEgtFFCbjca3Y/lW5XuvqomIxALuGGFk3GU2GzYamipUcULbSNYzvOrmni8VVSDBeXzCvT7/N5GPhRVZSZaZKYPWdRRP/xG32+N/rb1pSXlUSH0/MmcavUbXVf53iqNvcxjUSgKiA5SBA2Yel8efk297suQYtKOKPIrAsIIEarUQmKBg6aIVQEUBLGglSEBYP/7sGQEgARPQ0djLBviiY8Y7D0ljFFx2R2MpE/KPr0jJZYN+A3A5TzRn6+F+liamLUQoExVtYNgQrJh/eKbIdFVeP1WM60u3i/xU1yl+FlTaL3qw/m5O31K7lTj2LtCiScEVmpiwjIJAWaloGI3EzYKqg4benZPVH0UWDuGXgs7bJ9tvi7Yl90t37r/8eH//9V93r5LkVaq/g91BWeNEcH3psRSzgFJB1MGmU7RmLZtePdxmUcoTQH8OVRmsXxSIebpyzQ5RejzpQlPppnBTIWVnnRtIoTPY+Wyk0siLkAue04kbVnN020n1CG5scrKhH3KjiAWWYXRSkY52cjlqpXTZ6c6GNS2+RVRndpiVp+01Utqs/00p+gyr2Yu+XdZkOUupmdBhnYg1WKY52ESoCSQEkxIlCwGYQ4DqgSWcl1entsjnVUSIygkcrzYDJskM4sAUfA86Yby20ZaB86ZWcnaahCTrzSZqeX4VGJZuvRM8hQRxHCbJOxp+bPd57sy03cwZxTOis+1jL2Mtr6HVHcpqsVrstSvY6OqFIdffLr9NkvorJdpKITsrau6Lu11eqo+cUibqDUR+c4AR94KIHZfQ8yv43JzUWYamMCJ0vH8dy1BDAX1GHaChKeWK2Ts6QT4rERELw8iLFXcJNXORS/kzDvVZ0+H3z51cuvf3quwLWmFkn5MqkS5PWVldAQsSGLPVFSFj530yhfDUpy7L9PzabfIvzK95KZmMexuc6nw/KflD8Ex8PFoaSdkcd8ObIvFuH1eFew1o9UAJMSKojUiDYASDdkkfuVqWemGYKaAqmqPDont808CUw8K7KkpCKgy//uwZBQABJR6RuMpG9CFp7j9PSN+U73lFQ0wzUncoeU8xI6USEwflk0CKMEbQsmwumaWoxEzsriSIlgUSgMMysiMoqIuiuWO+AEEgMZYZkFl3IM+PwjOORisNeJ3mZq0b/sRkuqfcu8yl1jXZS8rekeRkhFlnP2/rcIgseZnOmWcehxh0hw5ddzrBmIhY9ASNFtiCMLaOUy17jZj/fLaDkEBCXK0XxPSGQCLAKoYjINnEMUMPlI0RZZUUi13GECRJpRN8Hf1W+LEoLpmW4/VXEruo8SIt42WVN+mZGPAPxLQYXEoOS0SxYbB0dFER5xpYh0VYgp8+msqfdN9bu37N8t/mln99tPdx/V3e92bVhXZ/XrRgBFSkAhUmG6B5cOCwrC3zOoslH5HdOgWlAsM3B1OVCwyWLCUXsssp2QW1QB0YATHw4vYnhaKFUSo3r+0hZA9rYFAxroZz6PtWnPDVf7a8+42mjVwd7xD+9q9Z0pvtVSVLR9pzL7v39V9vu+dne53WbP4nG2JbfWdnmbrtvuWxF58t6q0W1bNh+t8ObIWWt/b1VKtoRZIWXvTLb5ZCAYDNEMSd5TsbTJ1lc9DP3r7QOBuRYqLcXYufxc+P47DcfVhS+1tPolHCfUS6gYCZcS7k5rSavRNCMIMEoodKwMZsSIeV1OuZI2djCQpqGcuhDiUt+jpTYIj4sbV2Ge2ix4dBVbWESWswOFHrjZdl6y1omodZNlkdyoAEawQLCMwvwEj2UxbVbsqmLL1iyIw5QFAgOUaMVKUvFxaJDx+jeWuT9ENpcfJQljhbebPn3rTCsjmeZr9IX0kKlxOAtBSsNH/+6BkJAAE2XnFQ0wbcn0nCRw9g11SCeMXLSRvyfQdJLT2GayCmJIwrw+sDUXaJchaC7HqVT1It0hBLzKpSpcw6/kes17a5GhPNhDHdD5DLZzN1iKRfUNi+ZIUgJ2r5hCUlBCa8Ylcc3UqGIziojBwg4YJWigI84Bcym1vlQPl98W9WHB1AOwBhYSjmOhl5wYtk0qcyucvn3qsrokHANRVHcxYBCwYc0aUj2gujgZDhc3CGM4jFORqmZmZ7HEhMOdJxCCCOqe9Hjg7fAtDZ68vHRYPLYyza8NvNjvDvb//2sd149K0VV1++uf3/3/vXKe/Y37FwSSrAIQBQiYvQaQKjHclNT6sBOEoeoIXmKAqopNPoFJpKNoEDKxGvH2lUU5B4D06vpNQxD2nx1n396z/GT9R4xKMkKR9Y0jQwQ2cldsur82PYzLMQc1RyPvzM316nPpo8ypZcpQjk7YRIRxzptJTPmhNqucEIW2p/6zl4evKVUIMTQfICEKaqKUSmL3HVBhQkBtxy71yNIkeaN4+K1p4B1jGCMtgoSsR2msPk5IpWsq/zDCNmGr4Ng9gbYgOJDXQJmvCbGZrg9nA5IggUkuZyCaNgXhOf2b/N9NmNRZyicG0bTPJ22t5MHvMC6AqDimh8cg8SaVDwuEzxALAcQuIFgule5G60+jpF3a/u/FKACGtIEAGApr/+7BkBAEEsnpFS0YeMHSoKU89I38ThekTDSUPAfQco/T0mbF2wDIEw6kv/2kwXqpYFhwUGp8rscGgsXL1bLs9OyyQfTd196x2zXmHxn6S1K9kiRoahfD9oYm/ikr4Lp/zrwzSsi/p8152UhKL53p0xSUPbDOT7adpFHQnPRiI/jHkW3npp3U/tfbW6w/MoXIc2NS1gJSs+3ZDuyKIZ0UppRwVBJekzUU9MMinBIphbGYMwI0RmdnjPWNInyRq4+t0q+LaABhpmorGVshnVbKkCwPmXKzlqSbGF5229O+jGDrGqyhbdy/WLzVmUXZ1qqUgYaQ+5H5cJDvQdZMs3cjIeSlr2eZ8bLU4WQWCo2NRFjKGkE98fvuEbEJdxKosKm1nCZ39nRTUACC8yAWbs6dIwv6W1K9rs3AL/JZhwGKspq5ErCSJz5uRjorcOwhJRlUyQwJEMV1yaxz4810hSpDtENeVHGGmY2zyRCVrGLKW0Tipi2fuVwZavfbW803FWlvcS4zi1SOekeF7q4ixtTxfczxfc9/x3Eo937NvNWPiu4SJHrM1XjvGwx7kj4pRI4456dCBfHQQMGD5LNLMQ2rB2zCbAKTUdrVTjSOWytd/OKwY6uD5BgoEBjLFOr5EYcmgx6/ryULmyppF21qEwpgaYomZZZn79i6Rgql7HMU/t/bwMjE9p0EZn2kgUU+X/nKZ38dHUZM62Mf6D163211Bf4nXOens69juyfV7PELqL/nntj/M5551//7fuRyyyBgMBIlKZ7KBKFMLPN0PRQwub7RxOUNIgQvDCSaleylKc5spIEamVNg4KTCEqhJWJPmeOv/7sGQZAARueEXjSRtyhg8oqTxm6hDx4xcsIG/KMryiqPGbcZDq51PaxC6LNasRLG1kNM30UlPRsC5B2xYwAqWh0+TsLK6kdiT879xMoPSq513tN9P0PI14X/ye0M5IcDTPs//zM+cT+WZo0s4IZazkZkUWiqMQQGUGYQgMQgqcABWc1RDJ6K36z8a+oQE2f4mcaVt1LLPNBj/0p6agLmqmZZ7o2Nvc+p5HvxHb/3msRtwHj+F8uVyPd1AQ4HbYbWlL91zEofKLv+Tt/+2xaHxwbaonJkhxW+90I5nM8uad/h2y0z/Z9idpNH1jgt25wlpqc/l5EPFyQRiOhPeUE+YS4MgexLBBWeWdQJCDniwL1fLfcpTt4liIyzLx1aearLOcd9I34csMDg0T7DWOcOhGMlVrI1vqizcixwbTVi2Dm9RDZlXOhkRpTGGRd+kRZ12Tpghd40MzznH6XO7FCv/f/iQ/aoR1LZ/kh5RiKbkpVzK8IHc0BSkXqYKNEWiQRtREooOSYgaBXo27QQJABa+BEkgCWIgHP1trXbEwW0RgMolzZDjWvFiLba0TT0Y5tr8NW0fMrBqDuNqDaDuDdn3GvgMtj4COGgM4FQoQYzoQstYasRSPWR3cESysqFnJZfVjU6R68//r+xUVS/yP1uRGaT/tuvefwjfcvPdho71tGkJMB6F9Kde3iZRVvM50tH4TfEYJ2Y/hPC8AAIpQrVKDRAEtNBzcd87vcCyRlyrmdyWkn1W8LlCCBD4v48eUUKALD6s5C2WBd2pL5fPonKKOemhbKcYMziJSMR+0CfnQTQpZUPKbazw3DcEcPvZ86dhL//ugRCwAhBx2ReMIG/KNjxiZYMN8UkHrEyzhAYI6POKlgyGpjFntLSMvKa/9n+0PtWt5+WWSf1zIyUuasuvsiGOd6OtWyEZE4YwuC4A+kJAAIKFUASkA20lGa6scy1hhSRNOVl8PfWZyvcvLFOTiSg8JG5ZeWk2IAZrNFeFIXGHIQTOcywsfSMTxKlcGoJiJGgOCQyhvJXMkazrNZ1khqsT1j9/2Z8PkinyqDnn1Noajr0+sjkp3zPpjKTU3MtyLVxUN09Ay18gSC3BRAgA7hzBhnEIPQMWEAoO4UlsAFVkkRCMnCgFuzt7H+1PjjWEJwKyq9+p2jch7VSTS2H47TGHEoQEoyVtBApShyCtFvRQ+EcvHyStt2krrUdQWWkaNNbvcM46Zqa5Uqo9IT6iXgbFoTdW10KXexStkbtPH/3s7/+vxDNe1zxU7SPZ9LuYcvdP4qsdBLyK9C4+oS9hkUlFkPKiXlnLD7GEQcEhVDhnxeEIwe9CCdL+//H+yR7S6bNiGnqPpL6/TGono4TWEEwSyRi5bMg0mDrtE2bzRpLZMUIA4mBZ1KMd5chHhnGDOjFUQCnC5FxGqv1cT1xSM0sSKTMxf8WqNW0U7xd6/MdV6/fLrCRc6XNxNNCcx6zdbTExFXrNpc1CVaDo+5R2tSqEVSnSbItkWyxKShaCVCAJDUjUbaREBGlaL//uwZAYABAt5xusmG3CKrwiZPGbOUf3hEy29AwoQPOLk9I2xZKx/l3WP5ukrZLrSYQm2/gppl7+ai2yIOhaToeOyI+TU3CR7RVdK7MUoo1xOH6vDZQyO+sMaDjiRSmxPaSTq9P3Lnyu6IRtSv/bozeR3jeqQpeZrpZwjzv5zvLmUOkcz/Tnwp5ly5Uj6c+xz7lohExMbizQSgACsxKgDW9R2frWc0u+LmCDaPEiyarWFGhxN48PWcXzMwd41z/O+EFgQsJxsciuOPBJsJHoA0SqYKEkSmFdDCXMwzka1Y52vlKgPyaGzLZnfudIumW3SKebE5LFp56stJiIhJ8Xz+EnmhLOn6GZjUIRmKIS2POYc+YtyjGkqtBETZOi8DoxISRJHCAABC2kAEJBveICgpz67mt7QzAByB0HAIJkWkXURm7vMCokU4XBwUKEzLKmlDRx8nTzsKotmkC4opUNGxsoLko93K1Ca3wpH1Srsm8TEWv9ce3XrNI9T7tfxVR3fT892d1SW8zcf26zNy0x17T171e/WdPaPEisDadq1QSjGceYh7wOIKsYUQWTIjHi7RaFNsACtdXUqSsCD+t6zJAzBLGLammiVWVs1TKpm/scQQ2WRWWkHlU1UDCtMJoK33AQ0pENCQcKsJFo7H5I4JD+qMhsmoh9ZUZ983KMbMUuyU855/vwlhyK3+WlWKxLkx5kI5qRF5N3TI7ocNC4WVqflrCVmsB5csNxKglHHFAtBbhw8tMgbTgANr/pkB0SNonWdZ587zty/TJPDAImHuU7z1cyoL+Na3NW5vCn5uYxvx+N0FScsdr0yQXQ4w5MtR6H/+7BkHQgEinlFS2M2coJPKKk8w2xRDeUVLaRtij484mUDIZmcGjnRbcApMZQNCeuRM6HIIYDFzCUcVFem0+pQxQ5XudNt0OeRGdLePPNf35xtTfU6XkefM/4R5wySmRucdm6iQAqmKhit25xud4zKckRNKvnTHum0CwGABUrtVUbRvIL1zbdPZEtxYVaion/9c5p0yq/LkjKroAv0KYZAg+CqlJpI+DHaoci5l5kU2pRypwuXhU1M+Oap6FF9pxxKEa9QsO4SIhFFooye8jKmSm5Lm5G9q1En5csR5my5Zz0OVkWLDMsIjs1UQGN1vYjDgQUVRSQKEwEWJMYZuVe6lAZBja8hI6Kz+/xzucqqzq+WsejkXy93Cp/L5vCFRluLIfPQj1oIzONPWlHGDUNQTagwe6mBsYgyJ5pCMw8QItM3oMS50irFGlPheuohkc8pT8f+xzn/panf0f439v38iP3RzQtu/8OP5pyVKdUj6xDqLTPowMIPBwYG4GMAAhA8QBJBhTAACl5tICwv6KMgprIIqWTIC2oilFvvLQJwBKJmRBNQ5h93bVLHyDmNEIcWS0U0tV1pJOP5Lmh7lVFcysjhpym2I0TY/q65ROquGa1Fhrrcyn08vLxM3xOsUvTpwvfHfXM6pfXPp36Sg5ZeM6YqOGuItYtaGHGLJww5THtSuXUYP+IQQhx1B9DZVCZgtSuLyvUMFFpKaWRtIPAa24crb7++YawxhTQnzfv8rvz+xhByxc0oyk5yNUGsL4mVQsoy9Nw+T3cRQdFhs3KEAkHDG0itVo+bMambLVtcPQMif0DedRSYuFSXzP/pnl1HkP/7oEQuAIQneMbrKRtyhg8YqWjDblG15xMtjNnKM70iZbWgaMyU0m8PJM9xt8zIqk9P7fPP75H3O5ylnllmpy5EWYgu9J0+5GxORsPUADq3/Sosg33FIHK3//9bUcXo6T8kYb49w7U9JXUFPUcMmTDYW+ucQ2awzaonzYfIMY087buKlMiqMyFmzkFFKZhhK8wZZS7TSjG0WM/emaZTKX5T+tkl11NVui3YUCMssy/stMn8si6PYV82KJCdEpQynUYmgZxwwMYFAqijxg5EAA2ECBIAEjv9ADKjJ5YtRGLe+Ydys3G9UxfCxO4fzH91+dzsWdUV/LK/rUupI1LqPK/y/nAR8B46gYEFChaAOcCqBMj0KZHWoeZlW4WDYIyFci1KkRSuZk/6Ef95nkce5e16U73/tv7/CKpJnmTkxJ9KgzpurbbORg3T3MXfLy8TspWFyg6T0kqiA9bnWQ5nc6VoCvpUGHGdzyASUL80yGFA8Bq9fmr7+vZkcapJHqIQSB+DXPF6OUQRWA9HnCkEQxRjlPcq02Pk66HQsYjQWklJU1NI1fNxd/FtETrMT713qRkzbo6rSXsj1d1w/NfVc6Rzz3Fv1NpPfDv/dTcQsxHN11yMLtnG08KQkDSShvZdtJJVsHkuWywOixh45RtqAAlr6pQIAc0a1BEIFa/8XUNIE2LgVqdGN3suFP/7sGQOCJSQekTLbzBQi884mkBmaFIJ4xNNHQIKAj0iZQGbOOzYfiNZ0DBh9xIIb8ddtWpYgW6BjKSPAkzOyZb1CKTZQHLqjb62lumbFNNPmZXLZru8e6nG/tqd7qvERn/jl15+T8+tV6ru/8v//77Nm691TN4m3bt4pnzcntcV7ZpVnZOLRndOo2KlL5b6gUeSdNMZBaxngxAACBW4kiQDMDYcbPbaiRUPaHYKbMurbwoN1Y6hiwQuKYeUSMqTtgYpC+1dA/S5R9K1+3q0betaXk2aX4o2q2Uu2fG/3xueGp31/F1SqnaKQczWZynfcn1v+P/8fO33tvf73xvndtvc/fv4zK29+u/2XhvtFtc0nBWsHNLYGJuRFlZtmd8PxyKKOJj2ZgVuNpEBtTq+CyMsD+jWOwOKFDH5R5SE6tbgVoQQxdlBhptGc8SCOPIIEETlQrjjzrIWrFaUa7Lygg1B/eLjIa++7pWmqWNXVJMcUOetVTxRI7hBrepy7vG5MRyRbxcTMNMXU/2vHMPr1/UzEdNIx44b9Y4kYMriqrPmoWd+Lce5BziqjhYXWxHGsKjA8JFzVEWvs6DbFad1anWkIXdJNSPpLWnd5it0T9RWNScMjhisYCEQdCF4twVoFnKFA6GEhaHLM2DggUp23MCOkC8fM0J81ZCJihFomZGaldfZY1kvDTrF+WRzyX//OL5ncuR5vntmfZ6nJo5NvWU70wPaSUBFJmt2yOwctDTU9ZIyutpP2gAAGvZQGeGwQa5I8F12ld4Mk2Yn2riERppS1bc4Mh+KiKSTLD1P2xaT31run9YsVcVuqQuWcWLY9+bi//uwZB2JhGV6REtmQMCArziqPMWOEcnnESyZDcoZvSIZAac4+VrmxtXMyexHS/bvFtUTUrU9/st+13/8esvd/xKNMRfHcc1T92tXPc9pHdq3dQ8LSTZUOKXYpduueOppHChxEJipAlYYHb0jhqRQxwaAuMEAcABLTlSaIGAG5k38Y+tfJhMjPNPu2vfHLqu/09t6WmoKs0mIhEX2cGSZ0/bZEfbZPsrXh4a8b5zrRVUl0WlZ2U0lxw0solc2V0aei2dHISyXRKV1VjqyWuh36XJvT6NJpys6uai92NsVmUTdGeuw08zMcwiqTzA0lxUw4OCYxHjaYCv4s+a8gZNFHvs5frHG2u1TaHjGz/bf27IRBSX68x4s3OSPHq3lVCBUkptE81j5A+VKUdau7ocRKv0PjflplEG+i4yS4mveVpuSd06nT5m69/9uJirjiJ44XSumjtLuH++/aF2aqRIHf3poe9LJkEG5SDrWh6B8OlXrGPJFYhCx54bFRGEMXFCBgpIsaMrVsAIgLJIJIpbKUakeQMuJrZZ+mgt2XdlHTdji3WxR2Y1NRQutAcBALiqw7OgKumsTB0oR5VnCW0QKYn2OhvvHzJ9alawqzZKbORplmt0afeq+uxGqrYchZf/KZ8QoZLaWW5+2byEhE6uUZxA5mNOeuiIl3LKNqZUmoW0yhUxEhgQtiVTlXwAEGUaSIAFBzOrDF582zG/bbcBIPrvdfNq07fUUn3ea/vSQSRn0flMyXWcOLJFsy5mDjaRfPhw52J4flZ/aOrRSzbz6qLne8U2ZLGu2eN/PLZt3/PH+f+de/+2Yz+3zL7/333PLfv//+6BkM4mEm3rEUywwwHzPOLoow15RSeURTJkCAha8omjRmhFrz4b79yq0xsJd9lFexcfJMObp6yovCR0HkztlMmRfcYq0ELRMbC1llJjDVwABN8saiRCABkJU3dHqIqx/Hb+ZRKxD8trqhKIghMh0zDlNpjFuQPqRGroZuWxaaERarRCmGjwcncSNRCgEEE0Li35/XyotiJvJ5qi2dXJJnmkk2bNssm52vMu5nnnlw+88mOr6WnfumfiiZSMhyIHvlkK3oGaK4cOoCDBro0nEkJgBkJjlJhnid8ooBAXe6p2k0oYs7npY6+IDlbKFQnocaH7Cji4obRjl+x+g/G2gvaqbKx3dQg6ao8dcq1QM4SdItLm7meL4nHw791PPC9fzrG8d9QlzMfx3TRfH/f7z33Pat1zMRCW9UOcyaveFE7zduiRrHKDRckPmw6STiRCPkw/FoKEt6jKRsIgQU0cKLJqvqIA9j1/aQ5Jjsxiqkcm4xdsXmI+qgokSzc1l6ZJiL0yeW+iryFHo9vnf73nu/775x3h+pRBJ2hzNw+NyFy+V6vtGzbTNvvze/3d7//9vX/+//tPrP/mu/87vf5ebmyXp3tt6lueVjs2FEKCqc8pE5KYWvMlpY2wgbYwCN/IAMlGxagmXXIO3M7GFPYfuBIaw3zf/v+58y3d3hj8/+u5dqzOOdatBhXL/+7BkFohUhHrDsyNOcHuvSJogZuoSPekO7KDFwei9IkyBm6g4VyPBnSpAwokEolTiXAqaDMqFqZnDDDk9K9l5lL5Flw5pnKvKdOQizT/nb295NC5lV3/V1G84nkU7FMpl0FT6KZ2cQCAnNGEkDUFpPiqVROKGlzqaRJ0EjKM0IYHCWKEUELUAFASlUSJAhyKuur9hIZcP6z3/jH9g8gUFyi6FBBJHFhM8IkJVxh2YaLcHNJNHnP+RUu6H5Jm72S+fK6LekTJI17DpHrru929jT7nEOb/8L6Xeyfzn8L82bP7GzOnF/fqpQQ4WDvJF8ilWWtSFGag/LklpyCCBWIkRIPR+hLcRIAgg9egg9nc5/LQPgCxYXV+f74ja5fWyX5iI9HkWNfDCSSaKYHQFCEsmSInnpXpxrlktLucVP2ZZ7bI3KjX8O/LUY/3NjmTWY9lf9qZu+W3bd+PD5fZ8/39+24/j/e/Zvn3N233chpyu7XUeaVK7QLZgNlRlJ/AQ9JiZddE0GxA4BihPRTjkmCFyDJJkoPtyRqADIHP9fxZw+I/heJqZiKYWNolRWHPdBxKU1ED4Jk4aU5JLh6KjaKyWUIMMtBF2jGcvYvN0+Z9/hf6WcjvGVZopx1NVrNGMkIpcz5nc5P/+/+R/58K8+msvKENiVSZmNhSk1PrmLlDDbeU+KwwkngwQPrCTlsAoUyoABFv/oBkB6IkIKZ47u7dWyJTBFdSyrrK1rbFWRepFPZ40SYq9shE03ZKkzZQ1CeoHyNuUQgfIrZoyKma1m5lrvpm3OyqvH1bjtZFKMIf7X073bi/qnv7v7m/uuPhvu/4/9//7oGQxCQRcekRLKUDAe08omijDnFBZ6RNKGLWB/bzh2LGbcean0peO7zb+/dqUyy0YaUU7E2SXaQx44stlXHuLKKkGkKIIimDg72DQwJpFnI20QEBSVarVZHIDiZXuu2r752L1aJ5BbPCwNVZpBarKTbXhr8HMW9XzLu+m2SvYj7dI1LFh38TCMHXsKA46G6Uj23s2yNGUubs/bzpz1Lz+Zz//qT5887T/75dXVj6rvcraTVgbxhwNc+kpCyChEAqwkI4NiGAFnQlyxhMABqRQZcEDEIg1Sny4khUrRSoOzO1/0oazYK+xhALCgNMgRBUEHarXGrQhNr/0lpJyls11Fx/dV++u+M+yb512XGFSuVaVO/T1PVtVV8n9ablf5+905/RHotma5KIzEojM0RcqsVyONK8wMzQKwwgos4sQc485A4MOJCwqLixQC16gCgB5tbvqPhAuq4ZX3f/T5i90a26GPmYMXLnzvUuOh1WsCDZhRhPXMqrk4/JWLU2SZooloo/nmf8POXY9yOZUiMqeXSepnPL8vp/t5uRRk/7+p9JvKWkwMkENVwzSKJOMCGE6otOKlJEOkgeNoOFErCVJEmhhywGKCNB1S35QBvjCrMBpSwW0v7c66SxxRpG1VVVUQunHcNkB2FVNFhQR1JLSDg4G0lDHORLmLLVklkulqS7hDuJuqduLmP/7oGQfiISXeUMTLEDCf484diBp3BGZ6wzNDTnB7zzh2GGncfX1n4qZab5RoakabaeH+paHbiZ6WfiLbXiSd/rq6i+r69eOjLWLeWh+ptTBwkqkZ4MXPFmKGiokDsQghFKIIFximCKJhqMUJ6D0QRICqi2BoLmIHgQrpACRFBVd8fM2UHImbVE3424j7GQsz2KSKvTnDSGcabZE1HgsESMJKh3TtQgwM1NTQHPLMxZu8/LPayEebrW6xbe1yq+TTqdpdaciyl6TOleaF38p2fcj/pUwooFZwIRGBj0yEPyNTUUxyyqE5GkG7mrTKExtKrEoeqc0bUkBaoACqBMiqGZrY5NXx7ruG8LtiprWu65vn44913vMN83u9b3d3XsajZepLbEWGEOA6MBRztBGikzjR/Pq+fud/qJHtzB6mcHL3LlLcsqcUv1sNeTrrW3/PLWFmbaUsjjtgz1OxFBQDNQ2LgYSLJDq1LPUp8jc2qSIU0lMLNLlfIKoWwc4ZC7TYAYFE34K+VAYEX2evj79PV37Nm9s+75d9yaxi2DXC3hLH2ZO5VjfFZrBRlDz2KKsy6aSTpGTOtQ6Rq7lNz3OnXFf5neknSnCP8/Uoffaf/q2tP8zsIrJcodQ0IxMiMhAycCFA3OkQcGutydGTNwyE0S87ZcrHJMqvm2N0QUlyBiASQABBQDZUQOQmP/7sGQFCFRyekKSg03wf084YiBpzk/Z6Q7qDZnB3z0h2LGbOEFxl3RfYmB+LymWpmWpSnTpPYzNlO6ZRjnUQAt2CijtKanCBqb85v5/3jKXOGpNSXfL6847mbGsLDeHkVERjpm/Ee7r5UzfciSHxNJl2JzP+f8566vcZ2idO+gbk+8QxUVLok2YO0syKgqiTJGCOCSFqZdGKBUfYcFWZchJzRKCJmtso5mUAgRgdE+9cUxAhE7zXMNU/f3T1uN66PaZojfPJj8YxWHJ6elhWbzLs4RLtHPiYOOgZ+Nr4M1lkjN0kNYteOty7ZMG1NIb/Zcu/x5ZcomWRUpw1J6QYq0HfH1AWBBBdo4kcSap9M7Fs7NAlaIrR4osJkmCOT1kJOQLMEMINKCIlREgADLAbNQBbeDgImbJNdAwKRPFVKhS1dDfpo3Z7LQZgiVQoYTBCSxyrFmek5VPNe5RzqErWrrtz/+n+Uz75nveEXl5ecL7/9+si/Dn/yedppfm9vS7zSEijrSeiREobAnCAmgco57E1ebhm7dkKK9vXPClz0rxiYrYoXV1RL+eH4KC7dNVcWyr6++u+ef5pjog9L2OepB41I+sFooESwgMnIzc+sxukiLSI/ELVRjzOTNuGXc6RNeeR6F08n4xX7CypZGRT+5d///L2y2LPkbjWs+uhuQqCCXPZFQSR1aAiIWFCywI4uWFaY6hiAUeTa3FSZamalAAkBA2C8DaNRNgtzMpFNpiUkU3UpmRZaD69alWQUpTmaK1WO2zkTNp3kZ9EMpkRbSUoyQpGMmpxmmreVBbSedM/za9Mt/42aW3PKeua/yGZ+U///ugZCoMhCR6wxKDTnB3jyiaICMeETXnCkoNN8nzvaFEsKei3lPUvOdPWQ4xPSUsACBg+O7uZhwfsqMNn70/DDLRlYypEMRW4PCtxxzmyJdJYhWdIAgEnLI0SFIBWynKRE3Nyc/TLj63ytQLLRFJASAIocZzvBlcSrQMGcTc3DZKXu1LIzlDwS5OT4JHYrTbck2M/0Qz8mmlhf+ef3/IrTOf/37/P/7+bTLMTH1Yvc5czCo4h2EEIQ0JYPEBqgsOIgUOLDjhBCABMOEuaUABQIGDZAZ2kDbAkzyKjZNA6mRqSFS0266HUk7rUgLU4zLbUMIVJLappK96bZUq2hRCe57mU5sxrDKX2pu5orZ9yL3S5x37NlpMeRdkYpmfCzvP2mTUtTcys86nDdTdebbcb1KOKURQknCFPsrFG2naaZRs8H2pMJMwcGzJgqO8fQsEJJiqRuTLgKDtDQvW5r/dE991/z76+f22et8bKQpzFKe6NXptMdak215amnFLUqK1pmBBCsVkMhERGyqQyD2q2LAQVJCZr0aa8pd9FsP414SX8Lhm5Lys/XZrtKZMwmRskesI0A2QtkEyidIkbQbITCrmBSK2yBsUME0S9koXEAXJ2Nr4A3QGuXgYSqGYIsYqrWoomJcMXbZrVbupaDrUarS01qoVvXqW6TJdOduiNGkxPZ+spyjRGkog//ugZBuFE/x6QoqBZ0B1r1hSKCm+D2XnCsoFN8oIPWEg0ab4b5GLM0AzsyI78SdjbbEHG/8UHDUf9zp3+rP92ZTdnudcavL1vc57f1tD9M2ct77K0+6tD4SVMJ3FA/RW+dLS6YoCJqA8FvFttpAAgJA3j9p9aSdf6s6aJuyqjGjAMhgOYUYmIhFPRgpZGzSR6guq9hp/BOU3M37ByJwAMbHaERzIV1oAgFOZ+cdzFe3s4bLM8Y1WRaqSntKa7kVYsqkrC6x2EiJu2myUQtGyx+kO9Q2VEAXcBRtHNoUGyxEXfghKDNgb9EAiIGqVuhQWpFTGGqp61OpVWr1EQkmZd0fzbqWA8B0y9KUD5q0RZXEFiMVmSLSME8kwpHYTmVEynEQFRhOKFdp0X5mZOfr7kYwufKVDz8lWklK87miYSafBnVGCVGI12xXRKRvA08VkhMfPOC4bQisiZpdHkMAQIHHQnILEptprqXZ3+rXpoVJKUuqNcrynmtmev7xuGtzpNf53h0peXzQsmh/DdJzJlIakXbkOv+hJE50F9U7PLyzbLnl/nrUPY39+apGTTMO3sz80dbHOcrOXolFeKI3igiFB5CgRlCYyNSVIWiyplkQhcudJjSGRFoOHCUBw0hbqWQAA0UDRAQMOnC50elLZa0kFl01376rqqautJ9dqrpqNlIoUVnWTia+d//ugZBUIc/15wpKBTtJ9z0hBKGzMUEnrCsmJN8HmPWEU0Kb438rzZ6GMLhodkFjRDScaca4jIBsSOYw8rO6kql1X813P/+d3OFydsmsyoRRrqqLUTLzaICRNkRJwOETagOTtQsQZNVwfFap5BpMYWHEAiUceNMg0qEuAQA3AEkom7m2U3tRWVFZmO+lGszXXvly5y7wrJfT7cv+8M/9VUp1TpO0JDMpLk9EmiwzohM7to1tbZX8m18+/TK/l5c9WpM9PTNGupM/l2OrKa1X86JFM6qgjdbWmbzi6Favk2PKtcgl9WXX3nlp4fp3BxQnaLCeKTwajUSpuQEHQBBAHSAyZLupFSL1lF37O2myq2W7suttPYsI9GFEZh6VMKdDl67AupbrbRLKSjnna5LXRL1YxL03cE591aqqzKpPe1HZGdys/1Vmdfvr778q3I410yZ9XNzNL9abbcSqSaKoIW5srICUpFGVRdQhNrJHSiNd7DEpDiLkZou3YJwS0E9QRamrdansrrf3v19IgpPvNSNsCr5EkOsvNnokgAcJRnKYsKREmbCEEJHMMmhGTSKcLIyYJ9IxsEvHJl3df+EYwT2Ssm3MRdbBXEp62uoqF6LtrM97SNJgmKkSFCrouD6hkSsCMyJAsuoc0gEQqAUkMExGcdtUMDgCRAImA3sWUPSLaqKzitDaytfR1//ugZAsBk/N6wipiZfCDj1g1NEm+D9HrCSmFl8HFvWEEoSb4L2To/V7Jbu7M1K2008spLukioW9pdlR9ldqnGtQhiKUtTEVpCor2+ctUTtbNfbRpqb12ZnptF+2tu3tkDNqrdfdXY8nq+whJauHLR+uXw67yJVZpScvUPxUeKXSQXEJgh1NVadIaHb+EmIBQXoK4uUVupaVbM6+67oPUpNVe2lNppXdzqr3+btdES/70cPvai9rFYrlRNRSbRLiSIEOqUfax4aMmwK2iIRUVTzbrd28y+sq/kI+qNKa+dRm0yzCfJ1FXDkV1gYNQLLhAQtL83AJIBhA1qJEUbIRo+B4YBMDB08gBciHyADQEkTIBhoKwTQHkQK5C9x9lWqWgX3ezMu161+rXUpuf+dEjo5mXvRlezUdE85hHunMmQzoAQieZEbKADLSGSTg2XXBNl1LMX+2vzNvmbXnJj6sCrqOQ3ow9d1UueOmFR2hwNNn756YWZM0qqCAsmFbnxumiPi6WyYF48BWHBIUrFLXGNC9A2W7Lts3bf/+339XtXsrKiPVG6/vZrGPXXRcrEXbUi0Ij5pLku1HGZjIWjqRy0cllXZ9Pp9Kmff/GEoPWjWfz2l1oEWNei00daiUmwukaNSZ4udLHDDyciOzFYLnLDVj440BChAGlC4AzjYSDSG0WkBRaBoQAaEip//uwZAUB9Dd6wQKCZfB2L1gwKG/2D1npBymJl8HtvWCAcb/YTalzdCp3frWjWz1L9UXrfr01/6XvS13VKSybWStJWdHlVGc4aiGcpUecYs9ASqQJYGzkJoynSYmW1cu9Ps05N6ZH0sWpX7uxMtRHsat9EhKCoyST6PWXVTBXMEuLLLOUsBO2lbHUF1pkIxXDxDaJZkEgijhEuHEexgwJZ/yEAEjMfs3r9U69/OT//p0r6//Wn5XzyMvkMrtSmxcSPXFIh/zS7jm0NzyuWmedjwmsvTOL/S0kz86z8axXUejfjd6yMnjOVuz4hsjdpx1eI5tTZGiy4bH22CR9mySmS6jisjtOoY4qduZV1Ea9IeTVv2oHi6daABICFRuCzQNVQ6dqt3rT1vt1fXqr2+/fp5d2+zfo+91R7WlunY2Swz9TFOggh8lb3K9bN3eia3uiJL7lsl2bsv7szMz80b6Kl+m/eu1PFtkJXURikdLorn9T9SkN7MmyteuMym0clxbdsrEAzd0tichhKGyoyEtqMdztBLB2b0t0/ttf/b1X//T/9fNXvJlqktLplyzch9A1Vo5rxLYaUKtHHIQGUjQl2KmpTiGUpW37SsL9Z884vXe/akGl5rR7wWrM8fD/WW9ggNj6FO5v2mkkSJBQ6hysDNdlh6VRvtbEk1Ecy4g7XaPisMFeYGTi1tCGrpxjKgBwKQAawFmBvC3uz61U9e/r1oVO23q//31//vbqZ1qhFD/LUyKto+z777AMzFsk2SLWZ3KniXalnk3M2JYmbNk3/t/M4c23bezNO95uF3HtvzMCerLC/U77NNPViISHAaCMZsj/+6BkMgEUFXrBQiNnsH7PWDkcT74PaekECY2eyfu9YLBRs9iUps8rwVH6pUJB2VCGcFiM8SlQR0xq+OKcaScuQEKoTU8NQAEbBh7peq56amnoZ/c7/vp+3TVroif0V9dK1stOtdyIk6ked9jdjMewNKnkEI5otJDOpLuyrd976W7Jz7zS+Pb4hXnk1efNL41NFjLTyMwWtPSMyPW6z9ukulvAibXS+2o5sblMpFCwHMh60pEQxMMU0ZlazzIWUe8uZmIDAlEtH26///7f2/////9XVay+RnSuR2nNOMJI2dnXSntuXQTKkZDDBOBoWUgJcpIh+xFnz7yzP603mlm6TaJzq2+19WSwibZoco3ltk1jqGMlHaLB9HZAeVESAFHGx+Dg7JqmEdy2PodnAnmTKMilQPAYGo1mYhFkeAmgEY6gVgGd7V2232pYlSGPmzUX//f/7dNlZdcz+LPnon7IfMjFoaF4lExFIjZ0IKzr+qxpmStv37+fOZcMvsl619l+f23Zl+2mNQIule6vRWQVy9bU6fZP1hAu2SF3IoTKEdYhKQTIDBVMUQtEETj8dmyQHxMHoegcbDs5efomhYi4Xkv+//////////a9kn2i0ZGgayXFLUrzkScVSIi5dELdDdFlKi1DxrSyGRXqh8Ra1E3cR18Px8p1VxFtI1Q5D9JIs5FyHEEQ0sH/+6BEJwEURHtAAah/wH/PaBAob/YP7ej/gJWeweq9X/QRs9i0jQ+tQfA+TA7BcEpYClATlhQCdQ46Emo1wnG+6Cc4yHrhpVsjgJ+VBOllRFsHqJuTc8SwLoQFHNrFoYgpCcRf+//////////t9EK+dBtliid6+mYTGikRuwwmlFFEHEodHYnjkDLFATnM3bq5NJyrC7lfzwWsts13a132O1RGBwjv4DVq2bve16cmmMxQ8Mbaz3dp+LZsPVLqI7C+VbUddpRbEfzkNw3UyZZ7zIp82mvIT86EMTC4iTaIiiITVSRGiMM2fJ4ffnZ3omH7PP//O/+LZvyt6S6GdHmlKUttDOAoFEQKjiLGUOqVHVA85ZalahkM81kfM/bNZLI822vWtM2sy7n5aEyVMrVsTXs6YuHS7510qgdLJ0fNPJSay6y60+tqVRCRmLpVEUSQampJPASEY6Eo+uOJ8A2mY1E4hMKeUoYprF6+/FfxRc815P5PnDn7h/+XGNSP+VYal2rD+9Y9muGb6VVS4zQ6u38Y1Uv//6v/xpmZmZrWy4+13PrAtrh08cnrC6AQhGfPYFzLpye9LMAhE563nIkntTkxUnJNYjCUdUxakcQIjq7gTC4BKAhKqkxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/+xBkGI/wAAA0AAAACAAABsAAAAEAAAGkAAAAIAAANIAAAASqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqg==";

    var audioCtx = null;
    var knockBuffer = null;
    var knockDecoding = null;

    function base64ToArrayBuffer(input) {
      var bin = window.atob(input);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes.buffer;
    }

    // 解码只做一次，之后所有敲击共用同一个 AudioBuffer
    function ensureKnock(ac, done) {
      if (knockBuffer) {
        done(knockBuffer);
        return;
      }
      if (!knockDecoding) {
        knockDecoding = ac
          .decodeAudioData(base64ToArrayBuffer(KNOCK_B64))
          .then(function (buffer) {
            knockBuffer = buffer;
            return buffer;
          })
          .catch(function () {
            knockDecoding = null;
            return null;
          });
      }
      knockDecoding.then(done, function () {
        done(null);
      });
    }

    function playKnock(volume) {
      try {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtx) audioCtx = new Ctx();
        var ac = audioCtx;
        if (ac.state === "suspended" && ac.resume) ac.resume();
        // 音量 0~100：0 时只留动画，不出声
        var vol = clamp(toNumber(volume, 70), 0, 100) / 100;
        if (!vol) return;
        // 首次敲击时才解码（毫秒级），期间静默；解码失败退回合成音
        ensureKnock(ac, function (buffer) {
          if (!buffer) {
            playKnockSynth(ac, vol);
            return;
          }
          var t = ac.currentTime;
          var dur = Math.min(1.15, buffer.duration);
          var src = ac.createBufferSource();
          src.buffer = buffer;
          var g = ac.createGain();
          // 尾部做个 60ms 淡出，避免波形被硬切出"啪"的一声
          g.gain.setValueAtTime(vol, t);
          g.gain.setValueAtTime(vol, t + Math.max(0, dur - 0.06));
          g.gain.exponentialRampToValueAtTime(0.001, t + dur);
          src.connect(g);
          g.connect(ac.destination);
          src.start(t);
          src.stop(t + dur + 0.01);
        });
      } catch (e) {
        /* 没有音频设备或被策略拦截：静默即可 */
      }
    }

    // 兜底音色：内嵌音源解码失败时用（实时合成，无素材）
    function playKnockSynth(ac, vol) {
      try {
        var t = ac.currentTime;
        var sr = ac.sampleRate;
        if (!knockNoise || knockNoise.sampleRate !== sr) {
          var n = Math.max(1, Math.floor(sr * 0.14));
          knockNoise = ac.createBuffer(1, n, sr);
          var d = knockNoise.getChannelData(0);
          for (var i = 0; i < n; i++) {
            var p = i / n;
            d[i] = (Math.random() * 2 - 1) * Math.pow(1 - p, 3.2);
          }
        }
        var master = ac.createGain();
        master.gain.value = 0.9 * (typeof vol === "number" ? vol : 1);
        master.connect(ac.destination);
        function layer(type, freq, q, level, decay) {
          var src = ac.createBufferSource();
          src.buffer = knockNoise;
          var f = ac.createBiquadFilter();
          f.type = type;
          f.frequency.value = freq;
          if (q) f.Q.value = q;
          var g = ac.createGain();
          g.gain.setValueAtTime(level, t);
          g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
          src.connect(f);
          f.connect(g);
          g.connect(master);
          src.start(t);
          src.stop(t + decay + 0.03);
        }
        layer("highpass", 1200, 0, 0.8, 0.014);
        layer("bandpass", 2800, 3, 0.8, 0.05);
        layer("bandpass", 1500, 2.6, 0.55, 0.08);
      } catch (e) {
        /* 静默 */
      }
    }

    var knockNoise = null;

    // 七个工具图标：用户自绘 16×16 像素 PNG，转成 data URI 内联；木鱼取自 assets/icons/mokugyo.png
    // 客户端模块没有可用的插件目录 URL（页面里没有独立请求），只能内联。
    var ICON_BUTTON = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAACXBIWXMAAA7EAAAOxAGVKw4bAAABdElEQVQ4jcWST0sCURTFf9YQiIPljP1FJ6yhokVFpFGblgkG7eozhLToAwR9CWkR9B2CFiG0qkWi0D9sISqhUVqMqSSFCNMiZppBhXad1b3vnXN4794D/w1Ht4tgn6Bb+2Sz1ZHb8fBwY1bf2t02++pNgmgsgVaqtRm1GXQSG4hfPHIcz9hMHH8VZ7PvAORfajYTwSDsrwZMsVVoFRsIL/khVdSTzZbDARBWZD0WXSZ+8WgjToz22/rLdInkU52gzw3AWapID8Dm3LBJOrkrs3P6wHE8w2W6BICqesw6Fl0m+VQ3+b0Ai17xYGFmkMnxASIhH5GAl9tyg/vMK7flBtOSC2VIpPD2wdF5nqDPzZjk5Dqn/Ris+T0HoiBQqXwhSU4kyUkk5GNBkbjKaVzlNFZUGWVIZNglMD/hJV2okn2u/24hrMj63vqU7c+q6mkboDGLs1QRc4hWE+N53fBc+TTF0CFIRoTlEfsGtFLNrLvF+n/wDT2+nAZrXi3jAAAAAElFTkSuQmCC";
    var ICON_TUBE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABt0lEQVR4AXyRXShDYRzGn7lArpQoXyVRSnFBEbUkRa5InWvtgpKi3blxq3xFuZALKXe74Wa+c7GUj5haxjKy5nOWkc1ktR3neW1v+zhZ53nP+/8/z//3vu1kIf6LxVR19OhVZZmXXa7qiV66JMB84hceB9+2JhA4mkLizf2Z0gZ6IpS0SMBcc5Fhydgghm4sx7ibtcKzvC3e3FeYOnFs6smASADpPCmwfoD5NRtmdh1wOd1S1vEVVClNGRAJ4K2U8C0K+tsw0mtEriEH1qdvqe7hPtQ73OhxhBiVSgGwS0j1QCumN8xY2ByTarkOIWrxMpIiCQhH7g177YsIfH7AnG/HeWUxBqOHULRb1dmuENy6FIPPp3tgVhTaIgHaXj6FailWA1a8/xQJYMJIH2ZfF0DD4VLFsK1rEsZ2hS1d6QL8hkcZHrj4uzobxY0d/3/GkiETc+DpPLmmrB+2fYuQMHQW3Rswl3zylz2CWpOZ7QylANQTL1528kTI9bACKubRSp8K5/Kstsl8JICfhv9yAkIQxTo36BOT9JkTRXyRANY0GeJQQuxT7NPnPlkpABoMMZwu9umn6xcAAP//WG1oVQAAAAZJREFUAwBzJfT9QrJKDwAAAABJRU5ErkJggg==";
    var ICON_TAROT = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABzUlEQVR4AYySSyisYRjH/99hFseZ4+RQyKVkQVZSSEqspJRIFiRFRGEhK3sLyiVJMqxYiIWUjWIvQqa+ciuaGbcyLs0YMaPx/R+9nxkzyjS/5/mey/eb3rf5hc9P0Hj8Ccba51cJgrkJ/1Ccmgzr7xR0Fg1Fpbt0jm/yR5gFCuRlVnExAaYwGvKWzDrgvxWx0TAlFBg10FzwF2NNGfLsjtFATm9n8T/5DXaXTfqxliTJoUEE5VnxmN/zoH/5yZw5zkcwUZcudW1akkh0l46jmxvpqSCCBd0t9dvrneRDtw79QUONzYPFlUzMHAdgv/fK7GugQPO++KRvtcRKZsjKqMTVqwvrD0HJFTntbEdAQURTNSg58eygKr9PWtaEP5jq3UJngdyVXGSYwOsPyGJooIRHOvc5MNy8KaPS7DjJDGGC1pLIW+aSYm7ZCXLg/Dgy+6agOiceXWuP7OHMuR6V6QM/FLJoBFPAgVHDvtZj4tgfALnQJxCK9/maqxqDKWBRmOhHW8soRptW4RvcQEWjQyir34aituOEqyZKoNG647aAqOnLmQ1fudwdVmPJSsBCJBSxIIf3j4gGZ4pQAXtyrsnrbYzr8q9k/R3cxzsAAAD//0/l8/sAAAAGSURBVAMA/5LfyAXvklMAAAAASUVORK5CYII=";
    var ICON_TOMATO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABaElEQVR4AZSRzytEURzFj2eGbFjMTEaJiEJTyuwxe6kpFH+AlIWysJg/wEKyU0opNVmQZi0LJMWOMllopiGFZzSIpgk9nW/u7c7wXs2rc398v+d87reeBZfPX9vkKLlYpOwKYHd8o5+bp/4A+Gp8PeqMrHUhs/8iYd6nNgdlIikYSxmA4Wi9H/dzNzhcyIptYLIdpwkbZ9PnaPM5oEcav4sGsHEVCSPZHRANL3Uiv5MTxZY7MBMIiRabg2UQAahwXV8ErSuraBiKIbv9gb2eFlE6aSMe8on4sAkRAIsMByfiPKJ4dIBd25EzF/NMEGtKlnqdYasxjLv5WdXz3NUUeoLSRQbF4xMJ9V4+yK6Wyruqc9eA59QWKBarkQZUEzK91uf3a03liPydpsm8p56+pJV4zINZPcH1e0kaXosKmx4BkDSaKyD95g4xw+p1ggTAAyFjtwXQ+J/oocww7xrACyE0eIkeepV+AAAA//9qxFWYAAAABklEQVQDALeuq9FZBupHAAAAAElFTkSuQmCC";
    var ICON_NOTE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABZklEQVR4AaSSzStEURjGn7kaH4mNjSzkT6B8xCTNShY2slLSZKN87JRkrUFRGmWDblNE003JQulKE6XIZGuFxahZyCDlu+fUezrXvTVTc+vX+zznvO9zzz1dCyU+noBwWe1vMZjv9ARw4/1tD+TxdERVapNMPAK+hL3EF8BFsrN8zOLj4+sF2atJHRIYMDq8jopwOY7WtkEtSFroNS8SgQEbyTHE7AX0jg+BWtBThggMMPZxvZVSp7g/SZvLWgcGzE+sgrCrJTaoTtEY7ab1oQN4s7xtdswmpkCoC6ECzOGDJQdEBvkJoh/shEhdLXOYq/3TAyDUhJ/A+nx5iM3ULaUHdQJukqeMA1ZiavrzpOsZFGN9fudD9T02yP7KBfgDkd3FtNb0d7kf9HXUqDn2co5GnUBMV2sDop1NikhbHYjpq6or4bg5mI8K4AJDmmfOILTP3YD893E3C/ZyhugAGm4UA3uFPwAAAP//8pe+5AAAAAZJREFUAwDnjtQhv1w0IAAAAABJRU5ErkJggg==";
    var ICON_PALETTE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgElEQVR4AZSQTyiDYRzHv4Y1RcvBkoMtNQdu7g4uinKTPykHTdzmIFIuDvKnOchFWnFBSmmJFSlqLZuiJsJ7GRfS1swOimX6/mpvr9m7vd76Pm89z/P5/H7Pz4R/fGWmqow2RA0LCLa2dWJgxI1am0PCvaICXmIanS0siJM9n/yzS0EBwZnZFXT39OJBuYRyc5vl8PIaRfo7VaIrIDw55cHmxjoeo1FpnVDsLa7CtOkKaF+YG4e1uhx2h0Na5wzSnympTJjRFbCD5EcCF+EQAqchOJubcH0VBmfBM8JMXoHFUpch7Ht+x+jykbTM99tq6mUW7I4w80dAezz5hONYgucwW83ocC2KhIOUTc3yS0CYlc8S0zCXLmE3MgQlqMDvnZB3szKj4aEKtDAveMN3qDgfg39tWGDu5Ysq4CHfTJCpDPRjZ76rIExGBNmhIQV8HfaB8JbHVRQWAVvn0Fj9YDsiLRuFRcCFcHD/Xm05d1C8oxcTLw822LHqbjfUcq7oBwAA//8HGjNdAAAABklEQVQDAA6zykWmBtbPAAAAAElFTkSuQmCC";
    var ICON_CLOCK = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAACXBIWXMAAA7EAAAOxAGVKw4bAAABtUlEQVQ4jYWTPUgcURSFv1nHCQZ3JczKhmiKoJAqSMBAOivBwp8ioiAWNtEioIUWkWBlaxMthGhSiIWVsouKwoCKyrqKLDYhMaQIi7toMib7w8oOE8dCd5xxnnqrx3nnnHve5T4JcUlASpHVkBM0TF26SfSJ1IqsZrKppdDPqVek5uoZeV1+S5/LTsJSZNUaqAuQy+f5/MO0uyuyajnTeAyKBD0xY2Pn+SMqnw8D8PtwkszGF2re7mGYuiTdFGf/RCgkNXLaMv/9j1zmD/0WL98l6Kw+4+NBBsPUJZ9TrCdmKCQ10rEowb410s+GKfl0yvhJG2+mS0jsHRPpUWyxcIg5bZlQ17wLa29qpKG1md6tKs+sfM7o/1YmCPatARD/lqT066HLpLmjh96tKsLdj+1ZyR7LKzHAi/73AGyKSM4EAIWkdgfNXVnDtM+eBMXuAJv7sXvN7ATpWBSA1fW4kLi6HmcxvEC3/7sLt/dAkVVrd/ApAJEnHzwGi+EFWoxtKspLGdL+ijdRkVVrtiMIwNiv2uuLBxU0pKMEys4Z3cm5PpVwlQfqAsJnOBfoVoOiiQgXfecLCGmqJmBqXjEAAAAASUVORK5CYII=";

    // 像素图标统一 32×32 盒子（16×16 的整数 2 倍）；pixelated 防止浏览器用插值抹平像素边界
    function pixelIcon(src) {
      return function PixelIcon() {
        return h('img', {
          src: src,
          width: 32,
          height: 32,
          alt: '',
          'aria-hidden': true,
          draggable: false,
          style: { imageRendering: 'pixelated' },
        });
      };
    }
    var FishIcon = pixelIcon(ICON_BUTTON);
    var TubeIcon = pixelIcon(ICON_TUBE);
    var TarotIcon = pixelIcon(ICON_TAROT);
    var FarmIcon = pixelIcon(ICON_TOMATO);
    var NoteIcon = pixelIcon(ICON_NOTE);
    var RgbIcon = pixelIcon(ICON_PALETTE);
    var ICON_B64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABdUlEQVR4AYySy0tCQRjFT7ZI7LkKl60CF7WtdUQQBNWircuW/QFB/QO9EFqYUosiNSQLggIzbCEVRNBCKqJFZS80KbOsVDLOwB2cOxpdOPeb75tzfvfBWFDlstXZS+WqYkNFAIOptztshCNSnFWCaAAaGR6fWMJwX69QwOuHxxcA98wQBUADw1NzQXhdk8h9P9VQa8FFxCJn5qzoFQAnsaMLxPaPuVT0mS8ovdFogFBoCwdRn3i6YfqrKgC+7orb9e8wwQqA/+A1uYx8JlwqF2feWQeu1se0HykBDKdv51Gw9giVLv0w63nXD09/mwKRAL5OrbWJBcUTJwYG96Q4tNQ3wtZg5VKRAuAOw8gUudSUe//SZjrgIQ2bowPbkSFhNurPR1b05psGyGVrgFxK+qoFDYMGsHe1G3uy8vuT8UfZly8kgGegpdWJm9VDnC9ERZ0ZaUZiMy76l9N7kRvduVbOiQRwl5DO6QS63SmYK2cUPfQa+gUAAP//oWDIJQAAAAZJREFUAwA5zL9h+hxQ2AAAAABJRU5ErkJggg==";
    var ClockIcon = pixelIcon(ICON_CLOCK);
    var Base64Icon = pixelIcon(ICON_B64);
    // 猜百科：一本摊开的书，取自 assets/icons/encyclopedia.png
    var ICON_ENCYCLOPEDIA = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABZklEQVR4AaRQMS9DURg9fRXihZhM2ExiEJtfIBISi4FdDQyiJCx+ABaJWDqYaE0Mgm61FInBJkEjHaqDN8irSFR57vn03tzXvA6iued+J+ece96XOvjnzxS0xDsDG429tkeufSmg4D9nYYOaDpHbHjk1+g5JYWOEHPHPokxeOkTfyy1hcnTBgP7D7ADoyQZufx81TIxvmhAfXO8mMNTTK95xdgcaFDrGBjkgBcLUpQN6Ksmcl+VpaBhRkVABv2pD+eZ0b6WhYURFQgX6y3oq35xicuZvG5iXdeLGAuznIahLMppuIK51cf3FfBqEJf/+iW61HYW5KXBNGzr4eueJzwzBjPZkg0Qyg7WbACu5qsHRZYDWswz2hn2ktg/EZ4Zgbn31RDqk4LD0gfNyJYTTt5oEeF14bshjNnX/TgtO7asSi8KV52P+tktAHpWhJhtIVcT19N0GIsIyUtMCtpdLjyDIzYsG8gMAAP//kdj9QAAAAAZJREFUAwAcjvpHQe1oxwAAAABJRU5ErkJggg==";
    var EncyclopediaIcon = pixelIcon(ICON_ENCYCLOPEDIA);
    var ICON_SUDOKU = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAACbElEQVR4AZSSW2iSYRjH/5/MZKMdimXJbmrQCdIISWMk20UMrIti4YVBdNPNoMOgVgTVVYNBRI0No6iRwSRGh8UugrEOEqxtBQuNysPmSE2nqX3mPOQpn0eTBhEk/L7n8L7///e836sElZ9MKi/+DxUZ2ICEYtKNhL8HieAAYh9PYdl1nCP1qGYcRsRK0F7SkImEEmrU+Puh6lOjw7wZuiENlNfboR7ajR2nN2LX5VYouwH1wH7s7FWh4L3ELyItTyARH0BjPoBCKIJ8WMCRnjYy57rwM4U9JzshaVQg5/Nxv9UgQ8b+kvOygUyB2noZ1jRJkU1GeIEeGTFAYQXZ1PcVNRtQJ+/ywHBOX3276tAWtF88hrYzByGXS7Fdr2FUXZ1A0I2w4yvJyh+xkAlAXNUAy40pxhZI86L1ihlRfxSf55ZgezzBzJgGkcuWxbSJJxCEesqZROgbx3d9I9D2duFt/x0IYoZ7qaCD458PNshG51EHAXGfl9do5GatFtazN9Gydx+KjTL8FudL46OmDrUNq3kvG1CWRJHPS1+c6vWbNkDTfRQtSgXqmqVYqzvMrDOcp2Wk4gmOVQO6ounBCUxde4ov3ig+PZtl6My2MSeirx8xsYe3WJiKLnOsGlCVCy9QqBL3zEAQmvh41KTxc8XSNeaSVDJVg7THyn8Wumf3mAs/Fh0spl0Rlx0kphwVsf29yCUbLL2YxqjOiSdbb2NYbsFV8QIsyudVqDduSIIxAuNG4NWHmrJBJhsStp2YxeibIu5OAvoR71/pMC2AuD9ZAHFvPgzS8gSUmOY8ICj/F8PORRCptEegEX4BAAD//94sV1YAAAAGSURBVAMAJXpItIxEa3wAAAAASUVORK5CYII=";
    var SudokuIcon = pixelIcon(ICON_SUDOKU);
    var ICON_DRAW = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABf0lEQVR4AZSQMUgCcRTGv7wGh8jc2hyaJIgcCqolKIUQaq6pJAiqqSkQqZAQBJukICIQisqpJqMguaUgOZRIQQOHwFriQE4iMC3f8+64olM6+O77v/f/3o/H3wLDJwi2L02GdsujDqBBWcmDlM7cg+qWk+olAyhMQ2pPN+qbSQsxQCuMHoye8Da00V8iMOVNAYknKzYeLIhkBXY6a6JBTaYAOSehW+jQctgaqLP0hnowBTxnY7iIb6sx6FsYoXRpCqDLV7HAkLx4RiWuN2OQdg/5rP1MAX1DgGtOhnu6gP7RBDqr85jyJ+H0iQhKPn5gekhTQLGgoJSpIP1YxUuxgh67jf346I297QYU+CwpyGXKSN5+ICeV2PFubToFGvqxgXvSD+9MBItLYayv7CG+c4VU4JwVnjhlT4Warsj1xjigA5bXDuDxeDE+NoIuey8Cq7NwDQ7D4XCaqlYrd+gAxv36UaCVKM4ACt3d7FP9bzGApggSCi6AJF5GQTX12+kbAAD//wJPSq4AAAAGSURBVAMAkUfHXVcqGioAAAAASUVORK5CYII=";
    var DrawIcon = pixelIcon(ICON_DRAW);
    var ICON_POKEMON = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAB7ElEQVR4AWxSSyilYRh+/NNMZibUjGaaphBKFiKXSFFWFiQLJQtlY+WSkk7IgpLYOJGFhZWyIyVFnFwWcr+US+LI/e6I45a75z3/9zkn/nq+733f53ne7/Yb+OQzDL8XQlGMCZW7zx8aUFgfE641zJsS/oM1xpowA48GFFgC/sEys4Ln5wsv5jT326Frpk9PugHFucGhqN8+ELNSTB1/R+/JnkdNcZx1AyYKbEYUBgShfWNdm1lzB/W6wWxuGFrbknDWEq1BgQKNW5XxGDmaR6N9UpUhDUgGJvzE7fKCJhhUW35xAnmaN4tbYbt34sDhJXUOBkmuyoT4kj+IkPIjhhru5rtDbzTExb0fS6vMIMg/QqJvzjxsjV+DF6tWvhw79zBTKEdgoGCv+4udCouk0e2rSInylW0vze3Cmp0hK3PXBEUG3/t3wSwUbB2n6B9uxpitgTx688pAc2dGjjaTUD+W7IBNCBLJxelIs5YhNvOPvMaPkioQPIpalXe2eP5AuesVJDIHv8goM3JN1lJfKNDIC73a/6r/D9mBS+oaR4tq8Oi4wXT3sRSGepwgHs6eJJ+acYCQ5G340MDfxxs+iSVvFMCVsvrWQOzNX2PTdikxc3VkjwYsxnStizl1YBeBtRNycapOjjEhIgCvAAAA//9rJg7QAAAABklEQVQDAGn4+o02wQclAAAAAElFTkSuQmCC";
    var PokeIcon = pixelIcon(ICON_POKEMON);
    // 签筒图标：竹筒 + 三支露出筒口的签（红头）。比木鱼高一点、筒身加宽，视觉上才不显小。
        // 塔罗 22 张大阿卡那：牌名 / 英文 / 正位解读 / 逆位解读
    // 解读为本次自撰的白话（不抄任何现有塔罗译本），语气与卦辞白话一致。
    var TAROT = [
      ["愚者", "The Fool", "牌面上一只脚已经踏出悬崖，手里拎个小包袱，天上太阳正亮，脚边小狗还在叫。这张牌讲的是开始：什么都没准备好，但就是该走了。想得太周全的人反而迈不出第一步，先动起来，路是一边走一边长出来的。感情上心动就去，别先算结果；钱上小试可以，别押身家。你现在最值钱的资产是轻，别急着背上太重的东西。", "牌还是那张，气氛却不对了。想得美却一步没动，或者准备不足就冲出去，摔了还不知道为什么。逆位讲的是不落地：计划停在嘴上，冲动当成了勇气。感情上别信听着很美的承诺，也别说自己做不到的话。钱上花得没谱，先记账。跟人相处，说得比做得好听的人早晚露馅，别学他，也别信他。"],
      ["魔术师", "The Magician", "桌上摆满家伙，星币宝剑权杖圣杯都在，手举起来指着天。这张牌说：资源你其实都有，缺的是动手。会做事的人不缺机会，缺机会的人往往是不敢开场。现在正适合把本事摆到台面上，主动一点，回应比你想象的快。感情上主动出击有回音，钱上靠本事挣别指望运气。你能说服人，但别拿这份说服力去投机。", "同样的牌，能量走岔了。有本事却用错地方，或者光会说，一到动手就散。逆位提醒你：小心被漂亮话绕进去，也小心自己变成说漂亮话的人。感情上遇到特别会说的，先看对方做过什么。钱上所有稳赚的局都别碰。跟人相处，讲得越顺口的越要验一下，包括你自己的说辞。"],
      ["女祭司", "The High Priestess", "她坐在两根柱子中间，身后一层薄纱，手里握着卷轴却不打开。这张牌讲的是还没到时候：答案你心里有，只是被外面的声音盖住了。现在最该做的是安静，多看少表态，让人先说。感情上对方没说的往往比说的重要，别急着逼问。钱上信息不够，别下注。跟人相处，沉默有时比表态有分量。", "纱被掀开一半，露出的是自欺。你在骗自己，或者被情绪牵着走；明知有问题还装作看不见。逆位让你把眼睛睁开：那些让你不太舒服的细节，通常就是答案。感情上别再替对方找理由。钱上直觉失灵期，别凭感觉操作。跟人相处，有事瞒着别人，也有事瞒着自己，先对自己诚实。"],
      ["皇后", "The Empress", "她坐在麦田里，身边是熟透的果实，脚边还有水在流。这张牌讲的是滋养：养一个项目、养一段关系、养自己的身体，都需要时间。现在不是催结果的时候，是把水和肥给足的时候。感情上温柔和照顾是主线，别急着要回报。钱上适合享受，也适合投资自己。你的亲和力本身就是资源。", "果实没人收，麦子开始倒。付出过头变成讨好，或者干脆懒散到什么都不管。逆位提醒你：先把自己喂饱。感情上单向付出该停了，停不是绝情，是保住自己。钱上容易冲动消费，尤其在情绪低的时候。跟人相处，别用讨好换关系，换来的最不牢。"],
      ["皇帝", "The Emperor", "他端坐在石座上，身后是荒山，手里握着权杖。这张牌讲的是规矩：该拍板就拍板，该划边界就划边界。一个团队、一段关系、一笔钱，没有规矩都会慢慢散掉。现在最该做的是把话说清楚：谁负责什么，什么能做什么不能做。感情上关系需要结构，钱上要做预算。你是主心骨，但别硬到没人敢靠近。", "宝座空了，或者坐上去的人在乱挥权杖。控制过头，或者完全没人管，两个极端都会出事。逆位让你检查：是不是在用权威压人？是不是该你负责时躲了？感情上要么太霸道，要么谁都不担责。钱上要么抠死，要么乱花。跟人相处，靠位置压人只能压一时。"],
      ["教皇", "The Hierophant", "他坐在两根柱子之间，脚下放着钥匙，两个弟子跪着听。这张牌讲的是正统：有现成的路、有懂行的人、有既定的规矩，跟着走不吃亏。现在别急着发明新方法，先找个真在行的人带一带。感情上传统路子更稳，别玩花样。钱上走正规渠道。跟人相处，进对圈子比单打独斗快。", "钥匙被扔在地上，弟子们散了。旧规矩不合用了，或者有人拿权威压你。逆位是让你质疑：这条规矩是为谁定的？感情上别被应该怎样绑架。钱上别迷信权威推荐。跟人相处，你不想再被代表，那就自己开口说清楚想要什么。"],
      ["恋人", "The Lovers", "两个人站在园子里，头顶是天使，身后是知识树。这张牌讲的是选择：不是喜欢哪个选哪个，是按你真正在意的东西选。选之前问自己，五年后回看会不会后悔。感情上这是关系的关键节点，别骑墙。钱上两个机会挑一个，贪心会两个都丢。跟人相处，合作能不能成，看信任够不够。", "树倒了，天使也背过身。两头都想抓，结果两头都没抓住。逆位讲的是不对等：要么你付出太多，要么对方一直吊着你。感情上有第三方，或者有说不出口的隔阂。钱上犹犹豫豫错过窗口。跟人相处，貌合神离比明着散更耗人，该谈谈了。"],
      ["战车", "The Chariot", "一个人驾着两匹马，一黑一白，往同一个方向冲。这张牌讲的是执行力：目标清楚就往前，别回头，关键是抓稳缰绳，两匹马不听话车就散了。现在适合推进、适合拿下、适合做那个带头冲的人。感情上主动推进但别控制。钱上靠执行力赚。跟人相处，节奏是你在带，别带偏。", "车翻了，或者马各跑各的。方向乱、内耗、被人牵着走，用力越多离得越远。逆位让你先停下：是不是在跟人较劲，而不是在沟通？感情上硬推只会更快散。钱上用力过猛。跟人相处，先弄清自己想往哪去，再谈带不带人。"],
      ["力量", "Strength", "一个姑娘轻轻按着狮子的嘴，狮子反而安静了。这张牌讲的是柔劲：不是压倒对方，是让对方愿意。真正有力量的人不需要喊，耐心、稳住、不急，事情反而按你的节奏走。感情上包容比争胜有用。钱上稳。跟人相处，能压住脾气的人最有威信，因为稀缺。", "狮子挣脱了，或者姑娘自己先崩了。硬撑、失控、自尊心打架，都在这一张上。逆位提醒你：先承认自己也会怕。感情上别用冷战较劲。钱上别在情绪上头时做决策。跟人相处，压不住脾气的人说什么都没人听。"],
      ["隐士", "The Hermit", "老人独自站在山顶，提着一盏灯，灯里是一颗星。这张牌讲的是独处：该退出来想一想了。不是逃避，是把外面的噪音关掉，听见自己真正的判断。现在少社交多思考，很多答案只有安静时才浮出来。感情上各自留点空间，别黏。钱上低调期。跟人相处，少而深比广而浅值钱。", "灯灭了，老人还蹲在山顶不肯下来。躲太久就成了拖延，孤僻让关系一点点降温。逆位让你下山：该见人见人，该开口开口。感情上别把自己关起来。钱上别闭门造车。跟人相处，长期不出现的人，慢慢就没人想起你了。"],
      ["命运之轮", "Wheel of Fortune", "轮子在天上转，四角各有一只动物，中间是个读书的胡狼。这张牌讲的是周期：机会在转，转到了你面前就要伸手。运气来的时候不打招呼，走的时候也不。感情上缘分到了。钱上轮到你。跟人相处，圈子该换一轮了，旧的散场，新的登场。", "轮子卡住了，转不动。低谷期别硬推，越推越费力。逆位讲的是等：不是躺平，是蓄力。感情上时机没到，别强求。钱上别赌翻盘，翻盘的心态最容易输光。跟人相处，现在没人接你的话，不代表以后也没人。"],
      ["正义", "Justice", "一个人一手天平一手剑，身后是帷幕。这张牌讲的是公平：讲证据、签合同、算清账，该你的一分不少，该担的责任一分不逃。现在适合把模糊的事说清楚，把口头约定落到纸上。感情上对等才长久。钱上该清算的清算。跟人相处，公平二字最让人服气。", "天平歪了，剑也钝了。有人对你不公，或者你在替自己开脱。逆位让你直面：这事到底谁欠谁？感情上付出和回报不对等，别装没看见。钱上有纠纷早处理，拖着的利息比本金狠。跟人相处，最容易出问题的是你不愿承认的那部分。"],
      ["倒吊人", "The Hanged Man", "一个人倒挂在树上，脸上却带着笑。这张牌讲的是暂停：主动停下来，换个角度看。不是失败，是暂时放下，把力气攒着。很多事你现在看不懂，倒过来看就懂了。感情上暂时放下别死磕。钱上牺牲短期换长期。跟人相处，先让一步，退的人往往最后赢。", "绳子松了，人还在原地。白牺牲、僵局、无谓的等待。逆位提醒你算账：这段时间的付出换回了什么？感情上别一直等一个不表态的人。钱上警惕沉没成本。跟人相处，该止损就止损，止损不丢人。"],
      ["死神", "Death", "白马上骑着骷髅，远处太阳正在升起。这张牌讲的是结束：一段关系、一份工作、一种活法，真的要结束了。别怕，结束是在腾地方，旧的清空，新的才进得来。感情上关系要转型或者收场。钱上旧模式结束。跟人相处，该告别的告别，别拖着。", "马停住了，骷髅迟迟不走。明知道该结束，还在拖。逆位讲的是拖延：拖着不散的感情更痛，拖着不改的模式更贵。感情上别用时间麻痹自己。钱上割不掉的最亏。跟人相处，舍不得的那个人，往往是你自己。"],
      ["节制", "Temperance", "天使一只脚在水里一只在岸上，两个杯子来回倒水。这张牌讲的是调和：把两头的资源倒匀，别走极端。工作与休息、付出与索取、花钱与存钱，都要有个动态的平衡。感情上是磨合期，各让一步。钱上均衡配置。跟人相处，你常常是那个润滑剂。", "杯子倒了，水洒了一地。用力过猛，或者彻底放开，两个方向都在破坏平衡。逆位让你先恢复节奏：该睡睡，该吃吃，该停停。感情上失衡了，先说出来。钱上别做极端操作。跟人相处，节奏乱的时候说什么都不对。"],
      ["恶魔", "The Devil", "两个人被链子锁在恶魔脚下，仔细看，链子是松的。这张牌讲的是捆住你的东西：瘾、欲望、一段不健康的关系、一份不敢辞的工作。最要紧的是看清——链子没锁，是你自己没走。感情上关系不健康，先承认。钱上贪念在作祟。跟人相处，互相利用的关系迟早要还。", "有人在挣链子，锁开始松动。逆位是好消息：你正在挣脱，或者已经看清只是还没走。感情上断得慢，但方向对了。钱上是戒断期，会难受一阵。跟人相处，松手的那一下最疼，也最必要。"],
      ["塔", "The Tower", "闪电打在塔顶，塔上的人往下掉。这张牌讲的是崩塌：外部突然塌一块，计划被推翻，关系被击中。但塌掉的往往是本来就该塌的部分。别急着重建，先看清地基。感情上外力击中了关系。钱上意外损失。跟人相处，旧结构散了，剩下的才是真的。", "闪电没落下，塔还在晃。早该发生的崩盘被硬撑住了，雷没炸，但还在。逆位提醒你：拖着不等于安全，只是把痛分期。感情上问题都在，只是没人先开口。钱上那颗雷迟早要响。跟人相处，忍着不是解决。"],
      ["星星", "The Star", "一个女人跪在水边，把水倒进池子又倒进土地，天上有八颗星。这张牌讲的是希望：不是兴奋的那种，是经过很长时间之后还愿意相信的那种。现在适合慢慢养、慢慢好，不急着证明什么。感情上是疗愈期。钱上长期看好，别急。跟人相处，真诚会替你说话。", "星星暗了，水也不流了。信心掉了，或者期待太高，失望就来得重。逆位让你把期待落回地上：不是不抱希望，是别把希望架太高。感情上别用想象填补空白。钱上别太乐观。跟人相处，失望多半来自预设。"],
      ["月亮", "The Moon", "一只狗一只狼对着月亮叫，水里有东西在游。这张牌讲的是看不清：信息不全，真假难辨，最容易自己吓自己。这时候别做决定，尤其是夜里。感情上猜疑在发酵，当面问清楚比脑补一百遍强。钱上看不清就别下注。跟人相处，模棱两可的话直接问。", "月亮开始退，水面平静了。迷雾在散，真相正在露出来，也可能是你终于不再自欺。感情上该说清的说清楚。钱上逐步明朗。跟人相处，误会解除后别急着算旧账。"],
      ["太阳", "The Sun", "一个孩子骑着白马，身后是向日葵，太阳照得正亮。这张牌讲的是明朗：事情顺、心情好、看得清楚。这时候该高调就高调，该庆祝就庆祝，藏着掖着反而浪费了这股气。感情上明朗坦荡。钱上进项好。跟人相处，人气正旺，多攒点情分。", "太阳被云挡了一半。好事打了折扣，或者你太得意，把好局面说漏了。逆位提醒你收着点：低调一点，事情反而更长。感情上热度降了一些，别慌。钱上别太乐观。跟人相处，风光的时候少说两句。"],
      ["审判", "Judgement", "天使吹响号角，棺材里的人站起来。这张牌讲的是了结：该复盘就复盘，该下结论就下结论，该重新出发就重新出发。拖着不判的事，永远悬在那儿。感情上旧事需要一个了结。钱上该清算清算。跟人相处，和解要主动，主动的人才掌握节奏。", "号角吹不响，人还躺着。回避结论，翻旧账，拖着不算。逆位让你面对：这事的结论到底是什么？感情上别老翻过去。钱上拖着不算只会更乱。跟人相处，不肯放下的人，最先累的是自己。"],
      ["世界", "The World", "一个人站在花环中间，四角各有一个形象。这张牌讲的是完整：一个周期真的走完了，可以验收、可以庆祝、可以放下。接下来是新的循环。感情上圆满。钱上阶段性收割。跟人相处，圈子完整，该道谢的道谢。", "花环缺了一角。就差最后一步，却始终差着。逆位让你补收尾：把没做的做完，把没说的话说完，别带着尾巴进下一个周期。感情上还差临门一脚。钱上收尾没做完。跟人相处，没做完的告别会一直回响。"],
    ];

    // 22 张大阿卡那牌面：取自游戏资源仓库 Derugon/TBoIR-resources 的
    // resources/gfx/ui/ui_cardfronts.png（128×144 整版）+ ui_cardfronts.anm2 的裁切定义，
    // 每张 14×18 像素、去掉 ICC 配置块后约 400 字节。逆位直接旋转 180°。仅本机自用。
    var TAROT_IMG = [
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABTElEQVR42p2TIW/CQBzFf5CKyQlSOXNJEzq/Zh9h+wAoBBYBQaEmFwSKBIGt4DOArSOt7zUhXAIIQhoEArlkE1tvd10R49xd7vfe+7/L1e7gkxuWAzCYvv8LmvTevsHyUtmaPFZ67wYC0fRYhUueOy+/jlXQpNuh4fucpGQwCwE0BFAvgyYEMJiFTLodK0ElCNDwfdq9IQDz6ViLXAVVtgbgJCXz6RiAdm/IScrqVsuF5Jm0Y2byumMeK/otD4BRlJBnUkOjKMENhE6kHVfhkn7LY7M96PpHUQJR8qc40fTsqJvtgd3xDDiW+2Z7YJFc/vTgFA6LWAEObiDIY2UBjw8fpLHCDYQdtbAXTU8r7o5nXp/u2R3PpHunulWVrS0IIN07pPuLlcI0qZtOxWER34xWnlE/RwHnP7OYIoWQ6eiYKuVZq/bF3dqtH/kLzxuwp3RRGbkAAAAASUVORK5CYII=",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABWUlEQVR42p1TvW7CMBi8RAzpc7CwB5ohoPAAWZAydsrEUhKhqkMfoBMDdGklUFUpUqeKLDwAEj9SGiTEQlmY2Kq+w3Vo7TrgLpxk2Y59332+fJ9hAcQZKAFAlqcAgP1uhkE/AwBEsYNypaElObUWTLERpDDwEQY+Bv0MnXYP+91MEjrtXlFRhzDwAQCD/gRRDJQrDTw83chz8zhFHXTqJXEgFJ7fJlrl4++GBfA16UrFu+Yl7qfvchaYruZyfWEYgAVwk6fc5CnHSZee7XI9GvKwXHA9GtKzXY6TLknSs12SpAWwdOwqAMSPL9q3qqpSUURWFQ/LBT3bLYxNntICaOoif35s8bXd4ur6VhaD+iukObrK+U3NAIBmtU61kpxaq1gAgiQIaoAfMiTZ1BggVdR5upobajYnRPWiLtC/xCh2Cpea1TrFG0/aSkA4F8V/CsX2yoquntPI33eeynT/148mAAAAAElFTkSuQmCC",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABqElEQVR42p2TMUgjURCGvwQxQUIqtzp4hVhoYDtJk8DayB0HpjVioYWNGggc2ihsYSGIjcetd42FVxyurUGInYHdwiVWAUkRc7AQOAhcEUSITSzWfdmVDYjTzHs/88/Mm39eLAkDPmBjANcrq1wufiGfzWE5dqQHsBybQqXK5z+/ifsZCpVqKOittxybk+JyuGLQLMce2d71ymo0sVCpyrPebLE/Mz0ySTwK1Jstfux9RW+23k/0SUAk+b79MCTetx8kMMr8mFZ5C4BYEgZb5jkA099PMJ89WXfnsxzcOAAUx2OSkM/mWJ4S3nB8vcznAafmGY+1GyYzGY5nM6S0edaLa8wFpImUA2Dj6i+/Xr3SSHFqnrFeXIOdITnua1c/MgD4ZtRRhOqRhCqxyJWrHxmk8yUJ/lwSgGDzwpVYOl/yku8wHM5C+VwG7KuPYXkaqdC9Zxnc3tlexa7bIOHW6AsNHZXSmDfN5L//dJ8+oQiVnmXQFxqJYKuKUOkCCbfG9kQnVOFwooNueUkVoYJQ4c72htN1GwD0hSYXIbgUfaERjJNv/MhHfgHATK4mctuQugAAAABJRU5ErkJggg==",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABlUlEQVR42p2TP0gCURzHP4lxDRERVFM3eXAGNxUIFUiESNHUFAhCa4TgHDTc0NASZbRWkhARjUU5hGDCgdvBKTx00FFpaLsIash73ak09IPHe+/3+31/f77v90bG4It/SBjg8el4wCDqljxreixgW09mCQ2LJuoWhXxbLi/IejIbzNifoZBvk0mOoi0mENUip/k2qTScnmwHgV4Gv3ggbTEBTw/Snkr/2ENeBlOPYOoRAHL7G4hq8aeSapHc/gYAph6RAcLDery8fSZmaIF7vwwlJ2ZonN/XWFrd4fy+FgjyJxDgOndE13G4zh1JndNsDLLqV1q2YPLtjpnoPJWXCyxb4KpxrgClVRrs8ebjC1eNI2YNxCdgA6zB7BrTPZ/3HjAEsKCFmdrU2d2KsqS8/jlqEyt7v8Bs5jBAjF86LXvoPQTQdRwsW8j++p38u+Iv9cAel6CKu0ynZUsnz5EeMan0XJCcirvMtGqglM9w1ThKqyQn6aBeogMo/e/olfJePsPUIxLkNBs4zYbUuWpcjtzIfz/yN3EmtGRu2DYmAAAAAElFTkSuQmCC",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABk0lEQVR42p2Tv0vDQBTHP9YMksGqg4YOpQhRqqBO4lDaUijBUSj4LxREUAIdnHRxKIjiD8zo4Fitm5RA0S46OqVCoJRMRQriIiiIDjFnz6qob7nj3fu8971373r64JV/mAJwXtn+EzRvrBLqdKyvlbqCapc2tUu761zphLa2NEyzRMYIA1CtPHSksFnfzMlgAAHvcEvsAzPNFsnURxoh1XUb0prPP4p9p2wJzBhhLEvFdRtYlgpAYnKfods0ptnqSiDAZCoLgK6PioO24zAcn2AtPYtlqWSMsIgTdwwk+JlVijubPL8HDIyPUbgPUaxcA7aAlaB7x3tFAPqnTyVJVxu76NEYhek5AUvNaTsOzkkJ12tytbFLpFch0qugR2O+Gq/JwqAmnkgJmrNyeEQ+/0j5QuVFmyLlONzVHVzP+37kfN02luU74zNJlss1AJYWG1LjEmgk0sgjB/CiTQn4Jwt95azf1Kjf+BUPzuakweia1WQqS7VSIvd0hx6N4XrN31fMGGHK9y0JGvl0x8B6/vuR3wDw8Ja7xEPHugAAAABJRU5ErkJggg==",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABhklEQVR42p2Tv0tCURTHP2qEQ1BTSVBoRD1dGqKyH1BbLbVEgZtrS2RCLZFLBAUvlf6FIKhcssGmHIzIaH3vTSlvqYaGwCkQG/Je3jV18Ez3fs893+/3HM51eaFGB9EFcPlmK2DuqYh1lgRA242xMjut5CMjw7idwJAdA8A6S6LrPnTdJwmG7BipjYh86260kHsq0grbub5sXSjURDhVUxsRSeJu1Xw8/sFA965yd5K4hRWnxapnm9RWFCNzQ9WzDcDF+alC1CXsAcSBtd4BAH7Gx+gbH4M6ZmRu6A+G1B7FBAE0f4BCIi0fFBJpNH+A43yR6mhOVRQ97E2EAdg8inN1oEuiZqEMxyqXGJzT5F3zB7DKJaxyqX3h7fcn1dEc6bsv3sNRHnyLvIejLB66pCsRLi/UZibnmVreb7ubpmkQDIZ4uT/h+fVRVTRNA9M0mhY1XXKRrNjZvzMQrI++EVesFvLrcjNELz3DqwBU7KyC67qPhaXM/5UTyYqdlUXOoSiKnXzkX8YvoZwdHN2mAAAAAElFTkSuQmCC",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABwklEQVR42p2TPUhbURiGH2OQOwgBEQQdWhK6ZZBKVBCiU6+btEPpkMHVIY0gJFEpFIT6A0LVwUEFB4c0FCEVhwiFcuWGqIiLXIdwgxIMklwCARWXch30nPbmZvJdzsc53/N+3/lrUcDmBfICHE0vOybragZfdswVCw3MT+Fp5ubLjlFXM464rmb4fLDrrCicRSLAl6m/wC5zy61ybvUdbvD/dupqhlU+yDabtett3JswMbU8aF34wjSFJSgSA+FBTC3PykMZgJiWJxAebF6xMXHloczO2hIAkWhcwqaWl2CLAvZA35AjUcRCkWicmNItzY9OdVDALuV0u5TT7eG+ITmebW44RrFWyum2ArYHwDIMLMPg+8Q4lmEAULkwmBnpZ3J9G4CdtSUi0bjsotULX8+va7xtb+POqjL7c5+QmuDH7zSHl9eE1ARlUyf8uofRUC/31Spbv/aeDifpD/Ltz7F0M4tXhNQEACfZRZL+IJPr28yM9LuvI+kPArBQPKdWSAGfCPhfAVCs3LjMvY3vVBo8w0ICBnh/qjvBYuUGgPStRcebf1D61uJje6ejgEcAAhKqFVLUCiliSrfLWD6Al3zkR6Jb3QIcjScrAAAAAElFTkSuQmCC",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABZElEQVR42p2TMWvCUBSFP6WDiF27dO7QbqZghyJ16ZbOFXEQiqABwUEc/AEO4iAEoiAFBwl2brYuFulQoXFLB2eX4qZ0K3aIec1LrINnu+e+83LevSeRGGw4AEcAE1unVhzR7mcBsGeWdEhJqlKdViqu0A97ZmEaa5nULJSkKl0uhO1+VohKpW9Oz44BWMxX9AxX7IkkoR+9Xhz42VZxwYe+6CcAhnpLuihfqQtXHqLBt3XKBXHQE3XKBUxjLQ0tGrT59emwj6sVR3/CnJbANNbktATN8ZRGJsXScVg6Do1MiuZ4Sk5LSGuRhuNZrXYHMJ4KvlMuUDUGYrJp5c0VKkkVkxFDvUW+UqeRSXFyfiFsVrsD0UNz3xmJwWZi67sXH4BnVyTHv/h98IKwMwBeYoJYzFdSHYnB5uryWiJDkevFpf77x3Y4T8+PUuP+7oFSaSXid3OrhoTRoOA/vL5YYauH/Mi/FUSdfoQ6kxAAAAAASUVORK5CYII=",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABmElEQVR42p2TMUgCYRTHf1mIDW6RtIlI1IEXXFBIS0u1JUVDg0MOgQ5GYCeUswZdQ1SD4HBL4ZYETbXYEFJQS3CCQrRFzkLRoA3nfZ16Lb7l8f35/9/73vt/35AH2gwQIwB6sUgwGGQvvktBj1AzSkxKa33ZCllO4+qtVDNKaJrLMW/HrgWvT6hpLgp6xDGraut/oT3sHRxndBJcnB2JczSW7uM4djxJbBFNmuRoMt1VxIohD7TnZxe6wIPFOcanJXFuVA1y5ScAVLXFxmbFFOrFIoCwxC62RKra4uxihe+POx6fH8wZ88fnorpnYolUs062/ASdLhmvH780Q0ie4hWAjvAkscWYJBFNpkk16+JKdtNrRgnYJyQr3N90ttqoGjSqhiD9xN9w5wN8hYcB+Ky84CbAYvwQdz7AuWVHznYlX1hhVJoRIgBfWAH4w8uXptAzsWQymnV2bq/g9m/Dp8vrJgZduPAxJCsCVNUWBT3SZVEv1vdyMl4/We0duCbj9Ttiq9ZWncT22XxhhUzFNm/50nwAg3zkX0ASoE7yjdSFAAAAAElFTkSuQmCC",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABBElEQVR42p2TsWoCQRCGPw8L3+PeYBcsD1/grFNY2CorIoKFTbBJEQgacvgEFtbeC8iVgikvlS8Q8g5amFluN7cGnWaWmfln/vl3t9GCMw9YE2C7O9wFeuq2iULJ4+fJ8QDLxcSeoxCoyDPrxSbPyzCwWlzkGUlqwjsKHa1iijxj8/FqC3qjGWDQKnaAkXQWalL8U5b0RjNWg76Tc4Bv70MnOO+0AVgN+nx/lWGqvr3sD8x/PUCSGoo8QytPnOl4bQMihoBkd/9qmiKzL73fKEhVqxit/ja4ns3/OwqoblL1SmrFETFuWXQrmaTGTvYZ1E68Uqq+lsDLqVOxWuiDABqPfuQLI99r7Wr1z38AAAAASUVORK5CYII=",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAAA+klEQVR42p2TMQrCQBBFn4uKtb2FlYWdbCNoq6DoPXKFCEoEvYL3EBS0TWET7Cy0SWGvvY1WG3Y2G0EHAtk/+ZM/f2ZLNXjzR5QBzrv9T6TOeITyJYL5Kntc3IQqqrpZzr5ignhPEu5JIqqbsxvKJq23B1F90W+y3h685FIN3ufdXuhf9JvioyhOAQinQxpa580xfwE4Xa6cLleRsxUp1zVTHUD3Jl5Hc0TXyYbWmXQ3p4rm5DoazFeE02GeaMBB/QVAt92i8rxl/doKBNEGbVPsd1uB8oHuGEyfha7+fDvM1tiDj+JUzDSKU785RRIBjo9qtjVi5f6R+gEmcXIc5f9/iQAAAABJRU5ErkJggg==",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABWklEQVR42p2Tv0sCYRjHP8oNbkEU2CbELSmNNXZLg1trIhSBZIKCCDc4xIuDg4thIEJTIP4Lrrc0KLRIvQ0Hh5uit/gX2HDddeedRL7wwvs+vJ/nx/d53lgC1uywFIBP4+NfUFrLEP8PcFe7986xBKz9EW1zFgIO1KNQRMVvsM0Zek9ERmsVRcCBsgm99muslhKASnVIp51l7/CEm7wIwMqm59VSUqkOvbsDb1HVvyrVIf3nVsCWL+uhVONRtdlSki/rHgSg90RAuEA7Ou0sAIsvydPDLbaU1LWz7QPgT1OcnyKMMRhjz96oF5yoTUegQB/ddNvXV79CWRaL4326A4NSTiOZUnlsvjB6f4tQ1bIAEKOJ97iUg+7AAAxaRcFF4TIMitHEOydTKvOp+QP90Q63BlflZEqlUXcc+O3xbfMIMJ+a3gYn3ZA4bj9dB1Fz6w5BWss44C4f+Ru72pkeOQ/03QAAAABJRU5ErkJggg==",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAAA9ElEQVR42p2TMQrCQBBFn0sKD2BpEUwqDyCkCeI5FBQrC8FGEQ8goo1gYSUKeg6RNAseIJVKCkvvoFUkJpMYnSbLJp95+yZbKMKTP8oA2IyHXMrWx4vjdk+j00oE7PuV7myB+qXLcbt/r8Xg7Xr5eIYVJVBSKPA0AIGnE+HUYMWyMV0HANN1UsOZZww8jek6VCw7XzBEzcJVaWKWvTaH1Tx7jpKYwXqXIIgiq3goFBPtKElScZuBp1n22pSqVQAOq7koSZQTxWz2R/nmCDCp13j4Pg/fZ1KvfZcTokxPGk7n9740S0P6c/LsGRKG9GG8Cv9e5Bf5nGbJMX4eIwAAAABJRU5ErkJggg==",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABKklEQVR42p2TMUvDQBTH/w0Z8iUcRUfhNjPclCnBrA5Sijf0EwiC0EEQBz9Bh9DSUVwi3qKTgwXBQMeWYC30g7xO77xLrmL7llyO+3Hv9967TgQQ9ogQAJ71dCfoLD1FsAtwN7hyb2zGrJo7/yfiGABwc/uwHZxVc+iyaOwqA3MEPkgmGQBAJhlkkkGXRSsLr+NyVRv4/e1le1V9wcDB4RHW9aLlH7aLoBzHdb1AmisDseufjgwAgC4L1zUCSIqYXvWUpIhpcH1PF+eXJEVMUsT08/VtvryOAAqa/Vmu6v+PnC1tF2I8nKDX7yLNFXr9rkn/s/r4dWTpNFeOG/txX3kd+qZFlwXGwwlGT4+mUNwivjG0DwIwKTV9uS2cmXcAbCd7z57Xzr4PeQNkY5cE7YguDAAAAABJRU5ErkJggg==",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAAB3klEQVR42p2TP2hTURTGfykNPAohgyYdKhhCFyVkSXCJEDGIm+BQQjEFwaGIBERtGoQgRSlB3OpopldaQ4Y3tRlsHzpooXSQElKFEBqsQt/LG4p/KAgeh/hum77aoQcu954/3/edcy/Xp4FwChsE0E0HgNWNPTLJIKsbe31FmWSQl1M3uJDVySSDTFw90wO6oK3qBKD/2w9sqwpPnr5gptTLK0UX5CZL9y97WpspPToEBjSQdCIl5vKapBMpWdGnZUWflnQipdbhmLm8JhrI4FHmb51PVIwu83PPVSyXL3i6GPjfreXyBbrNJrl8QRGeCKwYXQAeX7nUtx/7HACfOx9V8M7Ns8wa6/B2XfkuoVvnmXE8EKJi2PgjcR4O/AGgbDQoRmOU2w1vq69fzTMeCHE+NIw/Eudc9CLVSIwfd2cpRmN07N1+BQ3kevaapBMp+fLhvdRMR25PzUnNdKRmOlIfm5Sa6ah8OpESDcSngYw9uIX11WK/9Qt/JM7kvWcs1RcAyG436Ni7LH63e0KjQ7yrvvHOCLBUX2Cn3QSg4xy0qI0OER4JH385ADvtJr+3N3tOIHTyc4RHwlhY7Lc2FTvAYsumGI2hDf9Uah5FF+yeASwsyq2GInLNd9qP/BdrN82nVBNnnAAAAABJRU5ErkJggg==",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABLklEQVR42p1TvWqEQBD+7vDgwB8sRAs7XyFFhBQprgr4Aj5F3iNdyCsEfIGDVBYpAlrkFeyuuMVC1t3K4lIcs+yoaZxqmPlmvm8+dndH4IYN4QDA6/MLGiVRZiGqbkDuBYhcHwDQ63HRe//+wh4bgw0KpVFmIRol0euRsQmll1Ij10cOoBYSJ9wBjZJsYS0mdoJDTTYcHxB77r9DRirJoqjFtJrbOGcuCwBO8YHltZgWGMcGkLyqG8yttZhQZiGTbQZzL2DGzCWSo3Rru+YqBbFU3WCW2AbtbVepSSzERDXbVQcAztcL2AIlmVSq2TjD+PnxxlzLvcAwrWF2R+D2+PBkCkWSotcje+SR6zO29vfnLrVIUtiS7VvsnHDt/JEXSWqGz9cLy2mISd3yrf4ApIGsKUZln/YAAAAASUVORK5CYII=",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABfElEQVR42p2TvUvDUBTFfw1FuxWhDuJHXwI6BAdB0aGDUuIg2RVExEWqg+Ck6B+gq4uKuIj4B7gUBEtphg4tCqWDQhFNCg52KR3tYB1iYp6tH3imy3v3vHPfufeGItDiHwgDLGzvYWfSzOpj/kXl2cFp1BGGiaYKAB6fbDRVsL+26BKDqDw7ADiNunT++GRjZ9JgmACEItCaGk8Qj/ZIBGGY7LxlfGIq++rHhdu8qygM033tIwbQVEHq9DN5ual8Er0/aqrwS/CQPT2UkgHOu95kczx4qp0SAU6S3X7JbebEoz2M9Mfb7L++K7GvGCRXBYXbPMp3feorlX/sowKQuzppu7B6o78TB7QB6X99pbJf7ldlT0QBqFo2TTFBU0zgNOqSWjCuPLzIikF4ZA+djPJdHZoWVK0bydlOY3g0N0pMn2f4MuESq5bNwfoKMV1naWNLSg4+tnl8xu7MpNzH2v0dMV3vOOBBXLRqcql7uSLkiiiD4T/tY+i/i/wOeRqCFED3YXkAAAAASUVORK5CYII=",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABq0lEQVR42p2TPUjDQBiGn5QiXQqW0kEoNu3QwTGLi4OKihbFv00Edai4CIKgSHEUQRAEFYW4COJmVSpBStHFxaWbChlMUgIOWhTcpFCHkjMnBcEXQo77vid57707JQR1/qEgwNrhKZZTYXm8Rr6c+hPaXJgiAGA5Faxige3zIACjL45o8o9v9H0xboDFAn3ZDFaxgOVUuGxLMKE9M6E9c9mWEM17B0My6MkPN5N/GQEP8GuppU6+nCJfTgmroy+O9EHxx3TVEpM7XwqAZHXnS5HcSFbTVUuy61nzwvNqAizpBgBmNElJN0gOjJBMtEvQbykhqOeyg2KiVP4EIDkwgkhcC5NW46JnJnfUOACAKKRVMG2XUrHQiH+8sQUX+p0EB/yQabs/W6OFaa31iGcs2yXVRTim7WLYUTr6VWbn1pmdW2d6cQVAvP1w0A9FYnHmc08sdduYtkufFgbgZHeLD26lcAKAgAAisTjHD1EMO8pw5yRvj48AtNZ6pHUqIaj3Tq02PWLvry4ZtQrAcOckAFf3Z2zo1z+pNlMkFsewIaNWubo/k9JX/nuRvwHrmbquWVg6egAAAABJRU5ErkJggg==",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABMUlEQVR42p2TIWvDQBiGn46JwSCyOu5Edd10Cx2Moz9gPrCKMhGYKTGDiLlB/GBiLgw66HTdKgrJxLnIEFmo3sR6Xy9tItYXInJ3z73fvfdd5wJ+OEHnAHcP7/+Cnh9vOGubNMbIZ/W1iOuOTdCmSPf/aJRS9IdhO2ihIEzodi8BiO5vBbaSUkeDXg0CqKotALOnFzZFWitbQLvIKokDGT+cE9AYw2pdyGCWl+KaxAFZXjaDtgylFJ6vWc4jsrwkiQOurmcs5xGer5lOxnWwPwwbYUAgpRRVtZVzSqqer//gXXoGLbtPJ2M+Pr95fVvINTU2wGjQk+hdp02R4vm6vQHcha7zUTiHWq0LOatSquZmKxHQXej2pdufR6+jSTYscW1rOevq9qskvbsmV51TH/IvkUmrJHJWh4IAAAAASUVORK5CYII=",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABQElEQVR42p1ToW7DMBB9aQZMAyvtL6qNFBQ3K09IpYCQSM0XZDDhk1KpZGBSyVow1CZf0IKMLVJJYCOVTCpsSXUj882ZM7Ae8bPPz/fu2TYEQLgibgDgvYi1BNUGAMC41c+9u39E5z9VJkHOuJUoLKcVT2fDduLqMGYcJhnCJOP5ZW3qPcoYdeffcnKkkQ0A8F1Pq9aoKCyHZUmSitU8E6k2cCqX8F0PaWQ3JIZJhjSy4bseTuWS3W41p62i7iBAZRFTVVVUVRUNen36eEto0Os3sMyXRUwCIDbnfFxo8iT+nddcvaxNTGdDCMthN59fX3A+LrA6jDHqztuJ5sPlz95UUsNVNVRZKlb3dWQfVBuYBDm/R/VK1N75vQqA9tsNuyixHMsiprKIeW2/3fy4+rnbAQCeAo+xHNVQ14xrP/IXXQyxHy5G6UMAAAAASUVORK5CYII=",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAABa0lEQVR42p2TP2sCQRDFf2eOcJaWJo1gYZXqjEJO0Cr5BDYpQqpgSCNcERCCHAG7gzTBQFJICj+ElUUUDIEUgYMDEUHUxl4QwqbQO2/9kwQHFmZ231vezL5VNBDsECrARb0BQDoW/RXc6Y8BeD0/nRNd25qfmOWt5E5/vMQBigZiKuZqc8kMiQXZu93LXdui+fEGQFhRQAMRjKxuiKt6Q2R1Q8qDoYHwiASWyOqGGLRbYtBuBUk+RgOhLiRKk324vpTyXDIDK9MPASTMMgDHZ7cAFKs1Jo7DxHEoVmvSmYdVN02wlEv5hFIuRaX5voYJBYtut0cknpeAleY7kXiebrcnERUNxGP7a+2d7u09AO7Mb3/Pe6qbk6Ol1HQsCgv9rm0xHE05PAhLfQXNEVrV7toWBXMGwHA0pWDOJCWSV1fjyd7/n8mDBvZkbfOrJ1ddNXAi0Oem2psDGoisbojPl2ffYn/VGghl14/8Axur4K3CFLZmAAAAAElFTkSuQmCC",
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAASCAYAAABrXO8xAAAByUlEQVR42p2TP2vbQBjGf44zCNKx+DskdCiIuKUCy2BwyGLwaJOPkEKETQMCT4GCS0IKHSpIhg7CWVIM2hQIGINFEtGkg1GXbvYkPEajeTsEXaQ0U97p5e65u+fPewUNhJeUBjILJjILJmLqhjhuLLfTRLq2J+NRRW6niThuLKZuyN3picyCiWggKwDRz3MWUaQuu19sE/p9ep0lg8GlWt/7/kPhChrIO90AoGUN+RtdEfp9WtYQgLPjJgdHRaL5OWfHTQCuf00eqKb0xqOKomvqRq7v2p44biyOG4sGggZKUxb4VLepG0qzBlLQQIJpwv1im15nCYD77UvOwJ2PnwDY3Nqn3a7x4c0aqwCDwSWhv1TArFHZCv0+jfrhYxyptlkwkbvTEzF1Q/yOJX7HysWQalVUd22P0O+rm+1qmc+jm/96gIOjIvXqmBVAPZ9GUFrfwK6WsatlSusbuT3vovtINetqSvm5PuuqOpjVmUaQjSbVl4vjqxsD5Kam/HYNgJvfSW56APZ2Sg9xpKPUsoY06kV6nSZkRm5za59o/l7hlMas3Y4b5/SOR5Vnf8cqQPwnH3i7XaNRP8S76PLqdQ3mCU9xhZd+5H/j5miGlCprsgAAAABJRU5ErkJggg==",
    ];

    // 塔罗牌图标：一张稍稍倾斜的牌背（只画牌框与星纹，不用任何图片）
        // 键盘农场入口图标：一块草方块 + 一株小苗，和键盘里的地块同款
        // 三张牌阵：每张牌在「过去 / 现在 / 未来」各写正逆两段，纯离线、不联网、不依赖模型。
    // 结构：[ { past: [正位, 逆位], present: [正位, 逆位], future: [正位, 逆位] } ]，索引与 TAROT 对齐。
    var TAROT_POS = [
      {
        past: ['你当初就是凭一股没算成本的劲走进来的。回头看，那一步不算聪明，但确实把你带到了现在的位置——路是走出来的，不是想出来的。', '当年那一步是冲动加准备不足，摔过跤才学会看脚下。这段来路留下的不是教训本身，是你现在谨慎得过头的习惯。'],
        present: ['你手上没多少包袱，正适合开新局。别等万事俱备，先把最小的一步踏出去，边做边补。', '你想得多做得少，计划停在嘴上。今天挑一件最小的事做完，就能把这种悬浮感压下去。'],
        future: ['照现在这个走法，你会在不长的时间里踏进一个新阶段：新项目、新关系，或者干脆换个环境。轻装上阵就是优势。', '再拖下去，机会会先走。你会在原地反复权衡，然后看着别人把你想过的路走完，还得给自己找理由。'],
      },
      {
        past: ['你曾经靠会来事、能调动资源把一摊事撑起来。那时候你确实有本事，也让人记住了这一点。', '你走过一段光说不练的路，或者本事用错了地方。吃过亏之后，才开始挑什么事值得出手。'],
        present: ['你手上的资源、人脉、手艺都够，现在缺的是开口和动手。主动约人、主动提案，回应比你想的快。', '你有能力，但方向散了，或者把聪明用在绕路上。先停一下，问自己在做的事是不是真正想要的。'],
        future: ['接下来会拿到一次展示自己的机会，能不能接住，看你敢不敢把成果摆到台面上。', '再这样耗着，你会变成什么都懂一点、什么都不精的人，机会来找时拿不出硬东西。'],
      },
      {
        past: ['你来路上一段最关键的成长，是安静下来的那段时间。你学会了先看、先听、不急着表态，因此少踩了很多坑。', '你曾经过度压抑自己，把该说的话咽下去，或者反过来被情绪牵着走。这段经历让你现在对「忍」这个字很敏感。'],
        present: ['答案你心里有，只是被外面的噪音盖住了。现在适合少说多观察，等对方先亮牌。', '你在自欺，明知有问题还装作看不见。那些让你不太舒服的细节，就是答案。'],
        future: ['接下来会浮出一些你原本不知道的信息，可能是个秘密被揭开，或者你想通了一件一直别扭的事。', '继续装睡的话，你会在一个已经有答案的问题上耗很久，最后是被迫知道真相。'],
      },
      {
        past: ['你来路上有过一段被滋养、也滋养别人的时期。你把时间和耐心投进了某个人或某件事，那段时间是有效的。', '你曾经付出过头，把自己耗空了；或者反过来长期懒散、什么都没经营。这段经历让你对值不值得有了自己的尺子。'],
        present: ['现在适合养，不适合催。把水肥给足：该休息休息，该陪的人陪一陪，成果是等出来的。', '你在用付出换认可，或者干脆什么都不想管。先把自己喂饱，再谈照顾别人。'],
        future: ['照现在的养护节奏，接下来会看到具体成果——身体、关系，或一件慢慢做成的事。', '再这么单向付出下去，你会累到连自己想要什么都说不清。'],
      },
      {
        past: ['你来路上有一次靠立规矩、扛责任站住了位置。那段经历给了你结构感，也让你知道自己能拍板。', '你在一个控制过度的环境里待过，或者该你负责时躲了。那段经历让你现在对「权威」两个字有点警惕。'],
        present: ['现在该把话说清楚：谁的活、什么边界、什么时候交。规则立住，事情自然顺。', '你要么太硬，要么完全不管。检查一下：是在解决问题，还是在用位置压人？'],
        future: ['接下来你会被推到需要负责的位置上，可能是带人，也可能独立扛一个项目。接住它。', '继续模糊下去，会变成谁都不担责、谁都能插嘴的局面，最后收不了场。'],
      },
      {
        past: ['你来路上的关键一步，是找了懂行的人带、或者进了对的圈子。跟着成熟的路子走，让你少绕了几年弯。', '你待过一个规矩不合时宜的地方，或者被「应该怎样」绑过。那段经历让你现在对正统路径带着怀疑。'],
        present: ['现在别急着发明新方法，先找一个真在行的人问清楚。现成的路最省事。', '旧规矩已经不合用了，或者有人拿权威压你。该质疑就质疑，但先想清楚你要的是什么。'],
        future: ['接下来会有一个靠谱的引路人或成熟的框架出现，跟着走，别自己硬试。', '继续照旧规矩做事，你会越来越别扭，最后要么被动改变，要么被甩下。'],
      },
      {
        past: ['你来路上有过一次重要的选择，你按自己真正在意的选了，这个选择塑造了现在的你。', '你曾经在该选的时候骑墙，两头都想留，最后两头都没抓住。这段经历让你现在对「确定」格外在意。'],
        present: ['现在摆在面前的是取舍题，不是好坏题。问自己五年后回看会不会后悔，然后选。', '你在回避一个必须做的决定，或者关系里不对等。要么摊开谈，要么认清。'],
        future: ['接下来会出现一次能改变走向的合流：一段关系、一个合作，或者一个明确的取舍点。', '继续悬着，你会被拖进一段貌合神离的关系，或者把两个机会都丢掉。'],
      },
      {
        past: ['你曾经靠执行力和推进力拿下过一件事。目标清楚、闷头往前，那段经历证明了你把事做成过。', '你曾经过度用力，方向却乱了，或者被人牵着跑。内耗的那个阶段让你现在很在意节奏。'],
        present: ['现在适合推进，不适合再论证。定好方向，抓住缰绳，往前走。', '你在跟人较劲，不是在解决问题；或者方向没定就猛踩油门。先停下校准。'],
        future: ['接下来会进入一段快节奏的推进期，你能拿下想拿的，前提是别分心。', '再这么硬推会翻车：要么关系崩，要么项目烂尾，力气全花在内耗上。'],
      },
      {
        past: ['你来路上靠耐心和克制稳住过一次局面。不是硬碰硬，是慢慢把火气压下去，那段经历让你知道自己兜得住。', '你有过一次失控，情绪或者冲动先动了手。那之后你才开始练克制。'],
        present: ['现在需要的是稳住，不是爆发。软一点、慢一点，局面会留在你手里。', '你在硬撑，或者压抑到快炸。承认自己会累，比装没事有用。'],
        future: ['接下来会有一场需要耐心收尾的仗，赢的方式是耗得住，不是赢在声量。', '再不给自己留出口，情绪会在最不该爆的时候爆。'],
      },
      {
        past: ['你来路上有一段独处的时期，你在那段时间想清楚了很多事，也学会了不靠热闹活着。', '你曾经孤立过自己，或者反过来不敢一个人待着。这两种极端你都体验过。'],
        present: ['现在适合退一步，把注意力收回自己身上。答案不在别人的意见里。', '你在躲，用独处当借口回避该面对的事。别把逃避包装成沉淀。'],
        future: ['接下来会有一段需要你独自消化、独立判断的时间，熬过去会长一层。', '再躲下去，会错过该出现的连接，也会把小事拖成心结。'],
      },
      {
        past: ['你来路上有一次运气型的转折，不是你争来的，是碰上的。那次让你明白：有些机会真不是努力换的。', '你经历过一段背运，连着几件事都不顺，或者被一个你控制不了的变故推着走。'],
        present: ['现在正处在转动里，别跟趋势较劲。顺水推一下，比逆流划十下有用。', '你觉得自己卡在一个循环里，同一个问题换着花样来。这次得从根上改，不然还会再来一次。'],
        future: ['接下来会有一个明显的转折点，主动的、被动的都有，方向是往开阔处走的。', '如果不打破循环，接下来的剧本还是老样子，只是换个人名。'],
      },
      {
        past: ['你来路上做过一个讲公道、守规矩的决定，哪怕当时不讨喜。这个选择后来替你省了很多麻烦。', '你经历过一次不公平：要么被亏待，要么做了亏心事没被追究。那段让你对公平格外敏感。'],
        present: ['现在该讲事实、讲规则，别用情绪判断。该谁的责任就是谁的。', '局面有偏，或者你在给自己找借口。把该认的认了，才能往前。'],
        future: ['接下来会有一个明确的结算：承诺兑现，或者该算的账算清。', '拖着不处理，后面会用更贵的方式跟你结算。'],
      },
      {
        past: ['你来路上有过一段卡住的时期，什么也推不动。但正是那段停顿让你换了看问题的角度。', '你曾经为了不值得的人或事白白耗着，或者该停的时候硬撑。'],
        present: ['现在动不了，是因为该换个角度了。暂停不是失败，是等一个更清楚的视角。', '你在拖延，把停滞美化成等待。该动的时候不动，机会会溜。'],
        future: ['接下来会有一段需要你放手的时期，放下执念后，路会自己显出来。', '再耗下去，你会为一个已经没意义的东西继续付代价。'],
      },
      {
        past: ['你来路上经历过一次实打实的结束：一段关系、一份工作、一种活法。结束后你才走到这里。', '你抗拒过一个已经该结束的东西，拖了很久才断，代价更大。'],
        present: ['现在该结束了。不是失败，是给下一个阶段腾位置。', '你还在给一个已经死掉的事续命。放手比硬撑难，但早晚得放。'],
        future: ['接下来会有一场干净的了结，之后是重新开始。', '不肯结束，会拖成一场慢性消耗，最后被强行结束。'],
      },
      {
        past: ['你来路上靠调和与耐心，把两件本来对立的事捏在了一起：工作与生活、理想与现实。', '你曾经过度：要么太满要么太空，拼命和摆烂都试过。'],
        present: ['现在讲的是比例：别拉满，也别躺平，找到中间那个能持续的节奏。', '你在失衡，某一头吃掉了全部时间。先承认，再调。'],
        future: ['接下来会慢慢调到一个舒服的节奏，是一个长期向好的位置。', '继续失衡下去，短期还能撑，长期一定塌。'],
      },
      {
        past: ['你来路上被某个东西牢牢绑过：一份放不下的工作、一段离不开的关系、一个戒不掉的习惯。你明知道，还是留着。', '你曾经试图挣脱却没成功，或者反过来，那段时间你根本没意识到自己被绑着。'],
        present: ['现在有一样东西在消耗你，你可能还在说服自己没事。先承认它，才有机会动。', '束缚开始松了，你在犹豫要不要真的走。这一步得你自己迈。'],
        future: ['不处理的话，这段消耗会更深，越拖越难抽身。', '接下来会出现一个松绑的契机，可能是外部事件把你推出来。'],
      },
      {
        past: ['你来路上经历过一次突然的崩塌，可能是计划黄了、关系断了、信任没了。那次把你打散了，也打醒了。', '你差点经历崩塌却没崩，或者把崩塌推迟了，隐患一直留着。'],
        present: ['现在有东西在动摇，别硬撑。早爆比晚爆好，爆完才谈重建。', '你在粉饰太平，明明裂了还不想承认。'],
        future: ['接下来会有一场躲不过的震荡，之后是真正的重来。', '暂时躲过去了，但那根裂缝还在，下次动静会更大。'],
      },
      {
        past: ['你来路上有一段被希望托着的时期，你可能不信，但那时候确实有人或事给了你光。', '你曾经对什么都提不起期待，或者期待落空后彻底冷了下来。'],
        present: ['现在适合疗愈和恢复，别急着证明什么。先把自己修好。', '你的期待又在落空，或者你在用幻想替现实挡枪。'],
        future: ['接下来会慢慢好起来，不是爆发式的好，是慢慢回血。', '再这么失望下去，你会连想都不敢想。'],
      },
      {
        past: ['你来路上经历过一段看不清的时期：信息不全、真假难辨，你靠直觉摸过来的。', '你曾经过度多疑，把小事想成阴谋；或者反过来，忽略了明显的危险信号。'],
        present: ['现在不要在雾里下重注。信息不够就等，情绪强的时候先别做决定。', '雾在散，但你还被情绪牵着。先分清哪些是事实、哪些是你脑补的。'],
        future: ['接下来会有一段迷雾期，会有让你不安的猜测，别急着信。', '继续自己吓自己，会把一件普通的事拖成心病。'],
      },
      {
        past: ['你来路上有过一段真正舒展的日子：状态好、事情顺、人也愿意靠近你。', '你曾经有过一段被压住的时期，明明有光却没走出来。'],
        present: ['现在是好的时候，别自己吓自己。该展示就展示，该享受就享受。', '你在自我怀疑，或者把一件本可以轻松的事想复杂了。'],
        future: ['接下来会走向明朗：结果是好的，至少过程是舒服的。', '再自我消耗下去，会把一手好牌打得没滋味。'],
      },
      {
        past: ['你来路上有一次被叫醒的时刻：一个提醒、一次复盘、一句难听但真的话，让你重新看了自己。', '你曾经躲开过一次该有的反省，或者被评判伤过，之后很久不敢正视自己。'],
        present: ['现在需要一次诚实的复盘，不是自责，是把该认的认清楚，然后放过自己。', '你在回避一个该做的决定，或者对自己判得太重。松一点，看清就好。'],
        future: ['接下来会有一个明确的召唤或定论，可能是结果公布，也可能是你终于下了决心。', '继续拖着不面对，会在一个地方反复卡住，直到你愿意回头看。'],
      },
      {
        past: ['你来路上完整地做完过一件事，从头到尾，有始有终。那次的经验是你现在的底气。', '你有过一件差一点就完成的事，最后一步没走完，那份遗憾一直跟着你。'],
        present: ['一个阶段正在收尾，把它收干净，再开下一段。', '你有一件事已经走到九成，卡在最后一成。别让它烂尾。'],
        future: ['接下来会完整地画上句号，是一个阶段的圆满结束，也是新循环的起点。', '如果收尾收不干净，你会带着一个未完成的尾巴进入下一段。'],
      },
    ];

    // 抽牌：洗 22 张取 3 张不重复，每张五五开决定正/逆
    function pickSpread() {
      var buf = new Uint32Array(1);
      function rand(n) {
        try {
          if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(buf);
          else buf[0] = Math.floor(Math.random() * 4294967296);
        } catch (e) {
          buf[0] = Math.floor(Math.random() * 4294967296);
        }
        return buf[0] % n;
      }
      // Fisher–Yates：洗到第三个位置就够
      var deck = [];
      for (var i = 0; i < 22; i++) deck.push(i);
      var picks = [];
      for (var k = 0; k < 3; k++) {
        var j = k + rand(22 - k);
        var t = deck[k];
        deck[k] = deck[j];
        deck[j] = t;
        picks.push(deck[k]);
      }
      return {
        slots: ['past', 'present', 'future'],
        cards: picks.map(function (idx) {
          return { index: idx, card: TAROT[idx], reversed: rand(2) === 1 };
        }),
      };
    }

    // 关闭也要走完动画：先打 data-closing 让蒙版和卡片淡出，过 160ms 再真卸载
    var MODAL_EXIT_MS = 160;

    function useModalDismiss(onClose) {
      var closingState = React.useState(false);
      var closing = closingState[0];
      var setClosing = closingState[1];
      var timerRef = React.useRef(null);
      function requestClose() {
        if (timerRef.current) return;
        setClosing(true);
        timerRef.current = setTimeout(function () {
          timerRef.current = null;
          onClose();
        }, MODAL_EXIT_MS);
      }
      React.useEffect(function () {
        return function () {
          if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
          }
        };
      }, []);
      return { closing: closing, requestClose: requestClose };
    }

    // 蒙版关闭的正确判据：按下和松开都要落在蒙版上。
    // 在窗口里按下、拖到外面松开（比如框选文字）不能算关闭——那只是想拖出去
    function useMaskClose(onClose) {
      var downRef = React.useRef(false);
      return {
        onMouseDown: function (e) {
          downRef.current = e.target === e.currentTarget;
        },
        onMouseUp: function (e) {
          var hit = downRef.current && e.target === e.currentTarget;
          downRef.current = false;
          if (hit) onClose();
        },
        onMouseLeave: function () {
          downRef.current = false;
        },
      };
    }

    function TarotModal(props) {
      var spread = props.spread;
      var t = props.t;
      var dismiss = useModalDismiss(props.onClose);
      var mask = useMaskClose(dismiss.requestClose);
      var SLOT = { past: t("tarot.past"), present: t("tarot.present"), future: t("tarot.future") };
      // 位置专属解读优先；表里缺项时退回牌义本体
      function meaning(index, slot, reversed) {
        var pos = TAROT_POS[index];
        var pair = pos && pos[slot];
        if (pair && pair[0]) return String(reversed ? pair[1] : pair[0]);
        return String(reversed ? TAROT[index][3] : TAROT[index][2]);
      }
      var rev = 0;
      for (var i = 0; i < spread.cards.length; i++) {
        if (spread.cards[i].reversed) rev++;
      }
      return h(
        "div",
        Object.assign({ className: "wcd-mask", "data-closing": dismiss.closing ? "true" : "false" }, mask),
        h(
          "div",
          { className: "wcd-gua wcd-tarot-modal", onClick: function (e) { e.stopPropagation(); } },
          h(
            "div",
            { className: "wcd-gua-head" },
            h("span", { className: "wcd-gua-name" }, t("tarot.spread")),
            h("span", { className: "wcd-tarot-en" }, t("tarot.spread.en")),
            h(
              "button",
              { className: "wcd-gua-close", type: "button", onClick: dismiss.requestClose },
              "×",
            ),
          ),
          h(
            "div",
            { className: "wcd-tarot-spread" },
            spread.cards.map(function (it, i) {
              var slot = spread.slots[i];
              return h(
                "div",
                { className: "wcd-tarot-slot", key: "slot" + i },
                h("span", { className: "wcd-tarot-slot-name" }, SLOT[slot]),
                h(
                  "div",
                  { className: "wcd-tarot-face" },
                  it.index !== undefined && TAROT_IMG[it.index]
                    ? h("img", {
                        className: "wcd-tarot-img",
                        src: TAROT_IMG[it.index],
                        alt: "",
                        draggable: false,
                        "data-rev": it.reversed ? "true" : "false",
                      })
                    : h(TarotIcon),
                ),
                h("span", { className: "wcd-tarot-slot-card" }, it.card[0]),
                h("span", { className: "wcd-tarot-badge", "data-rev": it.reversed ? "true" : "false" },
                  it.reversed ? t("tarot.reversed") : t("tarot.upright")),
                h("span", { className: "wcd-tarot-slot-text" }, meaning(it.index, slot, it.reversed)),
              );
            }),
          ),
          h("div", { className: "wcd-tarot-sum" }, t("tarot.sum." + rev)),
          h("div", { className: "wcd-gua-foot" }, t("gua.foot")),
        ),
      );
    }

    // 起卦：三枚铜钱摇六次。每爻正面数 0~3，对应 1/8 老阴、3/8 少阴、3/8 少阳、1/8 老阳；
    // 老阴 / 老阳为动爻，翻转后得到变卦。纯本地随机（系统熵池），用完即弃。
    function pickGua() {
      var buf = new Uint32Array(1);
      function rand(n) {
        try {
          if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(buf);
          else buf[0] = Math.floor(Math.random() * 4294967296);
        } catch (e) {
          buf[0] = Math.floor(Math.random() * 4294967296);
        }
        return buf[0] % n;
      }
      function find(pattern) {
        for (var i = 0; i < GUA.length; i++) {
          if (GUA[i][2] === pattern) return GUA[i];
        }
        return null;
      }
      var bits = [];
      var next = [];
      var moves = [];
      for (var i = 0; i < 6; i++) {
        var k = rand(2) + rand(2) + rand(2);
        // 正面数为奇是阳爻（少阴 / 少阳以外的那两档），为偶是阴爻
        var yang = k % 2 === 1;
        var move = k === 0 || k === 3;
        bits.push(yang ? "1" : "0");
        next.push(move ? (yang ? "0" : "1") : (yang ? "1" : "0"));
        if (move) moves.push(i);
      }
      var pattern = bits.join("");
      var changedPattern = next.join("");
      return {
        gua: find(pattern) || GUA[0],
        changed: find(changedPattern) || GUA[0],
        moves: moves,
      };
    }

    // 六爻图：自下而上的位串，画的时候从上往下；动爻把爻线染蓝
    function GuaLines(props) {
      var pattern = props.pattern || "000000";
      var moves = props.moves || [];
      var rows = [];
      for (var i = 5; i >= 0; i--) {
        var yang = pattern.charAt(i) === "1";
        rows.push(
          h(
            "div",
            {
              className: "wcd-yao-row",
              key: "y" + i,
              "data-move": moves.indexOf(i) >= 0 ? "true" : "false",
            },
            yang
              ? h("span", { className: "wcd-yao-line" })
              : h("span", { className: "wcd-yao-split" }, h("i"), h("i")),
          ),
        );
      }
      return h("div", { className: "wcd-yao" }, rows);
    }

    function GuaModal(props) {
      var spread = props.spread;
      var t = props.t;
      var dismiss = useModalDismiss(props.onClose);
      var mask = useMaskClose(dismiss.requestClose);
      var gua = spread.gua;
      var changed = spread.changed;
      var moves = spread.moves || [];
      var still = !changed || changed[2] === gua[2];
      var moveText = still
        ? t("gua.still")
        : t("gua.moves") + "：" + moves.map(function (i) { return t("gua.pos." + i); }).join("、");
      return h(
        "div",
        Object.assign({ className: "wcd-mask", "data-closing": dismiss.closing ? "true" : "false" }, mask),
        h(
          "div",
          { className: "wcd-gua", onClick: function (e) { e.stopPropagation(); } },
          h(
            "div",
            { className: "wcd-gua-head" },
            h("span", { className: "wcd-gua-num" }, t("gua.num") + " " + gua[0]),
            h("span", { className: "wcd-gua-name" }, gua[3] + gua[1]),
            h(
              "button",
              { className: "wcd-gua-close", type: "button", onClick: dismiss.requestClose, title: t("gua.close") },
              "×",
            ),
          ),
          h(
            "div",
            { className: "wcd-gua-body" },
            h(
              "div",
              { className: "wcd-gua-pair" },
              h(
                "div",
                { className: "wcd-gua-half" },
                h("span", { className: "wcd-gua-tag" }, t("gua.primary")),
                h(GuaLines, { pattern: gua[2], moves: moves }),
              ),
              still
                ? null
                : h(
                    "div",
                    { className: "wcd-gua-half" },
                    h("span", { className: "wcd-gua-tag" }, t("gua.changed") + " · " + changed[3] + changed[1]),
                    h(GuaLines, { pattern: changed[2] }),
                  ),
            ),
            h(
              "div",
              { className: "wcd-gua-text" },
              h("div", { className: "wcd-gua-move" }, moveText),
              h("div", { className: "wcd-gua-judgment" }, gua[4]),
              h("div", { className: "wcd-gua-gloss" }, gua[5]),
              still
                ? null
                : h(
                    "div",
                    { className: "wcd-gua-change" },
                    h("div", { className: "wcd-gua-judgment" }, changed[4]),
                    h("div", { className: "wcd-gua-gloss" }, changed[5]),
                  ),
            ),
          ),
          h("div", { className: "wcd-gua-foot" }, t("gua.foot")),
        ),
      );
    }

    // 每秒一拍的「现在」。每拍都读 Date.now()，后台标签页被节流后回到前台也不会累计误差。
    function useNow() {
      var state = React.useState(function () { return Date.now(); });
      var now = state[0];
      var setNow = state[1];
      React.useEffect(function () {
        var id = setInterval(function () { setNow(Date.now()); }, 1000);
        return function () { clearInterval(id); };
      }, []);
      return now;
    }

    // 读配置；remote 可能晚于挂载就绪，前 20 秒按 500ms 补读，期间先用缺省值
    function useConfig(ctx) {
      var state = React.useState(FALLBACK);
      var cfg = state[0];
      var setCfg = state[1];
      React.useEffect(function () {
        var alive = true;
        var retry = null;
        var tries = 0;
        var off = null;

        function readOnce() {
          if (!getRemote(ctx)) return false;
          describeNamespace(ctx).then(function (hit) {
            if (alive && hit) setCfg(normalize(hit.value));
          }).catch(function () { /* 配置读不到就继续用缺省值 */ });
          return true;
        }

        if (!readOnce()) {
          retry = setInterval(function () {
            tries += 1;
            if (readOnce() || tries >= 40) {
              clearInterval(retry);
              retry = null;
            }
          }, 500);
        }

        var remote = getRemote(ctx);
        if (remote && typeof remote.$on === 'function') {
          try {
            off = remote.$on('settings/document-updated', function () { readOnce(); });
          } catch (e) {
            off = null;
          }
        }

        return function () {
          alive = false;
          if (retry) clearInterval(retry);
          if (typeof off === 'function') {
            try {
              off();
            } catch (e) {
              /* 退订失败不影响其它清理 */
            }
          }
        };
      }, []);
      return cfg;
    }

    // 把「现在」换算成一段可渲染的状态。纯函数，每秒重算一次，不缓存、不漂移。
    function describe(cfg, now, t) {
      var start = parseHM(cfg.workStart);
      var end = parseHM(cfg.workEnd);
      // 时间非法或倒挂（下班早于上班）时退回默认班次，避免出现永远「已下班」的假状态
      if (start < 0 || end < 0 || end <= start) {
        start = 9 * 60;
        end = 18 * 60;
      }
      var title = t('label.start') + ' ' + fmtHM(start) + ' · ' + t('label.end') + ' ' + fmtHM(end);

      var d = new Date(now);
      if (parseDays(cfg.workdays).indexOf(d.getDay()) < 0) {
        return { kind: 'rest', tone: '', label: t('state.rest'), num: '', title: title };
      }
      var nowSec = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
      var startSec = start * 60;
      var endSec = end * 60;
      if (nowSec < startSec) {
        return {
          kind: 'before',
          tone: '',
          label: t('state.before'),
          num: fmtDur(startSec - nowSec, cfg.showSeconds),
          title: title,
        };
      }
      if (nowSec < endSec) {
        var left = endSec - nowSec;
        return {
          kind: 'work',
          tone: '',
          label: t('state.down'),
          num: fmtDur(left, cfg.showSeconds),
          title: title,
        };
      }
      return { kind: 'done', tone: '', label: t('state.done'), num: '', title: title };
    }

    // 主键区：每行右端分别是 F12 / 退格 / 反斜杠 / 回车 / 右 Shift / 右 Ctrl，行宽统一 15 单位
    var KEY_MAIN = [
      [['Escape', 'Esc', 1.5], ['F1', 'F1'], ['F2', 'F2'], ['F3', 'F3'], ['F4', 'F4'],
        ['F5', 'F5'], ['F6', 'F6'], ['F7', 'F7'], ['F8', 'F8'], ['F9', 'F9'],
        ['F10', 'F10'], ['F11', 'F11'], ['F12', 'F12']],
      [['Backquote', '`'], ['Digit1', '1'], ['Digit2', '2'], ['Digit3', '3'], ['Digit4', '4'],
        ['Digit5', '5'], ['Digit6', '6'], ['Digit7', '7'], ['Digit8', '8'], ['Digit9', '9'],
        ['Digit0', '0'], ['Minus', '-'], ['Equal', '='], ['Backspace', '⌫', 2]],
      [['Tab', 'Tab', 1.5], ['KeyQ', 'Q'], ['KeyW', 'W'], ['KeyE', 'E'], ['KeyR', 'R'],
        ['KeyT', 'T'], ['KeyY', 'Y'], ['KeyU', 'U'], ['KeyI', 'I'], ['KeyO', 'O'],
        ['KeyP', 'P'], ['BracketLeft', '['], ['BracketRight', ']'], ['Backslash', '\\', 1.5]],
      [['CapsLock', 'Caps', 1.75], ['KeyA', 'A'], ['KeyS', 'S'], ['KeyD', 'D'], ['KeyF', 'F'],
        ['KeyG', 'G'], ['KeyH', 'H'], ['KeyJ', 'J'], ['KeyK', 'K'], ['KeyL', 'L'],
        ['Semicolon', ';'], ['Quote', "'"], ['Enter', '↵', 2.25]],
      [['ShiftLeft', 'Shift', 2.25], ['KeyZ', 'Z'], ['KeyX', 'X'], ['KeyC', 'C'],
        ['KeyV', 'V'], ['KeyB', 'B'], ['KeyN', 'N'], ['KeyM', 'M'], ['Comma', ','],
        ['Period', '.'], ['Slash', '/'], ['ShiftRight', 'Shift', 2.75]],
      [['ControlLeft', 'Ctrl', 1.25], ['MetaLeft', 'Win', 1.25], ['AltLeft', 'Alt', 1.25],
        ['Space', 'Space'], ['AltRight', 'Alt', 1.25], ['MetaRight', 'Win', 1.25],
        ['ContextMenu', 'Menu', 1.25], ['ControlRight', 'Ctrl', 1.25]],
    ];

    // 辅助区：严格 3 列 grid，共 6 行，与主键区等高
    var KEY_NAV = [
      ['PrintScreen', 'Prt'], ['ScrollLock', 'Scr'], ['Pause', 'Pau'],
      ['Insert', 'Ins'], ['Home', 'Home'], ['PageUp', 'PgUp'],
      ['Delete', 'Del'], ['End', 'End'], ['PageDown', 'PgDn'],
      { deco: 'pond', w: 2 }, { deco: 'rock', w: 1 },
      null, ['ArrowUp', '↑'], null,
      ['ArrowLeft', '←'], ['ArrowDown', '↓'], ['ArrowRight', '→'],
    ];

    // 小键盘：严格 4 列 grid，第一行留空、整体下移一行；+ 与 ↵ 各占 1 列 2 行，0 占 1 行 2 列
    var KEY_PAD = [
      { g: 1, col: 1, row: 1 },
      { g: 1, col: 2, row: 1 },
      { g: 1, col: 3, row: 1 },
      { g: 1, col: 4, row: 1 },
      { c: 'NumLock', l: 'Num', col: 1, row: 2 },
      { c: 'NumpadDivide', l: '/', col: 2, row: 2 },
      { c: 'NumpadMultiply', l: '*', col: 3, row: 2 },
      { c: 'NumpadSubtract', l: '-', col: 4, row: 2 },
      { c: 'Numpad7', l: '7', col: 1, row: 3 },
      { c: 'Numpad8', l: '8', col: 2, row: 3 },
      { c: 'Numpad9', l: '9', col: 3, row: 3 },
      { c: 'NumpadAdd', l: '+', col: 4, row: 3, h: 2 },
      { c: 'Numpad4', l: '4', col: 1, row: 4 },
      { c: 'Numpad5', l: '5', col: 2, row: 4 },
      { c: 'Numpad6', l: '6', col: 3, row: 4 },
      { c: 'Numpad1', l: '1', col: 1, row: 5 },
      { c: 'Numpad2', l: '2', col: 2, row: 5 },
      { c: 'Numpad3', l: '3', col: 3, row: 5 },
      { c: 'NumpadEnter', l: '↵', col: 4, row: 5, h: 2 },
      { c: 'Numpad0', l: '0', col: 1, row: 6, w: 2 },
      { c: 'NumpadDecimal', l: '.', col: 3, row: 6 },
    ];

    // 次数太长就缩写，格子只有 12px 宽
    function keyCountText(n) {
      var v = Number(n) || 0;
      if (v >= 1000000) return Math.round(v / 1000000) + 'm';
      if (v >= 1000) return Math.round(v / 1000) + 'k';
      return String(v);
    }

    // 键盘作物图：6 档，扁平田园风。画布 30x60，底部对齐格子底，
    // 高等级的植物会向上长出格子边界，做出生长和立体感。
    // 草地色：越贫瘠越接近枯草/灰绿，越肥沃越饱和的绿
    var PLOT_TINT = ['#e3dfcc', '#dbe0b4', '#ccd89a', '#b8cf7c', '#9ec25e', '#83b348'];
    // 下层泥土：越肥沃越深
    var PLOT_SIDE = ['#9c7b52', '#957349', '#8c6a41', '#836039', '#785530', '#6d4b28'];

    // 每格种什么、朝哪边、偏多少：这一格的外观在「从 0 次到第一次按下」时
    // 随机定下来并存进 keyCrops，之后只长不换，跟按键次数一起持久化。
    var CROP_KINDS = ['carrot', 'tomato', 'cabbage', 'corn', 'potato'];

    function parseCrops(raw) {
      if (typeof raw !== 'string' || raw === '') return {};
      try {
        var obj = JSON.parse(raw);
        return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {};
      } catch (e) {
        return {};
      }
    }

    function randomLook() {
      return {
        crop: CROP_KINDS[Math.floor(Math.random() * CROP_KINDS.length)],
        flip: Math.random() < 0.5 ? -1 : 1,
        dx: Math.round(Math.random() * 4 - 2),
        dy: Math.round(Math.random() * 4 - 2),
        // 摆动幅度 1.0 ~ 3.0 度，步进 0.1
        amp: Number((1 + Math.random() * 2).toFixed(1)),
      };
    }

    function normalizeLook(look) {
      var l = look && typeof look === 'object' ? look : {};
      function num(v, lo, hi, fallback) {
        var n = Number(v);
        return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fallback;
      }
      return {
        crop: CROP_KINDS.indexOf(l.crop) >= 0 ? l.crop : 'carrot',
        flip: l.flip === -1 ? -1 : 1,
        dx: Math.round(num(l.dx, -2, 2, 0)),
        dy: Math.round(num(l.dy, -2, 2, 0)),
        amp: Number(num(l.amp, 1, 3, 1.8).toFixed(1)),
      };
    }

    // 兼容两种历史格式：字符串（只有作物名）/ 对象（完整外观）
    function parseLooks(raw) {
      var map = parseCrops(raw);
      var out = {};
      for (var k in map) {
        var v = map[k];
        out[k] = normalizeLook(typeof v === 'string' ? { crop: v } : v);
      }
      return out;
    }

    function lookOf(code, map) {
      var hit = map && map[code];
      return hit ? normalizeLook(hit) : normalizeLook(null);
    }

    // 作物六档 = 六个生长阶段，全部画在统一画布 30x60、根贴画布底（= 键中心土面）。
    // 萝卜埋在土里的部分画超出画布底边，被裁掉，只留露出的上半截。
    function CropSprite() {
      function sym(id, kids) {
        return h('symbol', { id: id, viewBox: '0 0 30 60' }, kids);
      }
      return h(
        'svg',
        { className: 'wcd-sprite', 'aria-hidden': 'true' },
        h(
          'defs',
          null,
          // 0 荒地：什么都不长
          sym('wcd-crop-0', []),
          // 1 独苗：刚破土，只有一根茎，没有叶
          sym('wcd-crop-1', [
            h('path', { d: 'M15 60V55C15 52.4 13.5 50.8 11 51.4', stroke: '#3f7f34', strokeWidth: 1.9, strokeLinecap: 'round', fill: 'none' }),
            h('path', { d: 'M11 51.4c-.9 .2-1.5 .8-1.8 1.5', stroke: '#5aa94a', strokeWidth: 1.3, strokeLinecap: 'round', fill: 'none' }),
          ]),
          // 2 幼苗：主苗长出真叶，周围再冒几根刚破土的小茎
          sym('wcd-crop-2', [
            h('path', { d: 'M9.6 60C9.6 57.4 8.8 55 7.7 53.3', stroke: '#4e9a44', strokeWidth: 1.5, strokeLinecap: 'round', fill: 'none' }),
            h('path', { d: 'M5.9 60C6 57.8 5.6 56.2 4.9 55.3', stroke: '#5aa94a', strokeWidth: 1.3, strokeLinecap: 'round', fill: 'none' }),
            h('path', { d: 'M20.9 60C20.9 57.6 21.6 55.3 22.5 53.6', stroke: '#4e9a44', strokeWidth: 1.5, strokeLinecap: 'round', fill: 'none' }),
            h('path', { d: 'M24.2 60C24.1 58 24.5 56.6 25.2 55.8', stroke: '#5aa94a', strokeWidth: 1.3, strokeLinecap: 'round', fill: 'none' }),
            h('path', { d: 'M15 60C15 55 14.4 51.2 14.9 47', stroke: '#3f7f34', strokeWidth: 1.8, strokeLinecap: 'round', fill: 'none' }),
            h('path', { d: 'M15 50c-3 0-5.2-1.9-5.2-4.5 3 .4 5.2 2.3 5.2 4.5z', fill: '#6fbf5c' }),
            h('path', { d: 'M15 51.8c3 0 5.2-1.9 5.2-4.5-3 .4-5.2 2.3-5.2 4.5z', fill: '#5aa94a' }),
          ]),
          // 3 草丛：五根草叶高低错落 + 一根亮色细草 + 第一朵小花
          sym('wcd-crop-3', [
            h('path', {
              d: 'M9 60C9 54 8 49 6.5 45M12.5 60C12.5 53 11.5 47.5 10 42.5M15.5 60C16 52 16 45.5 15.5 39.5M19 60C20 54 21 48.5 22.5 44.5M22.5 60C23 56 24 53 25 50',
              stroke: '#4e9a44', strokeWidth: 1.7, strokeLinecap: 'round', fill: 'none',
            }),
            h('path', { d: 'M10.8 60C10.8 55 10 51 9 47.8', stroke: '#7fcf6a', strokeWidth: 1.1, strokeLinecap: 'round', fill: 'none' }),
            h('path', { d: 'M6.5 45V43', stroke: '#4e9a44', strokeWidth: 1.1, strokeLinecap: 'round', fill: 'none' }),
            h('circle', { cx: 6.5, cy: 41.2, r: 2, fill: '#f6c445' }),
            h('circle', { cx: 6.5, cy: 41.2, r: 0.7, fill: '#e39a1c' }),
          ]),
          // 4 结果：羽状叶丛散开，萝卜肩刚顶出土面一点点
          sym('wcd-crop-4-carrot', [
            h('path', {
              d: 'M14.5 53C13.2 45 11 37.5 8.8 31.5M15.5 53C16.8 45 19 37.5 21.2 31.5M14 53C13.2 48.5 11.6 43.5 9.6 39.5M16 53C16.8 48.5 18.4 43.5 20.4 39.5',
              stroke: '#4e9a44', strokeWidth: 1.7, strokeLinecap: 'round', fill: 'none',
            }),
            h('path', { d: 'M15 53C15 46.5 14.7 38 14.3 30', stroke: '#6fbf5c', strokeWidth: 1.8, strokeLinecap: 'round', fill: 'none' }),
            // 萝卜肩：只有 7px 冒出土面
            h('path', {
              d: 'M15 53c-2.7 0-4.6 1.7-4.6 4.2 0 1 .3 1.9 .9 2.8h7.4c.6-.9 .9-1.8 .9-2.8 0-2.5-1.9-4.2-4.6-4.2z',
              fill: '#ef7a3d',
            }),
            h('path', { d: 'M15 53c-1.7 0-3.1.7-3.9 1.9.7.5 2.1.8 3.9.8s3.2-.3 3.9-.8c-.8-1.2-2.2-1.9-3.9-1.9z', fill: '#f7a06b' }),
            h('path', { d: 'M7 60C6.7 56 6 52.5 4.8 49.6', stroke: '#4e9a44', strokeWidth: 1.1, strokeLinecap: 'round', fill: 'none' }),
            h('circle', { cx: 4.8, cy: 47.8, r: 1.8, fill: '#f6c445' }),
            h('circle', { cx: 4.8, cy: 47.8, r: 0.7, fill: '#e39a1c' }),
          ]),
          // 5 成熟：大半截萝卜露出土面，带横纹和亮面，大叶冠 + 两侧草花
          sym('wcd-crop-5-carrot', [
            h('path', {
              d: 'M14.5 36C13 30.5 11 26 8.5 22.5M15.5 36C17 30.5 19 26 21.5 22.5M14 36C13.1 32 11.7 28.5 9.7 25.5M16 36C16.9 32 18.3 28.5 20.3 25.5',
              stroke: '#4e9a44', strokeWidth: 1.8, strokeLinecap: 'round', fill: 'none',
            }),
            h('path', { d: 'M15 36C15 30 14.8 25 14.5 22', stroke: '#6fbf5c', strokeWidth: 1.9, strokeLinecap: 'round', fill: 'none' }),
            // 萝卜露出 24px，底部到画布底边为止
            h('path', {
              d: 'M15 36c-3 0-5.2 1.9-5.2 4.8 0 3.6 1.7 9 5.2 19.2 3.5-10.2 5.2-15.6 5.2-19.2 0-2.9-2.2-4.8-5.2-4.8z',
              fill: '#ef7a3d', transform: 'rotate(-5 15 52)',
            }),
            h('path', { d: 'M15 36c-2.2 0-4 1.2-4.8 3.1 1 .6 2.6 1 4.8 1s3.8-.4 4.8-1c-.8-1.9-2.6-3.1-4.8-3.1z', fill: '#f7a06b', transform: 'rotate(-5 15 52)' }),
            h('path', {
              d: 'M11.2 47c2.5.8 5.1.8 7.6 0M12 53.5c2 .6 4 .6 6 0',
              stroke: '#c9552a', strokeWidth: 0.8, strokeLinecap: 'round', fill: 'none', opacity: 0.55,
              transform: 'rotate(-5 15 52)',
            }),
            h('path', { d: 'M7 60C6.6 54.5 5.6 49.5 4.2 45.2', stroke: '#4e9a44', strokeWidth: 1.2, strokeLinecap: 'round', fill: 'none' }),
            h('circle', { cx: 4.2, cy: 43.2, r: 2, fill: '#f6c445' }),
            h('circle', { cx: 4.2, cy: 43.2, r: 0.8, fill: '#e39a1c' }),
            h('path', { d: 'M23 60C23.4 55 24.4 50.5 25.8 46.8', stroke: '#4e9a44', strokeWidth: 1.2, strokeLinecap: 'round', fill: 'none' }),
            h('circle', { cx: 25.8, cy: 44.8, r: 2, fill: '#f6c445' }),
            h('circle', { cx: 25.8, cy: 44.8, r: 0.8, fill: '#e39a1c' }),
            // 旁边的小萝卜：只露出一点肩头
            h('path', {
              d: 'M8.2 54c-2.4 0-4.1 1.4-4.1 3.4 0 .9 .3 1.8 .9 2.8h6.4c.6-1 .9-1.9 .9-2.8 0-2-1.7-3.4-4.1-3.4z',
              fill: '#ef7a3d',
            }),
            h('path', { d: 'M8.2 54c-1.5 0-2.7.5-3.4 1 .6.4 1.8.7 3.4.7s2.8-.3 3.4-.7c-.7-.5-1.9-1-3.4-1z', fill: '#f7a06b' }),
            h('path', { d: 'M6.4 53.8C5.9 50.8 5.1 48.2 4.2 46', stroke: '#4e9a44', strokeWidth: 1.2, strokeLinecap: 'round', fill: 'none' }),
            h('path', { d: 'M22.8 56.4c-1.6 0-2.7 1-2.7 2.3 0 .6 .2 1.2 .6 1.7h4.4c.4-.5 .6-1.1 .6-1.7 0-1.3-1.1-2.3-2.7-2.3z', fill: '#ef7a3d', transform: 'rotate(4 22.8 58)' }),
            h('path', { d: 'M22.8 56.4c-.9 0-1.7.3-2.2.6 .4.3 1.2.4 2.2.4s1.8-.1 2.2-.4c-.5-.3-1.3-.6-2.2-.6z', fill: '#f7a06b', transform: 'rotate(4 22.8 58)' }),
            h('path', { d: 'M24.6 56.1C25.1 54.2 25.7 52.5 26.4 51', stroke: '#4e9a44', strokeWidth: 1.1, strokeLinecap: 'round', fill: 'none' }),
          ]),
          // 4/5 档的番茄
          sym('wcd-crop-4-tomato', [
            h('path', { d: 'M15 60V45', stroke: '#3f7f34', strokeWidth: 1.8, strokeLinecap: 'round', fill: 'none' }),
            h('path', { d: 'M15 50c-3.4 0-5.8-2-5.8-4.6 3.4 .5 5.8 2.4 5.8 4.6z', fill: '#6fbf5c' }),
            h('path', { d: 'M15 52.2c3.4 0 5.8-2 5.8-4.6-3.4 .5-5.8 2.4-5.8 4.6z', fill: '#5aa94a' }),
            h('path', { d: 'M15 47c-2.6 0-4.4-1.6-4.4-3.6 2.6 .4 4.4 1.8 4.4 3.6z', fill: '#7fcf6a' }),
            // 果实坐在茎顶上
            h('circle', { cx: 15, cy: 40, r: 5.6, fill: '#e2503f' }),
            h('circle', { cx: 13.2, cy: 38.2, r: 1.9, fill: '#f39180', opacity: 0.9 }),
            h('path', {
              d: 'M15 34.2 16.1 37.2 19.2 37.6 16.8 39.5 17.5 42.4 15 40.7 12.5 42.4 13.2 39.5 10.8 37.6 13.9 37.2z',
              fill: '#4f9a3e',
            }),
          ]),
          sym('wcd-crop-5-tomato', [
            h('path', { d: 'M15 60V36', stroke: '#3f7f34', strokeWidth: 1.9, strokeLinecap: 'round', fill: 'none' }),
            h('path', { d: 'M15 48c-4 0-6.8-2.4-6.8-5.4 4 .6 6.8 2.8 6.8 5.4z', fill: '#6fbf5c' }),
            h('path', { d: 'M15 50.6c4 0 6.8-2.4 6.8-5.4-4 .6-6.8 2.8-6.8 5.4z', fill: '#5aa94a' }),
            h('path', { d: 'M15 43c-3.2 0-5.4-2-5.4-4.4 3.2 .5 5.4 2.2 5.4 4.4z', fill: '#7fcf6a' }),
            // 主果
            h('circle', { cx: 15, cy: 29, r: 7, fill: '#e2503f' }),
            h('circle', { cx: 12.8, cy: 26.8, r: 2.4, fill: '#f39180', opacity: 0.9 }),
            h('path', {
              d: 'M15 22.4 16.3 25.9 19.9 26.4 17.1 28.6 17.9 32 15 30 12.1 32 12.9 28.6 10.1 26.4 13.7 25.9z',
              fill: '#4f9a3e',
            }),
            // 侧果：贴着主果右下方长出
            h('circle', { cx: 23.4, cy: 42, r: 3.8, fill: '#d9483a' }),
            h('circle', { cx: 22.4, cy: 40.8, r: 1.3, fill: '#f39180', opacity: 0.85 }),
            h('path', {
              d: 'M23.4 38.4 24 40.4 26 40.7 24.4 42 24.8 44 23.4 42.9 22 44 22.4 42 20.8 40.7 22.8 40.4z',
              fill: '#4f9a3e',
            }),
          ]),
          // 4/5 档的卷心菜
          sym('wcd-crop-4-cabbage', [
            // 外层翻开的叶子
            h('path', { d: 'M15 59c-5.2 0-9.4-2.4-10.8-6.2 5.2 .8 9.4 3.2 10.8 6.2z', fill: '#7fb350' }),
            h('path', { d: 'M15 59c5.2 0 9.4-2.4 10.8-6.2-5.2 .8-9.4 3.2-10.8 6.2z', fill: '#6da545' }),
            h('path', { d: 'M15 59c-3.8-1.4-6.4-4.2-7.4-7.8 4 1.8 6.8 4.6 7.4 7.8z', fill: '#8fbf5e' }),
            h('path', { d: 'M15 59c3.8-1.4 6.4-4.2 7.4-7.8-4 1.8-6.8 4.6-7.4 7.8z', fill: '#7fb350' }),
            // 菜球
            h('ellipse', { cx: 15, cy: 49, rx: 9.6, ry: 8.6, fill: '#b8d98a' }),
            h('ellipse', { cx: 15, cy: 48, rx: 7.6, ry: 6.9, fill: '#cfe8a8' }),
            h('ellipse', { cx: 15, cy: 47, rx: 5, ry: 4.4, fill: '#e0f0c0' }),
            // 叶脉：菜心 + 向外发散的弧线（不闭合）
            h('circle', { cx: 15, cy: 44.6, r: 1.5, fill: '#c9e39f' }),
            h('path', {
              d: 'M15 46.2c-1.7 1.9-2.9 4.2-3.5 6.6M15 46.2c1.7 1.9 2.9 4.2 3.5 6.6',
              stroke: '#9dc46a', strokeWidth: 0.7, strokeLinecap: 'round', fill: 'none',
            }),
            h('path', {
              d: 'M13.4 47.6c-.6 1.9-.9 4-.9 6.2M16.6 47.6c.6 1.9 .9 4 .9 6.2',
              stroke: '#aed383', strokeWidth: 0.6, strokeLinecap: 'round', fill: 'none',
            }),
          ]),
          sym('wcd-crop-5-cabbage', [
            // 外层翻开的叶子
            h('path', { d: 'M12 60c-6.2 0-11.4-2.8-12.8-6.8 6.2 .8 10.8 3.4 12.8 6.8z', fill: '#7fb350' }),
            h('path', { d: 'M12 60c6.2 0 11.4-2.8 12.8-6.8-6.2 .8-10.8 3.4-12.8 6.8z', fill: '#6da545' }),
            // 主球
            h('ellipse', { cx: 11.5, cy: 46, rx: 10.8, ry: 9.8, fill: '#b8d98a' }),
            h('ellipse', { cx: 11.5, cy: 45, rx: 8.4, ry: 7.6, fill: '#cfe8a8' }),
            h('ellipse', { cx: 11.5, cy: 44, rx: 5.4, ry: 4.8, fill: '#e0f0c0' }),
            h('circle', { cx: 11.5, cy: 42.4, r: 1.7, fill: '#c9e39f' }),
            h('path', {
              d: 'M11.5 44.2c-2 2.2-3.4 5-4.1 7.8M11.5 44.2c2 2.2 3.4 5 4.1 7.8',
              stroke: '#9dc46a', strokeWidth: 0.8, strokeLinecap: 'round', fill: 'none',
            }),
            h('path', {
              d: 'M9.6 45.9c-.7 2.2-1.1 4.7-1.1 7.3M13.4 45.9c.7 2.2 1.1 4.7 1.1 7.3',
              stroke: '#aed383', strokeWidth: 0.7, strokeLinecap: 'round', fill: 'none',
            }),
            // 旁边的小卷心菜
            h('path', { d: 'M25 59c-2.8 0-5.2-1.4-6-3.6 2.8 .5 5.2 1.8 6 3.6z', fill: '#7fb350' }),
            h('ellipse', { cx: 24.4, cy: 53.5, rx: 5.4, ry: 4.8, fill: '#b8d98a' }),
            h('ellipse', { cx: 24.4, cy: 52.8, rx: 4, ry: 3.5, fill: '#cfe8a8' }),
            h('circle', { cx: 24.4, cy: 51.6, r: 0.9, fill: '#c9e39f' }),
            h('path', {
              d: 'M24.4 52.4c-1.1 1.1-1.9 2.4-2.3 3.9M24.4 52.4c1.1 1.1 1.9 2.4 2.3 3.9',
              stroke: '#9dc46a', strokeWidth: 0.6, strokeLinecap: 'round', fill: 'none',
            }),
          ]),
          // 4/5 档的玉米
          sym('wcd-crop-4-corn', [
            h('path', { d: 'M15 60V33', stroke: '#5f9a3c', strokeWidth: 2, strokeLinecap: 'round', fill: 'none' }),
            h('path', { d: 'M15 47c-4-1-7.2-3.8-8.6-7.6 3.6 1 6.6 3.4 8.6 7.6z', fill: '#6fbf5c' }),
            h('path', { d: 'M15 43c4-1 7.2-3.8 8.6-7.6-3.6 1-6.6 3.4-8.6 7.6z', fill: '#5aa94a' }),
            h('path', { d: 'M15 51c-3.4-.6-6-2.4-7.4-5 3 .2 5.6 1.8 7.4 5z', fill: '#7fcf6a' }),
            // 玉米棒
            h('ellipse', { cx: 15, cy: 38, rx: 4, ry: 7.6, fill: '#f0d987' }),
            h('path', {
              d: 'M13 35.4c1.4 .5 2.6 .5 4 0M12.6 38.4c1.6 .5 3.2 .5 4.8 0M12.6 41.4c1.6 .5 3.2 .5 4.8 0M13 44.2c1.4 .4 2.6 .4 4 0',
              stroke: '#d4b24a', strokeWidth: 0.6, fill: 'none',
            }),
            // 苞叶包住棒的下半截
            h('path', { d: 'M15 48c-2.6-1.4-4-4-4-7.4 2.4 1.6 3.8 4.2 4 7.4z', fill: '#6da545' }),
            h('path', { d: 'M15 48c2.6-1.4 4-4 4-7.4-2.4 1.6-3.8 4.2-4 7.4z', fill: '#7fb350' }),
          ]),
          sym('wcd-crop-5-corn', [
            h('path', { d: 'M15 60V26', stroke: '#5f9a3c', strokeWidth: 2.1, strokeLinecap: 'round', fill: 'none' }),
            // 顶部雄花
            h('path', { d: 'M15 26c-3-2-5-5-5.5-8M15 26c3-2 5-5 5.5-8M15 26v-9', stroke: '#8fbf5e', strokeWidth: 0.8, strokeLinecap: 'round', fill: 'none' }),
            h('path', { d: 'M15 48c-4.6-1.2-8.2-4.4-9.6-8.8 4 1.2 7.6 4 9.6 8.8z', fill: '#6fbf5c' }),
            h('path', { d: 'M15 42c4.6-1.2 8.2-4.4 9.6-8.8-4 1.2-7.6 4-9.6 8.8z', fill: '#5aa94a' }),
            h('path', { d: 'M15 53c-3.8-.8-6.6-2.8-8-5.8 3.4 .4 6.2 2.2 8 5.8z', fill: '#7fcf6a' }),
            // 主棒
            h('path', { d: 'M15 30c-2.8 0-4.6 2.2-4.6 5.6 0 4.4 2 8.4 4.6 10.4 2.6-2 4.6-6 4.6-10.4 0-3.4-1.8-5.6-4.6-5.6z', fill: '#f0d987' }),
            h('path', {
              d: 'M12 34c2 .6 4 .6 6 0M11.8 38c2.2 .7 4.4 .7 6.6 0M11.8 42c2.2 .7 4.4 .7 6.6 0M12.4 46c1.8 .6 3.6 .6 5.4 0M13.6 49.4c1 .3 2 .3 3 0',
              stroke: '#d4b24a', strokeWidth: 0.65, fill: 'none',
            }),
            // 苞叶
            h('path', { d: 'M15 51c-3-1.6-4.6-4.6-4.6-8.4 2.8 1.8 4.4 4.8 4.6 8.4z', fill: '#6da545' }),
            h('path', { d: 'M15 51c3-1.6 4.6-4.6 4.6-8.4-2.8 1.8-4.4 4.8-4.6 8.4z', fill: '#7fb350' }),
            // 侧边小玉米棒
            h('ellipse', { cx: 22, cy: 44, rx: 2.6, ry: 4.6, fill: '#f0d987', transform: 'rotate(18 22 44)' }),
            h('path', {
              d: 'M21 41.5c.7 .2 1.4 .2 2.1 0M20.6 44c.9 .3 1.8 .3 2.7 0M21 46.5c.7 .2 1.4 .2 2.1 0',
              stroke: '#d4b24a', strokeWidth: 0.5, fill: 'none', transform: 'rotate(18 22 44)',
            }),
          ]),
          // 4/5 档的土豆
          sym('wcd-crop-4-potato', [
            h('path', { d: 'M15 47V42', stroke: '#4e9a44', strokeWidth: 1.6, strokeLinecap: 'round', fill: 'none' }),
            h('path', { d: 'M15 45c-2.6 0-4.4-1.4-4.8-3.4 2.6 .4 4.4 1.6 4.8 3.4z', fill: '#6fbf5c' }),
            h('path', { d: 'M15 44c2.6 0 4.4-1.4 4.8-3.4-2.6 .4-4.4 1.6-4.8 3.4z', fill: '#5aa94a' }),
            // 土豆大半埋在土里，只露顶
            h('ellipse', { cx: 15, cy: 54, rx: 8, ry: 6.5, fill: '#d4a24a' }),
            h('ellipse', { cx: 13.5, cy: 52.4, rx: 4.6, ry: 3, fill: '#e0b566', opacity: 0.8 }),
            h('circle', { cx: 11.8, cy: 54.6, r: 0.9, fill: '#b08030', opacity: 0.7 }),
            h('circle', { cx: 17.6, cy: 52.8, r: 0.8, fill: '#b08030', opacity: 0.7 }),
            h('circle', { cx: 15.4, cy: 56.2, r: 0.7, fill: '#b08030', opacity: 0.6 }),
          ]),
          sym('wcd-crop-5-potato', [
            h('path', { d: 'M15 45V38', stroke: '#4e9a44', strokeWidth: 1.8, strokeLinecap: 'round', fill: 'none' }),
            h('path', { d: 'M15 43c-3.2 0-5.4-1.8-5.8-4.2 3.2 .5 5.4 2 5.8 4.2z', fill: '#6fbf5c' }),
            h('path', { d: 'M15 41c3.2 0 5.4-1.8 5.8-4.2-3.2 .5-5.4 2-5.8 4.2z', fill: '#5aa94a' }),
            h('path', { d: 'M15 46c-2.4 0-4-1.4-4.4-3.2 2.4 .4 4 1.6 4.4 3.2z', fill: '#7fcf6a' }),
            // 主土豆
            h('ellipse', { cx: 12, cy: 52, rx: 10, ry: 8.5, fill: '#d4a24a' }),
            h('ellipse', { cx: 10, cy: 50, rx: 5.5, ry: 4, fill: '#e0b566', opacity: 0.75 }),
            h('circle', { cx: 8, cy: 54, r: 1, fill: '#b08030', opacity: 0.65 }),
            h('circle', { cx: 15, cy: 50.5, r: 0.9, fill: '#b08030', opacity: 0.65 }),
            h('circle', { cx: 12, cy: 57, r: 0.8, fill: '#b08030', opacity: 0.6 }),
            // 旁边的小土豆
            h('ellipse', { cx: 23, cy: 56.5, rx: 5, ry: 4.2, fill: '#c99b45' }),
            h('ellipse', { cx: 22, cy: 55.2, rx: 2.8, ry: 2.2, fill: '#d9ad5c', opacity: 0.8 }),
            h('circle', { cx: 24.6, cy: 57.6, r: 0.7, fill: '#a87a2e', opacity: 0.6 }),
          ]),
        ),
      );
    }

    // 辅助区空白格里的小景：水塘、石头
    function navDeco(kind) {
      if (kind === 'pond') {
        return h(
          'svg',
          { viewBox: '0 0 60 30', 'aria-hidden': 'true', className: 'wcd-nav-svg' },
          h('ellipse', { cx: 30, cy: 18, rx: 27, ry: 10, fill: '#8fd3f0' }),
          h('ellipse', { cx: 30, cy: 16, rx: 23, ry: 7.5, fill: '#a9dff7' }),
          h('ellipse', { cx: 21, cy: 14, rx: 7, ry: 2.2, fill: '#e6f7ff', opacity: 0.85 }),
        );
      }
      return h(
        'svg',
        { viewBox: '0 0 30 30', 'aria-hidden': 'true', className: 'wcd-nav-svg' },
        h('ellipse', { cx: 10, cy: 20, rx: 8, ry: 5.5, fill: '#b9b4a8' }),
        h('ellipse', { cx: 12, cy: 18.5, rx: 6, ry: 4, fill: '#cbc6b9' }),
        h('ellipse', { cx: 22, cy: 23, rx: 5.5, ry: 3.6, fill: '#a9a49a' }),
      );
    }

    function KeyBoard(props) {
      var stats = props.stats || {};
      var t = props.t || function (key) { return key; };

      // 收获后立刻重渲染：父级每秒才 tick 一次，点完等一秒才变荒地手感太差
      var tickState = React.useState(0);
      var bump = function () { tickState[1](function (v) { return v + 1; }); };

      // 点一下格子分两种：满级 → 收获（库存 +1、清零回荒地）；没满级 → 次数 +1
      // 手动 +1 沿用同一套初始化：荒地被点第一下时才随机选作物和姿态
      function tap(code) {
        var n = Number(KEY_STATS[code]) || 0;
        if (n >= RIPE_AT) {
          var look = KEY_LOOKS[code];
          addStock(look && look.crop ? look.crop : randomLook().crop, 1);
          delete KEY_STATS[code];
          delete KEY_LOOKS[code];
        } else {
          KEY_STATS[code] = n + 1;
          if (!KEY_LOOKS[code]) KEY_LOOKS[code] = randomLook();
        }
        KEY_STATS_DIRTY = true;
        LOOKS_DIRTY = true;
        flushKeyStats(props.ctx);
        bump();
      }

      // 生长阶段按固定次数阈值分档：0 / 1 / 10 / 50 / 200 / 1000
      // 固定阈值是「满级后收获」玩法的前提，等级不再随总量漂移
      function tierOf(n) {
        var v = Number(n) || 0;
        if (v <= 0) return 0;
        if (v < 10) return 1;
        if (v < 50) return 2;
        if (v < 200) return 3;
        if (v < 1000) return 4;
        return 5;
      }

      // 外观全部来自这一格初始化时定下的 look，不再按 code 哈希
      function plot(n, code, look) {
        var l = look || normalizeLook(null);
        var dx = l.dx;
        var dy = l.dy;
        var flip = l.flip === -1 ? 'scaleX(-1)' : 'scaleX(1)';
        var amp = l.amp.toFixed(1) + 'deg';
        // 摆动相位由外观派生：同格永远一致，不同格错开
        var phase = Math.abs(Math.round(l.dx * 37 + l.dy * 61 + l.amp * 100)) || 1;
        var tier = tierOf(n);
        // 4/5 档按作物种类取图形，其它档位共用
        var symId = tier >= 4 ? 'wcd-crop-' + tier + '-' + l.crop : 'wcd-crop-' + tier;
        return h(
          'span',
          {
            className: 'wcd-sway',
            // 满级（>=1000 次）挂金色呼吸光，提示可以收获
            'data-ripe': tier >= 5 ? 'true' : 'false',
            style: { '--cx': dx + 'px', '--cy': dy + 'px', '--flip': flip },
          },
          h(
            'svg',
            {
              className: 'wcd-crop',
              viewBox: '0 0 30 60',
              preserveAspectRatio: 'xMidYMax meet',
              'aria-hidden': 'true',
              style: {
                animationDuration: (2.8 + (phase % 900) / 1000) + 's',
                animationDelay: '-' + (phase % 3000) + 'ms',
                '--amp': amp,
              },
            },
            h('use', { href: '#' + symId }),
          ),
        );
      }

      function keyCell(item, idx, inGrid) {
        if (!item) return h('span', { className: 'wcd-key wcd-key-ghost', key: 'g' + idx });
        var code = item[0];
        var label = item[1];
        var w = item[2];
        var fixed = typeof w === 'number' && w > 0;
        var n = Number(stats[code]) || 0;
        var tier = tierOf(n);
        var cellStyle = inGrid || !fixed ? {} : { flex: '0 0 calc(var(--u) * ' + w + ')' };
        cellStyle['--plot-top'] = PLOT_TINT[tier];
        cellStyle['--plot-side'] = PLOT_SIDE[tier];
        return h(
          'span',
          {
            className: 'wcd-key wcd-plot',
            key: code,
            style: cellStyle,
            'data-tip': label + ' · ' + n + (tier >= 5 ? ' · ' + t('keymap.harvest') : ''),
            onClick: function () { tap(code); },
            'data-on': n > 0 ? 'true' : 'false',
          },
          h('span', { className: 'wcd-plot-side' }),
          h('span', { className: 'wcd-plot-top' }),
          plot(n, code, lookOf(code, KEY_LOOKS)),
          h(
            'span',
            { className: 'wcd-plot-key', 'data-ripe': tier >= 5 ? 'true' : 'false' },
            tier >= 5 ? t('keymap.ripe') : label,
          ),
        );
      }

      function padCell(item, idx) {
        if (!item) return h('span', { className: 'wcd-key wcd-key-ghost', key: 'pg' + idx });
        if (item.g) {
          return h('span', {
            className: 'wcd-key wcd-key-ghost',
            key: 'pg' + idx,
            style: { gridColumn: item.col, gridRow: item.row },
          });
        }
        var n = Number(stats[item.c]) || 0;
        var tier = tierOf(n);
        return h(
          'span',
          {
            className: 'wcd-key wcd-plot',
            key: item.c,
            style: {
              gridColumn: item.col + ' / span ' + (item.w || 1),
              gridRow: item.row + ' / span ' + (item.h || 1),
              '--plot-top': PLOT_TINT[tier],
              '--plot-side': PLOT_SIDE[tier],
            },
            'data-tip': item.l + ' · ' + n + (tier >= 5 ? ' · ' + t('keymap.harvest') : ''),
            onClick: function () { tap(item.c); },
            'data-on': n > 0 ? 'true' : 'false',
          },
          h('span', { className: 'wcd-plot-side' }),
          h('span', { className: 'wcd-plot-top' }),
          plot(n, item.c, lookOf(item.c, KEY_LOOKS)),
          h(
            'span',
            { className: 'wcd-plot-key', 'data-ripe': tier >= 5 ? 'true' : 'false' },
            tier >= 5 ? t('keymap.ripe') : item.l,
          ),
        );
      }

      return h(
        'div',
        { className: 'wcd-keymap' },
        h(
          'div',
          { className: 'wcd-kb-rows' },
          h(CropSprite),
          h(
            'div',
            { className: 'wcd-kb-main' },
            KEY_MAIN.map(function (row, i) {
              return h(
                'div',
                { className: 'wcd-kb-row', key: 'r' + i },
                row.map(function (item, j) { return keyCell(item, j, false); }),
              );
            }),
          ),
          h(
            'div',
            { className: 'wcd-kb-nav' },
            KEY_NAV.map(function (item, i) {
              if (item && item.deco) {
                return h(
                  'div',
                  { className: 'wcd-nav-deco', key: 'nd' + i, style: { gridColumn: 'span ' + (item.w || 1) } },
                  navDeco(item.deco),
                );
              }
              return keyCell(item, i, true);
            }),
          ),
          h(
            'div',
            { className: 'wcd-kb-pad' },
            KEY_PAD.map(function (item, i) { return padCell(item, i); }),
          ),
        ),
        h(StockBar),
      );
    }

    // 田埂外的装饰：一簇草、一汪水塘、几块石头。纯装饰，不吃鼠标事件。
    function FarmDeco() {
      return h(
        'div',
        { className: 'wcd-kbd-deco', 'aria-hidden': 'true' },
        h(
          'svg',
          { className: 'wcd-deco wcd-deco-grass', viewBox: '0 0 34 30' },
          h('path', {
            d: 'M6 29C6 22 5 17 3 12M11 29C11 21 10 15 8 10M16 29C16.5 21 16.5 14 16 8',
            stroke: '#4e9a44', strokeWidth: 2, strokeLinecap: 'round', fill: 'none',
          }),
          h('path', {
            d: 'M22 29C22.5 23 23.5 18 25 14M27 29C27 24 28 20 29.5 17',
            stroke: '#6fbf5c', strokeWidth: 1.8, strokeLinecap: 'round', fill: 'none',
          }),
        ),
        h(
          'svg',
          { className: 'wcd-deco wcd-deco-farm', viewBox: '0 0 84 50' },
          // 栅栏
          h('rect', { x: 6, y: 12, width: 3, height: 38, rx: 1.2, fill: '#c9a06a' }),
          h('rect', { x: 23, y: 10, width: 3, height: 40, rx: 1.2, fill: '#c9a06a' }),
          h('rect', { x: 40, y: 12, width: 3, height: 38, rx: 1.2, fill: '#c9a06a' }),
          h('rect', { x: 4.5, y: 19, width: 40, height: 2.2, rx: 1.1, fill: '#b98f5c' }),
          h('rect', { x: 4.5, y: 29, width: 40, height: 2.2, rx: 1.1, fill: '#b98f5c' }),
          // 稻草人：帽子 → 头 → 身体 连在一起，底部被田埂遮住
          h('rect', { x: 62, y: 16, width: 2.4, height: 34, rx: 1.2, fill: '#8a6642' }),
          h('rect', { x: 50, y: 24, width: 26, height: 2.4, rx: 1.2, fill: '#8a6642' }),
          h('path', { d: 'M53 9 63 3 73 9z', fill: '#c9a06a' }),
          h('rect', { x: 55, y: 9, width: 16, height: 2.4, rx: 1.2, fill: '#b98f5c' }),
          h('circle', { cx: 63, cy: 15, r: 6, fill: '#e8c27a' }),
          h('circle', { cx: 60.5, cy: 15, r: 0.9, fill: '#5b4a36' }),
          h('circle', { cx: 65.5, cy: 15, r: 0.9, fill: '#5b4a36' }),
          h('path', { d: 'M57 19h12l-2 22h-8z', fill: '#c97a3d' }),
          h('path', { d: 'M57 19 63 25 69 19z', fill: '#e08a4a' }),
        ),
      );
    }

    // 键盘浮窗：独立开关，右下角常驻，格子比详情面板宽得多
    // 库存行的图标用 emoji：和农场主题贴合，也省得自己画
    var STOCK_EMOJI = { carrot: '🥕', tomato: '🍅', cabbage: '🥬', corn: '🌽', potato: '🥔' };

    // 键盘底部居中：每种作物各有几颗
    function StockBar() {
      return h(
        'div',
        { className: 'wcd-stock' },
        CROP_KINDS.map(function (kind) {
          var n = Number(CROP_STOCK[kind]) || 0;
          return h(
            'span',
            { className: 'wcd-stock-item', key: kind, 'data-kind': kind },
            h(
              'span',
              { className: 'wcd-stock-emoji', 'aria-hidden': 'true' },
              STOCK_EMOJI[kind] || '🌱',
            ),
            h('span', { className: 'wcd-stock-num' }, String(n)),
          );
        }),
      );
    }

    // 色环图标：六个 60° 的色块拼成一圈，中间镂空（外径 9.4、内径 4.3，圆心 12,12）

        // QQ 截图吸色复制出来的是「65,118,230」，逗号可能是全角，也可能带空格，都认
    function parseRgbInput(text) {
      var m = String(text || '').match(/(\d{1,3})\s*[,，\s]\s*(\d{1,3})\s*[,，\s]\s*(\d{1,3})/);
      if (!m) return null;
      var out = [Number(m[1]), Number(m[2]), Number(m[3])];
      if (out[0] > 255 || out[1] > 255 || out[2] > 255) return null;
      return out;
    }

    function hexOf(rgb) {
      return (
        '#' +
        rgb
          .map(function (n) {
            var s = n.toString(16);
            return s.length === 1 ? '0' + s : s;
          })
          .join('')
      );
    }

    // RGB → HSL（h 0-360，s/l 0-100），纯灰时 h/s 都是 0
    function rgbToHsl(rgb) {
      var r = rgb[0] / 255;
      var g = rgb[1] / 255;
      var b = rgb[2] / 255;
      var max = Math.max(r, g, b);
      var min = Math.min(r, g, b);
      var d = max - min;
      var h = 0;
      var s = 0;
      var l = (max + min) / 2;
      if (d > 0) {
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h = h * 60;
      }
      return [h, s * 100, l * 100];
    }

    function hslToRgb(h, s, l) {
      var hh = (((h % 360) + 360) % 360) / 360;
      var ss = Math.min(100, Math.max(0, s)) / 100;
      var ll = Math.min(100, Math.max(0, l)) / 100;
      if (ss === 0) {
        var v = Math.round(ll * 255);
        return [v, v, v];
      }
      var q = ll < 0.5 ? ll * (1 + ss) : ll + ss - ll * ss;
      var p = 2 * ll - q;
      function hue(x) {
        var u = x;
        if (u < 0) u += 1;
        if (u > 1) u -= 1;
        if (u < 1 / 6) return p + (q - p) * 6 * u;
        if (u < 1 / 2) return q;
        if (u < 2 / 3) return p + (q - p) * (2 / 3 - u) * 6;
        return p;
      }
      return [
        Math.round(hue(hh + 1 / 3) * 255),
        Math.round(hue(hh) * 255),
        Math.round(hue(hh - 1 / 3) * 255),
      ];
    }

    // 分段映射：往下按比例压到 0，往上补到 100，保证不越界也不在两端堆成一团
    function scaleHsl(base, delta) {
      if (delta < 0) return base * (1 + delta / 100);
      return base + (100 - base) * (delta / 100);
    }

    // 9×9 相近色：横轴浓度、纵轴深浅，中心格是原色
    function colorGrid(rgb) {
      if (!rgb) return null;
      var hsl = rgbToHsl(rgb);
      var steps = [-80, -60, -40, -20, 0, 20, 40, 60, 80];
      var cells = [];
      for (var yi = 0; yi < 9; yi++) {
        for (var xi = 0; xi < 9; xi++) {
          var s = scaleHsl(hsl[1], steps[xi]);
          var l = scaleHsl(hsl[2], steps[8 - yi]);
          var c = hslToRgb(hsl[0], s, l);
          cells.push({ hex: hexOf(c), center: xi === 4 && yi === 4 });
        }
      }
      return { cells: cells, flatS: hsl[1] < 1, flatL: hsl[2] <= 2 || hsl[2] >= 98 };
    }

    // 优先用异步剪贴板；被权限拦了退回 textarea + execCommand
    function copyText(text) {
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(text);
          return true;
        }
      } catch (e) {
        // 落到兜底方案
      }
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.top = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch (e) {
        return false;
      }
    }

    // —— 数独：先用基模式造一张合法终盘，再按「仍有唯一解」逐格挖空 ——
    var SUD_LAST = null;
    // 撤销/重做历史（模块级，与 SUD_LAST 一致跨弹窗保留；新题清空）：一次 setGame 算一步，选择不入栈
    var SUD_UNDO = [];
    var SUD_REDO = [];

    // 撤销/重做箭头：同一几何数据水平镜像（matrix(-1 0 0 1 16 0)），严格左右对称；16×16 正方形
    function sudArrowIcon(flip) {
      return h(
        'svg',
        { width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true },
        h(
          'g',
          flip ? { transform: 'matrix(-1 0 0 1 16 0)' } : null,
          // 三角箭头指向左 + 从箭头根部向右再下弯的钩
          h('path', { d: 'M8 4.5 1.5 8 8 11.5z', fill: 'currentColor' }),
          h('path', { d: 'M8 8h3.2a4.3 4.3 0 0 1 4.3 4.3V15', fill: 'none', stroke: 'currentColor', strokeWidth: 2 }),
        ),
      );
    }

    function sudPermute(n) {
      var a = [];
      for (var i = 0; i < n; i++) a.push(i);
      for (var j = n - 1; j > 0; j--) {
        var k = Math.floor(Math.random() * (j + 1));
        var tmp = a[j];
        a[j] = a[k];
        a[k] = tmp;
      }
      return a;
    }

    // (r*3 + floor(r/3) + c) % 9 本身合法；再对行带、列栈做宫内换位，并重映射数字，解保持不变
    function sudSolution() {
      var rows = [];
      var bands = sudPermute(3);
      for (var b = 0; b < 3; b++) {
        var inner = sudPermute(3);
        for (var i = 0; i < 3; i++) rows.push(bands[b] * 3 + inner[i]);
      }
      var cols = [];
      var stacks = sudPermute(3);
      for (var s = 0; s < 3; s++) {
        var inner2 = sudPermute(3);
        for (var j = 0; j < 3; j++) cols.push(stacks[s] * 3 + inner2[j]);
      }
      var digits = sudPermute(9);
      var transpose = Math.random() < 0.5;
      var g = new Array(81);
      for (var r = 0; r < 9; r++) {
        for (var c = 0; c < 9; c++) {
          var rr = transpose ? rows[c] : rows[r];
          var cc = transpose ? cols[r] : cols[c];
          var base = (rr * 3 + Math.floor(rr / 3) + cc) % 9;
          g[r * 9 + c] = digits[base] + 1;
        }
      }
      return g;
    }

    // 数解：位掩码 + 每步挑候选最少的格子；数到 limit 个就停，够判断唯一性
    function sudCount(grid, limit) {
      var g = grid.slice();
      var rows = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      var cols = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      var box = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      var i;
      for (i = 0; i < 81; i++) {
        var v = g[i];
        if (!v) continue;
        var r = (i / 9) | 0;
        var c = i % 9;
        var b = ((r / 3) | 0) * 3 + ((c / 3) | 0);
        var bit = 1 << (v - 1);
        rows[r] |= bit;
        cols[c] |= bit;
        box[b] |= bit;
      }
      var found = 0;
      function bits(x) {
        var n = 0;
        while (x) {
          x &= x - 1;
          n++;
        }
        return n;
      }
      function rec() {
        var best = -1;
        var bestMask = 0;
        var bestN = 10;
        for (var q = 0; q < 81; q++) {
          if (g[q]) continue;
          var r2 = (q / 9) | 0;
          var c2 = q % 9;
          var b2 = ((r2 / 3) | 0) * 3 + ((c2 / 3) | 0);
          var mask = ~(rows[r2] | cols[c2] | box[b2]) & 0x1ff;
          var n2 = bits(mask);
          if (n2 === 0) return;
          if (n2 < bestN) {
            bestN = n2;
            best = q;
            bestMask = mask;
            if (n2 === 1) break;
          }
        }
        if (best < 0) {
          found++;
          return;
        }
        var br = (best / 9) | 0;
        var bc = best % 9;
        var bb = ((br / 3) | 0) * 3 + ((bc / 3) | 0);
        var m = bestMask;
        while (m) {
          var low = m & -m;
          m ^= low;
          var digit = 0;
          var t = low;
          while (t > 1) {
            t >>= 1;
            digit++;
          }
          digit++;
          g[best] = digit;
          rows[br] |= low;
          cols[bc] |= low;
          box[bb] |= low;
          rec();
          rows[br] ^= low;
          cols[bc] ^= low;
          box[bb] ^= low;
          g[best] = 0;
          if (found >= limit) return;
        }
      }
      rec();
      return found;
    }

    // 数独难度评分：只用「唯一候选 + 隐性唯一」两种基础技巧推盘，不带猜测、不回溯。
    // 全程推完 → easy；推不动时按剩余空格数粗分——剩得越少越接近人靠排除能磨过去的题。
    // 单元（行/列/宫）编号 0–26：0–8 行、9–17 列、18–26 宫
    function sudUnitCells(unit) {
      var out = [];
      var k;
      if (unit < 9) {
        for (k = 0; k < 9; k++) out.push(unit * 9 + k);
      } else if (unit < 18) {
        for (k = 0; k < 9; k++) out.push((unit - 9) + k * 9);
      } else {
        var base = (((unit - 18) / 3) | 0) * 27 + ((unit - 18) % 3) * 3;
        for (k = 0; k < 9; k++) out.push(base + ((k / 3) | 0) * 9 + (k % 3));
      }
      return out;
    }

    // 同行/列/宫的 20 个格子索引（不含自身）：填数后清草稿、草稿标红都用它
    function sudPeers(idx) {
      var out = [];
      var r = (idx / 9) | 0;
      var c = idx % 9;
      var k;
      for (k = 0; k < 9; k++) {
        if (r * 9 + k !== idx) out.push(r * 9 + k);
        if (k * 9 + c !== idx) out.push(k * 9 + c);
      }
      var br = ((r / 3) | 0) * 3;
      var bc = ((c / 3) | 0) * 3;
      for (var dr = 0; dr < 3; dr++) {
        for (var dc = 0; dc < 3; dc++) {
          var bi = (br + dr) * 9 + bc + dc;
          if (bi !== idx && out.indexOf(bi) < 0) out.push(bi);
        }
      }
      return out;
    }

    function sudGrade(givens) {
      var vals = givens.slice();
      var i;
      var progress = true;
      while (progress) {
        progress = false;
        // 第一遍：唯一候选——某空格的候选只剩一个数字
        for (i = 0; i < 81; i++) {
          if (vals[i]) continue;
          var mask = 0x1ff;
          var r = (i / 9) | 0;
          var c = i % 9;
          var k;
          for (k = 0; k < 9; k++) {
            var rv = vals[r * 9 + k];
            var cv = vals[k * 9 + c];
            if (rv) mask &= ~(1 << (rv - 1));
            if (cv) mask &= ~(1 << (cv - 1));
          }
          var br = ((r / 3) | 0) * 3;
          var bc = ((c / 3) | 0) * 3;
          var dr;
          var dc;
          for (dr = 0; dr < 3; dr++) {
            for (dc = 0; dc < 3; dc++) {
              var bv = vals[(br + dr) * 9 + bc + dc];
              if (bv) mask &= ~(1 << (bv - 1));
            }
          }
          if (mask && !(mask & (mask - 1))) {
            var d = 1;
            var m = mask;
            while (m > 1) {
              m >>= 1;
              d++;
            }
            vals[i] = d;
            progress = true;
          }
        }
        // 第二遍：隐性唯一——某行/列/宫里，某个数字只剩一个空格能放
        var u;
        var d2;
        for (u = 0; u < 27; u++) {
          var cells = sudUnitCells(u);
          for (d2 = 1; d2 <= 9; d2++) {
            var placed = false;
            var spots = [];
            for (var k2 = 0; k2 < 9; k2++) {
              var v2 = vals[cells[k2]];
              if (v2 === d2) {
                placed = true;
                break;
              }
              if (!v2) spots.push(cells[k2]);
            }
            if (placed || spots.length !== 1) continue;
            vals[spots[0]] = d2;
            progress = true;
          }
        }
      }
      var left = 0;
      for (i = 0; i < 81; i++) if (!vals[i]) left++;
      if (left === 0) return 'easy';
      // 剩余 15 格以内算中等（卡点少），更多算困难（很早就卡死）
      return left <= 15 ? 'medium' : 'hard';
    }

    // 挖到只剩 clues 个提示数；每挖一格都要求仍有唯一解，多解就填回去。
    // keepEasy 时还要求挖完这盘仍能被基础技巧一路推完，挖不动就提前收工——
    // 简单盘的提示数天然偏多，硬挖到底会变成难题。
    function sudMake(clues, keepEasy) {
      var sol = sudSolution();
      var givens = sol.slice();
      var order = sudPermute(81);
      var left = 81;
      for (var i = 0; i < 81 && left > clues; i++) {
        var idx = order[i];
        var keep = givens[idx];
        givens[idx] = 0;
        if (sudCount(givens, 2) === 1 && (!keepEasy || sudGrade(givens) === 'easy')) left--;
        else givens[idx] = keep;
      }
      return { sol: sol, givens: givens };
    }

    // 难度偏好写进 localStorage：刷新页面后第一局仍用上次选的档位；读不出来就回中等
    function sudDiffLoad() {
      try {
        var d = localStorage.getItem('wcd.sud.diff');
        return d === 'easy' || d === 'hard' ? d : 'mid';
      } catch (e) {
        return 'mid';
      }
    }

    // 三档难度：简单盘保基础技巧可解（40 提示起步）、中等盘维持 34 提示、困难盘深挖到 26 提示
    function sudNewGame(diff) {
      var d = diff || sudDiffLoad();
      // 记住这次的选择，之后开新局、刷新页面都沿用
      try { localStorage.setItem('wcd.sud.diff', d); } catch (e) {}
      var made = d === 'easy' ? sudMake(40, true) : d === 'hard' ? sudMake(26) : sudMake(34);
      // marks 是 81 格草稿位掩码；multi 是 Ctrl 多选集合；draft 是数字盘草稿模式开关
      return { sol: made.sol, givens: made.givens, values: made.givens.slice(), sel: -1, multi: [], marks: new Array(81).fill(0), diff: d, draft: false };
    }

    function SudokuModal(props) {
      var t = props.t;
      var dismiss = useModalDismiss(props.onClose);
      var mask = useMaskClose(dismiss.requestClose);
      var state = React.useState(SUD_LAST || sudNewGame());
      var game = state[0];
      var setGame = state[1];

      // 关掉再打开要接着上一盘：整盘状态记在模块级
      React.useEffect(
        function () {
          SUD_LAST = game;
        },
        [game],
      );

      var values = game.values;
      // 草稿位掩码（旧存档可能没有）：第 d 位 = 该格草稿里写了数字 d
      var marks = game.marks || [];
      var won = true;
      var conflicts = [];
      var i;
      for (i = 0; i < 81; i++) {
        conflicts.push(false);
        if (values[i] !== game.sol[i]) won = false;
      }
      // 同行/同列/同宫里出现重复数字就标红，只提示、不拦截输入
      for (i = 0; i < 81; i++) {
        var v = values[i];
        if (!v) continue;
        var r = (i / 9) | 0;
        var c = i % 9;
        var k;
        for (k = 0; k < 9; k++) {
          var ri = r * 9 + k;
          var ci = k * 9 + c;
          if (ri !== i && values[ri] === v) {
            conflicts[i] = true;
            conflicts[ri] = true;
          }
          if (ci !== i && values[ci] === v) {
            conflicts[i] = true;
            conflicts[ci] = true;
          }
        }
        var br = ((r / 3) | 0) * 3;
        var bc = ((c / 3) | 0) * 3;
        for (var dr = 0; dr < 3; dr++) {
          for (var dc = 0; dc < 3; dc++) {
            var bi = (br + dr) * 9 + bc + dc;
            if (bi !== i && values[bi] === v) {
              conflicts[i] = true;
              conflicts[bi] = true;
            }
          }
        }
      }

      // 选中格集合：焦点格永远在集合里，Ctrl 多选格并上它——
      // 否则先点 A 再 Ctrl 点 BCD 时，A 会被二选一逻辑丢掉
      function selSet() {
        var set = (game.multi || []).slice();
        if (set.indexOf(game.sel) < 0) set.push(game.sel);
        return set;
      }

      function put(n) {
        // 胜利后整盘锁定，数字盘与键盘都进不来
        if (won) return;
        var set = selSet();
        var next = values.slice();
        var marksNext = marks.slice();
        var changed = false;
        for (var j = 0; j < set.length; j++) {
          var idx = set[j];
          if (idx < 0 || game.givens[idx]) continue;
          next[idx] = n;
          // 正式填数时清掉该格草稿；n 为 0 是清空，连草稿一起清
          marksNext[idx] = 0;
          changed = true;
          // 填了 n 就把同行/列/宫草稿里的 n 一并擦掉（清空操作不扩散）
          if (n) {
            var peers = sudPeers(idx);
            for (var p = 0; p < peers.length; p++) {
              var bit = 1 << (n - 1);
              if (marksNext[peers[p]] & bit) {
                marksNext[peers[p]] &= ~bit;
                changed = true;
              }
            }
          }
        }
        if (!changed) return;
        commitGame({ sol: game.sol, givens: game.givens, values: next, sel: game.sel, multi: game.multi, marks: marksNext, diff: game.diff, draft: game.draft });
      }

      // Ctrl+数字或草稿模式：翻转集合里每格的草稿位——位掩码天然按 1–9 有序，与输入顺序无关
      function toggleMarks(d) {
        if (won) return;
        var set = selSet();
        var marksNext = marks.slice();
        var changed = false;
        for (var j = 0; j < set.length; j++) {
          var idx = set[j];
          // 给定数格不打草稿；已有正式数字的格子也不打（先删再打）
          if (idx < 0 || game.givens[idx] || values[idx]) continue;
          marksNext[idx] ^= 1 << (d - 1);
          changed = true;
        }
        if (!changed) return;
        commitGame({ sol: game.sol, givens: game.givens, values: values, sel: game.sel, multi: game.multi, marks: marksNext, diff: game.diff, draft: game.draft });
      }

      function moveTo(idx) {
        if (won) return;
        // 方向键/普通点击回到单选，清掉多选集合
        setGame({ sol: game.sol, givens: game.givens, values: values, sel: idx, multi: [], marks: marks, diff: game.diff, draft: game.draft });
      }

      // 某格撞上同行/列/宫正式值的位掩码：渲染标红与「去红」按钮共用这一份逻辑
      function badMaskOf(idx) {
        var bad = 0;
        var peers = sudPeers(idx);
        for (var p = 0; p < peers.length; p++) {
          var pv = values[peers[p]];
          if (pv) bad |= 1 << (pv - 1);
        }
        return bad;
      }

      // 去红：把全盘草稿里撞上同行/列/宫正式值的数字一次清掉
      function clearBadMarks() {
        if (won) return;
        var marksNext = marks.slice();
        var changed = false;
        for (var i = 0; i < 81; i++) {
          if (!marksNext[i] || values[i]) continue;
          var bad = badMaskOf(i) & marksNext[i];
          if (bad) {
            marksNext[i] &= ~bad;
            changed = true;
          }
        }
        if (!changed) return;
        commitGame({ sol: game.sol, givens: game.givens, values: values, sel: game.sel, multi: game.multi, marks: marksNext, diff: game.diff, draft: game.draft });
      }

      // 标记：给所有还没打草稿的空格自动写满候选（排除同行/列/宫已出现的数字，已手打的草稿不动）
      function fillAllMarks() {
        if (won) return;
        var marksNext = marks.slice();
        var changed = false;
        for (var i = 0; i < 81; i++) {
          if (marksNext[i] || game.givens[i] || values[i]) continue;
          var cand = ~badMaskOf(i) & 0x1ff;
          if (cand) {
            marksNext[i] = cand;
            changed = true;
          }
        }
        if (!changed) return;
        commitGame({ sol: game.sol, givens: game.givens, values: values, sel: game.sel, multi: game.multi, marks: marksNext, diff: game.diff, draft: game.draft });
      }

      // 撤销/重做核心：一次 setGame 记一步（批量填数/草稿、标记、去红各一步），选择不入栈；恢复时保留当前选中格
      function snapGame() {
        return { values: values.slice(), marks: marks.slice() };
      }
      function commitGame(next) {
        SUD_UNDO.push(snapGame());
        SUD_REDO.length = 0;
        setGame(next);
      }
      function undoSud() {
        if (won || !SUD_UNDO.length) return;
        SUD_REDO.push(snapGame());
        var s = SUD_UNDO.pop();
        setGame({ sol: game.sol, givens: game.givens, values: s.values, sel: game.sel, multi: game.multi, marks: s.marks, diff: game.diff, draft: game.draft });
      }
      function redoSud() {
        if (won || !SUD_REDO.length) return;
        SUD_UNDO.push(snapGame());
        var s = SUD_REDO.pop();
        setGame({ sol: game.sol, givens: game.givens, values: s.values, sel: game.sel, multi: game.multi, marks: s.marks, diff: game.diff, draft: game.draft });
      }
      // 新题/换难度：历史清空
      function resetGame(next) {
        SUD_UNDO.length = 0;
        SUD_REDO.length = 0;
        setGame(next);
      }

      // 键盘：1–9 填数，Delete/Backspace 清空，方向键或 WASD 挪格子，Esc 关窗
      React.useEffect(
        function () {
          function onKey(e) {
            if (e.key === 'Escape') {
              dismiss.requestClose();
              return;
            }
            // Ctrl+Z 撤销、Ctrl+Shift+Z 重做；无选中格也允许撤销
            if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
              e.preventDefault();
              if (e.shiftKey) redoSud();
              else undoSud();
              return;
            }
            if (game.sel < 0) return;
            if (/^[1-9]$/.test(e.key)) {
              e.preventDefault();
              // Ctrl/Cmd+数字打草稿，直接数字填正式值（Ctrl+1..9 会被这里的 preventDefault 拦下，不切标签页）
              if (e.ctrlKey || e.metaKey) toggleMarks(Number(e.key));
              else put(Number(e.key));
              return;
            }
            if (e.key === 'Backspace' || e.key === 'Delete') {
              e.preventDefault();
              put(0);
              return;
            }
            var r = (game.sel / 9) | 0;
            var c = game.sel % 9;
            // 方向键与 WASD 同义；按住 Ctrl 移动时，走过的格追加进多选集合
            var k = e.key;
            var nidx = -1;
            if (k === 'ArrowUp' || k === 'w' || k === 'W') nidx = Math.max(0, r - 1) * 9 + c;
            else if (k === 'ArrowDown' || k === 's' || k === 'S') nidx = Math.min(8, r + 1) * 9 + c;
            else if (k === 'ArrowLeft' || k === 'a' || k === 'A') nidx = r * 9 + Math.max(0, c - 1);
            else if (k === 'ArrowRight' || k === 'd' || k === 'D') nidx = r * 9 + Math.min(8, c + 1);
            if (nidx >= 0) {
              e.preventDefault();
              if (e.ctrlKey || e.metaKey) {
                // Ctrl 移动：旧焦点格留在集合里，焦点挪到新格（新格经 selSet 并集天然在集合内）
                var m = (game.multi || []).slice();
                if (m.indexOf(game.sel) < 0) m.push(game.sel);
                setGame({ sol: game.sol, givens: game.givens, values: values, sel: nidx, multi: m, marks: marks, diff: game.diff, draft: game.draft });
              } else {
                moveTo(nidx);
              }
            }
          }
          document.addEventListener('keydown', onKey, true);
          return function () {
            document.removeEventListener('keydown', onKey, true);
          };
        },
        [game],
      );

      // 选中格里的数字，用来给盘面上相同数字做浅底高亮
      var selVal = game.sel >= 0 ? values[game.sel] : 0;
      var cells = [];
      for (i = 0; i < 81; i++) {
        // 草稿文本：位掩码按 1–9 顺序拼出来，天然有序、与输入先后无关
        var mk = marks[i];
        var mkText = '';
        var mkBad = 0;
        if (!values[i] && mk) {
          // 草稿冲突位：撞上同行/列/宫正式值的草稿数字才标红
          mkBad = badMaskOf(i) & mk;
          var d9;
          for (d9 = 1; d9 <= 9; d9++) {
            if (mk & (1 << (d9 - 1))) mkText += d9;
          }
        }
        cells.push(
          h(
            'div',
            {
              key: 'sd' + i,
              className: 'wcd-sud-c',
              'data-given': game.givens[i] ? 'true' : 'false',
              'data-sel': !won && game.sel === i ? 'true' : 'false',
              'data-multi': !won && game.multi && game.multi.indexOf(i) >= 0 && i !== game.sel ? 'true' : 'false',
              'data-bad': conflicts[i] ? 'true' : 'false',
              'data-same': !won && (!game.multi || !game.multi.length) && selVal && i !== game.sel && values[i] === selVal ? 'true' : 'false',
              onPointerDown: (function (idx) {
                return function (e) {
                  e.stopPropagation();
                  if (won || e.button !== 0) return;
                  if (e.ctrlKey || e.metaKey) {
                    // Ctrl 按住：起点格追加进现有选择
                    var m = (game.multi || []).slice();
                    if (m.indexOf(idx) < 0) m.push(idx);
                    setGame({ sol: game.sol, givens: game.givens, values: values, sel: game.sel, multi: m, marks: marks, diff: game.diff, draft: game.draft });
                    return;
                  }
                  // Ctrl 放开：先清掉当前全部选择，起点格成为唯一焦点
                  moveTo(idx);
                };
              })(i),
              onPointerEnter: (function (idx) {
                return function (e) {
                  if (won || !(e.buttons & 1)) return;
                  // 左键按住期间滑过的格子都并入选择集合（去重）
                  var m = (game.multi || []).slice();
                  if (m.indexOf(idx) < 0) m.push(idx);
                  setGame({ sol: game.sol, givens: game.givens, values: values, sel: game.sel, multi: m, marks: marks, diff: game.diff, draft: game.draft });
                };
              })(i),
            },
            values[i]
              ? String(values[i])
              : mkText
                ? h(
                    'span',
                    { className: 'wcd-sud-mk', 'data-mk': mkText.length > 6 ? 'full' : mkText.length > 3 ? 'long' : '' },
                    // 每个草稿字单独包一层，撞车的挂红字类
                    Array.prototype.map.call(mkText, function (ch) {
                      return h('span', { key: 'mk' + ch, className: mkBad & (1 << (Number(ch) - 1)) ? 'wcd-sud-mk-bad' : null }, ch);
                    })
                  )
                : '',
          ),
        );
      }

      // 数字盘：某个数字在盘面上已出现 9 次就隐身，只藏不删、不影响其他按键的位置
      var counts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (i = 0; i < 81; i++) counts[values[i]]++;
      var keys = [];
      for (i = 1; i <= 9; i++) {
        keys.push(
          h(
            'button',
            {
              key: 'sk' + i,
              type: 'button',
              className: 'wcd-sud-key',
              'data-done': counts[i] >= 9 ? 'true' : 'false',
              onClick: (function (n) {
                return function (e) {
                  e.stopPropagation();
                  // 按住 Ctrl 点数字 = 打草稿（松开即恢复），草稿开关是持久模式
                  if (e.ctrlKey || e.metaKey || game.draft) toggleMarks(n);
                  else put(n);
                };
              })(i),
            },
            String(i),
          ),
        );
      }

      return h(
        'div',
        Object.assign({ className: 'wcd-mask', 'data-closing': dismiss.closing ? 'true' : 'false' }, mask),
        h(
          'div',
          {
            className: 'wcd-rgb wcd-sud',
            'data-won': won ? 'true' : 'false',
            onClick: function (e) {
              e.stopPropagation();
            },
          },
          h(
            'div',
            { className: 'wcd-rgb-head' },
            h(
              'span',
              null,
              h('span', { className: 'wcd-rgb-title' }, t('sud.title')),
              // 胜利文案跟在标题右侧（未赢时不渲染）
              won ? h('span', { className: 'wcd-sud-win' }, t('sud.win')) : null,
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-rgb-close',
                title: t('note.close'),
                onClick: function (e) {
                  e.stopPropagation();
                  dismiss.requestClose();
                },
              },
              '×',
            ),
          ),
          h(
            'div',
            { className: 'wcd-sud-bar' },
            // 撤销/重做靠左，其余靠右，中间 flex 空隙撑开
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-sud-ud',
                title: t('sud.undo'),
                'aria-label': t('sud.undo'),
                disabled: won || !SUD_UNDO.length,
                onClick: function (e) {
                  e.stopPropagation();
                  undoSud();
                },
              },
              sudArrowIcon(false),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-sud-ud',
                title: t('sud.redo'),
                'aria-label': t('sud.redo'),
                disabled: won || !SUD_REDO.length,
                onClick: function (e) {
                  e.stopPropagation();
                  redoSud();
                },
              },
              sudArrowIcon(true),
            ),
            h('span', { className: 'wcd-sud-gap' }),
            h(
              'span',
              { className: 'wcd-sud-acts' },
              // 点击循环切换 简单 → 中等 → 困难，切换即按新难度开局
              h(
                'button',
                {
                  type: 'button',
                  className: 'wcd-sud-new',
                  title: t('sud.diff'),
                  onClick: function (e) {
                    e.stopPropagation();
                    var order = ['easy', 'mid', 'hard'];
                    var next = order[(order.indexOf(game.diff || 'mid') + 1) % 3];
                    resetGame(sudNewGame(next));
                  },
                },
                t('sud.diffNow').replace('{v}', t('sud.' + (game.diff || 'mid'))),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'wcd-sud-new',
                  onClick: function (e) {
                    e.stopPropagation();
                    resetGame(sudNewGame(game.diff));
                  },
                },
                t('sud.new'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'wcd-sud-new',
                  onClick: function (e) {
                    e.stopPropagation();
                    fillAllMarks();
                  },
                },
                t('sud.demark'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'wcd-sud-new',
                  onClick: function (e) {
                    e.stopPropagation();
                    clearBadMarks();
                  },
                },
                t('sud.dered'),
              ),
            ),
          ),
          // 3×3 分界的粗线压在格子上画，避免被相邻格子的 1px 灰线盖住
          h('div', { className: 'wcd-sud-grid' }, cells,
            h('div', { key: 'lv1', className: 'wcd-sud-line', style: { left: '107px', top: '0', bottom: '0', width: '2px' } }),
            h('div', { key: 'lv2', className: 'wcd-sud-line', style: { left: '215px', top: '0', bottom: '0', width: '2px' } }),
            h('div', { key: 'lh1', className: 'wcd-sud-line', style: { left: '0', right: '0', top: '107px', height: '2px' } }),
            h('div', { key: 'lh2', className: 'wcd-sud-line', style: { left: '0', right: '0', top: '215px', height: '2px' } }),
          ),
          h(
            'div',
            { className: 'wcd-sud-pad' },
            keys,
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-sud-key',
                'data-wide': 'true',
                onClick: function (e) {
                  e.stopPropagation();
                  put(0);
                },
              },
              t('sud.clear'),
            ),
            // 草稿模式开关：开了之后数字盘打草稿，纯鼠标玩家也能用
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-sud-key',
                'data-wide': 'true',
                'data-on': game.draft ? 'true' : 'false',
                onClick: function (e) {
                  e.stopPropagation();
                  setGame({ sol: game.sol, givens: game.givens, values: values, sel: game.sel, multi: game.multi, marks: marks, diff: game.diff, draft: !game.draft });
                },
              },
              t('sud.draft'),
            ),
          ),
        ),
      );
    }

    // ===== 像素画板 =====
    // 16×16 像素：数组存每格颜色，null = 透明；导出那一刻才把透明格填成背景色，改背景不用重画
    var PIX_SIZE = 16;
    // 常用色板：黑/白 + 红橙黄绿青蓝紫粉灰棕，够画小人小房子；精确色走自定义取色器
    var PIX_COLORS = ['#1f2328', '#ffffff', '#d14343', '#e8862c', '#f3d34a', '#16a34a', '#0e9aa7', '#4c8dff', '#8b5cf6', '#ef7fb3', '#9aa3b0', '#8d5524'];
    // 关掉再打开接着画：整盘状态记在模块级（数独 SUD_LAST 同款）
    var DRAW_LAST = null;

    function pixNew() {
      var cells = [];
      for (var i = 0; i < PIX_SIZE * PIX_SIZE; i++) cells.push(null);
      // 背景默认透明（bg=null）：导出 PNG 保留 alpha；选了背景色才在导出时垫底
      return { cells: cells, tool: 'pen', color: '#1f2328', bg: null };
    }

    // 导出：离屏 canvas 按 16×16 原始尺寸逐格填色；bg=null 不垫底（透明格保持透明），借 <a download> 落盘
    function pixExport(game) {
      try {
        var cv = document.createElement('canvas');
        cv.width = PIX_SIZE;
        cv.height = PIX_SIZE;
        var c2 = cv.getContext('2d');
        if (!c2) return false;
        if (game.bg) {
          c2.fillStyle = game.bg;
          c2.fillRect(0, 0, PIX_SIZE, PIX_SIZE);
        }
        for (var i = 0; i < game.cells.length; i++) {
          if (!game.cells[i]) continue;
          c2.fillStyle = game.cells[i];
          c2.fillRect(i % PIX_SIZE, (i / PIX_SIZE) | 0, 1, 1);
        }
        var a = document.createElement('a');
        a.href = cv.toDataURL('image/png');
        a.download = 'pix-art-' + Date.now() + '.png';
        a.click();
        return true;
      } catch (e) {
        return false;
      }
    }

    function PixModal(props) {
      var t = props.t;
      var dismiss = useModalDismiss(props.onClose);
      var mask = useMaskClose(dismiss.requestClose);
      var state = React.useState(DRAW_LAST || pixNew());
      var game = state[0];
      var setGame = state[1];

      React.useEffect(
        function () {
          DRAW_LAST = game;
        },
        [game],
      );

      // 画/擦一格：er=true 强制擦除（右键），无视当前工具；拷贝新数组再改，React 要新引用才重渲染
      function paint(i, er) {
        var val = er || game.tool === 'eraser' ? null : game.color;
        if (game.cells[i] === val) return;
        var next = game.cells.slice();
        next[i] = val;
        setGame({ cells: next, tool: game.tool, color: game.color, bg: game.bg });
      }

      // 画布 256 格：透明格露出棋盘底（奇偶 data-alt 相间），有色格 inline 填色
      var cells = [];
      for (var ci = 0; ci < PIX_SIZE * PIX_SIZE; ci++) {
        (function (i) {
          var x = i % PIX_SIZE;
          var y = (i / PIX_SIZE) | 0;
          var c = game.cells[i];
          cells.push(
            h(
              'div',
              {
                key: i,
                className: 'wcd-pix-c',
                'data-alt': (x + y) % 2 ? '1' : '0',
                style: c ? { background: c } : null,
                // 左键按下即画，右键按下即擦（临时橡皮，不看当前工具）；拖画拖擦都靠 buttons 位判断
                onPointerDown: function (e) {
                  if (e.button !== 0 && e.button !== 2) return;
                  e.preventDefault();
                  paint(i, e.button === 2);
                },
                onPointerEnter: function (e) {
                  // bit1=右键按住 → 拖擦；bit0=左键按住 → 拖画
                  if (e.buttons & 2) paint(i, true);
                  else if (e.buttons & 1) paint(i);
                },
                // 右键拖擦松开时会触发系统菜单，画布上直接吞掉
                onContextMenu: function (e) {
                  e.preventDefault();
                },
              },
            ),
          );
        })(ci);
      }

      // 局部更新：把想改的字段并进当前状态，按钮们共用，省得每个手抄四字段
      function setPart(patch) {
        setGame(Object.assign({}, game, patch));
      }

      return h(
        'div',
        Object.assign({ className: 'wcd-mask', 'data-closing': dismiss.closing ? 'true' : 'false' }, mask),
        h(
          'div',
          {
            className: 'wcd-rgb wcd-pix',
            onClick: function (e) {
              e.stopPropagation();
            },
          },
          h(
            'div',
            { className: 'wcd-rgb-head' },
            h('span', { className: 'wcd-rgb-title' }, t('pix.title')),
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-rgb-close',
                title: t('note.close'),
                onClick: function (e) {
                  e.stopPropagation();
                  dismiss.requestClose();
                },
              },
              '×',
            ),
          ),
          // 画布：16×16 紧贴格子，外框用粗描边与数独同款观感
          h('div', { className: 'wcd-pix-grid' }, cells),
          // 工具行：画笔/橡皮/清空 靠左，导出按钮靠右
          h(
            'div',
            { className: 'wcd-pix-tools' },
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-pix-tool',
                'data-on': game.tool === 'pen' ? 'true' : 'false',
                onClick: function () {
                  setPart({ tool: 'pen' });
                },
              },
              t('pix.pen'),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-pix-tool',
                'data-on': game.tool === 'eraser' ? 'true' : 'false',
                onClick: function () {
                  setPart({ tool: 'eraser' });
                },
              },
              t('pix.eraser'),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-pix-tool',
                onClick: function () {
                  // 清空 = 全透明，背景色不动
                  var empty = [];
                  for (var k = 0; k < PIX_SIZE * PIX_SIZE; k++) empty.push(null);
                  setPart({ cells: empty });
                },
              },
              t('pix.clear'),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-pix-tool wcd-pix-save',
                onClick: function () {
                  pixExport(game);
                },
              },
              t('pix.export'),
            ),
          ),
          // 色板：常用色圆点（选中描蓝圈）+ 自定义取色器
          h(
            'div',
            { className: 'wcd-pix-colors' },
            PIX_COLORS.map(function (c) {
              return h(
                'button',
                {
                  key: c,
                  type: 'button',
                  className: 'wcd-pix-dot',
                  'data-on': game.color === c ? 'true' : 'false',
                  style: { background: c },
                  title: c,
                  // 选色自动切回画笔：擦完选色就能直接画
                  onClick: function () {
                    setPart({ tool: 'pen', color: c });
                  },
                },
              );
            }),
            h(
              'label',
              { className: 'wcd-pix-custom', title: t('pix.custom') },
              h('input', {
                type: 'color',
                value: game.color,
                onChange: function (e) {
                  setPart({ tool: 'pen', color: e.target.value });
                },
              }),
              t('pix.custom'),
            ),
          ),
          // 背景色：只在导出时垫进透明格，平时画布照旧棋盘底；「透明」= 导出保留 alpha
          h(
            'label',
            { className: 'wcd-pix-bg' },
            t('pix.bg'),
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-pix-tool wcd-pix-bgt',
                'data-on': game.bg === null || game.bg === undefined ? 'true' : 'false',
                onClick: function (e) {
                  e.preventDefault();
                  setPart({ bg: null });
                },
              },
              t('pix.transparent'),
            ),
            h('input', {
              type: 'color',
              value: game.bg || '#ffffff',
              title: t('pix.bg'),
              onChange: function (e) {
                setPart({ bg: e.target.value });
              },
            }),
          ),
        ),
      );
    }

    // ---------------- 宝可梦属性查询 ----------------
    // 18 属性（下标与 POKE_CHART 行列、POKE_DEX 属性号一致）
    var POKE_TYPES = ['一般', '火', '水', '草', '电', '冰', '格斗', '毒', '地面', '飞行', '超能', '虫', '岩石', '幽灵', '龙', '恶', '钢', '妖精'];
    // 官方属性配色（Gen VI 起官方公开色）
    var POKE_COLOR = ['#9099A1', '#F08030', '#6890F0', '#7AC74C', '#F8D030', '#98D8D8', '#C03028', '#A040A0', '#E0C068', '#A890F0', '#F85888', '#A6B91A', '#B6A136', '#705898', '#7038F8', '#705746', '#B7B7CE', '#EE99AC'];
    // 18 属性自绘符号（不抄任天堂纹章，风格统一：白色单色，f=1 填充 / f=0 描边）
    var POKE_ICON = [
      [{ d: 'M3.5 8 A4.5 4.5 0 1 0 12.5 8 A4.5 4.5 0 1 0 3.5 8 Z', f: 0 }],
      [{ d: 'M8 1.8 C9 3.8 11.5 5.2 11.5 8.6 A3.7 3.7 0 0 1 4.3 8.6 C4.3 6.8 5.4 5.4 6.2 4.6 C6.4 5.6 6.9 6.3 7.7 6.7 C7.2 5.2 7.5 3.4 8 1.8 Z', f: 1 }],
      [{ d: 'M8 1.5 C9.8 4.2 11.8 6.4 11.8 9.2 A3.8 3.8 0 0 1 4.2 9.2 C4.2 6.4 6.2 4.2 8 1.5 Z', f: 1 }],
      [{ d: 'M12.8 3.2 C13.6 8 10.5 12.4 4.5 12.6 C3.6 7.6 6.8 3.4 12.8 3.2 Z', f: 1 }, { d: 'M4.5 12.6 L2.4 14.6', f: 0 }],
      [{ d: 'M9.5 1 L4 9 H7.4 L6.4 15 L12 6.6 H8.6 Z', f: 1 }],
      [{ d: 'M8 2 V14 M2.8 5 L13.2 11 M13.2 5 L2.8 11', f: 0 }],
      [{ d: 'M3.2 11.2 L11.6 2.8 M5.8 13.2 L14.2 4.8', f: 0 }],
      [{ d: 'M2.4 9.8 A2.6 2.6 0 1 0 7.6 9.8 A2.6 2.6 0 1 0 2.4 9.8 Z', f: 0 }, { d: 'M7.8 10.2 A2.2 2.2 0 1 0 12.2 10.2 A2.2 2.2 0 1 0 7.8 10.2 Z', f: 0 }, { d: 'M5.6 5 A2.4 2.4 0 1 0 10.4 5 A2.4 2.4 0 1 0 5.6 5 Z', f: 0 }],
      [{ d: 'M1.8 13 L6 5.5 L8.5 9 L10.8 6 L14.2 13 Z', f: 1 }],
      [{ d: 'M2 9.2 C4.6 4.4 11 3.4 14 7.4 C11.6 6.8 9.6 7.4 8.6 9.6 C7.4 7.6 4.8 8.4 2 9.2 Z', f: 1 }],
      [{ d: 'M2 8 C4.5 4.4 11.5 4.4 14 8 C11.5 11.6 4.5 11.6 2 8 Z', f: 0 }, { d: 'M6.2 8 A1.8 1.8 0 0 0 9.8 8 A1.8 1.8 0 0 0 6.2 8 Z', f: 1 }],
      [{ d: 'M6.8 5 C5.6 3 4.2 2.4 3 2.6 M9.2 5 C10.4 3 11.8 2.4 13 2.6', f: 0 }, { d: 'M4.4 9 A3.6 3.6 0 0 0 11.6 9 A3.6 3.6 0 0 0 4.4 9 Z', f: 0 }],
      [{ d: 'M4.2 2.8 L10.8 1.8 L14 6.5 L12.4 12.8 L5.2 14 L2 8.2 Z', f: 1 }],
      [{ d: 'M4 8 A4 4 0 0 1 12 8 V13.4 L10.3 12 L8.6 13.4 L7 12 L5.4 13.4 L4 13.4 Z', f: 1 }],
      [{ d: 'M3 13.2 L5.6 4.4 L8 8.4 L10.6 2.4 L13.2 13.2 Z', f: 1 }],
      [{ d: 'M10.6 1.6 A6.4 6.4 0 1 0 14.3 8.7 A5 5 0 1 1 10.6 1.6 Z', f: 1 }],
      [{ d: 'M8 2 L12.6 4.7 V11.3 L8 14 L3.4 11.3 V4.7 Z', f: 1 }, { d: 'M6 8 A2 2 0 0 0 10 8 A2 2 0 0 0 6 8 Z', f: 0 }],
      [{ d: 'M8 1.5 L9.6 6.4 L14.5 8 L9.6 9.6 L8 14.5 L6.4 9.6 L1.5 8 L6.4 6.4 Z', f: 1 }],
    ];
    // 属性符号 → svg 元素（白色单色，铺在属性底色上）
    function pokeTypeIcon(idx) {
      return h('svg', { viewBox: '0 0 16 16', className: 'wcd-poke-tico' },
        POKE_ICON[idx].map(function (s) {
          return h('path', {
            d: s.d,
            fill: s.f ? '#fff' : 'none',
            stroke: s.f ? 'none' : '#fff',
            strokeWidth: 1.4,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
          });
        }));
    }
    // POKE_CHART[攻方][守方]：0 无效 / 0.5 效果不佳 / 1 普通 / 2 效果绝佳（tools/gen-poke-bank.mjs 生成内联，勿手改）
    var POKE_CHART = [[1,1,1,1,1,1,1,1,1,1,1,1,0.5,0,1,1,0.5,1], [1,0.5,0.5,2,1,2,1,1,1,1,1,2,0.5,1,0.5,1,2,1], [1,2,0.5,0.5,1,1,1,1,2,1,1,1,2,1,0.5,1,1,1], [1,0.5,2,0.5,1,1,1,0.5,2,0.5,1,0.5,2,1,0.5,1,0.5,1], [1,1,2,0.5,0.5,1,1,1,0,2,1,1,1,1,0.5,1,1,1], [1,0.5,0.5,2,1,0.5,1,1,2,2,1,1,1,1,2,1,0.5,1], [2,1,1,1,1,2,1,0.5,1,0.5,0.5,0.5,2,0,1,2,2,0.5], [1,1,1,2,1,1,1,0.5,0.5,1,1,1,0.5,0.5,1,1,0,2], [1,2,1,0.5,2,1,1,2,1,0,1,0.5,2,1,1,1,2,1], [1,1,1,2,0.5,1,2,1,1,1,1,2,0.5,1,1,1,0.5,1], [1,1,1,1,1,1,2,2,1,1,0.5,1,1,1,1,0,0.5,1], [1,0.5,1,2,1,1,0.5,0.5,1,0.5,2,1,1,0.5,1,2,0.5,0.5], [1,2,1,1,1,2,0.5,1,0.5,2,1,2,1,1,1,1,0.5,1], [0,1,1,1,1,1,1,1,1,1,2,1,1,2,1,0.5,1,1], [1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,1,0.5,0], [1,1,1,1,1,1,0.5,1,1,1,2,1,1,2,1,0.5,1,0.5], [1,0.5,0.5,1,0.5,2,1,1,1,1,1,1,2,1,1,1,0.5,2], [1,0.5,1,1,1,1,2,0.5,1,1,1,1,1,1,2,2,0.5,1]];
    // POKE_DEX 条目编码：种|全拼|首字母|形态名|属性号,属性号|形态名|属性号…
    // 形态名不含竖线，解析时从第 4 段起每两段一组（名、属性串）。（tools/gen-poke-bank.mjs 生成内联，勿手改）
    var POKE_DEX = [
      '1|妙蛙种子|Bulbasaur|miaowazhongzi|mwzz|妙蛙种子|3,7',
      '2|妙蛙草|Ivysaur|miaowacao|mwc|妙蛙草|3,7',
      '3|妙蛙花|Venusaur|miaowahua|mwh|妙蛙花|3,7|超级妙蛙花|3,7|妙蛙花（超极巨化的样子）|3,7',
      '4|小火龙|Charmander|xiaohuolong|xhl|小火龙|1',
      '5|火恐龙|Charmeleon|huokonglong|hkl|火恐龙|1',
      '6|喷火龙|Charizard|penhuolong|phl|喷火龙|1,9|超级喷火龙X|1,14|超级喷火龙Y|1,9|喷火龙（超极巨化的样子）|1,9',
      '7|杰尼龟|Squirtle|jienigui|jng|杰尼龟|2',
      '8|卡咪龟|Wartortle|kamigui|kmg|卡咪龟|2',
      '9|水箭龟|Blastoise|shuijiangui|sjg|水箭龟|2|超级水箭龟|2|水箭龟（超极巨化的样子）|2',
      '10|绿毛虫|Caterpie|lvmaochong|lmc|绿毛虫|11',
      '11|铁甲蛹|Metapod|tiejiayong|tjy|铁甲蛹|11',
      '12|巴大蝶|Butterfree|badadie|bdd|巴大蝶|11,9|巴大蝶（超极巨化的样子）|11,9',
      '13|独角虫|Weedle|dujiaochong|djc|独角虫|11,7',
      '14|铁壳蛹|Kakuna|tiekeyong|tky|铁壳蛹|11,7',
      '15|大针蜂|Beedrill|dazhenfeng|dzf|大针蜂|11,7|超级大针蜂|11,7',
      '16|波波|Pidgey|bobo|bb|波波|0,9',
      '17|比比鸟|Pidgeotto|bibiniao|bbn|比比鸟|0,9',
      '18|大比鸟|Pidgeot|dabiniao|dbn|大比鸟|0,9|超级大比鸟|0,9',
      '19|小拉达|Rattata|xiaolada|xld|小拉达|0|小拉达（阿罗拉的样子）|15,0',
      '20|拉达|Raticate|lada|ld|拉达|0|拉达（阿罗拉的样子）|15,0|拉达（阿罗拉的样子）|15,0',
      '21|烈雀|Spearow|lieque|lq|烈雀|0,9',
      '22|大嘴雀|Fearow|dazuique|dzq|大嘴雀|0,9',
      '23|阿柏蛇|Ekans|abaishe|abs|阿柏蛇|7',
      '24|阿柏怪|Arbok|abaiguai|abg|阿柏怪|7',
      '25|皮卡丘|Pikachu|pikaqiu|pkq|皮卡丘|4|皮卡丘（超极巨化的样子）|4',
      '26|雷丘|Raichu|leiqiu|lq|雷丘|4|雷丘（阿罗拉的样子）|4,10|超级雷丘X|4|超级雷丘Y|4',
      '27|穿山鼠|Sandshrew|chuanshanshu|css|穿山鼠|8|穿山鼠（阿罗拉的样子）|5,16',
      '28|穿山王|Sandslash|chuanshanwang|csw|穿山王|8|穿山王（阿罗拉的样子）|5,16',
      '29|尼多兰|Nidoran♀|niduolan|ndl|尼多兰|7',
      '30|尼多娜|Nidorina|niduona|ndn|尼多娜|7',
      '31|尼多后|Nidoqueen|niduohou|ndh|尼多后|7,8',
      '32|尼多朗|Nidoran♂|niduolang|ndl|尼多朗|7',
      '33|尼多力诺|Nidorino|niduolinuo|ndln|尼多力诺|7',
      '34|尼多王|Nidoking|niduowang|ndw|尼多王|7,8',
      '35|皮皮|Clefairy|pipi|pp|皮皮|17',
      '36|皮可西|Clefable|pikexi|pkx|皮可西|17|超级皮可西|17,9',
      '37|六尾|Vulpix|liuwei|lw|六尾|1|六尾（阿罗拉的样子）|5',
      '38|九尾|Ninetales|jiuwei|jw|九尾|1|九尾（阿罗拉的样子）|5,17',
      '39|胖丁|Jigglypuff|pangding|pd|胖丁|0,17',
      '40|胖可丁|Wigglytuff|pangkeding|pkd|胖可丁|0,17',
      '41|超音蝠|Zubat|chaoyinfu|cyf|超音蝠|7,9',
      '42|大嘴蝠|Golbat|dazuifu|dzf|大嘴蝠|7,9',
      '43|走路草|Oddish|zoulucao|zlc|走路草|3,7',
      '44|臭臭花|Gloom|chouchouhua|cch|臭臭花|3,7',
      '45|霸王花|Vileplume|bawanghua|bwh|霸王花|3,7',
      '46|派拉斯|Paras|pailasi|pls|派拉斯|11,3',
      '47|派拉斯特|Parasect|pailasite|plst|派拉斯特|11,3',
      '48|毛球|Venonat|maoqiu|mq|毛球|11,7',
      '49|摩鲁蛾|Venomoth|molue|mle|摩鲁蛾|11,7',
      '50|地鼠|Diglett|dishu|ds|地鼠|8|地鼠（阿罗拉的样子）|8,16',
      '51|三地鼠|Dugtrio|sandishu|sds|三地鼠|8|三地鼠（阿罗拉的样子）|8,16',
      '52|喵喵|Meowth|miaomiao|mm|喵喵|0|喵喵（阿罗拉的样子）|15|喵喵（伽勒尔的样子）|16|喵喵（超极巨化的样子）|0',
      '53|猫老大|Persian|maolaoda|mld|猫老大|0|猫老大（阿罗拉的样子）|15',
      '54|可达鸭|Psyduck|kedaya|kdy|可达鸭|2',
      '55|哥达鸭|Golduck|gedaya|gdy|哥达鸭|2',
      '56|猴怪|Mankey|houguai|hg|猴怪|6',
      '57|火暴猴|Primeape|huobaohou|hbh|火暴猴|6',
      '58|卡蒂狗|Growlithe|kadigou|kdg|卡蒂狗|1|卡蒂狗（洗翠的样子）|1,12',
      '59|风速狗|Arcanine|fengsugou|fsg|风速狗|1|风速狗（洗翠的样子）|1,12',
      '60|蚊香蝌蚪|Poliwag|wenxiangkedou|wxkd|蚊香蝌蚪|2',
      '61|蚊香君|Poliwhirl|wenxiangjun|wxj|蚊香君|2',
      '62|蚊香泳士|Poliwrath|wenxiangyongshi|wxys|蚊香泳士|2,6',
      '63|凯西|Abra|kaixi|kx|凯西|10',
      '64|勇基拉|Kadabra|yongjila|yjl|勇基拉|10',
      '65|胡地|Alakazam|hudi|hd|胡地|10|超级胡地|10',
      '66|腕力|Machop|wanli|wl|腕力|6',
      '67|豪力|Machoke|haoli|hl|豪力|6',
      '68|怪力|Machamp|guaili|gl|怪力|6|怪力（超极巨化的样子）|6',
      '69|喇叭芽|Bellsprout|labaya|lby|喇叭芽|3,7',
      '70|口呆花|Weepinbell|koudaihua|kdh|口呆花|3,7',
      '71|大食花|Victreebel|dashihua|dsh|大食花|3,7|超级大食花|3,7',
      '72|玛瑙水母|Tentacool|manaoshuimu|mnsm|玛瑙水母|2,7',
      '73|毒刺水母|Tentacruel|ducishuimu|dcsm|毒刺水母|2,7',
      '74|小拳石|Geodude|xiaoquanshi|xqs|小拳石|12,8|小拳石（阿罗拉的样子）|12,4',
      '75|隆隆石|Graveler|longlongshi|lls|隆隆石|12,8|隆隆石（阿罗拉的样子）|12,4',
      '76|隆隆岩|Golem|longlongyan|lly|隆隆岩|12,8|隆隆岩（阿罗拉的样子）|12,4',
      '77|小火马|Ponyta|xiaohuoma|xhm|小火马|1|小火马（伽勒尔的样子）|10',
      '78|烈焰马|Rapidash|lieyanma|lym|烈焰马|1|烈焰马（伽勒尔的样子）|10,17',
      '79|呆呆兽|Slowpoke|daidaishou|dds|呆呆兽|2,10|呆呆兽（伽勒尔的样子）|10',
      '80|呆壳兽|Slowbro|daikeshou|dks|呆壳兽|2,10|超级呆壳兽|2,10|呆壳兽（伽勒尔的样子）|7,10',
      '81|小磁怪|Magnemite|xiaociguai|xcg|小磁怪|4,16',
      '82|三合一磁怪|Magneton|sanheyiciguai|shycg|三合一磁怪|4,16',
      '83|大葱鸭|Farfetch’d|dacongya|dcy|大葱鸭|0,9|大葱鸭（伽勒尔的样子）|6',
      '84|嘟嘟|Doduo|dudu|dd|嘟嘟|0,9',
      '85|嘟嘟利|Dodrio|duduli|ddl|嘟嘟利|0,9',
      '86|小海狮|Seel|xiaohaishi|xhs|小海狮|2',
      '87|白海狮|Dewgong|baihaishi|bhs|白海狮|2,5',
      '88|臭泥|Grimer|chouni|cn|臭泥|7|臭泥（阿罗拉的样子）|7,15',
      '89|臭臭泥|Muk|chouchouni|ccn|臭臭泥|7|臭臭泥（阿罗拉的样子）|7,15',
      '90|大舌贝|Shellder|dashebei|dsb|大舌贝|2',
      '91|刺甲贝|Cloyster|cijiabei|cjb|刺甲贝|2,5',
      '92|鬼斯|Gastly|guisi|gs|鬼斯|13,7',
      '93|鬼斯通|Haunter|guisitong|gst|鬼斯通|13,7',
      '94|耿鬼|Gengar|genggui|gg|耿鬼|13,7|超级耿鬼|13,7|耿鬼（超极巨化的样子）|13,7',
      '95|大岩蛇|Onix|dayanshe|dys|大岩蛇|12,8',
      '96|催眠貘|Drowzee|cuimianmo|cmm|催眠貘|10',
      '97|引梦貘人|Hypno|yinmengmoren|ymmr|引梦貘人|10',
      '98|大钳蟹|Krabby|daqianxie|dqx|大钳蟹|2',
      '99|巨钳蟹|Kingler|juqianxie|jqx|巨钳蟹|2|巨钳蟹（超极巨化的样子）|2',
      '100|霹雳电球|Voltorb|pilidianqiu|pldq|霹雳电球|4|霹雳电球（洗翠的样子）|4,3',
      '101|顽皮雷弹|Electrode|wanpileidan|wpld|顽皮雷弹|4|顽皮雷弹（洗翠的样子）|4,3',
      '102|蛋蛋|Exeggcute|dandan|dd|蛋蛋|3,10',
      '103|椰蛋树|Exeggutor|yedanshu|yds|椰蛋树|3,10|椰蛋树（阿罗拉的样子）|3,14',
      '104|卡拉卡拉|Cubone|kalakala|klkl|卡拉卡拉|8',
      '105|嘎啦嘎啦|Marowak|galagala|glgl|嘎啦嘎啦|8|嘎啦嘎啦（阿罗拉的样子）|1,13|嘎啦嘎啦（霸主）|1,13',
      '106|飞腿郎|Hitmonlee|feituilang|ftl|飞腿郎|6',
      '107|快拳郎|Hitmonchan|kuaiquanlang|kql|快拳郎|6',
      '108|大舌头|Lickitung|dashetou|dst|大舌头|0',
      '109|瓦斯弹|Koffing|wasidan|wstd|瓦斯弹|7',
      '110|双弹瓦斯|Weezing|shuangdanwasi|sdws|双弹瓦斯|7|双弹瓦斯（伽勒尔的样子）|7,17',
      '111|独角犀牛|Rhyhorn|dujiaoxiniu|djxn|独角犀牛|8,12',
      '112|钻角犀兽|Rhydon|zuanjiaoxishou|zjxs|钻角犀兽|8,12',
      '113|吉利蛋|Chansey|jilidan|jld|吉利蛋|0',
      '114|蔓藤怪|Tangela|mantengguai|mtg|蔓藤怪|3',
      '115|袋兽|Kangaskhan|daishou|ds|袋兽|0|超级袋兽|0',
      '116|墨海马|Horsea|mohaima|mhm|墨海马|2',
      '117|海刺龙|Seadra|haicilong|hcl|海刺龙|2',
      '118|角金鱼|Goldeen|jiaojinyu|jjy|角金鱼|2',
      '119|金鱼王|Seaking|jinyuwang|jyw|金鱼王|2',
      '120|海星星|Staryu|haixingxing|hxx|海星星|2',
      '121|宝石海星|Starmie|baoshihaixing|bshx|宝石海星|2,10|超级宝石海星|2,10',
      '122|魔墙人偶|Mr. Mime|moqiangrenou|mqro|魔墙人偶|10,17|魔墙人偶（伽勒尔的样子）|5,10',
      '123|飞天螳螂|Scyther|feitiantanglang|fttl|飞天螳螂|11,9',
      '124|迷唇姐|Jynx|michunjie|mcj|迷唇姐|5,10',
      '125|电击兽|Electabuzz|dianjishou|djs|电击兽|4',
      '126|鸭嘴火兽|Magmar|yazuihuoshou|yzhs|鸭嘴火兽|1',
      '127|凯罗斯|Pinsir|kailuosi|kls|凯罗斯|11|超级凯罗斯|11,9',
      '128|肯泰罗|Tauros|kentailuo|ktl|肯泰罗|0|肯泰罗（帕底亚的样子·战斗种）|6|肯泰罗（帕底亚的样子·火焰种）|6,1|肯泰罗（帕底亚的样子·水波种）|6,2',
      '129|鲤鱼王|Magikarp|liyuwang|lyw|鲤鱼王|2',
      '130|暴鲤龙|Gyarados|baolilong|bll|暴鲤龙|2,9|超级暴鲤龙|2,15',
      '131|拉普拉斯|Lapras|lapulasi|lpls|拉普拉斯|2,5|拉普拉斯（超极巨化的样子）|2,5',
      '132|百变怪|Ditto|baibianguai|bbg|百变怪|0',
      '133|伊布|Eevee|yibu|yb|伊布|0|伊布（超极巨化的样子）|0',
      '134|水伊布|Vaporeon|shuiyibu|syb|水伊布|2',
      '135|雷伊布|Jolteon|leiyibu|lyb|雷伊布|4',
      '136|火伊布|Flareon|huoyibu|hyb|火伊布|1',
      '137|多边兽|Porygon|duobianshou|dbs|多边兽|0',
      '138|菊石兽|Omanyte|jushishou|jss|菊石兽|12,2',
      '139|多刺菊石兽|Omastar|duocijushishou|dcjss|多刺菊石兽|12,2',
      '140|化石盔|Kabuto|huashikui|hsk|化石盔|12,2',
      '141|镰刀盔|Kabutops|liandaokui|ldk|镰刀盔|12,2',
      '142|化石翼龙|Aerodactyl|huashiyilong|hsyl|化石翼龙|12,9|超级化石翼龙|12,9',
      '143|卡比兽|Snorlax|kabishou|kbs|卡比兽|0|卡比兽（超极巨化的样子）|0',
      '144|急冻鸟|Articuno|jidongniao|jdn|急冻鸟|5,9|急冻鸟（伽勒尔的样子）|10,9',
      '145|闪电鸟|Zapdos|shandianniao|sdn|闪电鸟|4,9|闪电鸟（伽勒尔的样子）|6,9',
      '146|火焰鸟|Moltres|huoyanniao|hyn|火焰鸟|1,9|火焰鸟（伽勒尔的样子）|15,9',
      '147|迷你龙|Dratini|minilong|mnl|迷你龙|14',
      '148|哈克龙|Dragonair|hakelong|hkl|哈克龙|14',
      '149|快龙|Dragonite|kuailong|kl|快龙|14,9|超级快龙|14,9',
      '150|超梦|Mewtwo|chaomeng|cm|超梦|10|超级超梦X|10,6|超级超梦Y|10',
      '151|梦幻|Mew|menghuan|mh|梦幻|10',
      '152|菊草叶|Chikorita|jucaoye|jcy|菊草叶|3',
      '153|月桂叶|Bayleef|yueguiye|ygy|月桂叶|3',
      '154|大竺葵|Meganium|dazhukui|dzk|大竺葵|3|超级大竺葵|3,17',
      '155|火球鼠|Cyndaquil|huoqiushu|hqs|火球鼠|1',
      '156|火岩鼠|Quilava|huoyanshu|hys|火岩鼠|1',
      '157|火暴兽|Typhlosion|huobaoshou|hbs|火暴兽|1|火暴兽（洗翠的样子）|1,13',
      '158|小锯鳄|Totodile|xiaojue|xje|小锯鳄|2',
      '159|蓝鳄|Croconaw|lane|le|蓝鳄|2',
      '160|大力鳄|Feraligatr|dalie|dle|大力鳄|2|超级大力鳄|2,14',
      '161|尾立|Sentret|weili|wl|尾立|0',
      '162|大尾立|Furret|daweili|dwl|大尾立|0',
      '163|咕咕|Hoothoot|gugu|gg|咕咕|0,9',
      '164|猫头夜鹰|Noctowl|maotouyeying|mtyy|猫头夜鹰|0,9',
      '165|芭瓢虫|Ledyba|bapiaochong|bpc|芭瓢虫|11,9',
      '166|安瓢虫|Ledian|anpiaochong|apc|安瓢虫|11,9',
      '167|圆丝蛛|Spinarak|yuansizhu|ysz|圆丝蛛|11,7',
      '168|阿利多斯|Ariados|aliduosi|alds|阿利多斯|11,7',
      '169|叉字蝠|Crobat|chazifu|czf|叉字蝠|7,9',
      '170|灯笼鱼|Chinchou|denglongyu|dly|灯笼鱼|2,4',
      '171|电灯怪|Lanturn|diandengguai|ddg|电灯怪|2,4',
      '172|皮丘|Pichu|piqiu|pq|皮丘|4',
      '173|皮宝宝|Cleffa|pibaobao|pbb|皮宝宝|17',
      '174|宝宝丁|Igglybuff|baobaoding|bbd|宝宝丁|0,17',
      '175|波克比|Togepi|bokebi|bkb|波克比|17',
      '176|波克基古|Togetic|bokejigu|bkjg|波克基古|17,9',
      '177|天然雀|Natu|tianranque|trq|天然雀|10,9',
      '178|天然鸟|Xatu|tianranniao|trn|天然鸟|10,9',
      '179|咩利羊|Mareep|mieliyang|mly|咩利羊|4',
      '180|茸茸羊|Flaaffy|rongrongyang|rry|茸茸羊|4',
      '181|电龙|Ampharos|dianlong|dl|电龙|4|超级电龙|4,14',
      '182|美丽花|Bellossom|meilihua|mlh|美丽花|3',
      '183|玛力露|Marill|malilu|mll|玛力露|2,17',
      '184|玛力露丽|Azumarill|maliluli|mlll|玛力露丽|2,17',
      '185|树才怪|Sudowoodo|shucaiguai|scg|树才怪|12',
      '186|蚊香蛙皇|Politoed|wenxiangwahuang|wxwh|蚊香蛙皇|2',
      '187|毽子草|Hoppip|jianzicao|jzc|毽子草|3,9',
      '188|毽子花|Skiploom|jianzihua|jzh|毽子花|3,9',
      '189|毽子棉|Jumpluff|jianzimian|jzm|毽子棉|3,9',
      '190|长尾怪手|Aipom|changweiguaishou|cwgs|长尾怪手|0',
      '191|向日种子|Sunkern|xiangrizhongzi|xrzz|向日种子|3',
      '192|向日花怪|Sunflora|xiangrihuaguai|xrhg|向日花怪|3',
      '193|蜻蜻蜓|Yanma|qingqingting|qqt|蜻蜻蜓|11,9',
      '194|乌波|Wooper|wubo|wb|乌波|2,8|乌波（帕底亚的样子）|7,8',
      '195|沼王|Quagsire|zhaowang|zw|沼王|2,8',
      '196|太阳伊布|Espeon|taiyangyibu|tyyb|太阳伊布|10',
      '197|月亮伊布|Umbreon|yueliangyibu|ylyb|月亮伊布|15',
      '198|黑暗鸦|Murkrow|heianya|hay|黑暗鸦|15,9',
      '199|呆呆王|Slowking|daidaiwang|ddw|呆呆王|2,10|呆呆王（伽勒尔的样子）|7,10',
      '200|梦妖|Misdreavus|mengyao|my|梦妖|13',
      '201|未知图腾|Unown|weizhituteng|wztt|未知图腾|10',
      '202|果然翁|Wobbuffet|guoranweng|grw|果然翁|10',
      '203|麒麟奇|Girafarig|qilinqi|qlq|麒麟奇|0,10',
      '204|榛果球|Pineco|zhenguoqiu|zgq|榛果球|11',
      '205|佛烈托斯|Forretress|folietuosi|flts|佛烈托斯|11,16',
      '206|土龙弟弟|Dunsparce|tulongdidi|tldd|土龙弟弟|0',
      '207|天蝎|Gligar|tianxie|tx|天蝎|8,9',
      '208|大钢蛇|Steelix|dagangshe|dgs|大钢蛇|16,8|超级大钢蛇|16,8',
      '209|布鲁|Snubbull|bulu|bl|布鲁|17',
      '210|布鲁皇|Granbull|buluhuang|blh|布鲁皇|17',
      '211|千针鱼|Qwilfish|qianzhenyu|qzy|千针鱼|2,7|千针鱼（洗翠的样子）|15,7',
      '212|巨钳螳螂|Scizor|juqiantanglang|jqtl|巨钳螳螂|11,16|超级巨钳螳螂|11,16',
      '213|壶壶|Shuckle|huhu|hh|壶壶|11,12',
      '214|赫拉克罗斯|Heracross|helakeluosi|hlkls|赫拉克罗斯|11,6|超级赫拉克罗斯|11,6',
      '215|狃拉|Sneasel|niula|nl|狃拉|15,5|狃拉（洗翠的样子）|6,7',
      '216|熊宝宝|Teddiursa|xiongbaobao|xbb|熊宝宝|0',
      '217|圈圈熊|Ursaring|quanquanxiong|qqx|圈圈熊|0',
      '218|熔岩虫|Slugma|rongyanchong|ryc|熔岩虫|1',
      '219|熔岩蜗牛|Magcargo|rongyanwoniu|rywn|熔岩蜗牛|1,12',
      '220|小山猪|Swinub|xiaoshanzhu|xsz|小山猪|5,8',
      '221|长毛猪|Piloswine|changmaozhu|cmz|长毛猪|5,8',
      '222|太阳珊瑚|Corsola|taiyangshanhu|tysh|太阳珊瑚|2,12|太阳珊瑚（伽勒尔的样子）|13',
      '223|铁炮鱼|Remoraid|tiepaoyu|tpy|铁炮鱼|2',
      '224|章鱼桶|Octillery|zhangyutong|zyt|章鱼桶|2',
      '225|信使鸟|Delibird|xinshiniao|xsn|信使鸟|5,9',
      '226|巨翅飞鱼|Mantine|juchifeiyu|jcfy|巨翅飞鱼|2,9',
      '227|盔甲鸟|Skarmory|kuijianiao|kjn|盔甲鸟|16,9|超级盔甲鸟|16,9',
      '228|戴鲁比|Houndour|dailubi|dlb|戴鲁比|15,1',
      '229|黑鲁加|Houndoom|heilujia|hlj|黑鲁加|15,1|超级黑鲁加|15,1',
      '230|刺龙王|Kingdra|cilongwang|clw|刺龙王|2,14',
      '231|小小象|Phanpy|xiaoxiaoxiang|xxx|小小象|8',
      '232|顿甲|Donphan|dunjia|dj|顿甲|8',
      '233|多边兽２型|Porygon2|duobianshouxing|dbsx|多边兽２型|0',
      '234|惊角鹿|Stantler|jingjiaolu|jjl|惊角鹿|0',
      '235|图图犬|Smeargle|tutuquan|ttq|图图犬|0',
      '236|无畏小子|Tyrogue|wuweixiaozi|wwxz|无畏小子|6',
      '237|战舞郎|Hitmontop|zhanwulang|zwl|战舞郎|6',
      '238|迷唇娃|Smoochum|michunwa|mcw|迷唇娃|5,10',
      '239|电击怪|Elekid|dianjiguai|djg|电击怪|4',
      '240|鸭嘴宝宝|Magby|yazuibaobao|yzbb|鸭嘴宝宝|1',
      '241|大奶罐|Miltank|danaiguan|dng|大奶罐|0',
      '242|幸福蛋|Blissey|xingfudan|xfd|幸福蛋|0',
      '243|雷公|Raikou|leigong|lg|雷公|4',
      '244|炎帝|Entei|yandi|yd|炎帝|1',
      '245|水君|Suicune|shuijun|sj|水君|2',
      '246|幼基拉斯|Larvitar|youjilasi|yjls|幼基拉斯|12,8',
      '247|沙基拉斯|Pupitar|shajilasi|sjls|沙基拉斯|12,8',
      '248|班基拉斯|Tyranitar|banjilasi|bjls|班基拉斯|12,15|超级班基拉斯|12,15',
      '249|洛奇亚|Lugia|luoqiya|lqy|洛奇亚|10,9',
      '250|凤王|Ho-Oh|fengwang|fw|凤王|1,9',
      '251|时拉比|Celebi|shilabi|slb|时拉比|10,3',
      '252|木守宫|Treecko|mushougong|msg|木守宫|3',
      '253|森林蜥蜴|Grovyle|senlinxiyi|slxy|森林蜥蜴|3',
      '254|蜥蜴王|Sceptile|xiyiwang|xyw|蜥蜴王|3|超级蜥蜴王|3,14',
      '255|火稚鸡|Torchic|huozhiji|hzj|火稚鸡|1',
      '256|力壮鸡|Combusken|lizhuangji|lzj|力壮鸡|1,6',
      '257|火焰鸡|Blaziken|huoyanji|hyj|火焰鸡|1,6|超级火焰鸡|1,6',
      '258|水跃鱼|Mudkip|shuiyueyu|syy|水跃鱼|2',
      '259|沼跃鱼|Marshtomp|zhaoyueyu|zyy|沼跃鱼|2,8',
      '260|巨沼怪|Swampert|juzhaoguai|jzg|巨沼怪|2,8|超级巨沼怪|2,8',
      '261|土狼犬|Poochyena|tulangquan|tlq|土狼犬|15',
      '262|大狼犬|Mightyena|dalangquan|dlq|大狼犬|15',
      '263|蛇纹熊|Zigzagoon|shewenxiong|swx|蛇纹熊|0|蛇纹熊（伽勒尔的样子）|15,0',
      '264|直冲熊|Linoone|zhichongxiong|zcx|直冲熊|0|直冲熊（伽勒尔的样子）|15,0',
      '265|刺尾虫|Wurmple|ciweichong|cwc|刺尾虫|11',
      '266|甲壳茧|Silcoon|jiaqiaojian|jqj|甲壳茧|11',
      '267|狩猎凤蝶|Beautifly|shouliefengdie|slfd|狩猎凤蝶|11,9',
      '268|盾甲茧|Cascoon|dunjiajian|djj|盾甲茧|11',
      '269|毒粉蛾|Dustox|dufene|dfe|毒粉蛾|11,7',
      '270|莲叶童子|Lotad|lianyetongzi|lytz|莲叶童子|2,3',
      '271|莲帽小童|Lombre|lianmaoxiaotong|lmxt|莲帽小童|2,3',
      '272|乐天河童|Ludicolo|letianhetong|ltht|乐天河童|2,3',
      '273|橡实果|Seedot|xiangshiguo|xsg|橡实果|3',
      '274|长鼻叶|Nuzleaf|changbiye|cby|长鼻叶|3,15',
      '275|狡猾天狗|Shiftry|jiaohuatiangou|jhtg|狡猾天狗|3,15',
      '276|傲骨燕|Taillow|aoguyan|agy|傲骨燕|0,9',
      '277|大王燕|Swellow|dawangyan|dwy|大王燕|0,9',
      '278|长翅鸥|Wingull|changchiou|cco|长翅鸥|2,9',
      '279|大嘴鸥|Pelipper|dazuiou|dzo|大嘴鸥|2,9',
      '280|拉鲁拉丝|Ralts|lalulasi|llls|拉鲁拉丝|10,17',
      '281|奇鲁莉安|Kirlia|qilulian|qlla|奇鲁莉安|10,17',
      '282|沙奈朵|Gardevoir|shanaiduo|snd|沙奈朵|10,17|超级沙奈朵|10,17',
      '283|溜溜糖球|Surskit|liuliutangqiu|lltq|溜溜糖球|11,2',
      '284|雨翅蛾|Masquerain|yuchie|yce|雨翅蛾|11,9',
      '285|蘑蘑菇|Shroomish|momogu|mmg|蘑蘑菇|3',
      '286|斗笠菇|Breloom|douligu|dlg|斗笠菇|3,6',
      '287|懒人獭|Slakoth|lanrenta|lrt|懒人獭|0',
      '288|过动猿|Vigoroth|guodongyuan|gdy|过动猿|0',
      '289|请假王|Slaking|qingjiawang|qjw|请假王|0',
      '290|土居忍士|Nincada|tujurenshi|tjrs|土居忍士|11,8',
      '291|铁面忍者|Ninjask|tiemianrenzhe|tmrz|铁面忍者|11,9',
      '292|脱壳忍者|Shedinja|tuokerenzhe|tkrz|脱壳忍者|11,13',
      '293|咕妞妞|Whismur|guniuniu|gnn|咕妞妞|0',
      '294|吼爆弹|Loudred|houbaodan|hbd|吼爆弹|0',
      '295|爆音怪|Exploud|baoyinguai|byg|爆音怪|0',
      '296|幕下力士|Makuhita|muxialishi|mxls|幕下力士|6',
      '297|铁掌力士|Hariyama|tiezhanglishi|tzls|铁掌力士|6',
      '298|露力丽|Azurill|lulili|lll|露力丽|0,17',
      '299|朝北鼻|Nosepass|chaobeibi|cbb|朝北鼻|12',
      '300|向尾喵|Skitty|xiangweimiao|xwm|向尾喵|0',
      '301|优雅猫|Delcatty|youyamao|yym|优雅猫|0',
      '302|勾魂眼|Sableye|gouhunyan|ghy|勾魂眼|15,13|超级勾魂眼|15,13',
      '303|大嘴娃|Mawile|dazuiwa|dzw|大嘴娃|16,17|超级大嘴娃|16,17',
      '304|可可多拉|Aron|kekeduola|kkdl|可可多拉|16,12',
      '305|可多拉|Lairon|keduola|kdl|可多拉|16,12',
      '306|波士可多拉|Aggron|boshikeduola|bskdl|波士可多拉|16,12|超级波士可多拉|16',
      '307|玛沙那|Meditite|mashana|msn|玛沙那|6,10',
      '308|恰雷姆|Medicham|qialeimu|qlm|恰雷姆|6,10|超级恰雷姆|6,10',
      '309|落雷兽|Electrike|luoleishou|lls|落雷兽|4',
      '310|雷电兽|Manectric|leidianshou|lds|雷电兽|4|超级雷电兽|4',
      '311|正电拍拍|Plusle|zhengdianpaipai|zdpp|正电拍拍|4',
      '312|负电拍拍|Minun|fudianpaipai|fdpp|负电拍拍|4',
      '313|电萤虫|Volbeat|dianyingchong|dyc|电萤虫|11',
      '314|甜甜萤|Illumise|tiantianying|tty|甜甜萤|11',
      '315|毒蔷薇|Roselia|duqiangwei|dqw|毒蔷薇|3,7',
      '316|溶食兽|Gulpin|rongshishou|rss|溶食兽|7',
      '317|吞食兽|Swalot|tunshishou|tss|吞食兽|7',
      '318|利牙鱼|Carvanha|liyayu|lyy|利牙鱼|2,15',
      '319|巨牙鲨|Sharpedo|juyasha|jys|巨牙鲨|2,15|超级巨牙鲨|2,15',
      '320|吼吼鲸|Wailmer|houhoujing|hhj|吼吼鲸|2',
      '321|吼鲸王|Wailord|houjingwang|hjw|吼鲸王|2',
      '322|呆火驼|Numel|daihuotuo|dht|呆火驼|1,8',
      '323|喷火驼|Camerupt|penhuotuo|pht|喷火驼|1,8|超级喷火驼|1,8',
      '324|煤炭龟|Torkoal|meitangui|mtg|煤炭龟|1',
      '325|跳跳猪|Spoink|tiaotiaozhu|ttz|跳跳猪|10',
      '326|噗噗猪|Grumpig|pupuzhu|ppz|噗噗猪|10',
      '327|晃晃斑|Spinda|huanghuangban|hhb|晃晃斑|0',
      '328|大颚蚁|Trapinch|daeyi|dey|大颚蚁|8',
      '329|超音波幼虫|Vibrava|chaoyinboyouchong|cybyc|超音波幼虫|8,14',
      '330|沙漠蜻蜓|Flygon|shamoqingting|smqt|沙漠蜻蜓|8,14',
      '331|刺球仙人掌|Cacnea|ciqiuxianrenzhang|cqxrz|刺球仙人掌|3',
      '332|梦歌仙人掌|Cacturne|menggexianrenzhang|mgxrz|梦歌仙人掌|3,15',
      '333|青绵鸟|Swablu|qingmianniao|qmn|青绵鸟|0,9',
      '334|七夕青鸟|Altaria|qixiqingniao|qxqn|七夕青鸟|14,9|超级七夕青鸟|14,17',
      '335|猫鼬斩|Zangoose|maoyouzhan|myz|猫鼬斩|0',
      '336|饭匙蛇|Seviper|fanchishe|fcs|饭匙蛇|7',
      '337|月石|Lunatone|yueshi|ys|月石|12,10',
      '338|太阳岩|Solrock|taiyangyan|tyy|太阳岩|12,10',
      '339|泥泥鳅|Barboach|niniqiu|nnq|泥泥鳅|2,8',
      '340|鲶鱼王|Whiscash|nianyuwang|nyw|鲶鱼王|2,8',
      '341|龙虾小兵|Corphish|longxiaxiaobing|lxxb|龙虾小兵|2',
      '342|铁螯龙虾|Crawdaunt|tieaolongxia|talx|铁螯龙虾|2,15',
      '343|天秤偶|Baltoy|tianchengou|tco|天秤偶|8,10',
      '344|念力土偶|Claydol|nianlituou|nlto|念力土偶|8,10',
      '345|触手百合|Lileep|chushoubaihe|csbh|触手百合|12,3',
      '346|摇篮百合|Cradily|yaolanbaihe|ylbh|摇篮百合|12,3',
      '347|太古羽虫|Anorith|taiguyuchong|tgyc|太古羽虫|12,11',
      '348|太古盔甲|Armaldo|taigukuijia|tgkj|太古盔甲|12,11',
      '349|丑丑鱼|Feebas|chouchouyu|ccy|丑丑鱼|2',
      '350|美纳斯|Milotic|meinasi|mns|美纳斯|2',
      '351|飘浮泡泡|Castform|piaofupaopao|pfpp|飘浮泡泡|0|飘浮泡泡（太阳的样子）|1|飘浮泡泡（雨水的样子）|2|飘浮泡泡（雪云的样子）|5',
      '352|变隐龙|Kecleon|bianyinlong|byl|变隐龙|0',
      '353|怨影娃娃|Shuppet|yuanyingwawa|yyww|怨影娃娃|13',
      '354|诅咒娃娃|Banette|zuzhouwawa|zzww|诅咒娃娃|13|超级诅咒娃娃|13',
      '355|夜巡灵|Duskull|yexunling|yxl|夜巡灵|13',
      '356|彷徨夜灵|Dusclops|panghuangyeling|phyl|彷徨夜灵|13',
      '357|热带龙|Tropius|redailong|rdl|热带龙|3,9',
      '358|风铃铃|Chimecho|fenglingling|fll|风铃铃|10|超级风铃铃|10,16',
      '359|阿勃梭鲁|Absol|abosuolu|absl|阿勃梭鲁|15|超级阿勃梭鲁|15|超级阿勃梭鲁Z|15,13',
      '360|小果然|Wynaut|xiaoguoran|xgr|小果然|10',
      '361|雪童子|Snorunt|xuetongzi|xtz|雪童子|5',
      '362|冰鬼护|Glalie|bingguihu|bgh|冰鬼护|5|超级冰鬼护|5',
      '363|海豹球|Spheal|haibaoqiu|hbq|海豹球|5,2',
      '364|海魔狮|Sealeo|haimoshi|hms|海魔狮|5,2',
      '365|帝牙海狮|Walrein|diyahaishi|dyhs|帝牙海狮|5,2',
      '366|珍珠贝|Clamperl|zhenzhubei|zzb|珍珠贝|2',
      '367|猎斑鱼|Huntail|liebanyu|lby|猎斑鱼|2',
      '368|樱花鱼|Gorebyss|yinghuayu|yhy|樱花鱼|2',
      '369|古空棘鱼|Relicanth|gukongjiyu|gkjy|古空棘鱼|2,12',
      '370|爱心鱼|Luvdisc|aixinyu|axy|爱心鱼|2',
      '371|宝贝龙|Bagon|baobeilong|bbl|宝贝龙|14',
      '372|甲壳龙|Shelgon|jiaqiaolong|jql|甲壳龙|14',
      '373|暴飞龙|Salamence|baofeilong|bfl|暴飞龙|14,9|超级暴飞龙|14,9',
      '374|铁哑铃|Beldum|tieyaling|tyl|铁哑铃|16,10',
      '375|金属怪|Metang|jinshuguai|jsg|金属怪|16,10',
      '376|巨金怪|Metagross|jujinguai|jjg|巨金怪|16,10|超级巨金怪|16,10',
      '377|雷吉洛克|Regirock|leijiluoke|ljlk|雷吉洛克|12',
      '378|雷吉艾斯|Regice|leijiaisi|ljas|雷吉艾斯|5',
      '379|雷吉斯奇鲁|Registeel|leijisiqilu|ljsql|雷吉斯奇鲁|16',
      '380|拉帝亚斯|Latias|ladiyasi|ldys|拉帝亚斯|14,10|超级拉帝亚斯|14,10',
      '381|拉帝欧斯|Latios|ladiousi|ldos|拉帝欧斯|14,10|超级拉帝欧斯|14,10',
      '382|盖欧卡|Kyogre|gaiouka|gok|盖欧卡|2|原始盖欧卡|2',
      '383|固拉多|Groudon|guladuo|gld|固拉多|8|原始固拉多|8,1',
      '384|烈空坐|Rayquaza|liekongzuo|lkz|烈空坐|14,9|超级烈空坐|14,9',
      '385|基拉祈|Jirachi|jilaqi|jlq|基拉祈|16,10',
      '386|代欧奇希斯|Deoxys|daiouqixisi|doqxs|代欧奇希斯|10|代欧奇希斯（攻击形态）|10|代欧奇希斯（防御形态）|10|代欧奇希斯（速度形态）|10',
      '387|草苗龟|Turtwig|caomiaogui|cmg|草苗龟|3',
      '388|树林龟|Grotle|shulingui|slg|树林龟|3',
      '389|土台龟|Torterra|tutaigui|ttg|土台龟|3,8',
      '390|小火焰猴|Chimchar|xiaohuoyanhou|xhyh|小火焰猴|1',
      '391|猛火猴|Monferno|menghuohou|mhh|猛火猴|1,6',
      '392|烈焰猴|Infernape|lieyanhou|lyh|烈焰猴|1,6',
      '393|波加曼|Piplup|bojiaman|bjm|波加曼|2',
      '394|波皇子|Prinplup|bohuangzi|bhz|波皇子|2',
      '395|帝王拿波|Empoleon|diwangnabo|dwnb|帝王拿波|2,16',
      '396|姆克儿|Starly|mukeer|mke|姆克儿|0,9',
      '397|姆克鸟|Staravia|mukeniao|mkn|姆克鸟|0,9',
      '398|姆克鹰|Staraptor|mukeying|mky|姆克鹰|0,9|超级姆克鹰|6,9',
      '399|大牙狸|Bidoof|dayali|dyl|大牙狸|0',
      '400|大尾狸|Bibarel|daweili|dwl|大尾狸|0,2',
      '401|圆法师|Kricketot|yuanfashi|yfs|圆法师|11',
      '402|音箱蟀|Kricketune|yinxiangshuai|yxs|音箱蟀|11',
      '403|小猫怪|Shinx|xiaomaoguai|xmg|小猫怪|4',
      '404|勒克猫|Luxio|lekemao|lkm|勒克猫|4',
      '405|伦琴猫|Luxray|lunqinmao|lqm|伦琴猫|4',
      '406|含羞苞|Budew|hanxiubao|hxb|含羞苞|3,7',
      '407|罗丝雷朵|Roserade|luosileiduo|lsld|罗丝雷朵|3,7',
      '408|头盖龙|Cranidos|tougailong|tgl|头盖龙|12',
      '409|战槌龙|Rampardos|zhanchuilong|zcl|战槌龙|12',
      '410|盾甲龙|Shieldon|dunjialong|djl|盾甲龙|12,16',
      '411|护城龙|Bastiodon|huchenglong|hcl|护城龙|12,16',
      '412|结草儿|Burmy|jiecaoer|jce|结草儿|11',
      '413|结草贵妇|Wormadam|jiecaoguifu|jcgf|结草贵妇|11,3|结草贵妇（沙土外衣）|11,8|结草贵妇（垃圾外衣）|11,16',
      '414|绅士蛾|Mothim|shenshie|sse|绅士蛾|11,9',
      '415|三蜜蜂|Combee|sanmifeng|smf|三蜜蜂|11,9',
      '416|蜂女王|Vespiquen|fengnwang|fnw|蜂女王|11,9',
      '417|帕奇利兹|Pachirisu|paqilizi|pqlz|帕奇利兹|4',
      '418|泳圈鼬|Buizel|yongquanyou|yqy|泳圈鼬|2',
      '419|浮潜鼬|Floatzel|fuqianyou|fqy|浮潜鼬|2',
      '420|樱花宝|Cherubi|yinghuabao|yhb|樱花宝|3',
      '421|樱花儿|Cherrim|yinghuaer|yhe|樱花儿|3',
      '422|无壳海兔|Shellos|wukehaitu|wkht|无壳海兔|2',
      '423|海兔兽|Gastrodon|haitushou|hts|海兔兽|2,8',
      '424|双尾怪手|Ambipom|shuangweiguaishou|swgs|双尾怪手|0',
      '425|飘飘球|Drifloon|piaopiaoqiu|ppq|飘飘球|13,9',
      '426|随风球|Drifblim|suifengqiu|sfq|随风球|13,9',
      '427|卷卷耳|Buneary|juanjuaner|jje|卷卷耳|0',
      '428|长耳兔|Lopunny|changertu|cet|长耳兔|0|超级长耳兔|0,6',
      '429|梦妖魔|Mismagius|mengyaomo|mym|梦妖魔|13',
      '430|乌鸦头头|Honchkrow|wuyatoutou|wytt|乌鸦头头|15,9',
      '431|魅力喵|Glameow|meilimiao|mlm|魅力喵|0',
      '432|东施喵|Purugly|dongshimiao|dsm|东施喵|0',
      '433|铃铛响|Chingling|lingdangxiang|ldx|铃铛响|10',
      '434|臭鼬噗|Stunky|chouyoupu|cyp|臭鼬噗|7,15',
      '435|坦克臭鼬|Skuntank|tankechouyou|tkcy|坦克臭鼬|7,15',
      '436|铜镜怪|Bronzor|tongjingguai|tjg|铜镜怪|16,10',
      '437|青铜钟|Bronzong|qingtongzhong|qtz|青铜钟|16,10',
      '438|盆才怪|Bonsly|pencaiguai|pcg|盆才怪|12',
      '439|魔尼尼|Mime Jr.|monini|mnn|魔尼尼|10,17',
      '440|小福蛋|Happiny|xiaofudan|xfd|小福蛋|0',
      '441|聒噪鸟|Chatot|guozaoniao|gzn|聒噪鸟|0,9',
      '442|花岩怪|Spiritomb|huayanguai|hyg|花岩怪|13,15',
      '443|圆陆鲨|Gible|yuanlusha|yls|圆陆鲨|14,8',
      '444|尖牙陆鲨|Gabite|jianyalusha|jyls|尖牙陆鲨|14,8',
      '445|烈咬陆鲨|Garchomp|lieyaolusha|lyls|烈咬陆鲨|14,8|超级烈咬陆鲨|14,8|超级烈咬陆鲨Z|14',
      '446|小卡比兽|Munchlax|xiaokabishou|xkbs|小卡比兽|0',
      '447|利欧路|Riolu|lioulu|lol|利欧路|6',
      '448|路卡利欧|Lucario|lukaliou|lklo|路卡利欧|6,16|超级路卡利欧|6,16',
      '449|沙河马|Hippopotas|shahema|shm|沙河马|8',
      '450|河马兽|Hippowdon|hemashou|hms|河马兽|8',
      '451|钳尾蝎|Skorupi|qianweixie|qwx|钳尾蝎|7,11',
      '452|龙王蝎|Drapion|longwangxie|lwx|龙王蝎|7,15',
      '453|不良蛙|Croagunk|buliangwa|blw|不良蛙|7,6',
      '454|毒骷蛙|Toxicroak|dukuwa|dkw|毒骷蛙|7,6',
      '455|尖牙笼|Carnivine|jianyalong|jyl|尖牙笼|3',
      '456|荧光鱼|Finneon|yingguangyu|ygy|荧光鱼|2',
      '457|霓虹鱼|Lumineon|nihongyu|nhy|霓虹鱼|2',
      '458|小球飞鱼|Mantyke|xiaoqiufeiyu|xqfy|小球飞鱼|2,9',
      '459|雪笠怪|Snover|xueliguai|xlg|雪笠怪|3,5',
      '460|暴雪王|Abomasnow|baoxuewang|bxw|暴雪王|3,5|超级暴雪王|3,5',
      '461|玛狃拉|Weavile|maniula|mnl|玛狃拉|15,5',
      '462|自爆磁怪|Magnezone|zibaociguai|zbcg|自爆磁怪|4,16',
      '463|大舌舔|Lickilicky|dashetian|dst|大舌舔|0',
      '464|超甲狂犀|Rhyperior|chaojiakuangxi|cjkx|超甲狂犀|8,12',
      '465|巨蔓藤|Tangrowth|jumanteng|jmt|巨蔓藤|3',
      '466|电击魔兽|Electivire|dianjimoshou|djms|电击魔兽|4',
      '467|鸭嘴炎兽|Magmortar|yazuiyanshou|yzys|鸭嘴炎兽|1',
      '468|波克基斯|Togekiss|bokejisi|bkjs|波克基斯|17,9',
      '469|远古巨蜓|Yanmega|yuangujuting|ygjt|远古巨蜓|11,9',
      '470|叶伊布|Leafeon|yeyibu|yyb|叶伊布|3',
      '471|冰伊布|Glaceon|bingyibu|byb|冰伊布|5',
      '472|天蝎王|Gliscor|tianxiewang|txw|天蝎王|8,9',
      '473|象牙猪|Mamoswine|xiangyazhu|xyz|象牙猪|5,8',
      '474|多边兽乙型|Porygon-Z|duobianshouyixing|dbsyx|多边兽乙型|0',
      '475|艾路雷朵|Gallade|ailuleiduo|alld|艾路雷朵|10,6|超级艾路雷朵|10,6',
      '476|大朝北鼻|Probopass|dachaobeibi|dcbb|大朝北鼻|12,16',
      '477|黑夜魔灵|Dusknoir|heiyemoling|hyml|黑夜魔灵|13',
      '478|雪妖女|Froslass|xueyaon|xyn|雪妖女|5,13|超级雪妖女|5,13',
      '479|洛托姆|Rotom|luotuomu|ltm|洛托姆|4,13|洛托姆（加热的样子）|4,1|洛托姆（清洗的样子）|4,2|洛托姆（结冰的样子）|4,5|洛托姆（旋转的样子）|4,9|洛托姆（切割的样子）|4,3',
      '480|由克希|Uxie|youkexi|ykx|由克希|10',
      '481|艾姆利多|Mesprit|aimuliduo|amld|艾姆利多|10',
      '482|亚克诺姆|Azelf|yakenuomu|yknm|亚克诺姆|10',
      '483|帝牙卢卡|Dialga|diyaluka|dylk|帝牙卢卡|16,14|帝牙卢卡（起源形态）|16,14',
      '484|帕路奇亚|Palkia|paluqiya|plqy|帕路奇亚|2,14|帕路奇亚（起源形态）|2,14',
      '485|席多蓝恩|Heatran|xiduolanen|xdle|席多蓝恩|1,16|超级席多蓝恩|1,16',
      '486|雷吉奇卡斯|Regigigas|leijiqikasi|ljqks|雷吉奇卡斯|0',
      '487|骑拉帝纳|Giratina|qiladina|qldn|骑拉帝纳|13,14|骑拉帝纳（起源形态）|13,14',
      '488|克雷色利亚|Cresselia|keleiseliya|klsly|克雷色利亚|10',
      '489|霏欧纳|Phione|feiouna|fon|霏欧纳|2',
      '490|玛纳霏|Manaphy|manafei|mnf|玛纳霏|2',
      '491|达克莱伊|Darkrai|dakelaiyi|dkly|达克莱伊|15|超级达克莱伊|15',
      '492|谢米|Shaymin|xiemi|xm|谢米|3|谢米（天空形态）|3,9',
      '493|阿尔宙斯|Arceus|aerzhousi|aezs|阿尔宙斯|0',
      '494|比克提尼|Victini|biketini|bktn|比克提尼|10,1',
      '495|藤藤蛇|Snivy|tengtengshe|tts|藤藤蛇|3',
      '496|青藤蛇|Servine|qingtengshe|qts|青藤蛇|3',
      '497|君主蛇|Serperior|junzhushe|jzs|君主蛇|3',
      '498|暖暖猪|Tepig|nuannuanzhu|nnz|暖暖猪|1',
      '499|炒炒猪|Pignite|chaochaozhu|ccz|炒炒猪|1,6',
      '500|炎武王|Emboar|yanwuwang|yww|炎武王|1,6|超级炎武王|1,6',
      '501|水水獭|Oshawott|shuishuita|sst|水水獭|2',
      '502|双刃丸|Dewott|shuangrenwan|srw|双刃丸|2',
      '503|大剑鬼|Samurott|dajiangui|djg|大剑鬼|2|大剑鬼（洗翠的样子）|2,15',
      '504|探探鼠|Patrat|tantanshu|tts|探探鼠|0',
      '505|步哨鼠|Watchog|bushaoshu|bss|步哨鼠|0',
      '506|小约克|Lillipup|xiaoyueke|xyk|小约克|0',
      '507|哈约克|Herdier|hayueke|hyk|哈约克|0',
      '508|长毛狗|Stoutland|changmaogou|cmg|长毛狗|0',
      '509|扒手猫|Purrloin|pashoumao|psm|扒手猫|15',
      '510|酷豹|Liepard|kubao|kb|酷豹|15',
      '511|花椰猴|Pansage|huayehou|hyh|花椰猴|3',
      '512|花椰猿|Simisage|huayeyuan|hyy|花椰猿|3',
      '513|爆香猴|Pansear|baoxianghou|bxh|爆香猴|1',
      '514|爆香猿|Simisear|baoxiangyuan|bxy|爆香猿|1',
      '515|冷水猴|Panpour|lengshuihou|lsh|冷水猴|2',
      '516|冷水猿|Simipour|lengshuiyuan|lsy|冷水猿|2',
      '517|食梦梦|Munna|shimengmeng|smm|食梦梦|10',
      '518|梦梦蚀|Musharna|mengmengshi|mms|梦梦蚀|10',
      '519|豆豆鸽|Pidove|doudouge|ddg|豆豆鸽|0,9',
      '520|咕咕鸽|Tranquill|guguge|ggg|咕咕鸽|0,9',
      '521|高傲雉鸡|Unfezant|gaoaozhiji|gazj|高傲雉鸡|0,9',
      '522|斑斑马|Blitzle|banbanma|bbm|斑斑马|4',
      '523|雷电斑马|Zebstrika|leidianbanma|ldbm|雷电斑马|4',
      '524|石丸子|Roggenrola|shiwanzi|swz|石丸子|12',
      '525|地幔岩|Boldore|dimanyan|dmy|地幔岩|12',
      '526|庞岩怪|Gigalith|pangyanguai|pyg|庞岩怪|12',
      '527|滚滚蝙蝠|Woobat|gungunbianfu|ggbf|滚滚蝙蝠|10,9',
      '528|心蝙蝠|Swoobat|xinbianfu|xbf|心蝙蝠|10,9',
      '529|螺钉地鼠|Drilbur|luodingdishu|ldds|螺钉地鼠|8',
      '530|龙头地鼠|Excadrill|longtoudishu|ltds|龙头地鼠|8,16|超级龙头地鼠|8,16',
      '531|差不多娃娃|Audino|chabuduowawa|cbdww|差不多娃娃|0|超级差不多娃娃|0,17',
      '532|搬运小匠|Timburr|banyunxiaojiang|byxj|搬运小匠|6',
      '533|铁骨土人|Gurdurr|tieguturen|tgtr|铁骨土人|6',
      '534|修建老匠|Conkeldurr|xiujianlaojiang|xjlj|修建老匠|6',
      '535|圆蝌蚪|Tympole|yuankedou|ykd|圆蝌蚪|2',
      '536|蓝蟾蜍|Palpitoad|lanchanchu|lcc|蓝蟾蜍|2,8',
      '537|蟾蜍王|Seismitoad|chanchuwang|ccw|蟾蜍王|2,8',
      '538|投摔鬼|Throh|toushuaigui|tsg|投摔鬼|6',
      '539|打击鬼|Sawk|dajigui|djg|打击鬼|6',
      '540|虫宝包|Sewaddle|chongbaobao|cbb|虫宝包|11,3',
      '541|宝包茧|Swadloon|baobaojian|bbj|宝包茧|11,3',
      '542|保姆虫|Leavanny|baomuchong|bmc|保姆虫|11,3',
      '543|百足蜈蚣|Venipede|baizuwugong|bzwg|百足蜈蚣|11,7',
      '544|车轮球|Whirlipede|chelunqiu|clq|车轮球|11,7',
      '545|蜈蚣王|Scolipede|wugongwang|wgw|蜈蚣王|11,7|超级蜈蚣王|11,7',
      '546|木棉球|Cottonee|mumianqiu|mmq|木棉球|3,17',
      '547|风妖精|Whimsicott|fengyaojing|fyj|风妖精|3,17',
      '548|百合根娃娃|Petilil|baihegenwawa|bhgww|百合根娃娃|3',
      '549|裙儿小姐|Lilligant|qunerxiaojie|qexj|裙儿小姐|3|裙儿小姐（洗翠的样子）|3,6',
      '550|野蛮鲈鱼|Basculin|yemanluyu|ymly|野蛮鲈鱼|2|野蛮鲈鱼（蓝条纹的样子）|2|野蛮鲈鱼（白条纹的样子）|2',
      '551|黑眼鳄|Sandile|heiyane|hye|黑眼鳄|8,15',
      '552|混混鳄|Krokorok|hunhune|hhe|混混鳄|8,15',
      '553|流氓鳄|Krookodile|liumange|lme|流氓鳄|8,15',
      '554|火红不倒翁|Darumaka|huohongbudaoweng|hhbdw|火红不倒翁|1|火红不倒翁（伽勒尔的样子）|5',
      '555|达摩狒狒|Darmanitan|damofeifei|dmff|达摩狒狒|1|达摩狒狒（达摩模式）|1,10|达摩狒狒（普通模式）|5|达摩狒狒（达摩模式）|5,1',
      '556|沙铃仙人掌|Maractus|shalingxianrenzhang|slxrz|沙铃仙人掌|3',
      '557|石居蟹|Dwebble|shijuxie|sjx|石居蟹|11,12',
      '558|岩殿居蟹|Crustle|yandianjuxie|ydjx|岩殿居蟹|11,12',
      '559|滑滑小子|Scraggy|huahuaxiaozi|hhxz|滑滑小子|15,6',
      '560|头巾混混|Scrafty|toujinhunhun|tjhh|头巾混混|15,6|超级头巾混混|15,6',
      '561|象征鸟|Sigilyph|xiangzhengniao|xzn|象征鸟|10,9',
      '562|哭哭面具|Yamask|kukumianju|kkmj|哭哭面具|13|哭哭面具（伽勒尔的样子）|8,13',
      '563|迭失棺|Cofagrigus|dieshiguan|dsg|迭失棺|13',
      '564|原盖海龟|Tirtouga|yuangaihaigui|yghg|原盖海龟|2,12',
      '565|肋骨海龟|Carracosta|leiguhaigui|lghg|肋骨海龟|2,12',
      '566|始祖小鸟|Archen|shizuxiaoniao|szxn|始祖小鸟|12,9',
      '567|始祖大鸟|Archeops|shizudaniao|szdn|始祖大鸟|12,9',
      '568|破破袋|Trubbish|popodai|ppd|破破袋|7',
      '569|灰尘山|Garbodor|huichenshan|hcs|灰尘山|7|灰尘山（超极巨化的样子）|7',
      '570|索罗亚|Zorua|suoluoya|sly|索罗亚|15|索罗亚（洗翠的样子）|0,13',
      '571|索罗亚克|Zoroark|suoluoyake|slyk|索罗亚克|15|索罗亚克（洗翠的样子）|0,13',
      '572|泡沫栗鼠|Minccino|paomolishu|pmls|泡沫栗鼠|0',
      '573|奇诺栗鼠|Cinccino|qinuolishu|qnls|奇诺栗鼠|0',
      '574|哥德宝宝|Gothita|gedebaobao|gdbb|哥德宝宝|10',
      '575|哥德小童|Gothorita|gedexiaotong|gdxt|哥德小童|10',
      '576|哥德小姐|Gothitelle|gedexiaojie|gdxj|哥德小姐|10',
      '577|单卵细胞球|Solosis|danluanxibaoqiu|dlxbq|单卵细胞球|10',
      '578|双卵细胞球|Duosion|shuangluanxibaoqiu|slxbq|双卵细胞球|10',
      '579|人造细胞卵|Reuniclus|renzaoxibaoluan|rzxbl|人造细胞卵|10',
      '580|鸭宝宝|Ducklett|yabaobao|ybb|鸭宝宝|2,9',
      '581|舞天鹅|Swanna|wutiane|wte|舞天鹅|2,9',
      '582|迷你冰|Vanillite|minibing|mnb|迷你冰|5',
      '583|多多冰|Vanillish|duoduobing|ddb|多多冰|5',
      '584|双倍多多冰|Vanilluxe|shuangbeiduoduobing|sbddb|双倍多多冰|5',
      '585|四季鹿|Deerling|sijilu|sjl|四季鹿|0,3',
      '586|萌芽鹿|Sawsbuck|mengyalu|myl|萌芽鹿|0,3',
      '587|电飞鼠|Emolga|dianfeishu|dfs|电飞鼠|4,9',
      '588|盖盖虫|Karrablast|gaigaichong|ggc|盖盖虫|11',
      '589|骑士蜗牛|Escavalier|qishiwoniu|qswn|骑士蜗牛|11,16',
      '590|哎呀球菇|Foongus|aiyaqiugu|ayqg|哎呀球菇|3,7',
      '591|败露球菇|Amoonguss|bailuqiugu|blqg|败露球菇|3,7',
      '592|轻飘飘|Frillish|qingpiaopiao|qpp|轻飘飘|2,13',
      '593|胖嘟嘟|Jellicent|pangdudu|pdd|胖嘟嘟|2,13',
      '594|保姆曼波|Alomomola|baomumanbo|bmmb|保姆曼波|2',
      '595|电电虫|Joltik|diandianchong|ddc|电电虫|11,4',
      '596|电蜘蛛|Galvantula|dianzhizhu|dzz|电蜘蛛|11,4',
      '597|种子铁球|Ferroseed|zhongzitieqiu|zztq|种子铁球|3,16',
      '598|坚果哑铃|Ferrothorn|jianguoyaling|jgyl|坚果哑铃|3,16',
      '599|齿轮儿|Klink|chiluner|cle|齿轮儿|16',
      '600|齿轮组|Klang|chilunzu|clz|齿轮组|16',
      '601|齿轮怪|Klinklang|chilunguai|clg|齿轮怪|16',
      '602|麻麻小鱼|Tynamo|mamaxiaoyu|mmxy|麻麻小鱼|4',
      '603|麻麻鳗|Eelektrik|mamaman|mmm|麻麻鳗|4',
      '604|麻麻鳗鱼王|Eelektross|mamamanyuwang|mmmyw|麻麻鳗鱼王|4|超级麻麻鳗鱼王|4',
      '605|小灰怪|Elgyem|xiaohuiguai|xhg|小灰怪|10',
      '606|大宇怪|Beheeyem|dayuguai|dyg|大宇怪|10',
      '607|烛光灵|Litwick|zhuguangling|zgl|烛光灵|13,1',
      '608|灯火幽灵|Lampent|denghuoyouling|dhyl|灯火幽灵|13,1',
      '609|水晶灯火灵|Chandelure|shuijingdenghuoling|sjdhl|水晶灯火灵|13,1|超级水晶灯火灵|13,1',
      '610|牙牙|Axew|yaya|yy|牙牙|14',
      '611|斧牙龙|Fraxure|fuyalong|fyl|斧牙龙|14',
      '612|双斧战龙|Haxorus|shuangfuzhanlong|sfzl|双斧战龙|14',
      '613|喷嚏熊|Cubchoo|pentixiong|ptx|喷嚏熊|5',
      '614|冻原熊|Beartic|dongyuanxiong|dyx|冻原熊|5',
      '615|几何雪花|Cryogonal|jihexuehua|jhxh|几何雪花|5',
      '616|小嘴蜗|Shelmet|xiaozuiwo|xzw|小嘴蜗|11',
      '617|敏捷虫|Accelgor|minjiechong|mjc|敏捷虫|11',
      '618|泥巴鱼|Stunfisk|nibayu|nby|泥巴鱼|8,4|泥巴鱼（伽勒尔的样子）|8,16',
      '619|功夫鼬|Mienfoo|gongfuyou|gfy|功夫鼬|6',
      '620|师父鼬|Mienshao|shifuyou|sfy|师父鼬|6',
      '621|赤面龙|Druddigon|chimianlong|cml|赤面龙|14',
      '622|泥偶小人|Golett|niouxiaoren|noxr|泥偶小人|8,13',
      '623|泥偶巨人|Golurk|nioujuren|nojr|泥偶巨人|8,13|超级泥偶巨人|8,13',
      '624|驹刀小兵|Pawniard|judaoxiaobing|jdxb|驹刀小兵|15,16',
      '625|劈斩司令|Bisharp|pizhansiling|pzsl|劈斩司令|15,16',
      '626|爆炸头水牛|Bouffalant|baozhatoushuiniu|bztsn|爆炸头水牛|0',
      '627|毛头小鹰|Rufflet|maotouxiaoying|mtxy|毛头小鹰|0,9',
      '628|勇士雄鹰|Braviary|yongshixiongying|ysxy|勇士雄鹰|0,9|勇士雄鹰（洗翠的样子）|10,9',
      '629|秃鹰丫头|Vullaby|tuyingyatou|tyyt|秃鹰丫头|15,9',
      '630|秃鹰娜|Mandibuzz|tuyingna|tyn|秃鹰娜|15,9',
      '631|熔蚁兽|Heatmor|rongyishou|rys|熔蚁兽|1',
      '632|铁蚁|Durant|tieyi|ty|铁蚁|11,16',
      '633|单首龙|Deino|danshoulong|dsl|单首龙|15,14',
      '634|双首暴龙|Zweilous|shuangshoubaolong|ssbl|双首暴龙|15,14',
      '635|三首恶龙|Hydreigon|sanshouelong|ssel|三首恶龙|15,14',
      '636|燃烧虫|Larvesta|ranshaochong|rsc|燃烧虫|11,1',
      '637|火神蛾|Volcarona|huoshene|hse|火神蛾|11,1',
      '638|勾帕路翁|Cobalion|goupaluweng|gplw|勾帕路翁|16,6',
      '639|代拉基翁|Terrakion|dailajiweng|dljw|代拉基翁|12,6',
      '640|毕力吉翁|Virizion|bilijiweng|bljw|毕力吉翁|3,6',
      '641|龙卷云|Tornadus|longjuanyun|ljy|龙卷云|9|龙卷云（灵兽形态）|9',
      '642|雷电云|Thundurus|leidianyun|ldy|雷电云|4,9|雷电云（灵兽形态）|4,9',
      '643|莱希拉姆|Reshiram|laixilamu|lxlm|莱希拉姆|14,1',
      '644|捷克罗姆|Zekrom|jiekeluomu|jklm|捷克罗姆|14,4',
      '645|土地云|Landorus|tudiyun|tdy|土地云|8,9|土地云（灵兽形态）|8,9',
      '646|酋雷姆|Kyurem|qiuleimu|qlm|酋雷姆|14,5|黑酋雷姆|14,5|白酋雷姆|14,5',
      '647|凯路迪欧|Keldeo|kailudiou|kldo|凯路迪欧|2,6|凯路迪欧（觉悟的样子）|2,6',
      '648|美洛耶塔|Meloetta|meiluoyeta|mlyt|美洛耶塔|0,10|美洛耶塔（步舞形态）|0,6',
      '649|盖诺赛克特|Genesect|gainuosaikete|gnskt|盖诺赛克特|11,16',
      '650|哈力栗|Chespin|halili|hll|哈力栗|3',
      '651|胖胖哈力|Quilladin|pangpanghali|pphl|胖胖哈力|3',
      '652|布里卡隆|Chesnaught|bulikalong|blkl|布里卡隆|3,6|超级布里卡隆|3,6',
      '653|火狐狸|Fennekin|huohuli|hhl|火狐狸|1',
      '654|长尾火狐|Braixen|changweihuohu|cwhh|长尾火狐|1',
      '655|妖火红狐|Delphox|yaohuohonghu|yhhh|妖火红狐|1,10|超级妖火红狐|1,10',
      '656|呱呱泡蛙|Froakie|guaguapaowa|ggpw|呱呱泡蛙|2',
      '657|呱头蛙|Frogadier|guatouwa|gtw|呱头蛙|2',
      '658|甲贺忍蛙|Greninja|jiaherenwa|jhrw|甲贺忍蛙|2,15|甲贺忍蛙（羁绊的样子）|2,15|超级甲贺忍蛙|2,15',
      '659|掘掘兔|Bunnelby|juejuetu|jjt|掘掘兔|0',
      '660|掘地兔|Diggersby|jueditu|jdt|掘地兔|0,8',
      '661|小箭雀|Fletchling|xiaojianque|xjq|小箭雀|0,9',
      '662|火箭雀|Fletchinder|huojianque|hjq|火箭雀|1,9',
      '663|烈箭鹰|Talonflame|liejianying|ljy|烈箭鹰|1,9',
      '664|粉蝶虫|Scatterbug|fendiechong|fdc|粉蝶虫|11',
      '665|粉蝶蛹|Spewpa|fendieyong|fdy|粉蝶蛹|11',
      '666|彩粉蝶|Vivillon|caifendie|cfd|彩粉蝶|11,9',
      '667|小狮狮|Litleo|xiaoshishi|xss|小狮狮|1,0',
      '668|火炎狮|Pyroar|huoyanshi|hys|火炎狮|1,0|超级火炎狮|1,0',
      '669|花蓓蓓|Flabébé|huabeibei|hbb|花蓓蓓|17',
      '670|花叶蒂|Floette|huayedi|hyd|花叶蒂|17|花叶蒂（永恒之花）|17|超级花叶蒂|17',
      '671|花洁夫人|Florges|huajiefuren|hjfr|花洁夫人|17',
      '672|坐骑小羊|Skiddo|zuoqixiaoyang|zqxy|坐骑小羊|3',
      '673|坐骑山羊|Gogoat|zuoqishanyang|zqsy|坐骑山羊|3',
      '674|顽皮熊猫|Pancham|wanpixiongmao|wpxm|顽皮熊猫|6',
      '675|霸道熊猫|Pangoro|badaoxiongmao|bdxm|霸道熊猫|6,15',
      '676|多丽米亚|Furfrou|duolimiya|dlmy|多丽米亚|0',
      '677|妙喵|Espurr|miaomiao|mm|妙喵|10',
      '678|超能妙喵|Meowstic|chaonengmiaomiao|cnmm|超能妙喵|10|超能妙喵（雌性的样子）|10|超级超能妙喵|10|超级超能妙喵|10',
      '679|独剑鞘|Honedge|dujianqiao|djq|独剑鞘|16,13',
      '680|双剑鞘|Doublade|shuangjianqiao|sjq|双剑鞘|16,13',
      '681|坚盾剑怪|Aegislash|jiandunjianguai|jdjg|坚盾剑怪|16,13|坚盾剑怪（刀剑形态）|16,13',
      '682|粉香香|Spritzee|fenxiangxiang|fxx|粉香香|17',
      '683|芳香精|Aromatisse|fangxiangjing|fxj|芳香精|17',
      '684|绵绵泡芙|Swirlix|mianmianpaofu|mmpf|绵绵泡芙|17',
      '685|胖甜妮|Slurpuff|pangtianni|ptn|胖甜妮|17',
      '686|好啦鱿|Inkay|haolayou|hly|好啦鱿|15,10',
      '687|乌贼王|Malamar|wuzeiwang|wzw|乌贼王|15,10|超级乌贼王|15,10',
      '688|龟脚脚|Binacle|guijiaojiao|gjj|龟脚脚|12,2',
      '689|龟足巨铠|Barbaracle|guizujukai|gzjk|龟足巨铠|12,2|超级龟足巨铠|12,6',
      '690|垃垃藻|Skrelp|lalazao|llz|垃垃藻|7,2',
      '691|毒藻龙|Dragalge|duzaolong|dzl|毒藻龙|7,14|超级毒藻龙|7,14',
      '692|铁臂枪虾|Clauncher|tiebiqiangxia|tbqx|铁臂枪虾|2',
      '693|钢炮臂虾|Clawitzer|gangpaobixia|gpbx|钢炮臂虾|2',
      '694|伞电蜥|Helioptile|sandianxi|sdx|伞电蜥|4,0',
      '695|光电伞蜥|Heliolisk|guangdiansanxi|gdsx|光电伞蜥|4,0',
      '696|宝宝暴龙|Tyrunt|baobaobaolong|bbbl|宝宝暴龙|12,14',
      '697|怪颚龙|Tyrantrum|guaielong|gel|怪颚龙|12,14',
      '698|冰雪龙|Amaura|bingxuelong|bxl|冰雪龙|12,5',
      '699|冰雪巨龙|Aurorus|bingxuejulong|bxjl|冰雪巨龙|12,5',
      '700|仙子伊布|Sylveon|xianziyibu|xzyb|仙子伊布|17',
      '701|摔角鹰人|Hawlucha|shuaijiaoyingren|sjyr|摔角鹰人|6,9|超级摔角鹰人|6,9',
      '702|咚咚鼠|Dedenne|dongdongshu|dds|咚咚鼠|4,17',
      '703|小碎钻|Carbink|xiaosuizuan|xsz|小碎钻|12,17',
      '704|黏黏宝|Goomy|niannianbao|nnb|黏黏宝|14',
      '705|黏美儿|Sliggoo|nianmeier|nme|黏美儿|14|黏美儿（洗翠的样子）|16,14',
      '706|黏美龙|Goodra|nianmeilong|nml|黏美龙|14|黏美龙（洗翠的样子）|16,14',
      '707|钥圈儿|Klefki|yaoquaner|yqe|钥圈儿|16,17',
      '708|小木灵|Phantump|xiaomuling|xml|小木灵|13,3',
      '709|朽木妖|Trevenant|xiumuyao|xmy|朽木妖|13,3',
      '710|南瓜精|Pumpkaboo|nanguajing|ngj|南瓜精|13,3|南瓜精（小尺寸）|13,3|南瓜精（大尺寸）|13,3|南瓜精（特大尺寸）|13,3',
      '711|南瓜怪人|Gourgeist|nanguaguairen|nggr|南瓜怪人|13,3|南瓜怪人（小尺寸）|13,3|南瓜怪人（大尺寸）|13,3|南瓜怪人（特大尺寸）|13,3',
      '712|冰宝|Bergmite|bingbao|bb|冰宝|5',
      '713|冰岩怪|Avalugg|bingyanguai|byg|冰岩怪|5|冰岩怪（洗翠的样子）|5,12',
      '714|嗡蝠|Noibat|wengfu|wf|嗡蝠|9,14',
      '715|音波龙|Noivern|yinbolong|ybl|音波龙|9,14',
      '716|哲尔尼亚斯|Xerneas|zheerniyasi|zenys|哲尔尼亚斯|17',
      '717|伊裴尔塔尔|Yveltal|yipeiertaer|ypete|伊裴尔塔尔|15,9',
      '718|基格尔德|Zygarde|jigeerde|jged|基格尔德|14,8|基格尔德（完全体形态）|14,8|基格尔德（10%形态）|14,8|超级基格尔德|14,8',
      '719|蒂安希|Diancie|dianxi|dax|蒂安希|12,17|超级蒂安希|12,17',
      '720|胡帕|Hoopa|hupa|hp|胡帕|10,13|胡帕（解放形态）|10,15',
      '721|波尔凯尼恩|Volcanion|boerkainien|bekne|波尔凯尼恩|1,2',
      '722|木木枭|Rowlet|mumuxiao|mmx|木木枭|3,9',
      '723|投羽枭|Dartrix|touyuxiao|tyx|投羽枭|3,9',
      '724|狙射树枭|Decidueye|jusheshuxiao|jssx|狙射树枭|3,13|狙射树枭（洗翠的样子）|3,6',
      '725|火斑喵|Litten|huobanmiao|hbm|火斑喵|1',
      '726|炎热喵|Torracat|yanremiao|yrm|炎热喵|1',
      '727|炽焰咆哮虎|Incineroar|chiyanpaoxiaohu|cypxh|炽焰咆哮虎|1,15',
      '728|球球海狮|Popplio|qiuqiuhaishi|qqhs|球球海狮|2',
      '729|花漾海狮|Brionne|huayanghaishi|hyhs|花漾海狮|2',
      '730|西狮海壬|Primarina|xishihairen|xshr|西狮海壬|2,17',
      '731|小笃儿|Pikipek|xiaoduer|xde|小笃儿|0,9',
      '732|喇叭啄鸟|Trumbeak|labazhuoniao|lbzn|喇叭啄鸟|0,9',
      '733|铳嘴大鸟|Toucannon|chongzuidaniao|czdn|铳嘴大鸟|0,9',
      '734|猫鼬少|Yungoos|maoyoushao|mys|猫鼬少|0',
      '735|猫鼬探长|Gumshoos|maoyoutanchang|mytc|猫鼬探长|0',
      '736|强颚鸡母虫|Grubbin|qiangejimuchong|qejmc|强颚鸡母虫|11',
      '737|虫电宝|Charjabug|chongdianbao|cdb|虫电宝|11,4',
      '738|锹农炮虫|Vikavolt|qiaonongpaochong|qnpc|锹农炮虫|11,4',
      '739|好胜蟹|Crabrawler|haoshengxie|hsx|好胜蟹|6',
      '740|好胜毛蟹|Crabominable|haoshengmaoxie|hsmx|好胜毛蟹|6,5|超级好胜毛蟹|6,5',
      '741|花舞鸟|Oricorio|huawuniao|hwn|花舞鸟|1,9|花舞鸟（啦啦队风格）|4,9|花舞鸟（呼啦风格）|10,9|花舞鸟（宅宅风格）|13,9',
      '742|萌虻|Cutiefly|mengmeng|mm|萌虻|11,17',
      '743|蝶结萌虻|Ribombee|diejiemengmeng|djmm|蝶结萌虻|11,17',
      '744|岩狗狗|Rockruff|yangougou|ygg|岩狗狗|12',
      '745|鬃岩狼人|Lycanroc|zongyanlangren|zylr|鬃岩狼人|12|鬃岩狼人（黑夜的样子）|12|鬃岩狼人（黄昏的样子）|12',
      '746|弱丁鱼|Wishiwashi|ruodingyu|rdy|弱丁鱼|2|弱丁鱼（鱼群的样子）|2',
      '747|好坏星|Mareanie|haohuaixing|hhx|好坏星|7,2',
      '748|超坏星|Toxapex|chaohuaixing|chx|超坏星|7,2',
      '749|泥驴仔|Mudbray|nilzai|nlz|泥驴仔|8',
      '750|重泥挽马|Mudsdale|zhongniwanma|znwm|重泥挽马|8',
      '751|滴蛛|Dewpider|dizhu|dz|滴蛛|2,11',
      '752|滴蛛霸|Araquanid|dizhuba|dzb|滴蛛霸|2,11',
      '753|伪螳草|Fomantis|weitangcao|wtc|伪螳草|3',
      '754|兰螳花|Lurantis|lantanghua|lth|兰螳花|3',
      '755|睡睡菇|Morelull|shuishuigu|ssg|睡睡菇|3,17',
      '756|灯罩夜菇|Shiinotic|dengzhaoyegu|dzyg|灯罩夜菇|3,17',
      '757|夜盗火蜥|Salandit|yedaohuoxi|ydhx|夜盗火蜥|7,1',
      '758|焰后蜥|Salazzle|yanhouxi|yhx|焰后蜥|7,1',
      '759|童偶熊|Stufful|tongouxiong|tox|童偶熊|0,6',
      '760|穿着熊|Bewear|chuanzhexiong|czx|穿着熊|0,6',
      '761|甜竹竹|Bounsweet|tianzhuzhu|tzz|甜竹竹|3',
      '762|甜舞妮|Steenee|tianwuni|twn|甜舞妮|3',
      '763|甜冷美后|Tsareena|tianlengmeihou|tlmh|甜冷美后|3',
      '764|花疗环环|Comfey|hualiaohuanhuan|hlhh|花疗环环|17',
      '765|智挥猩|Oranguru|zhihuixing|zhx|智挥猩|0,10',
      '766|投掷猴|Passimian|touzhihou|tzh|投掷猴|6',
      '767|胆小虫|Wimpod|danxiaochong|dxc|胆小虫|11,2',
      '768|具甲武者|Golisopod|jujiawuzhe|jjwz|具甲武者|11,2|超级具甲武者|11,16',
      '769|沙丘娃|Sandygast|shaqiuwa|sqw|沙丘娃|13,8',
      '770|噬沙堡爷|Palossand|shishabaoye|ssby|噬沙堡爷|13,8',
      '771|拳海参|Pyukumuku|quanhaishen|qhs|拳海参|2',
      '772|属性：空|Type: Null|shuxingkong|sxk|属性：空|0',
      '773|银伴战兽|Silvally|yinbanzhanshou|ybzs|银伴战兽|0',
      '774|小陨星|Minior|xiaoyunxing|xyx|小陨星|12,9',
      '775|树枕尾熊|Komala|shuzhenweixiong|szwx|树枕尾熊|0',
      '776|爆焰龟兽|Turtonator|baoyanguishou|bygs|爆焰龟兽|1,14',
      '777|托戈德玛尔|Togedemaru|tuogedemaer|tgdme|托戈德玛尔|4,16',
      '778|谜拟丘|Mimikyu|miniqiu|mnq|谜拟丘|13,17',
      '779|磨牙彩皮鱼|Bruxish|moyacaipiyu|mycpy|磨牙彩皮鱼|2,10',
      '780|老翁龙|Drampa|laowenglong|lwl|老翁龙|0,14|超级老翁龙|0,14',
      '781|破破舵轮|Dhelmise|popoduolun|ppdl|破破舵轮|13,3',
      '782|心鳞宝|Jangmo-o|xinlinbao|xlb|心鳞宝|14',
      '783|鳞甲龙|Hakamo-o|linjialong|ljl|鳞甲龙|14,6',
      '784|杖尾鳞甲龙|Kommo-o|zhangweilinjialong|zwljl|杖尾鳞甲龙|14,6',
      '785|卡璞・鸣鸣|Tapu Koko|kapumingming|kpmm|卡璞・鸣鸣|4,17',
      '786|卡璞・蝶蝶|Tapu Lele|kapudiedie|kpdd|卡璞・蝶蝶|10,17',
      '787|卡璞・哞哞|Tapu Bulu|kapumoumou|kpmm|卡璞・哞哞|3,17',
      '788|卡璞・鳍鳍|Tapu Fini|kapuqiqi|kpqq|卡璞・鳍鳍|2,17',
      '789|科斯莫古|Cosmog|kesimogu|ksmg|科斯莫古|10',
      '790|科斯莫姆|Cosmoem|kesimomu|ksmm|科斯莫姆|10',
      '791|索尔迦雷欧|Solgaleo|suoerjialeiou|sejlo|索尔迦雷欧|10,16',
      '792|露奈雅拉|Lunala|lunaiyala|lnyl|露奈雅拉|10,13',
      '793|虚吾伊德|Nihilego|xuwuyide|xwyd|虚吾伊德|12,7',
      '794|爆肌蚊|Buzzwole|baojiwen|bjw|爆肌蚊|11,6',
      '795|费洛美螂|Pheromosa|feiluomeilang|flml|费洛美螂|11,6',
      '796|电束木|Xurkitree|dianshumu|dsm|电束木|4',
      '797|铁火辉夜|Celesteela|tiehuohuiye|thhy|铁火辉夜|16,9',
      '798|纸御剑|Kartana|zhiyujian|zyj|纸御剑|3,16',
      '799|恶食大王|Guzzlord|eshidawang|esdw|恶食大王|15,14',
      '800|奈克洛兹玛|Necrozma|naikeluozima|nklzm|奈克洛兹玛|10|奈克洛兹玛（黄昏之鬃）|10,16|奈克洛兹玛（拂晓之鬃）|10,13|奈克洛兹玛（究极的样子）|10,14',
      '801|玛机雅娜|Magearna|majiyana|mjyn|玛机雅娜|16,17|超级玛机雅娜|16,17|超级玛机雅娜|16,17',
      '802|玛夏多|Marshadow|maxiaduo|mxd|玛夏多|6,13',
      '803|毒贝比|Poipole|dubeibi|dbb|毒贝比|7',
      '804|四颚针龙|Naganadel|siezhenlong|sezl|四颚针龙|7,14',
      '805|垒磊石|Stakataka|leileishi|lls|垒磊石|12,16',
      '806|砰头小丑|Blacephalon|pengtouxiaochou|ptxc|砰头小丑|1,13',
      '807|捷拉奥拉|Zeraora|jielaaola|jlal|捷拉奥拉|4|超级捷拉奥拉|4',
      '808|美录坦|Meltan|meilutan|mlt|美录坦|16',
      '809|美录梅塔|Melmetal|meilumeita|mlmt|美录梅塔|16|美录梅塔（超极巨化的样子）|16',
      '810|敲音猴|Grookey|qiaoyinhou|qyh|敲音猴|3',
      '811|啪咚猴|Thwackey|padonghou|pdh|啪咚猴|3',
      '812|轰擂金刚猩|Rillaboom|hongleijingangxing|hljgx|轰擂金刚猩|3|轰擂金刚猩（超极巨化的样子）|3',
      '813|炎兔儿|Scorbunny|yantuer|yte|炎兔儿|1',
      '814|腾蹴小将|Raboot|tengcuxiaojiang|tcxj|腾蹴小将|1',
      '815|闪焰王牌|Cinderace|shanyanwangpai|sywp|闪焰王牌|1|闪焰王牌（超极巨化的样子）|1',
      '816|泪眼蜥|Sobble|leiyanxi|lyx|泪眼蜥|2',
      '817|变涩蜥|Drizzile|biansexi|bsx|变涩蜥|2',
      '818|千面避役|Inteleon|qianmianbiyi|qmby|千面避役|2|千面避役（超极巨化的样子）|2',
      '819|贪心栗鼠|Skwovet|tanxinlishu|txls|贪心栗鼠|0',
      '820|藏饱栗鼠|Greedent|cangbaolishu|cbls|藏饱栗鼠|0',
      '821|稚山雀|Rookidee|zhishanque|zsq|稚山雀|9',
      '822|蓝鸦|Corvisquire|lanya|ly|蓝鸦|9',
      '823|钢铠鸦|Corviknight|gangkaiya|gky|钢铠鸦|9,16|钢铠鸦（超极巨化的样子）|9,16',
      '824|索侦虫|Blipbug|suozhenchong|szc|索侦虫|11',
      '825|天罩虫|Dottler|tianzhaochong|tzc|天罩虫|11,10',
      '826|以欧路普|Orbeetle|yioulupu|yolp|以欧路普|11,10|以欧路普（超极巨化的样子）|11,10',
      '827|狡小狐|Nickit|jiaoxiaohu|jxh|狡小狐|15',
      '828|猾大狐|Thievul|huadahu|hdh|猾大狐|15',
      '829|幼棉棉|Gossifleur|youmianmian|ymm|幼棉棉|3',
      '830|白蓬蓬|Eldegoss|baipengpeng|bpp|白蓬蓬|3',
      '831|毛辫羊|Wooloo|maobianyang|mby|毛辫羊|0',
      '832|毛毛角羊|Dubwool|maomaojiaoyang|mmjy|毛毛角羊|0',
      '833|咬咬龟|Chewtle|yaoyaogui|yyg|咬咬龟|2',
      '834|暴噬龟|Drednaw|baoshigui|bsg|暴噬龟|2,12|暴噬龟（超极巨化的样子）|2,12',
      '835|来电汪|Yamper|laidianwang|ldw|来电汪|4',
      '836|逐电犬|Boltund|zhudianquan|zdq|逐电犬|4',
      '837|小炭仔|Rolycoly|xiaotanzai|xtz|小炭仔|12',
      '838|大炭车|Carkol|datanche|dtc|大炭车|12,1',
      '839|巨炭山|Coalossal|jutanshan|jts|巨炭山|12,1|巨炭山（超极巨化的样子）|12,1',
      '840|啃果虫|Applin|kenguochong|kgc|啃果虫|3,14',
      '841|苹裹龙|Flapple|pingguolong|pgl|苹裹龙|3,14|苹裹龙（超极巨化的样子）|3,14',
      '842|丰蜜龙|Appletun|fengmilong|fml|丰蜜龙|3,14|丰蜜龙（超极巨化的样子）|3,14',
      '843|沙包蛇|Silicobra|shabaoshe|sbs|沙包蛇|8',
      '844|沙螺蟒|Sandaconda|shaluomang|slm|沙螺蟒|8|沙螺蟒（超极巨化的样子）|8',
      '845|古月鸟|Cramorant|guyueniao|gyn|古月鸟|9,2',
      '846|刺梭鱼|Arrokuda|cisuoyu|csy|刺梭鱼|2',
      '847|戽斗尖梭|Barraskewda|hudoujiansuo|hdjs|戽斗尖梭|2',
      '848|电音婴|Toxel|dianyinying|dyy|电音婴|4,7',
      '849|颤弦蝾螈|Toxtricity|chanxianrongyuan|cxry|颤弦蝾螈|4,7|颤弦蝾螈（低调的样子）|4,7|颤弦蝾螈（超极巨化的样子）|4,7|颤弦蝾螈（超极巨化的样子）|4,7',
      '850|烧火蚣|Sizzlipede|shaohuogong|shg|烧火蚣|1,11',
      '851|焚焰蚣|Centiskorch|fenyangong|fyg|焚焰蚣|1,11|焚焰蚣（超极巨化的样子）|1,11',
      '852|拳拳蛸|Clobbopus|quanquanxiao|qqs|拳拳蛸|6',
      '853|八爪武师|Grapploct|bazhuawushi|bzws|八爪武师|6',
      '854|来悲茶|Sinistea|laibeicha|lbc|来悲茶|13',
      '855|怖思壶|Polteageist|busihu|bsh|怖思壶|13',
      '856|迷布莉姆|Hatenna|mibulimu|mblm|迷布莉姆|10',
      '857|提布莉姆|Hattrem|tibulimu|tblm|提布莉姆|10',
      '858|布莉姆温|Hatterene|bulimuwen|blmw|布莉姆温|10,17|布莉姆温（超极巨化的样子）|10,17',
      '859|捣蛋小妖|Impidimp|daodanxiaoyao|ddxy|捣蛋小妖|15,17',
      '860|诈唬魔|Morgrem|zhahumo|zhm|诈唬魔|15,17',
      '861|长毛巨魔|Grimmsnarl|changmaojumo|cmjm|长毛巨魔|15,17|长毛巨魔（超极巨化的样子）|15,17',
      '862|堵拦熊|Obstagoon|dulanxiong|dlx|堵拦熊|15,0',
      '863|喵头目|Perrserker|miaotoumu|mtm|喵头目|16',
      '864|魔灵珊瑚|Cursola|molingshanhu|mlsh|魔灵珊瑚|13',
      '865|葱游兵|Sirfetch’d|congyoubing|cyb|葱游兵|6',
      '866|踏冰人偶|Mr. Rime|tabingrenou|tbro|踏冰人偶|5,10',
      '867|迭失板|Runerigus|dieshiban|dsb|迭失板|8,13',
      '868|小仙奶|Milcery|xiaoxiannai|xxn|小仙奶|17',
      '869|霜奶仙|Alcremie|shuangnaixian|snx|霜奶仙|17|霜奶仙（超极巨化的样子）|17',
      '870|列阵兵|Falinks|liezhenbing|lzb|列阵兵|6|超级列阵兵|6',
      '871|啪嚓海胆|Pincurchin|pachahaidan|pchd|啪嚓海胆|4',
      '872|雪吞虫|Snom|xuetunchong|xtc|雪吞虫|5,11',
      '873|雪绒蛾|Frosmoth|xueronge|xre|雪绒蛾|5,11',
      '874|巨石丁|Stonjourner|jushiding|jsd|巨石丁|12',
      '875|冰砌鹅|Eiscue|bingqie|bqe|冰砌鹅|5|冰砌鹅（解冻的样子）|5',
      '876|爱管侍|Indeedee|aiguanshi|ags|爱管侍|10,0|爱管侍（雌性的样子）|10,0',
      '877|莫鲁贝可|Morpeko|molubeike|mlbk|莫鲁贝可|4,15|莫鲁贝可（空腹的样子）|4,15',
      '878|铜象|Cufant|tongxiang|tx|铜象|16',
      '879|大王铜象|Copperajah|dawangtongxiang|dwtx|大王铜象|16|大王铜象（超极巨化的样子）|16',
      '880|雷鸟龙|Dracozolt|leiniaolong|lnl|雷鸟龙|4,14',
      '881|雷鸟海兽|Arctozolt|leiniaohaishou|lnhs|雷鸟海兽|4,5',
      '882|鳃鱼龙|Dracovish|saiyulong|syl|鳃鱼龙|2,14',
      '883|鳃鱼海兽|Arctovish|saiyuhaishou|syhs|鳃鱼海兽|2,5',
      '884|铝钢龙|Duraludon|lvganglong|lgl|铝钢龙|16,14|铝钢龙（超极巨化的样子）|16,14',
      '885|多龙梅西亚|Dreepy|duolongmeixiya|dlmxy|多龙梅西亚|14,13',
      '886|多龙奇|Drakloak|duolongqi|dlq|多龙奇|14,13',
      '887|多龙巴鲁托|Dragapult|duolongbalutuo|dlblt|多龙巴鲁托|14,13',
      '888|苍响|Zacian|cangxiang|cx|苍响|17|苍响（剑之王）|17,16',
      '889|藏玛然特|Zamazenta|cangmarante|cmrt|藏玛然特|6|藏玛然特（盾之王）|6,16',
      '890|无极汰那|Eternatus|wujitaina|wjtn|无极汰那|7,14|无极汰那（无极巨化的样子）|7,14',
      '891|熊徒弟|Kubfu|xiongtudi|xtd|熊徒弟|6',
      '892|武道熊师|Urshifu|wudaoxiongshi|wdxs|武道熊师|6,15|武道熊师（连击）|6,2|武道熊师（超极巨化的样子）|6,15|武道熊师（超极巨化的样子）|6,2',
      '893|萨戮德|Zarude|salude|sld|萨戮德|15,3',
      '894|雷吉艾勒奇|Regieleki|leijiaileqi|ljalq|雷吉艾勒奇|4',
      '895|雷吉铎拉戈|Regidrago|leijiduolage|ljdlg|雷吉铎拉戈|14',
      '896|雪暴马|Glastrier|xuebaoma|xbm|雪暴马|5',
      '897|灵幽马|Spectrier|lingyouma|lym|灵幽马|13',
      '898|蕾冠王|Calyrex|leiguanwang|lgw|蕾冠王|10,3|蕾冠王（骑雪暴马的样子）|10,5|蕾冠王（骑黑马王的样子）|10,13',
      '899|诡角鹿|Wyrdeer|guijiaolu|gjl|诡角鹿|0,10',
      '900|劈斧螳螂|Kleavor|pifutanglang|pftl|劈斧螳螂|11,12',
      '901|月月熊|Ursaluna|yueyuexiong|yyx|月月熊|8,0|月月熊（血月的样子）|8,0',
      '902|幽尾玄鱼|Basculegion|youweixuanyu|ywxy|幽尾玄鱼|2,13|幽尾玄鱼（雌性的样子）|2,13',
      '903|大狃拉|Sneasler|daniula|dnl|大狃拉|6,7',
      '904|万针鱼|Overqwil|wanzhenyu|wzy|万针鱼|15,7',
      '905|眷恋云|Enamorus|juanlianyun|jly|眷恋云|17,9|眷恋云（灵兽形态）|17,9',
      '906|新叶喵|Sprigatito|xinyemiao|xym|新叶喵|3',
      '907|蒂蕾喵|Floragato|dileimiao|dlm|蒂蕾喵|3',
      '908|魔幻假面喵|Meowscarada|mohuanjiamianmiao|mhjmm|魔幻假面喵|3,15',
      '909|呆火鳄|Fuecoco|daihuoe|dhe|呆火鳄|1',
      '910|炙烫鳄|Crocalor|zhitange|zte|炙烫鳄|1',
      '911|骨纹巨声鳄|Skeledirge|guwenjushenge|gwjse|骨纹巨声鳄|1,13',
      '912|润水鸭|Quaxly|runshuiya|rsy|润水鸭|2',
      '913|涌跃鸭|Quaxwell|yongyueya|yyy|涌跃鸭|2',
      '914|狂欢浪舞鸭|Quaquaval|kuanghuanlangwuya|khlwy|狂欢浪舞鸭|2,6',
      '915|爱吃豚|Lechonk|aichitun|act|爱吃豚|0',
      '916|飘香豚|Oinkologne|piaoxiangtun|pxt|飘香豚|0|飘香豚（雌性的样子）|0',
      '917|团珠蛛|Tarountula|tuanzhuzhu|tzz|团珠蛛|11',
      '918|操陷蛛|Spidops|caoxianzhu|cxz|操陷蛛|11',
      '919|豆蟋蟀|Nymble|douxishuai|dxs|豆蟋蟀|11',
      '920|烈腿蝗|Lokix|lietuihuang|lth|烈腿蝗|11,15',
      '921|布拨|Pawmi|bubo|bb|布拨|4',
      '922|布土拨|Pawmo|butubo|btb|布土拨|4,6',
      '923|巴布土拨|Pawmot|babutubo|bbtb|巴布土拨|4,6',
      '924|一对鼠|Tandemaus|yiduishu|yds|一对鼠|0',
      '925|一家鼠|Maushold|yijiashu|yjs|一家鼠|0|一家鼠（三口之家）|0',
      '926|狗仔包|Fidough|gouzaibao|gzb|狗仔包|17',
      '927|麻花犬|Dachsbun|mahuaquan|mhq|麻花犬|17',
      '928|迷你芙|Smoliv|minifu|mnf|迷你芙|3,0',
      '929|奥利纽|Dolliv|aoliniu|aln|奥利纽|3,0',
      '930|奥利瓦|Arboliva|aoliwa|alw|奥利瓦|3,0',
      '931|怒鹦哥|Squawkabilly|nuyingge|nyg|怒鹦哥|0,9|怒鹦哥（蓝色的羽毛）|0,9|怒鹦哥（黄色的羽毛）|0,9|怒鹦哥（白色的羽毛）|0,9',
      '932|盐石宝|Nacli|yanshibao|ysb|盐石宝|12',
      '933|盐石垒|Naclstack|yanshilei|ysl|盐石垒|12',
      '934|盐石巨灵|Garganacl|yanshijuling|ysjl|盐石巨灵|12',
      '935|炭小侍|Charcadet|tanxiaoshi|txs|炭小侍|1',
      '936|红莲铠骑|Armarouge|hongliankaiqi|hlkq|红莲铠骑|1,10',
      '937|苍炎刃鬼|Ceruledge|cangyanrengui|cyrg|苍炎刃鬼|1,13',
      '938|光蚪仔|Tadbulb|guangdouzai|gdz|光蚪仔|4',
      '939|电肚蛙|Bellibolt|dianduwa|ddw|电肚蛙|4',
      '940|电海燕|Wattrel|dianhaiyan|dhy|电海燕|4,9',
      '941|大电海燕|Kilowattrel|dadianhaiyan|ddhy|大电海燕|4,9',
      '942|偶叫獒|Maschiff|oujiaoao|oja|偶叫獒|15',
      '943|獒教父|Mabosstiff|aojiaofu|ajf|獒教父|15',
      '944|滋汁鼹|Shroodle|zizhiyan|zzy|滋汁鼹|7,0',
      '945|涂标客|Grafaiai|tubiaoke|tbk|涂标客|7,0',
      '946|纳噬草|Bramblin|nashicao|nsc|纳噬草|3,13',
      '947|怖纳噬草|Brambleghast|bunashicao|bnsc|怖纳噬草|3,13',
      '948|原野水母|Toedscool|yuanyeshuimu|yysm|原野水母|8,3',
      '949|陆地水母|Toedscruel|ludishuimu|ldsm|陆地水母|8,3',
      '950|毛崖蟹|Klawf|maoyaxie|myx|毛崖蟹|12',
      '951|热辣娃|Capsakid|relawa|rlw|热辣娃|3',
      '952|狠辣椒|Scovillain|henlajiao|hlj|狠辣椒|3,1|超级狠辣椒|3,1',
      '953|虫滚泥|Rellor|chonggunni|cgn|虫滚泥|11',
      '954|虫甲圣|Rabsca|chongjiasheng|cjs|虫甲圣|11,10',
      '955|飘飘雏|Flittle|piaopiaochu|ppc|飘飘雏|10',
      '956|超能艳鸵|Espathra|chaonengyantuo|cnyt|超能艳鸵|10',
      '957|小锻匠|Tinkatink|xiaoduanjiang|xdj|小锻匠|17,16',
      '958|巧锻匠|Tinkatuff|qiaoduanjiang|qdj|巧锻匠|17,16',
      '959|巨锻匠|Tinkaton|juduanjiang|jdj|巨锻匠|17,16',
      '960|海地鼠|Wiglett|haidishu|hds|海地鼠|2',
      '961|三海地鼠|Wugtrio|sanhaidishu|shds|三海地鼠|2',
      '962|下石鸟|Bombirdier|xiashiniao|xsn|下石鸟|9,15',
      '963|波普海豚|Finizen|bopuhaitun|bpht|波普海豚|2',
      '964|海豚侠|Palafin|haitunxia|htx|海豚侠|2|海豚侠（英雄的样子）|2',
      '965|噗隆隆|Varoom|pulonglong|pll|噗隆隆|16,7',
      '966|普隆隆姆|Revavroom|pulonglongmu|pllm|普隆隆姆|16,7',
      '967|摩托蜥|Cyclizar|motuoxi|mtx|摩托蜥|14,0',
      '968|拖拖蚓|Orthworm|tuotuoyin|tty|拖拖蚓|16',
      '969|晶光芽|Glimmet|jingguangya|jgy|晶光芽|12,7',
      '970|晶光花|Glimmora|jingguanghua|jgh|晶光花|12,7|超级晶光花|12,7',
      '971|墓仔狗|Greavard|muzaigou|mzg|墓仔狗|13',
      '972|墓扬犬|Houndstone|muyangquan|myq|墓扬犬|13',
      '973|缠红鹤|Flamigo|chanhonghe|chh|缠红鹤|9,6',
      '974|走鲸|Cetoddle|zoujing|zj|走鲸|5',
      '975|浩大鲸|Cetitan|haodajing|hdj|浩大鲸|5',
      '976|轻身鳕|Veluza|qingshenxue|qsx|轻身鳕|2,10',
      '977|吃吼霸|Dondozo|chihouba|chb|吃吼霸|2',
      '978|米立龙|Tatsugiri|mililong|mll|米立龙|14,2|米立龙（下垂的样子）|14,2|米立龙（伸展的样子）|14,2|超级米立龙|14,2|超级米立龙|14,2|超级米立龙|14,2',
      '979|弃世猴|Annihilape|qishihou|qsh|弃世猴|6,13',
      '980|土王|Clodsire|tuwang|tw|土王|7,8',
      '981|奇麒麟|Farigiraf|qiqilin|qql|奇麒麟|0,10',
      '982|土龙节节|Dudunsparce|tulongjiejie|tljj|土龙节节|0|土龙节节（三节的样子）|0',
      '983|仆刀将军|Kingambit|pudaojiangjun|pdjj|仆刀将军|15,16',
      '984|雄伟牙|Great Tusk|xiongweiya|xwy|雄伟牙|8,6',
      '985|吼叫尾|Scream Tail|houjiaowei|hjw|吼叫尾|17,10',
      '986|猛恶菇|Brute Bonnet|mengegu|meg|猛恶菇|3,15',
      '987|振翼发|Flutter Mane|zhenyifa|zyf|振翼发|13,17',
      '988|爬地翅|Slither Wing|padichi|pdc|爬地翅|11,6',
      '989|沙铁皮|Sandy Shocks|shatiepi|stp|沙铁皮|4,8',
      '990|铁辙迹|Iron Treads|tiezheji|tzj|铁辙迹|8,16',
      '991|铁包袱|Iron Bundle|tiebaofu|tbf|铁包袱|5,2',
      '992|铁臂膀|Iron Hands|tiebibang|tbb|铁臂膀|6,4',
      '993|铁脖颈|Iron Jugulis|tiebogeng|tbg|铁脖颈|15,9',
      '994|铁毒蛾|Iron Moth|tiedue|tde|铁毒蛾|1,7',
      '995|铁荆棘|Iron Thorns|tiejingji|tjj|铁荆棘|12,4',
      '996|凉脊龙|Frigibax|liangjilong|ljl|凉脊龙|14,5',
      '997|冻脊龙|Arctibax|dongjilong|djl|冻脊龙|14,5',
      '998|戟脊龙|Baxcalibur|jijilong|jjl|戟脊龙|14,5|超级戟脊龙|14,5',
      '999|索财灵|Gimmighoul|suocailing|scl|索财灵|13|索财灵（漫游的样子）|13',
      '1000|赛富豪|Gholdengo|saifuhao|sfh|赛富豪|16,13',
      '1001|古简蜗|Wo-Chien|gujianwo|gjw|古简蜗|15,3',
      '1002|古剑豹|Chien-Pao|gujianbao|gjb|古剑豹|15,5',
      '1003|古鼎鹿|Ting-Lu|gudinglu|gdl|古鼎鹿|15,8',
      '1004|古玉鱼|Chi-Yu|guyuyu|gyy|古玉鱼|15,1',
      '1005|轰鸣月|Roaring Moon|hongmingyue|hmy|轰鸣月|14,15',
      '1006|铁武者|Iron Valiant|tiewuzhe|twz|铁武者|17,6',
      '1007|故勒顿|Koraidon|guledun|gld|故勒顿|6,14',
      '1008|密勒顿|Miraidon|miledun|mld|密勒顿|4,14',
      '1009|波荡水|Walking Wake|bodangshui|bds|波荡水|2,14',
      '1010|铁斑叶|Iron Leaves|tiebanye|tby|铁斑叶|3,10',
      '1011|裹蜜虫|Dipplin|guomichong|gmc|裹蜜虫|3,14',
      '1012|斯魔茶|Poltchageist|simocha|smc|斯魔茶|3,13',
      '1013|来悲粗茶|Sinistcha|laibeicucha|lbcc|来悲粗茶|3,13',
      '1014|够赞狗|Okidogi|gouzangou|gzg|够赞狗|7,6',
      '1015|愿增猿|Munkidori|yuanzengyuan|yzy|愿增猿|7,10',
      '1016|吉雉鸡|Fezandipiti|jizhiji|jzj|吉雉鸡|7,17',
      '1017|厄诡椪|Ogerpon|eguipeng|egp|厄诡椪|3|厄诡椪（碧水面具）|3,2|厄诡椪（火炉面具）|3,1|厄诡椪（础岩面具）|3,12',
      '1018|铝钢桥龙|Archaludon|lvgangqiaolong|lgql|铝钢桥龙|16,14',
      '1019|蜜集大蛇|Hydrapple|mijidashe|mjds|蜜集大蛇|3,14',
      '1020|破空焰|Gouging Fire|pokongyan|pky|破空焰|1,14',
      '1021|猛雷鼓|Raging Bolt|mengleigu|mlg|猛雷鼓|4,14',
      '1022|铁磐岩|Iron Boulder|tiepanyan|tpy|铁磐岩|12,10',
      '1023|铁头壳|Iron Crown|tietouke|ttk|铁头壳|16,10',
      '1024|太乐巴戈斯|Terapagos|tailebagesi|tlbgs|太乐巴戈斯|0|太乐巴戈斯（太晶的样子）|0|太乐巴戈斯（星晶的样子）|0',
      '1025|桃歹郎|Pecharunt|taodailang|tdl|桃歹郎|7,13'
    ];

    // 进化链：540 条树 [编号, 条件中文, [子…]]（生成器内联，脚本重建）
    var POKE_CHAINS = [[1,"",[[2,"升级·Lv.16",[[3,"升级·Lv.32",[]]]]]],[4,"",[[5,"升级·Lv.16",[[6,"升级·Lv.36",[]]]]]],[7,"",[[8,"升级·Lv.16",[[9,"升级·Lv.36",[]]]]]],[10,"",[[11,"升级·Lv.7",[[12,"升级·Lv.10",[]]]]]],[13,"",[[14,"升级·Lv.7",[[15,"升级·Lv.10",[]]]]]],[16,"",[[17,"升级·Lv.18",[[18,"升级·Lv.36",[]]]]]],[19,"",[[20,"升级·Lv.20",[]]]],[21,"",[[22,"升级·Lv.20",[]]]],[23,"",[[24,"升级·Lv.22",[]]]],[172,"",[[25,"升级·亲密度220",[[26,"使用·雷之石",[]]]]]],[27,"",[[28,"升级·Lv.22",[]]]],[29,"",[[30,"升级·Lv.16",[[31,"使用·月之石",[]]]]]],[32,"",[[33,"升级·Lv.16",[[34,"使用·月之石",[]]]]]],[173,"",[[35,"升级·亲密度160",[[36,"使用·月之石",[]]]]]],[37,"",[[38,"使用·火之石",[]]]],[174,"",[[39,"升级·亲密度160",[[40,"使用·月之石",[]]]]]],[41,"",[[42,"升级·Lv.22",[[169,"升级·亲密度160",[]]]]]],[43,"",[[44,"升级·Lv.21",[[45,"使用·叶之石",[]],[182,"使用·日之石",[]]]]]],[46,"",[[47,"升级·Lv.24",[]]]],[48,"",[[49,"升级·Lv.31",[]]]],[50,"",[[51,"升级·Lv.26",[]]]],[52,"",[[53,"升级·Lv.28",[]],[863,"升级·Lv.28",[]]]],[54,"",[[55,"升级·Lv.33",[]]]],[56,"",[[57,"升级·Lv.28",[[979,"使用招式",[]]]]]],[58,"",[[59,"使用·火之石",[]]]],[60,"",[[61,"升级·Lv.25",[[62,"使用·水之石",[]],[186,"通信交换·携带王者之证",[]]]]]],[63,"",[[64,"升级·Lv.16",[[65,"通信交换",[]]]]]],[66,"",[[67,"升级·Lv.28",[[68,"通信交换",[]]]]]],[69,"",[[70,"升级·Lv.21",[[71,"使用·叶之石",[]]]]]],[72,"",[[73,"升级·Lv.30",[]]]],[74,"",[[75,"升级·Lv.25",[[76,"通信交换",[]]]]]],[77,"",[[78,"升级·Lv.40",[]]]],[79,"",[[80,"升级·Lv.37",[]],[199,"通信交换·携带王者之证",[]]]],[81,"",[[82,"升级·Lv.30",[[462,"升级·在天冠山",[]]]]]],[83,"",[[865,"三次会心",[]]]],[84,"",[[85,"升级·Lv.31",[]]]],[86,"",[[87,"升级·Lv.34",[]]]],[88,"",[[89,"升级·Lv.38",[]]]],[90,"",[[91,"使用·水之石",[]]]],[92,"",[[93,"升级·Lv.25",[[94,"通信交换",[]]]]]],[95,"",[[208,"通信交换·携带金属膜",[]]]],[96,"",[[97,"升级·Lv.26",[]]]],[98,"",[[99,"升级·Lv.28",[]]]],[100,"",[[101,"升级·Lv.30",[]]]],[102,"",[[103,"使用·叶之石",[]]]],[104,"",[[105,"升级·Lv.28",[]]]],[236,"",[[106,"升级·Lv.20",[]],[107,"升级·Lv.20",[]],[237,"升级·Lv.20",[]]]],[108,"",[[463,"升级·已知招式滚动",[]]]],[109,"",[[110,"升级·Lv.35",[]]]],[111,"",[[112,"升级·Lv.42",[[464,"通信交换·携带护具",[]]]]]],[440,"",[[113,"升级·携带圆形石头·白天",[[242,"升级·亲密度160",[]]]]]],[114,"",[[465,"升级·已知招式原始之力",[]]]],[115,"",[]],[116,"",[[117,"升级·Lv.32",[[230,"通信交换·携带龙之鳞片",[]]]]]],[118,"",[[119,"升级·Lv.33",[]]]],[120,"",[[121,"使用·水之石",[]]]],[439,"",[[122,"升级·已知招式模仿",[[866,"升级·Lv.42",[]]]]]],[123,"",[[212,"通信交换·携带金属膜",[]],[900,"使用·黑奇石",[]]]],[238,"",[[124,"升级·Lv.30",[]]]],[239,"",[[125,"升级·Lv.30",[[466,"通信交换·携带电力增强器",[]]]]]],[240,"",[[126,"升级·Lv.30",[[467,"通信交换·携带熔岩增强器",[]]]]]],[127,"",[]],[128,"",[]],[129,"",[[130,"升级·Lv.20",[]]]],[131,"",[]],[132,"",[]],[133,"",[[134,"使用·水之石",[]],[135,"使用·雷之石",[]],[136,"使用·火之石",[]],[196,"升级·亲密度160·白天",[]],[197,"升级·亲密度160·夜晚",[]],[470,"升级·在百代森林",[]],[471,"升级·在217号道路",[]],[700,"升级·招式属性妖精·亲密程度2",[]]]],[137,"",[[233,"通信交换·携带升级数据",[[474,"通信交换·携带可疑补丁",[]]]]]],[138,"",[[139,"升级·Lv.40",[]]]],[140,"",[[141,"升级·Lv.40",[]]]],[142,"",[]],[446,"",[[143,"升级·亲密度160",[]]]],[144,"",[]],[145,"",[]],[146,"",[]],[147,"",[[148,"升级·Lv.30",[[149,"升级·Lv.55",[]]]]]],[150,"",[]],[151,"",[]],[152,"",[[153,"升级·Lv.16",[[154,"升级·Lv.32",[]]]]]],[155,"",[[156,"升级·Lv.14",[[157,"升级·Lv.36",[]]]]]],[158,"",[[159,"升级·Lv.18",[[160,"升级·Lv.30",[]]]]]],[161,"",[[162,"升级·Lv.15",[]]]],[163,"",[[164,"升级·Lv.20",[]]]],[165,"",[[166,"升级·Lv.18",[]]]],[167,"",[[168,"升级·Lv.22",[]]]],[170,"",[[171,"升级·Lv.27",[]]]],[175,"",[[176,"升级·亲密度160",[[468,"使用·光之石",[]]]]]],[177,"",[[178,"升级·Lv.25",[]]]],[179,"",[[180,"升级·Lv.15",[[181,"升级·Lv.30",[]]]]]],[298,"",[[183,"升级·亲密度160",[[184,"升级·Lv.18",[]]]]]],[438,"",[[185,"升级·已知招式模仿",[]]]],[187,"",[[188,"升级·Lv.18",[[189,"升级·Lv.27",[]]]]]],[190,"",[[424,"升级·已知招式二连击",[]]]],[191,"",[[192,"使用·日之石",[]]]],[193,"",[[469,"升级·已知招式原始之力",[]]]],[194,"",[[195,"升级·Lv.20",[]],[980,"升级·Lv.20",[]]]],[198,"",[[430,"使用·暗之石",[]]]],[200,"",[[429,"使用·暗之石",[]]]],[201,"",[]],[360,"",[[202,"升级·Lv.15",[]]]],[203,"",[[981,"升级·已知招式双光束",[]]]],[204,"",[[205,"升级·Lv.31",[]]]],[206,"",[[982,"升级·已知招式强力钻",[]]]],[207,"",[[472,"升级·携带锐利之牙·夜晚",[]]]],[209,"",[[210,"升级·Lv.23",[]]]],[211,"",[[904,"刚强招式",[]]]],[213,"",[]],[214,"",[]],[215,"",[[461,"升级·携带锐利之爪·夜晚",[]],[903,"使用·锐利之爪·白天",[]]]],[216,"",[[217,"升级·Lv.30",[[901,"使用·泥炭块·满月",[]]]]]],[218,"",[[219,"升级·Lv.38",[]]]],[220,"",[[221,"升级·Lv.33",[[473,"升级·已知招式原始之力",[]]]]]],[222,"",[[864,"升级·Lv.38",[]]]],[223,"",[[224,"升级·Lv.25",[]]]],[225,"",[]],[458,"",[[226,"升级",[]]]],[227,"",[]],[228,"",[[229,"升级·Lv.24",[]]]],[231,"",[[232,"升级·Lv.25",[]]]],[234,"",[[899,"刚疾招式",[]]]],[235,"",[]],[241,"",[]],[243,"",[]],[244,"",[]],[245,"",[]],[246,"",[[247,"升级·Lv.30",[[248,"升级·Lv.55",[]]]]]],[249,"",[]],[250,"",[]],[251,"",[]],[252,"",[[253,"升级·Lv.16",[[254,"升级·Lv.36",[]]]]]],[255,"",[[256,"升级·Lv.16",[[257,"升级·Lv.36",[]]]]]],[258,"",[[259,"升级·Lv.16",[[260,"升级·Lv.36",[]]]]]],[261,"",[[262,"升级·Lv.18",[]]]],[263,"",[[264,"升级·Lv.20",[[862,"升级·Lv.35·夜晚",[]]]]]],[265,"",[[266,"升级·Lv.7",[[267,"升级·Lv.10",[]]]],[268,"升级·Lv.7",[[269,"升级·Lv.10",[]]]]]],[270,"",[[271,"升级·Lv.14",[[272,"使用·水之石",[]]]]]],[273,"",[[274,"升级·Lv.14",[[275,"使用·叶之石",[]]]]]],[276,"",[[277,"升级·Lv.22",[]]]],[278,"",[[279,"升级·Lv.25",[]]]],[280,"",[[281,"升级·Lv.20",[[282,"升级·Lv.30",[]],[475,"使用·觉醒石",[]]]]]],[283,"",[[284,"升级·Lv.22",[]]]],[285,"",[[286,"升级·Lv.23",[]]]],[287,"",[[288,"升级·Lv.18",[[289,"升级·Lv.36",[]]]]]],[290,"",[[291,"升级·Lv.20",[]],[292,"脱壳",[]]]],[293,"",[[294,"升级·Lv.20",[[295,"升级·Lv.40",[]]]]]],[296,"",[[297,"升级·Lv.24",[]]]],[299,"",[[476,"升级·在天冠山",[]]]],[300,"",[[301,"使用·月之石",[]]]],[302,"",[]],[303,"",[]],[304,"",[[305,"升级·Lv.32",[[306,"升级·Lv.42",[]]]]]],[307,"",[[308,"升级·Lv.37",[]]]],[309,"",[[310,"升级·Lv.26",[]]]],[311,"",[]],[312,"",[]],[313,"",[]],[314,"",[]],[406,"",[[315,"升级·亲密度160·白天",[[407,"使用·光之石",[]]]]]],[316,"",[[317,"升级·Lv.26",[]]]],[318,"",[[319,"升级·Lv.30",[]]]],[320,"",[[321,"升级·Lv.40",[]]]],[322,"",[[323,"升级·Lv.33",[]]]],[324,"",[]],[325,"",[[326,"升级·Lv.32",[]]]],[327,"",[]],[328,"",[[329,"升级·Lv.35",[[330,"升级·Lv.45",[]]]]]],[331,"",[[332,"升级·Lv.32",[]]]],[333,"",[[334,"升级·Lv.35",[]]]],[335,"",[]],[336,"",[]],[337,"",[]],[338,"",[]],[339,"",[[340,"升级·Lv.30",[]]]],[341,"",[[342,"升级·Lv.30",[]]]],[343,"",[[344,"升级·Lv.36",[]]]],[345,"",[[346,"升级·Lv.40",[]]]],[347,"",[[348,"升级·Lv.40",[]]]],[349,"",[[350,"升级",[]]]],[351,"",[]],[352,"",[]],[353,"",[[354,"升级·Lv.37",[]]]],[355,"",[[356,"升级·Lv.37",[[477,"通信交换·携带灵异手帕",[]]]]]],[357,"",[]],[433,"",[[358,"升级·亲密度220·夜晚",[]]]],[359,"",[]],[361,"",[[362,"升级·Lv.42",[]],[478,"使用·觉醒石",[]]]],[363,"",[[364,"升级·Lv.32",[[365,"升级·Lv.44",[]]]]]],[366,"",[[367,"通信交换·携带深海之牙",[]],[368,"通信交换·携带深海鳞片",[]]]],[369,"",[]],[370,"",[]],[371,"",[[372,"升级·Lv.30",[[373,"升级·Lv.50",[]]]]]],[374,"",[[375,"升级·Lv.20",[[376,"升级·Lv.45",[]]]]]],[377,"",[]],[378,"",[]],[379,"",[]],[380,"",[]],[381,"",[]],[382,"",[]],[383,"",[]],[384,"",[]],[385,"",[]],[386,"",[]],[387,"",[[388,"升级·Lv.18",[[389,"升级·Lv.32",[]]]]]],[390,"",[[391,"升级·Lv.14",[[392,"升级·Lv.36",[]]]]]],[393,"",[[394,"升级·Lv.16",[[395,"升级·Lv.36",[]]]]]],[396,"",[[397,"升级·Lv.14",[[398,"升级·Lv.34",[]]]]]],[399,"",[[400,"升级·Lv.15",[]]]],[401,"",[[402,"升级·Lv.10",[]]]],[403,"",[[404,"升级·Lv.15",[[405,"升级·Lv.30",[]]]]]],[408,"",[[409,"升级·Lv.30",[]]]],[410,"",[[411,"升级·Lv.30",[]]]],[412,"",[[413,"升级·Lv.20",[]],[414,"升级·Lv.20",[]]]],[415,"",[[416,"升级·Lv.21",[]]]],[417,"",[]],[418,"",[[419,"升级·Lv.26",[]]]],[420,"",[[421,"升级·Lv.25",[]]]],[422,"",[[423,"升级·Lv.30",[]]]],[425,"",[[426,"升级·Lv.28",[]]]],[427,"",[[428,"升级·亲密度160",[]]]],[431,"",[[432,"升级·Lv.38",[]]]],[434,"",[[435,"升级·Lv.34",[]]]],[436,"",[[437,"升级·Lv.33",[]]]],[441,"",[]],[442,"",[]],[443,"",[[444,"升级·Lv.24",[[445,"升级·Lv.48",[]]]]]],[447,"",[[448,"升级·亲密度160·白天",[]]]],[449,"",[[450,"升级·Lv.34",[]]]],[451,"",[[452,"升级·Lv.40",[]]]],[453,"",[[454,"升级·Lv.37",[]]]],[455,"",[]],[456,"",[[457,"升级·Lv.31",[]]]],[459,"",[[460,"升级·Lv.40",[]]]],[479,"",[]],[480,"",[]],[481,"",[]],[482,"",[]],[483,"",[]],[484,"",[]],[485,"",[]],[486,"",[]],[487,"",[]],[488,"",[]],[489,"",[[490,"",[]]]],[491,"",[]],[492,"",[]],[493,"",[]],[494,"",[]],[495,"",[[496,"升级·Lv.17",[[497,"升级·Lv.36",[]]]]]],[498,"",[[499,"升级·Lv.17",[[500,"升级·Lv.36",[]]]]]],[501,"",[[502,"升级·Lv.17",[[503,"升级·Lv.36",[]]]]]],[504,"",[[505,"升级·Lv.20",[]]]],[506,"",[[507,"升级·Lv.16",[[508,"升级·Lv.32",[]]]]]],[509,"",[[510,"升级·Lv.20",[]]]],[511,"",[[512,"使用·叶之石",[]]]],[513,"",[[514,"使用·火之石",[]]]],[515,"",[[516,"使用·水之石",[]]]],[517,"",[[518,"使用·月之石",[]]]],[519,"",[[520,"升级·Lv.21",[[521,"升级·Lv.32",[]]]]]],[522,"",[[523,"升级·Lv.27",[]]]],[524,"",[[525,"升级·Lv.25",[[526,"通信交换",[]]]]]],[527,"",[[528,"升级·亲密度160",[]]]],[529,"",[[530,"升级·Lv.31",[]]]],[531,"",[]],[532,"",[[533,"升级·Lv.25",[[534,"通信交换",[]]]]]],[535,"",[[536,"升级·Lv.25",[[537,"升级·Lv.36",[]]]]]],[538,"",[]],[539,"",[]],[540,"",[[541,"升级·Lv.20",[[542,"升级·亲密度220",[]]]]]],[543,"",[[544,"升级·Lv.22",[[545,"升级·Lv.30",[]]]]]],[546,"",[[547,"使用·日之石",[]]]],[548,"",[[549,"使用·日之石",[]]]],[550,"",[[902,"反伤累积",[]]]],[551,"",[[552,"升级·Lv.29",[[553,"升级·Lv.40",[]]]]]],[554,"",[[555,"升级·Lv.35",[]]]],[556,"",[]],[557,"",[[558,"升级·Lv.34",[]]]],[559,"",[[560,"升级·Lv.39",[]]]],[561,"",[]],[562,"",[[563,"升级·Lv.34",[]],[867,"受到伤害·在尘土盆地",[]]]],[564,"",[[565,"升级·Lv.37",[]]]],[566,"",[[567,"升级·Lv.37",[]]]],[568,"",[[569,"升级·Lv.36",[]]]],[570,"",[[571,"升级·Lv.30",[]]]],[572,"",[[573,"使用·光之石",[]]]],[574,"",[[575,"升级·Lv.32",[[576,"升级·Lv.41",[]]]]]],[577,"",[[578,"升级·Lv.32",[[579,"升级·Lv.41",[]]]]]],[580,"",[[581,"升级·Lv.35",[]]]],[582,"",[[583,"升级·Lv.35",[[584,"升级·Lv.47",[]]]]]],[585,"",[[586,"升级·Lv.34",[]]]],[587,"",[]],[588,"",[[589,"通信交换",[]]]],[590,"",[[591,"升级·Lv.39",[]]]],[592,"",[[593,"升级·Lv.40",[]]]],[594,"",[]],[595,"",[[596,"升级·Lv.36",[]]]],[597,"",[[598,"升级·Lv.40",[]]]],[599,"",[[600,"升级·Lv.38",[[601,"升级·Lv.49",[]]]]]],[602,"",[[603,"升级·Lv.39",[[604,"使用·雷之石",[]]]]]],[605,"",[[606,"升级·Lv.42",[]]]],[607,"",[[608,"升级·Lv.41",[[609,"使用·暗之石",[]]]]]],[610,"",[[611,"升级·Lv.38",[[612,"升级·Lv.48",[]]]]]],[613,"",[[614,"升级·Lv.37",[]]]],[615,"",[]],[616,"",[[617,"通信交换",[]]]],[618,"",[]],[619,"",[[620,"升级·Lv.50",[]]]],[621,"",[]],[622,"",[[623,"升级·Lv.43",[]]]],[624,"",[[625,"升级·Lv.52",[[983,"击败首领劈斧参谋",[]]]]]],[626,"",[]],[627,"",[[628,"升级·Lv.54",[]]]],[629,"",[[630,"升级·Lv.54",[]]]],[631,"",[]],[632,"",[]],[633,"",[[634,"升级·Lv.50",[[635,"升级·Lv.64",[]]]]]],[636,"",[[637,"升级·Lv.59",[]]]],[638,"",[]],[639,"",[]],[640,"",[]],[641,"",[]],[642,"",[]],[643,"",[]],[644,"",[]],[645,"",[]],[646,"",[]],[647,"",[]],[648,"",[]],[649,"",[]],[650,"",[[651,"升级·Lv.16",[[652,"升级·Lv.36",[]]]]]],[653,"",[[654,"升级·Lv.16",[[655,"升级·Lv.36",[]]]]]],[656,"",[[657,"升级·Lv.16",[[658,"升级·Lv.36",[]]]]]],[659,"",[[660,"升级·Lv.20",[]]]],[661,"",[[662,"升级·Lv.17",[[663,"升级·Lv.35",[]]]]]],[664,"",[[665,"升级·Lv.9",[[666,"升级·Lv.12",[]]]]]],[667,"",[[668,"升级·Lv.35",[]]]],[669,"",[[670,"升级·Lv.19",[[671,"使用·光之石",[]]]]]],[672,"",[[673,"升级·Lv.32",[]]]],[674,"",[[675,"升级·Lv.32",[]]]],[676,"",[]],[677,"",[[678,"升级·Lv.25",[]]]],[679,"",[[680,"升级·Lv.35",[[681,"使用·暗之石",[]]]]]],[682,"",[[683,"通信交换·携带芳香袋",[]]]],[684,"",[[685,"通信交换·携带泡沫奶油",[]]]],[686,"",[[687,"升级·Lv.30·倒置主机",[]]]],[688,"",[[689,"升级·Lv.39",[]]]],[690,"",[[691,"升级·Lv.48",[]]]],[692,"",[[693,"升级·Lv.37",[]]]],[694,"",[[695,"使用·日之石",[]]]],[696,"",[[697,"升级·Lv.39·白天",[]]]],[698,"",[[699,"升级·Lv.39·夜晚",[]]]],[701,"",[]],[702,"",[]],[703,"",[]],[704,"",[[705,"升级·Lv.40",[[706,"升级·Lv.50·雨天",[]]]]]],[707,"",[]],[708,"",[[709,"通信交换",[]]]],[710,"",[[711,"通信交换",[]]]],[712,"",[[713,"升级·Lv.37",[]]]],[714,"",[[715,"升级·Lv.48",[]]]],[716,"",[]],[717,"",[]],[718,"",[]],[719,"",[]],[720,"",[]],[721,"",[]],[722,"",[[723,"升级·Lv.17",[[724,"升级·Lv.34",[]]]]]],[725,"",[[726,"升级·Lv.17",[[727,"升级·Lv.34",[]]]]]],[728,"",[[729,"升级·Lv.17",[[730,"升级·Lv.34",[]]]]]],[731,"",[[732,"升级·Lv.14",[[733,"升级·Lv.28",[]]]]]],[734,"",[[735,"升级·Lv.20·白天",[]]]],[736,"",[[737,"升级·Lv.20",[[738,"升级·在波尼大峡谷",[]]]]]],[739,"",[[740,"升级·在拉纳基拉山",[]]]],[741,"",[]],[742,"",[[743,"升级·Lv.25",[]]]],[744,"",[[745,"升级·Lv.25·白天",[]]]],[746,"",[]],[747,"",[[748,"升级·Lv.38",[]]]],[749,"",[[750,"升级·Lv.30",[]]]],[751,"",[[752,"升级·Lv.22",[]]]],[753,"",[[754,"升级·Lv.34·白天",[]]]],[755,"",[[756,"升级·Lv.24",[]]]],[757,"",[[758,"升级·Lv.33",[]]]],[759,"",[[760,"升级·Lv.27",[]]]],[761,"",[[762,"升级·Lv.18",[[763,"升级·已知招式踩踏",[]]]]]],[764,"",[]],[765,"",[]],[766,"",[]],[767,"",[[768,"升级·Lv.30",[]]]],[769,"",[[770,"升级·Lv.42",[]]]],[771,"",[]],[772,"",[[773,"升级·亲密度160",[]]]],[774,"",[]],[775,"",[]],[776,"",[]],[777,"",[]],[778,"",[]],[779,"",[]],[780,"",[]],[781,"",[]],[782,"",[[783,"升级·Lv.35",[[784,"升级·Lv.45",[]]]]]],[785,"",[]],[786,"",[]],[787,"",[]],[788,"",[]],[789,"",[[790,"升级·Lv.43",[[791,"升级·Lv.53",[]],[792,"升级·Lv.53",[]]]]]],[793,"",[]],[794,"",[]],[795,"",[]],[796,"",[]],[797,"",[]],[798,"",[]],[799,"",[]],[800,"",[]],[801,"",[]],[802,"",[]],[803,"",[[804,"升级·已知招式龙之波动",[]]]],[805,"",[]],[806,"",[]],[807,"",[]],[808,"",[[809,"美录坦糖",[]]]],[810,"",[[811,"升级·Lv.16",[[812,"升级·Lv.35",[]]]]]],[813,"",[[814,"升级·Lv.16",[[815,"升级·Lv.35",[]]]]]],[816,"",[[817,"升级·Lv.16",[[818,"升级·Lv.35",[]]]]]],[819,"",[[820,"升级·Lv.24",[]]]],[821,"",[[822,"升级·Lv.18",[[823,"升级·Lv.38",[]]]]]],[824,"",[[825,"升级·Lv.10",[[826,"升级·Lv.30",[]]]]]],[827,"",[[828,"升级·Lv.18",[]]]],[829,"",[[830,"升级·Lv.20",[]]]],[831,"",[[832,"升级·Lv.24",[]]]],[833,"",[[834,"升级·Lv.22",[]]]],[835,"",[[836,"升级·Lv.25",[]]]],[837,"",[[838,"升级·Lv.18",[[839,"升级·Lv.34",[]]]]]],[840,"",[[841,"使用·酸酸苹果",[]],[842,"使用·甜甜苹果",[]],[1011,"使用·蜜蜜苹果",[[1019,"升级·已知招式龙声鼓舞",[]]]]]],[843,"",[[844,"升级·Lv.36",[]]]],[845,"",[]],[846,"",[[847,"升级·Lv.26",[]]]],[848,"",[[849,"升级·Lv.30",[]]]],[850,"",[[851,"升级·Lv.28",[]]]],[852,"",[[853,"升级·已知招式挑衅",[]]]],[854,"",[[855,"使用·破裂的茶壶",[]]]],[856,"",[[857,"升级·Lv.32",[[858,"升级·Lv.42",[]]]]]],[859,"",[[860,"升级·Lv.32",[[861,"升级·Lv.42",[]]]]]],[868,"",[[869,"旋转·携带草莓糖·白天",[]]]],[870,"",[]],[871,"",[]],[872,"",[[873,"升级·亲密度160·夜晚",[]]]],[874,"",[]],[875,"",[]],[876,"",[]],[877,"",[]],[878,"",[[879,"升级·Lv.34",[]]]],[880,"",[]],[881,"",[]],[882,"",[]],[883,"",[]],[884,"",[[1018,"使用·金属合金",[]]]],[885,"",[[886,"升级·Lv.50",[[887,"升级·Lv.60",[]]]]]],[888,"",[]],[889,"",[]],[890,"",[]],[891,"",[[892,"黑暗之塔挑战",[]]]],[893,"",[]],[894,"",[]],[895,"",[]],[896,"",[]],[897,"",[]],[898,"",[]],[905,"",[]],[906,"",[[907,"升级·Lv.16",[[908,"升级·Lv.36",[]]]]]],[909,"",[[910,"升级·Lv.16",[[911,"升级·Lv.36",[]]]]]],[912,"",[[913,"升级·Lv.16",[[914,"升级·Lv.36",[]]]]]],[915,"",[[916,"升级·Lv.18",[]]]],[917,"",[[918,"升级·Lv.15",[]]]],[919,"",[[920,"升级·Lv.24",[]]]],[921,"",[[922,"升级·Lv.18",[[923,"升级",[]]]]]],[924,"",[[925,"战斗中升级·Lv.25",[]]]],[926,"",[[927,"升级·Lv.26",[]]]],[928,"",[[929,"升级·Lv.25",[[930,"升级·Lv.35",[]]]]]],[931,"",[]],[932,"",[[933,"升级·Lv.24",[[934,"升级·Lv.38",[]]]]]],[935,"",[[936,"使用·庆祝之铠",[]],[937,"使用·咒术之铠",[]]]],[938,"",[[939,"使用·雷之石",[]]]],[940,"",[[941,"升级·Lv.25",[]]]],[942,"",[[943,"升级·Lv.30",[]]]],[944,"",[[945,"升级·Lv.28",[]]]],[946,"",[[947,"升级",[]]]],[948,"",[[949,"升级·Lv.30",[]]]],[950,"",[]],[951,"",[[952,"使用·火之石",[]]]],[953,"",[[954,"升级",[]]]],[955,"",[[956,"升级·Lv.35",[]]]],[957,"",[[958,"升级·Lv.24",[[959,"升级·Lv.38",[]]]]]],[960,"",[[961,"升级·Lv.26",[]]]],[962,"",[]],[963,"",[[964,"升级·Lv.38",[]]]],[965,"",[[966,"升级·Lv.40",[]]]],[967,"",[]],[968,"",[]],[969,"",[[970,"升级·Lv.35",[]]]],[971,"",[[972,"升级·Lv.30·夜晚",[]]]],[973,"",[]],[974,"",[[975,"使用·冰之石",[]]]],[976,"",[]],[977,"",[]],[978,"",[]],[984,"",[]],[985,"",[]],[986,"",[]],[987,"",[]],[988,"",[]],[989,"",[]],[990,"",[]],[991,"",[]],[992,"",[]],[993,"",[]],[994,"",[]],[995,"",[]],[996,"",[[997,"升级·Lv.35",[[998,"升级·Lv.54",[]]]]]],[999,"",[[1000,"收集 999 枚硬币",[]]]],[1001,"",[]],[1002,"",[]],[1003,"",[]],[1004,"",[]],[1005,"",[]],[1006,"",[]],[1007,"",[]],[1008,"",[]],[1009,"",[]],[1010,"",[]],[1012,"",[[1013,"使用·凡俗茶碗",[]]]],[1014,"",[]],[1015,"",[]],[1016,"",[]],[1017,"",[]],[1020,"",[]],[1021,"",[]],[1023,"",[]],[1022,"",[]],[1024,"",[]],[1025,"",[]]];

    // 启动时解析为 [{ id, n, en, py, ab, forms: [{ n, t: [属性下标] }] }]
    // 编码格式：编号|种名|英文名|拼音|首字母|形态名|属性下标串|形态名|…
    var POKE_DB = [];
    // 编号 → 图鉴条目（进化链节点点击跳转用）
    var POKE_BY_ID = {};
    for (var pi = 0; pi < POKE_DEX.length; pi++) {
      var psegs = POKE_DEX[pi].split('|');
      var pforms = [];
      for (var fi = 5; fi + 1 < psegs.length; fi += 2) {
        pforms.push({ n: psegs[fi], t: psegs[fi + 1].split(',').map(Number) });
      }
      var pd = { id: +psegs[0], n: psegs[1], en: psegs[2], py: psegs[3], ab: psegs[4], forms: pforms };
      POKE_DB.push(pd);
      POKE_BY_ID[pd.id] = pd;
    }

    // 进化链（生成器内联的 540 条树）：节点 = [编号, 进化条件中文, [子节点…]]
    // 启动时铺一张 编号 → 所在链 的索引表，任一节点都能反查整条链
    var POKE_CHAIN_OF = {};
    function pokeChainIndexAll(ci, nd) {
      POKE_CHAIN_OF[nd[0]] = ci;
      for (var ni = 0; ni < nd[2].length; ni++) pokeChainIndexAll(ci, nd[2][ni]);
    }
    for (var ci = 0; ci < POKE_CHAINS.length; ci++) pokeChainIndexAll(ci, POKE_CHAINS[ci]);

    // 链扁平化：每条 根→叶 路径一行（伊布这类分叉链会拆成多行）
    // 返回 [[{id, cond}…], …]；单链宝可梦就是一行
    function pokeChainPaths(chain) {
      var paths = [];
      (function walk(nd, pre) {
        var cur = pre.concat([{ id: nd[0], cond: nd[1] }]);
        if (!nd[2].length) { paths.push(cur); return; }
        for (var wi = 0; wi < nd[2].length; wi++) walk(nd[2][wi], cur);
      })(chain, []);
      return paths;
    }

    // 搜索：中文包含 / 全拼包含 / 首字母包含 / 英文名包含（大小写不敏感），最多 8 条
    // 纯数字走图鉴编号严格查询：1 / 01 / 001 都指 #1 妙蛙种子
    function pokeSearch(q) {
      q = String(q || '').trim().toLowerCase();
      if (!q) return [];
      if (/^\d{1,4}$/.test(q)) {
        var numHit = POKE_BY_ID[+q];
        return numHit ? [numHit] : [];
      }
      var out = [];
      for (var si = 0; si < POKE_DB.length && out.length < 8; si++) {
        var d = POKE_DB[si];
        if (d.n.toLowerCase().indexOf(q) >= 0 || d.py.indexOf(q) >= 0 ||
            d.ab.indexOf(q) >= 0 || d.en.toLowerCase().indexOf(q) >= 0) out.push(d);
      }
      return out;
    }

    // 防守相性：18 个攻方属性对 types 相乘（双属性倍率相乘），按六档分桶
    // 倍率全是 2 的幂，IEEE754 精确，无浮点误差
    function pokeDefChart(types) {
      var b = { 4: [], 2: [], 1: [], 0.5: [], 0.25: [], 0: [] };
      for (var a = 0; a < POKE_TYPES.length; a++) {
        var m = 1;
        for (var j = 0; j < types.length; j++) m *= POKE_CHART[a][types[j]];
        b[m].push(a);
      }
      return b;
    }

    // 宝可梦属性查询弹窗：查宝可梦 / 手动组合属性 两个 Tab
    function PokeModal(props) {
      var t = props.t;
      var dismiss = useModalDismiss(props.onClose);
      var mask = useMaskClose(dismiss.requestClose);
      var modeS = React.useState(0);
      var mode = modeS[0];
      var setMode = modeS[1];
      var qS = React.useState('');
      var q = qS[0];
      var setQ = qS[1];
      var pickS = React.useState(null);
      var pick = pickS[0];
      var setPick = pickS[1];
      var formS = React.useState(0);
      var form = formS[0];
      var setForm = formS[1];
      // 下拉键盘导航的高亮下标（输入变化时归零）
      var hiS = React.useState(0);
      var hi = hiS[0];
      var setHi = hiS[1];
      var m1S = React.useState(-1);
      var m1 = m1S[0];
      var setM1 = m1S[1];
      var m2S = React.useState(-1);
      var m2 = m2S[0];
      var setM2 = m2S[1];
      // Esc / 退格：清除当前选中的宝可梦。只在已选中时响应——
      // 输入框聚焦时退格是正常删字，胶囊条态下按键才轮到清除
      React.useEffect(function () {
        function onKey(e) {
          if (e.key !== 'Escape' && e.key !== 'Backspace') return;
          if (!pick) return;
          e.preventDefault();
          setPick(null);
          setForm(0);
          setQ('');
        }
        document.addEventListener('keydown', onKey, true);
        return function () {
          document.removeEventListener('keydown', onKey, true);
        };
      }, [pick]);
      // 手动 Tab：点主属性 → 点副属性 → 再点同格取消（点主属性时副属性顶上）
      function pickCell(idx) {
        if (m1 < 0) setM1(idx);
        else if (m2 < 0 && idx !== m1) setM2(idx);
        else if (idx === m1) { setM1(m2); setM2(-1); }
        else if (idx === m2) setM2(-1);
      }
      // 属性徽章：官方配色底、统一白字 + 自绘符号
      function badge(idx) {
        return h('span', {
          className: 'wcd-poke-badge',
          style: { background: POKE_COLOR[idx], color: '#fff' },
        }, [pokeTypeIcon(idx), POKE_TYPES[idx]]);
      }
      // 当前要展示相性的属性组：查询 Tab 取选中形态，手动 Tab 取 m1/m2
      var showTypes = null;
      if (mode === 0 && pick && pick.forms.length) showTypes = pick.forms[Math.min(form, pick.forms.length - 1)].t;
      if (mode === 1 && m1 >= 0) showTypes = m2 >= 0 ? [m1, m2] : [m1];
      var hits = pokeSearch(q);
      var mults = [4, 2, 1, 0.5, 0.25, 0];
      // 伤害越高越绿、越低越红（攻方视角：效果绝佳=好消息）
      var multColor = { 4: '#15803d', 2: '#16a34a', 1: '#6b7280', 0.5: '#dc2626', 0.25: '#b91c1c', 0: '#1f2328' };
      var multText = { 4: '×4', 2: '×2', 1: '×1', 0.5: '×0.5', 0.25: '×0.25', 0: '×0' };
      // 六档相性行：只显示有属性的档位，空档整行不渲染
      function rowsFn(b) {
        return h('div', { className: 'wcd-poke-rows' },
          mults.filter(function (m) { return b[m].length > 0; }).map(function (m) {
            var list = b[m];
            return h('div', { className: 'wcd-poke-row' },
              h('span', { className: 'wcd-poke-mult', style: { background: multColor[m] } }, multText[m]),
              h('div', { className: 'wcd-poke-cells' }, list.map(badge)),
            );
          }));
      }
      // 进化链：选中宝可梦的整条链扁平化，每条 根→叶 路径一行，节点点击跳转那只
      function chainFn() {
        if (mode !== 0 || !pick || !pick.id) return null;
        var ci = POKE_CHAIN_OF[pick.id];
        if (ci === undefined) return null;
        var paths = pokeChainPaths(POKE_CHAINS[ci]);
        if (!paths.length) return null;
        // 单节点链 = 这只没有进化（PokeAPI 给无进化的也建链），不占位
        if (paths.length === 1 && paths[0].length === 1) return null;
        return h('div', { className: 'wcd-poke-chain' },
          h('div', { className: 'wcd-poke-chain-t' }, t('poke.evo')),
          paths.map(function (path) {
            return h('div', { className: 'wcd-poke-crow' },
              path.map(function (nd, i) {
                var els = [];
                if (i > 0) {
                  els.push(h('span', { className: 'wcd-poke-carr' }, '→'));
                  if (nd.cond) els.push(h('span', { className: 'wcd-poke-ccond' }, nd.cond));
                }
                els.push(h('button', {
                  className: 'wcd-poke-cnode',
                  'data-on': nd.id === pick.id ? 'true' : 'false',
                  onClick: function () {
                    var pd = POKE_BY_ID[nd.id];
                    if (pd) { setPick(pd); setForm(0); setQ(''); }
                  },
                }, POKE_BY_ID[nd.id] ? POKE_BY_ID[nd.id].n : '#' + nd.id));
                return els;
              }));
          }));
      }
      return h('div', Object.assign({ className: 'wcd-mask', 'data-closing': dismiss.closing ? 'true' : 'false' }, mask),
        h('div', { className: 'wcd-card wcd-rgb wcd-poke' },
          h('div', { className: 'wcd-rgb-head' },
            h('span', { className: 'wcd-rgb-title' }, t('poke.title')),
            h('button', { className: 'wcd-rgb-close', onClick: dismiss.requestClose }, '×'),
          ),
          h('div', { className: 'wcd-poke-tabs' },
            h('button', { className: 'wcd-poke-tab', 'data-on': mode === 0 ? 'true' : 'false', onClick: function () { setMode(0); } }, t('poke.search')),
            h('button', { className: 'wcd-poke-tab', 'data-on': mode === 1 ? 'true' : 'false', onClick: function () { setMode(1); } }, t('poke.manual')),
          ),
          h('div', { className: 'wcd-poke-body' },
          mode === 0
            ? h('div', { className: 'wcd-poke-drop' },
                // 输入框位置常驻：未选 = 输入框；已选 = 胶囊条（名 + 当前形态属性 + × 清除）
                pick
                  ? h('div', { className: 'wcd-poke-in wcd-poke-inbar' },
                      h('span', { className: 'wcd-poke-pill' },
                        pick.n,
                        pick.forms[Math.min(form, pick.forms.length - 1)].t.map(badge)),
                      h('button', {
                        className: 'wcd-poke-clear',
                        title: t('poke.title'),
                        onClick: function () { setPick(null); setForm(0); setQ(''); },
                      }, '×'))
                  : h('input', {
                      className: 'wcd-poke-in',
                      placeholder: t('poke.ph'),
                      // 弹窗打开 / 从胶囊条清除回来时自动聚焦，直接开打
                      autoFocus: true,
                      value: q,
                      onChange: function (e) { setQ(e.target.value); setHi(0); },
                      onKeyDown: function (e) {
                        if (!hits.length) return;
                        if (e.key === 'ArrowDown') {
                          e.preventDefault();
                          setHi(Math.min(hi + 1, hits.length - 1));
                        } else if (e.key === 'ArrowUp') {
                          e.preventDefault();
                          setHi(Math.max(hi - 1, 0));
                        } else if (e.key === 'Enter') {
                          setPick(hits[Math.min(hi, hits.length - 1)]);
                          setForm(0);
                        }
                      },
                    }),
                // 下拉候选：上下键高亮、回车选中
                !pick && hits.length && q
                  ? h('div', { className: 'wcd-poke-list' },
                      hits.map(function (d, i) {
                        return h('div', {
                          className: 'wcd-poke-item',
                          'data-on': i === hi ? 'true' : 'false',
                          onClick: function () { setPick(d); setForm(0); },
                        },
                          h('span', null,
                            d.n,
                            h('span', { style: { color: 'var(--wcd-muted)', marginLeft: '6px', fontSize: '11px' } }, d.py + (d.en ? ' · ' + d.en : ''))),
                          h('span', null, d.forms.length ? d.forms[0].t.map(badge) : null));
                      }))
                  : null,
                // 形态切换与六档相性
                pick && pick.forms.length > 1
                  ? h('div', { className: 'wcd-poke-forms' },
                      pick.forms.map(function (pf, fi) {
                        return h('button', {
                          className: 'wcd-poke-form',
                          'data-on': fi === form ? 'true' : 'false',
                          onClick: function () { setForm(fi); },
                        }, pf.n);
                      }))
                  : null,
                pick && showTypes ? rowsFn(pokeDefChart(showTypes)) : null,
                // 进化链：有链才渲染（无进化的单只不占位）
                pick ? chainFn() : null,
              )
            : h('div', null,
                h('div', { className: 'wcd-poke-grid' },
                  POKE_TYPES.map(function (name, idx) {
                    return h('button', {
                      className: 'wcd-poke-cell',
                      'data-s': idx === m1 ? '1' : idx === m2 ? '2' : '0',
                      style: { background: POKE_COLOR[idx], color: '#fff' },
                      onClick: function () { pickCell(idx); },
                    }, [pokeTypeIcon(idx), name]);
                  })),
                h('div', { style: { margin: '8px 0 2px', fontSize: '11px', color: 'var(--wcd-muted)' } }, t('poke.hint')),
                showTypes ? rowsFn(pokeDefChart(showTypes)) : null)),
          h('div', { className: 'wcd-poke-note' }, t('poke.note')),
        ),
      );
    }

    var RGB_LAST = '';

    function RgbModal(props) {
      var t = props.t;
      var dismiss = useModalDismiss(props.onClose);
      var mask = useMaskClose(dismiss.requestClose);
      var rawState = React.useState(props.initial || '');
      var raw = rawState[0];
      var setRaw = rawState[1];
      var doneState = React.useState('');
      var done = doneState[0];
      var setDone = doneState[1];
      var rgb = parseRgbInput(raw);
      var css = rgb ? 'rgb(' + rgb.join(', ') + ')' : '';
      var hex = rgb ? hexOf(rgb) : '';
      var grid = colorGrid(rgb);
      var hoverState = React.useState('');
      var hoverHex = hoverState[0];
      var setHoverHex = hoverState[1];
      var hitState = React.useState('');
      var hitHex = hitState[0];
      var setHitHex = hitState[1];
      // 屏幕取色中：蒙版要先藏掉（免得吸到的都是蒙罩后的颜色）；
      // ref 是给 Esc 监听用的——那个 effect deps 是 []，闭包里的 state 永远是初值
      var pickState = React.useState(false);
      var picking = pickState[0];
      var setPicking = pickState[1];
      var pickingRef = React.useRef(false);
      function enterPick(v) {
        pickingRef.current = v;
        setPicking(v);
      }

      // 「已复制」两个字停一秒半自己退回去
      React.useEffect(
        function () {
          if (!done) return undefined;
          var id = setTimeout(function () {
            setDone('');
          }, 1400);
          return function () {
            clearTimeout(id);
          };
        },
        [done],
      );

      // Esc 关窗
      React.useEffect(function () {
        function onKey(e) {
          // 滴管开着时 Esc 归它管（取消取色），别顺手把弹窗也关了
          if (pickingRef.current) return;
          if (e.key === 'Escape') dismiss.requestClose();
        }
        document.addEventListener('keydown', onKey, true);
        return function () {
          document.removeEventListener('keydown', onKey, true);
        };
      }, []);

      function copy(kind, value) {
        if (!value) return;
        copyText(value);
        setDone(kind);
      }

      // 色卡点一下就复制，「已复制 #xxxxxx」停一秒半自己退回去
      function copyCell(value) {
        if (!value) return;
        copyText(value);
        setHitHex(value);
        setDone('');
      }

      React.useEffect(
        function () {
          if (!hitHex) return undefined;
          var id = setTimeout(function () {
            setHitHex('');
          }, 1400);
          return function () {
            clearTimeout(id);
          };
        },
        [hitHex],
      );

      // 原生取色器回来的是 #rrggbb，转回「r, g, b」写进输入框，让上面的预览一路跟着走
      function pickCustom(value) {
        var m = /^#?([0-9a-f]{6})$/i.exec(String(value || ''));
        if (!m) return;
        var n = parseInt(m[1], 16);
        var next = [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(', ');
        RGB_LAST = next;
        setRaw(next);
        setDone('');
      }

      // 屏幕取色：EyeDropper 打开时鼠标带原生放大镜取色；
      // 必须由用户点击触发，Esc 取消走 reject，静默即可。
      // 先把蒙版整个藏掉再开滴管（蒙罩会污染吸到的颜色），rAF 等浏览器画完「无蒙版」那帧
      var canPick = typeof EyeDropper !== 'undefined';
      function pickScreen() {
        var dropper;
        try {
          dropper = new EyeDropper();
        } catch (e) {
          return;
        }
        enterPick(true);
        requestAnimationFrame(function () {
          dropper
            .open()
            .then(function (res) {
              pickCustom(res && res.sRGBHex);
            })
            .catch(function () {})
            .then(function () {
              enterPick(false);
            });
        });
      }

      function copyBtn(kind, value) {
        var hit = done === kind;
        return h(
          'button',
          {
            key: 'copy-' + kind,
            type: 'button',
            className: 'wcd-rgb-copy',
            'data-done': hit ? 'true' : 'false',
            disabled: !value,
            onClick: function (e) {
              e.stopPropagation();
              copy(kind, value);
            },
          },
          hit ? t('rgb.copied') : t('rgb.copy'),
        );
      }

      return h(
        'div',
        Object.assign(
          {
            className: 'wcd-mask',
            'data-closing': dismiss.closing ? 'true' : 'false',
            'data-picking': picking ? 'true' : 'false',
          },
          mask,
        ),
        h(
          'div',
          {
            className: 'wcd-rgb',
            onClick: function (e) {
              e.stopPropagation();
            },
          },
          h(
            'div',
            { className: 'wcd-rgb-head' },
            h('span', { className: 'wcd-rgb-title' }, t('rgb.title')),
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-rgb-close',
                title: t('note.close'),
                onClick: function (e) {
                  e.stopPropagation();
                  dismiss.requestClose();
                },
              },
              '×',
            ),
          ),
          h(
            'div',
            { className: 'wcd-rgb-top' },
            h('input', {
              className: 'wcd-rgb-input',
              value: raw,
              placeholder: t('rgb.ph'),
              spellCheck: false,
              autoFocus: true,
              onChange: function (e) {
                RGB_LAST = e.target.value;
                setRaw(e.target.value);
                setDone('');
              },
            }),
            h('span', {
              className: 'wcd-rgb-chip',
              style: { background: rgb ? 'rgb(' + rgb.join(',') + ')' : 'transparent' },
            }),
            h('button', {
              type: 'button',
              className: 'wcd-rgb-drop',
              title: t('rgb.pick'),
              disabled: !canPick,
              onClick: function (e) {
                e.stopPropagation();
                pickScreen();
              },
            },
            // 14px 滴管：尖杆接方头底边中点 (8.3,7.1)，尾帽从头右上端沿轴伸出
            h('svg', { className: 'wcd-rgb-drop-svg', viewBox: '0 0 16 16', 'aria-hidden': 'true' },
              h('path', { d: 'M2.9 12.5L8.3 7.1', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round' }),
              h('path', { d: 'M9.2 8L12.2 5L10.4 3.2L7.4 6.2Z', fill: 'currentColor' }),
              h('path', { d: 'M11.3 3.7L12.4 2.6', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round' }),
            )),
          ),
          raw !== '' && !rgb ? h('div', { className: 'wcd-rgb-bad' }, t('rgb.bad')) : null,
          h(
            'div',
            { className: 'wcd-rgb-row' },
            h('span', { className: 'wcd-rgb-tag' }, 'RGB'),
            h('span', { className: 'wcd-rgb-val', 'data-empty': rgb ? 'false' : 'true' }, css || '—'),
            copyBtn('css', css),
          ),
          h(
            'div',
            { className: 'wcd-rgb-row' },
            h('span', { className: 'wcd-rgb-tag' }, 'HEX'),
            h('span', { className: 'wcd-rgb-val', 'data-empty': hex ? 'false' : 'true' }, hex || '—'),
            copyBtn('hex', hex),
          ),
          grid
            ? h(
                'div',
                { className: 'wcd-rgb-pick' },
                h(
                  'div',
                  { className: 'wcd-rgb-axes' },
                  h('span', null, t('rgb.axisY')),
                  h('span', null, t('rgb.axisX')),
                ),
                h(
                  'div',
                  { className: 'wcd-rgb-grid' },
                  grid.cells.map(function (cell, idx) {
                    return h('button', {
                      key: 'cell-' + idx,
                      type: 'button',
                      className: 'wcd-rgb-cell',
                      'data-center': cell.center ? 'true' : 'false',
                      title: cell.hex,
                      style: { background: cell.hex },
                      onMouseEnter: function () {
                        setHoverHex(cell.hex);
                      },
                      onMouseLeave: function () {
                        setHoverHex('');
                      },
                      onClick: function (e) {
                        e.stopPropagation();
                        copyCell(cell.hex);
                      },
                    });
                  }),
                ),
                h(
                  'div',
                  { className: 'wcd-rgb-hint' },
                  hitHex
                    ? t('rgb.cellDone').replace('{c}', hitHex)
                    : hoverHex || (grid.flatS ? t('rgb.flatS') : grid.flatL ? t('rgb.flatL') : ''),
                ),
                h(
                  'label',
                  { className: 'wcd-rgb-custom' },
                  t('rgb.custom'),
                  h('input', {
                    className: 'wcd-rgb-colorin',
                    type: 'color',
                    value: rgb ? hex : '#000000',
                    onChange: function (e) {
                      pickCustom(e.target.value);
                    },
                  }),
                ),
              )
            : null,
        ),
      );
    }

    // 时钟图标：圆表盘 + 时针分针
        function pad2(n) {
      return n < 10 ? '0' + n : String(n);
    }

    // 统一成「2026-01-01 11:11:11」，用本地时区——时间戳本身没有时区，按机器的来最符合直觉
    function formatStamp(ms) {
      var d = new Date(ms);
      if (isNaN(d.getTime())) return '';
      return (
        d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) +
        ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds())
      );
    }

    // 秒与毫秒按长度判断：秒到 2286 年才 11 位，毫秒从 1973 年起就是 13 位，1e11 是干净的分界
    function parseStamp(raw) {
      var s = String(raw || '').trim();
      if (!/^\d{1,16}$/.test(s)) return null;
      var n = Number(s);
      var isMs = n >= 1e11;
      var text = formatStamp(isMs ? n : n * 1000);
      if (!text) return null;
      return { ms: isMs, text: text };
    }

    var TS_LAST = '';

    function TsModal(props) {
      var t = props.t;
      var dismiss = useModalDismiss(props.onClose);
      var mask = useMaskClose(dismiss.requestClose);
      var rawState = React.useState(props.initial || '');
      var raw = rawState[0];
      var setRaw = rawState[1];
      var doneState = React.useState(false);
      var done = doneState[0];
      var setDone = doneState[1];
      var parsed = parseStamp(raw);

      React.useEffect(
        function () {
          if (!done) return undefined;
          var id = setTimeout(function () {
            setDone(false);
          }, 1400);
          return function () {
            clearTimeout(id);
          };
        },
        [done],
      );

      React.useEffect(function () {
        function onKey(e) {
          if (e.key === 'Escape') dismiss.requestClose();
        }
        document.addEventListener('keydown', onKey, true);
        return function () {
          document.removeEventListener('keydown', onKey, true);
        };
      }, []);

      return h(
        'div',
        Object.assign({ className: 'wcd-mask', 'data-closing': dismiss.closing ? 'true' : 'false' }, mask),
        h(
          'div',
          {
            className: 'wcd-rgb',
            onClick: function (e) {
              e.stopPropagation();
            },
          },
          h(
            'div',
            { className: 'wcd-rgb-head' },
            h('span', { className: 'wcd-rgb-title' }, t('ts.title')),
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-rgb-close',
                title: t('note.close'),
                onClick: function (e) {
                  e.stopPropagation();
                  dismiss.requestClose();
                },
              },
              '×',
            ),
          ),
          h(
            'div',
            { className: 'wcd-rgb-top' },
            h('input', {
              className: 'wcd-rgb-input',
              value: raw,
              placeholder: t('ts.ph'),
              spellCheck: false,
              autoFocus: true,
              onChange: function (e) {
                TS_LAST = e.target.value;
                setRaw(e.target.value);
                setDone(false);
              },
            }),
          ),
          raw !== '' && !parsed ? h('div', { className: 'wcd-rgb-bad' }, t('ts.bad')) : null,
          parsed
            ? h('div', { className: 'wcd-ts-unit' }, parsed.ms ? t('ts.unit.ms') : t('ts.unit.sec'))
            : null,
          h(
            'div',
            { className: 'wcd-rgb-row' },
            h('span', { className: 'wcd-rgb-tag' }, t('ts.tag')),
            h(
              'span',
              { className: 'wcd-rgb-val', 'data-empty': parsed ? 'false' : 'true' },
              parsed ? parsed.text : '—',
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-rgb-copy',
                'data-done': done ? 'true' : 'false',
                disabled: !parsed,
                onClick: function (e) {
                  e.stopPropagation();
                  if (!parsed) return;
                  copyText(parsed.text);
                  setDone(true);
                },
              },
              done ? t('rgb.copied') : t('rgb.copy'),
            ),
          ),
        ),
      );
    }


    // —— Base64 转换 ——
    var B64_TABLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

    // 原文 → Base64：先按 UTF-8 取字节，再三位一组编码
    function b64encode(text) {
      var bytes = new TextEncoder().encode(String(text));
      var out = '';
      for (var i = 0; i < bytes.length; i += 3) {
        var b1 = i + 1 < bytes.length;
        var b2 = i + 2 < bytes.length;
        var n = (bytes[i] << 16) | ((b1 ? bytes[i + 1] : 0) << 8) | (b2 ? bytes[i + 2] : 0);
        out +=
          B64_TABLE[(n >> 18) & 63] +
          B64_TABLE[(n >> 12) & 63] +
          (b1 ? B64_TABLE[(n >> 6) & 63] : '=') +
          (b2 ? B64_TABLE[n & 63] : '=');
      }
      return out;
    }

    // Base64 → 原文：解出来的字节不是合法 UTF-8 就返回空串，由调用方改判成「原文」再去编码
    function b64decode(text) {
      var raw = String(text || '').replace(/\s+/g, '');
      if (!raw || raw.length % 4 !== 0 || /[^A-Za-z0-9+/=]/.test(raw)) return '';
      var bytes = [];
      for (var i = 0; i < raw.length; i += 4) {
        var n = 0;
        var pad = 0;
        for (var j = 0; j < 4; j++) {
          var ch = raw.charAt(i + j);
          if (ch === '=') {
            pad += 1;
            n = n << 6;
            continue;
          }
          if (pad > 0) return ''; // '=' 只该出现在末尾
          n = (n << 6) | B64_TABLE.indexOf(ch);
        }
        bytes.push((n >> 16) & 255);
        if (pad < 2) bytes.push((n >> 8) & 255);
        if (pad < 1) bytes.push(n & 255);
      }
      try {
        return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes));
      } catch (e) {
        return '';
      }
    }

    var B64_LAST = '';

    function Base64Modal(props) {
      var t = props.t;
      var dismiss = useModalDismiss(props.onClose);
      var mask = useMaskClose(dismiss.requestClose);
      // 上下两个框各自可编辑，中间两个按钮决定往哪个方向转
      var textState = React.useState(props.initial || '');
      var text = textState[0];
      var setText = textState[1];
      var cipherState = React.useState('');
      var cipher = cipherState[0];
      var setCipher = cipherState[1];
      var badState = React.useState(false);
      var bad = badState[0];
      var setBad = badState[1];

      // Esc 关窗
      React.useEffect(function () {
        function onKey(e) {
          if (e.key === 'Escape') dismiss.requestClose();
        }
        document.addEventListener('keydown', onKey, true);
        return function () {
          document.removeEventListener('keydown', onKey, true);
        };
      }, []);

      // 原文 → 密文：按 UTF-8 取字节编码，中文不会抛异常也不会乱
      function encode() {
        B64_LAST = text;
        setCipher(text ? b64encode(text) : '');
        setBad(false);
      }

      // 密文 → 原文：解不成合法 UTF-8 就直说，不猜方向
      function decode() {
        var out = b64decode(cipher);
        if (!out) {
          setBad(true);
          return;
        }
        setBad(false);
        setText(out);
        B64_LAST = out;
      }

      function actBtn(kind) {
        return h(
          'button',
          {
            key: 'b64-' + kind,
            type: 'button',
            className: 'wcd-b64-act',
            onClick: function (e) {
              e.stopPropagation();
              if (kind === 'encode') encode();
              else decode();
            },
          },
          kind === 'encode' ? t('b64.encode') : t('b64.decode'),
        );
      }

      return h(
        'div',
        Object.assign({ className: 'wcd-mask', 'data-closing': dismiss.closing ? 'true' : 'false' }, mask),
        h(
          'div',
          {
            className: 'wcd-rgb wcd-b64',
            onClick: function (e) {
              e.stopPropagation();
            },
          },
          h(
            'div',
            { className: 'wcd-rgb-head' },
            h('span', { className: 'wcd-b64-title' }, t('b64.title')),
            h(
              'button',
              {
                type: 'button',
                className: 'wcd-rgb-close',
                title: t('note.close'),
                onClick: function (e) {
                  e.stopPropagation();
                  dismiss.requestClose();
                },
              },
              '×',
            ),
          ),
          h('textarea', {
            className: 'wcd-rgb-input wcd-b64-in',
            value: text,
            rows: 3,
            placeholder: t('b64.ph.text'),
            spellCheck: false,
            autoFocus: true,
            onChange: function (e) {
              B64_LAST = e.target.value;
              setText(e.target.value);
              setBad(false);
            },
          }),
          h('div', { className: 'wcd-b64-actions' }, actBtn('encode'), actBtn('decode')),
          h('textarea', {
            className: 'wcd-rgb-input wcd-b64-in',
            value: cipher,
            rows: 3,
            placeholder: t('b64.ph.b64'),
            spellCheck: false,
            onChange: function (e) {
              setCipher(e.target.value);
              setBad(false);
            },
          }),
          bad ? h('div', { className: 'wcd-rgb-bad' }, t('b64.bad')) : null,
        ),
      );
    }


    // —— 猜百科：实时从求闻百科取一篇短文，按字猜谜 ——
    // 数据源 CC BY-SA 4.0（qiuwenbaike.cn），跨域要带 origin=*，否则浏览器拿不到响应
    var ENC_API = 'https://www.qiuwenbaike.cn/api.php';
    // 题库：大类 → 词条标题；构建时生成，见 tools/gen-enc-bank.mjs；空库时退回纯随机条目
    var ENC_BANK = {"动物":["兔子","狗","猫","豚鼠","仓鼠","松鼠","刺猬","蝙蝠","牛","黄牛","水牛","牦牛","羊","山羊","绵羊","马","驴","骡子","骆驼","羊驼","鹿","麋鹿","梅花鹿","驯鹿","长颈鹿","河马","犀牛","大象","亚洲象","非洲象","斑马","狮子","老虎","豹","猎豹","雪豹","美洲豹","美洲狮","狼","狐狸","豺","鬣狗","熊","棕熊","熊猫","大熊猫","小熊猫","猴子","猕猴","金丝猴","长臂猿","黑猩猩","大猩猩","袋鼠","考拉","树懒","穿山甲","海豹","海象","海豚","虎鲸","蓝鲸","抹香鲸","鲨鱼","大白鲨","鱿鱼","水母","海星","海马","珊瑚","寄居蟹","虾","龙虾","螃蟹","蜗牛","蚯蚓","蜘蛛","蝎子","蜈蚣","蚂蚁","蜜蜂","黄蜂","蝴蝶","蜻蜓","螳螂","蟋蟀","蝗虫","蝉","蚊子","青蛙","蟑螂","蟾蜍","蝾螈","蜥蜴","蛇","壁虎","眼镜蛇","海龟","猛犸象","恐龙","企鹅","鸵鸟","孔雀","天鹅","丹顶鹤","鹰","喜鹊","乌鸦","麻雀","燕子","鸽子","火烈鸟","海鸥","鸡","鸭","鹅","火鸡","鲤鱼","鲫鱼","草鱼","带鱼","黄花鱼","海带","海葵","海胆","扇贝","牡蛎","蛤蜊"],"植物":["玫瑰","牡丹","月季","睡莲","芍药","荷花","菊花","兰花","梅花","樱花","杏花","桃花","山茶","桂花","茉莉","紫薇","向日葵","郁金香","百合","康乃馨","水仙","薰衣草","蒲公英","三色堇","牵牛花","绿萝","芦荟","吊兰","仙人掌","多肉植物","龟背竹","竹子","松树","柏树","柳树","槐树","梧桐","银杏","枫树","樟树","桦树","榕树","橡树","椰子","棕榈","苏铁","水杉","小麦","水稻","玉米","高粱","大豆","花生","棉花","油菜","甘蔗","番茄","马铃薯","茄子","辣椒","黄瓜","南瓜","西瓜","冬瓜","丝瓜","菠菜","芹菜","韭菜","萝卜","胡萝卜","洋葱","大蒜","生姜","大葱","蘑菇","香菇","紫菜","苹果","梨","桃","杏","李子","樱桃","葡萄","草莓","猕猴桃","蓝莓","橙子","柑橘","柚子","柠檬","菠萝","芒果","龙眼","荔枝","石榴","柿子","枣","核桃","板栗","杏仁","茶树","咖啡","可可","薄荷","罗勒","迷迭香","盆景","菖蒲","芦苇","浮萍"],"自然现象":["极光","彩虹","月食","闪电","台风","飓风","龙卷风","洪水","日食","干旱","地震","暴雨","海啸","火山","冰雹","泥石流","霜","露","雾","雪崩","霾","沙尘暴","潮汐","海市蜃楼","雪","雨","球状闪电","云","风","冰","冰川","极昼","厄尔尼诺","极夜","拉尼娜","温室效应","酸雨","臭氧层空洞","雷暴","寒潮","热浪","冻雨","沙漠","梅雨","冻土","绿洲","温泉","瀑布","流星雨","钟乳石"],"天文":["太阳","月亮","水星","金星","地球","火星","木星","天王星","海王星","冥王星","月球","太阳系","银河系","星系","银河","星云","黑洞","白矮星","中子星","红矮星","超新星","脉冲星","彗星","哈雷彗星","小行星","陨石","流星","北极星","北斗七星","猎户座","天狼星","织女星","大麦哲伦云","宇宙","牛郎星","光年","大爆炸","太阳黑子","仙女座星系","日冕","星团","望远镜","哈勃太空望远镜","国际空间站","卫星","火星车","航天飞机","黄道","自转","星座","引力","凌日","掩星","地磁场","极光","陨石坑"],"国家":["中国","美国","日本","韩国","英国","俄罗斯","法国","朝鲜","德国","意大利","西班牙","葡萄牙","比利时","奥地利","荷兰","瑞士","瑞典","挪威","丹麦","芬兰","冰岛","爱尔兰","波兰","捷克","斯洛伐克","匈牙利","罗马尼亚","希腊","塞尔维亚","保加利亚","斯洛文尼亚","波黑","克罗地亚","黑山","北马其顿","乌克兰","白俄罗斯","阿尔巴尼亚","爱沙尼亚","摩尔多瓦","立陶宛","亚美尼亚","格鲁吉亚","土耳其","阿塞拜疆","塞浦路斯","马耳他","卢森堡","摩纳哥","安道尔","拉脱维亚","梵蒂冈","圣马力诺","列支敦士登","印度","巴基斯坦","孟加拉国","尼泊尔","斯里兰卡","不丹","马尔代夫","阿富汗","伊朗","伊拉克","黎巴嫩","叙利亚","约旦","以色列","巴勒斯坦","沙特阿拉伯","也门","阿曼","阿联酋","卡塔尔","科威特","乌兹别克斯坦","土库曼斯坦","吉尔吉斯斯坦","塔吉克斯坦","哈萨克斯坦","蒙古","越南","老挝","柬埔寨","泰国","缅甸","新加坡","印度尼西亚","文莱","菲律宾","马来西亚","东帝汶","利比亚","埃及","突尼斯","苏丹","阿尔及利亚","厄立特里亚","埃塞俄比亚","吉布提","索马里","肯尼亚","乌干达","坦桑尼亚","摩洛哥","布隆迪","刚果共和国","刚果民主共和国","卢旺达","中非共和国","尼日利亚","喀麦隆","尼日尔","毛里塔尼亚","塞内加尔","冈比亚","几内亚","马里","几内亚比绍","利比里亚","乍得","塞拉利昂","科特迪瓦","加纳","贝宁","佛得角","多哥","加蓬","安哥拉","赞比亚","赤道几内亚","莫桑比克","布基纳法索","马拉维","博茨瓦纳","津巴布韦","纳米比亚","莱索托","南非","马达加斯加","塞舌尔","斯威士兰","科摩罗","墨西哥","加拿大","危地马拉","伯利兹","洪都拉斯","萨尔瓦多","尼加拉瓜","哥斯达黎加","毛里求斯","牙买加","古巴","巴拿马","多米尼加","巴哈马","海地","哥伦比亚","巴巴多斯","特立尼达和多巴哥","圭亚那","苏里南","委内瑞拉","厄瓜多尔","巴西","秘鲁","巴拉圭","乌拉圭","玻利维亚","智利","新西兰","阿根廷","巴布亚新几内亚","斐济","汤加","萨摩亚","瓦努阿图","所罗门群岛","马绍尔群岛","基里巴斯","瑙鲁","帕劳","图瓦卢","澳大利亚"],"中国省份":["天津市","北京市","河北省","山西省","内蒙古自治区","辽宁省","吉林省","上海市","黑龙江省","江苏省","浙江省","安徽省","福建省","江西省","山东省","河南省","湖北省","湖南省","广东省","广西壮族自治区","海南省","重庆市","四川省","贵州省","云南省","西藏自治区","陕西省","甘肃省","青海省","宁夏回族自治区","新疆维吾尔自治区","香港特别行政区","澳门特别行政区","台湾省"],"中国城市":["北京","上海","天津","重庆","广州","杭州","南京","深圳","西安","成都","长沙","郑州","青岛","沈阳","大连","武汉","福州","济南","合肥","昆明","哈尔滨","苏州","石家庄","太原","南昌","南宁","厦门","贵阳","兰州","西宁","银川","乌鲁木齐","拉萨","呼和浩特","海口","三亚","无锡","佛山","宁波","东莞","珠海","中山","汕头","温州","绍兴","嘉兴","长春","台州","金华","常州","南通","徐州","扬州","镇江","泰州","盐城","连云港","唐山","保定","廊坊","秦皇岛","邯郸","洛阳","开封","惠州","南阳","襄阳","宜昌","岳阳","株洲","湘潭","衡阳","九江","芜湖","蚌埠","宿迁","安庆","泉州","漳州","龙岩","景德镇","赣州","淄博","潍坊","烟台","威海","济宁","临沂","德州","聊城","包头","鄂尔多斯","大同","绵阳","乐山","宜宾","泸州","曲靖","桂林","柳州","北海","敦煌","嘉峪关","张家界","黄山","毕节","香格里拉","遵义","丽江"],"文学作品":["三国演义","红楼梦","西游记","水浒传","聊斋志异","儒林外史","朝花夕拾","呐喊","茶馆","四世同堂","雷雨","骆驼祥子","日出","围城","平凡的世界","狂人日记","春","秋","蛙","穆斯林的葬礼","球状闪电","老人与海","战争与和平","哈利波特","罪与罚","百年孤独","基督山伯爵","巴黎圣母院","呼啸山庄","双城记","悲惨世界","雾都孤儿","哈姆雷特","奥德赛","伊利亚特","罗密欧与朱丽叶","麦克白","神曲","浮士德","城堡","堂吉诃德","尤利西斯","一千零一夜","小王子","伊索寓言","格林童话","枕草子","雪国","人间失格","我是猫","道德经","论语","孙子兵法","史记","资治通鉴","白夜行"],"传统习俗":["春节","元宵节","清明节","端午节","中秋节","重阳节","小年","腊八节","除夕","七夕","中元节","拜年","寒食节","登高","赛龙舟","祭祖","压岁钱","剪纸","社火","赶集","婚礼","年画","二十四节气","冬至","端午","夏至","立春","祭孔","年夜饭"],"电影":["大红灯笼高高挂","英雄","喜剧之王","少林足球","大话西游","让子弹飞","推手","鬼子来了","断背山","悲情城市","教父","肖申克的救赎","阿甘正传","辛德勒的名单","阿凡达","星球大战","夺宝奇兵","拯救大兵瑞恩","泰坦尼克号","回到未来","黑客帝国","终结者","钢铁侠","指环王","银翼杀手","碟中谍","卡萨布兰卡","乱世佳人","变形金刚","雨中曲","音乐之声","现代启示录","公民凯恩","敦刻尔克","低俗小说","千与千寻","龙猫","星际穿越","奥本海默","天空之城","大闹天宫","流浪地球","我不是药神","疯狂的石头","天气之子","你的名字","九品芝麻官"],"旅游景点":["故宫","颐和园","长城","天坛","天安门","秦始皇兵马俑","黄山","西湖","泰山","华山","嵩山","衡山","恒山","峨眉山","张家界","九寨沟","桂林山水","漓江","布达拉宫","敦煌莫高窟","珠穆朗玛峰","月牙泉","丽江古城","阳朔","平遥古城","周庄","苏州园林","拙政园","乌镇","留园","承德避暑山庄","井冈山","武夷山","天涯海角","鼓浪屿","亚龙湾","茶卡盐湖","香格里拉","青海湖","稻城亚丁","泸沽湖","庐山","天山","长白山","外滩","黄鹤楼","岳阳楼","玉龙雪山","龙门石窟","滕王阁","大足石刻","少林寺","灵隐寺","白马寺","五台山","普陀山","九华山","都江堰","云冈石窟","武当山","乐山大佛","龙虎山","三清山","雁荡山","千岛湖","神农架","宏村","西递","福建土楼","开平碉楼","婺源"],"历史事件":["八国联军侵华","甲午战争","鸦片战争","五四运动","七七事变","南京大屠杀","长征","抗日战争","解放战争","开国大典","文艺复兴","启蒙运动","法国大革命","工业革命","南北战争","美国独立战争","第一次世界大战","第二次世界大战","十月革命","十字军东征","蒙古西征","黑死病","诺曼底登陆","珍珠港事件","苏联解体","明治维新","圈地运动","丝绸之路","君士坦丁堡陷落","郑和下西洋","玄武门之变","安史之乱","光荣革命","靖康之变","土木堡之变","王安石变法","焚书坑儒","商鞅变法","罢黜百家","陈胜吴广起义","黄巾起义","官渡之战","戊戌变法","淝水之战","洋务运动","太平天国","文化大革命","澳门回归"],"中国朝代":["商朝","夏朝","周朝","东周","西周","秦朝","战国","汉朝","东汉","西汉","三国","曹魏","蜀汉","晋朝","西晋","东晋","南北朝","隋朝","唐朝","北宋","五代十国","南宋","辽朝","金朝","西夏","元朝","明朝","清朝","中华民国","中华人民共和国","新朝","武周","南明","太平天国","北洋政府"],"历史典故":["卧薪尝胆","纸上谈兵","闻鸡起舞","掩耳盗铃","愚公移山","背水一战","嫦娥奔月","大禹治水","围魏救赵","焚书坑儒","孟母三迁","约法三章"],"日常用品":["毛巾","牙刷","剪刀","拖鞋","指甲刀","洗发水","牙膏","香皂","电饭煲","微波炉","眼镜","手表","背包","砧板","菜刀","汤勺","筷子","冰箱","空调","电视机","遥控器","电风扇","吸尘器","抹布","肥皂","枕头","口罩","雨衣","牙签"],"办公用品":["圆珠笔","毛笔","橡皮","钢笔","铅笔","回形针","文件夹","笔记本","修正带","胶水","剪刀","计算器","打印机","扫描仪","复印机","马克笔","白板","印章","信封","荧光笔","邮票","书签","挂历","碎纸机"],"知名品牌":["谷歌","苹果","微软","索尼","三星","华为","小米","联想","腾讯","阿里巴巴","百度","网易","美团","字节跳动","比亚迪","一汽","京东","上汽","特斯拉","丰田","蔚来","日产","奔驰","宝马","奥迪","保时捷","法拉利","沃尔沃","通用汽车","可口可乐","百事可乐","麦当劳","肯德基","阿迪达斯","优衣库","宝洁","欧莱雅","宜家","香奈儿","路易威登","劳力士","星巴克","博世","卡西欧","蒙牛","娃哈哈","雀巢","农夫山泉","美的","海尔","创维","大疆","富士康","海信","英特尔","英伟达","高通","台积电","波音","空中客车","任天堂","迪士尼"],"日常现象":["彩虹","露水","融化","蒸发","影子","沸腾","燃烧","发酵","打嗝","睡眠","做梦","静电","近视","中暑","感冒","发烧","过敏","饥饿","晕车","口渴","耳鸣","抽筋","海市蜃楼","凝华","升华","热传导","对流","辐射","摩擦力","浮力","磨牙","重力","共振","多普勒效应","丁达尔效应","毛细现象","光的色散","表面张力"],"法学":["刑法","宪法","民法","合同法","物权法","公司法","著作权法","专利法","商标法","行政法","国际法","国际私法","法理学","法制史","仲裁","判决","裁定","无期徒刑","有期徒刑","正当防卫","紧急避险","故意犯罪","反垄断法","物权"],"中国小吃":["饺子","馄饨","拉面","刀削面","面条","包子","牛肉面","热干面","烧麦","春卷","生煎包","油条","煎饼果子","豆浆","豆腐脑","粥","月饼","元宵","糖葫芦","粽子","艾窝窝","豆汁","焦圈","豌豆黄","灌汤包","云吞面","白切鸡","煲仔饭","擂茶","肉夹馍","羊肉泡馍","胡辣汤","凉皮","水煎包","锅贴","臭豆腐","米粉","螺蛳粉","过桥米线","烤冷面","奶茶","冰糖葫芦","糖人","麻团"],"疾病":["感冒","发烧","流感","咳嗽","肺炎","肺结核","哮喘","支气管炎","高血压","低血压","冠心病","心肌梗死","心律失常","糖尿病","肥胖症","痛风","骨质疏松","胃炎","肝炎","肝硬化","胆结石","尿毒症","贫血","脂肪肝","白血病","血友病","中耳炎","青光眼","鼻窦炎","白内障","近视","色盲","牙周炎","龋齿","荨麻疹","痤疮","带状疱疹","白癜风","湿疹","水痘","麻疹","手足口病","狂犬病","破伤风","疟疾","登革热","艾滋病","流行性腮腺炎","淋病","抑郁症","焦虑症","精神分裂症","阿尔茨海默病","偏头痛","癫痫","中风","关节炎","癌症","肺癌","胃癌","肝癌","乳腺癌","淋巴瘤"],"艺术形式":["油画","绘画","水彩画","版画","水墨画","素描","壁画","雕塑","摄影","书法","陶艺","音乐","篆刻","交响乐","歌剧","戏曲","京剧","越剧","黄梅戏","昆曲","豫剧","相声","评书","快板","川剧","杂技","舞蹈","芭蕾舞","街舞","电影","话剧","现代舞","音乐剧","木偶戏","剪纸","皮影戏","漆器","瓷器","盆景","茶道","建筑","园林","插花","涂鸦","漫画","动画","行为艺术","装置艺术","波普艺术","印象派","超现实主义","立体主义","文艺复兴","巴洛克","洛可可","哥特式"],"中国古代名人":["孟子","孔子","老子","墨子","庄子","韩非子","孙武","屈原","司马迁","班固","曹操","刘备","孙权","诸葛亮","荀子","关羽","张飞","周瑜","赵云","司马懿","王羲之","李白","陶渊明","杜甫","白居易","王维","孟浩然","杜牧","李商隐","韩愈","苏轼","柳宗元","苏辙","苏洵","王安石","欧阳修","司马光","李清照","陆游","岳飞","辛弃疾","文天祥","包拯","狄仁杰","武则天","李世民","康熙","乾隆","朱元璋","忽必烈","成吉思汗","张骞","蔡伦","郑和","毕昇","祖冲之","华佗","扁鹊","李时珍","商鞅","张衡","张仲景","管仲","范蠡","王昭君","杨贵妃","吴道子","西施","貂蝉","顾恺之","张择端","唐伯虎","徐霞客","沈括","宋应星","郭守敬","玄奘","韩信","荆轲","鉴真","项羽","刘邦","汉武帝","白起","光武帝","隋炀帝","唐玄宗","赵匡胤","朱棣","史可法"],"中国现当代名人":["鲁迅","老舍","巴金","茅盾","沈从文","钱钟书","张爱玲","冰心","萧红","徐志摩","朱自清","曹禺","王小波","余华","莫言","刘慈欣","汪曾祺","古龙","郭沫若","顾城","贾平凹","金庸","陈忠实","路遥","余秋雨","舒婷","钱学森","邓稼先","袁隆平","苏童","杨振宁","屠呦呦","季羡林","华罗庚","陈景润","竺可桢","李政道","李四光","钱三强","于敏","张艺谋","陈凯歌","南仁东","苏步青","王家卫","周星驰","冯小刚","李连杰","巩俐","张国荣","王菲","章子怡","成龙","周杰伦","崔健","郎朗","姚明","刘翔","李娜","罗大佑","郎平","马云","马化腾","许海峰","任正非","董明珠","曹德旺","邓亚萍","雷军","宗庆后","柳传志","李彦宏","刘强东","张一鸣","丁磊","翟志刚","杨利伟","钟南山","王亚平"],"外国名人":["苏格拉底","柏拉图","亚里士多德","阿基米德","欧几里得","毕达哥拉斯","牛顿","伽利略","莱布尼茨","开普勒","哥白尼","帕斯卡","费马","欧拉","高斯","黎曼","爱因斯坦","薛定谔","笛卡尔","普朗克","居里夫人","法拉第","海森堡","麦克斯韦","安培","伏特","焦耳","开尔文","达尔文","孟德尔","弗洛伊德","荣格","马斯洛","马克思","恩格斯","黑格尔","康德","巴斯德","尼采","卢梭","伏尔泰","叔本华","孟德斯鸠","培根","韦伯","哥伦布","麦哲伦","米开朗基罗","拉斐尔","梵高","休谟","莫奈","毕加索","达芬奇","贝多芬","莫扎特","巴赫","李斯特","柴可夫斯基","瓦格纳","莎士比亚","托尔斯泰","陀思妥耶夫斯基","普希金","舒伯特","契诃夫","海明威","狄更斯","巴尔扎克","大仲马","歌德","卡夫卡","乔伊斯","泰戈尔","川端康成","村上春树","拿破仑","林肯","丘吉尔","罗斯福","戴高乐","甘地","曼德拉","亚历山大大帝","彼得大帝","比尔盖茨","叶卡捷琳娜","乔布斯","图灵","爱迪生","冯诺依曼","特斯拉","霍金"],"经济":["通货紧缩","通货膨胀","垄断","基尼系数","国内生产总值","完全竞争","财政政策","货币政策","关税","利率","汇率","货币","中央银行","银行","股票","基金","债券","期货","保险","税收","消费税","增值税","国债","期权","个人所得税","公开市场操作","金融危机","失业率","滞胀","世界贸易组织","经济增长","金本位","规模经济","布雷顿森林体系","边际效用","边际成本","机会成本","沉没成本","比较优势","独角兽","中等收入陷阱"],"自然科学":["化学","生物学","物理学","地球科学","天文学","生态学","细胞","基因","染色体","蛋白质","酶","光合作用","呼吸作用","新陈代谢","细胞分裂","遗传","自然选择","物种","减数分裂","生态系统","食物链","生物圈","群落","熵","种群","热力学","电磁学","能量守恒","光学","声学","力学","相对论","量子力学","原子","分子","元素","化合物","化学键","化学反应","催化剂","溶液","氧化还原","晶体","放射性","浓度","核裂变","核聚变","电磁波","光谱","引力波","板块构造","岩石","矿物","化石","地质年代","气候变化","生物多样性","碳循环","水循环","氮循环","微生物","病毒","细菌","真菌","藻类","可持续发展"],"科技产品":["手机","电脑","笔记本电脑","平板电脑","耳机","数码相机","智能手表","音箱","无人机","机器人","扫地机器人","路由器","单反相机","服务器","硬盘","显示器","键盘","鼠标","打印机","扫描仪","移动硬盘","电视机","冰箱","空调","微波炉","电饭煲","电磁炉","空气净化器","吸尘器","加湿器","剃须刀","电池","太阳能电池","中央处理器","显卡","主板","锂电池","网卡","虚拟现实","智能家居","游戏机","行车记录仪","全球定位系统","增强现实","物联网","蓝牙"],"体育活动":["足球","篮球","排球","乒乓球","羽毛球","网球","棒球","垒球","高尔夫","台球","保龄球","橄榄球","冰球","手球","水球","马拉松","短跑","长跑","跳高","三级跳","撑杆跳","铅球","标枪","竞走","游泳","跳水","花样游泳","艺术体操","蹦床","举重","拳击","摔跤","跆拳道","击剑","空手道","射箭","柔道","赛艇","帆船","皮划艇","轮滑","花样滑冰","冰壶","自行车","铁人三项","攀岩","马术","武术","太极拳","中国象棋","围棋","国际象棋","桥牌","电子竞技","瑜伽"],"电子游戏":["超级马里奥","塞尔达传说","我的世界","植物大战僵尸","愤怒的小鸟","王者荣耀","英雄联盟","魔兽世界","反恐精英","地下城与勇士","最终幻想","原神","宝可梦","使命召唤","生化危机","拳皇","真人快打","洛克人","魂斗罗","吃豆人","太空侵略者","文明","动物森友会","星露谷物语","泰拉瑞亚","空洞骑士","黑神话悟空","赛博朋克2077","守望先锋","绝地求生","堡垒之夜","无畏契约","跑跑卡丁车","QQ飞车","劲舞团","中国象棋"],"动漫":["海贼王","哆啦A梦","龙珠","火影忍者","死神","名侦探柯南","足球小将","蜡笔小新","新世纪福音战士","高达","攻壳机动队","千与千寻","龙猫","天空之城","哈尔的移动城堡","你的名字","天气之子","进击的巨人","间谍过家家","城市猎人","犬夜叉","铁臂阿童木","蓝精灵","猫和老鼠","米老鼠","唐老鸭","加菲猫","辛普森一家","瑞克和莫蒂","奥特曼","魔卡少女樱"],"B站知名up主":["老番茄","手工耿","罗翔","影视飓风","大司马","李子柒","周淑怡","敬汉卿","王冰冰","观察者网","温铁军","陈平","金灿荣","沈逸","罗永浩","共青团中央"],"物理":["牛顿运动定律","动量守恒","能量守恒","简谐振动","波动","折射","多普勒效应","偏振","衍射","狭义相对论","波粒二象性","量子力学","广义相对论","不确定性原理","薛定谔方程","半导体","磁性","电场","磁场","电流","电压","量子纠缠","电磁感应","电阻","热力学第一定律","电容","电感","熵","理想气体","相变","表面张力","浮力","压强","密度","摩擦力","热力学第二定律","声速","光速","光谱","激光","核裂变","半衰期","基本粒子","电子","质子","中子","光子","中微子","夸克"],"化学":["元素周期表","氢","氦","碳","氮","锂","氧","钠","氟","镁","铝","硅","磷","硫","氯","钾","铁","钙","铜","锌","银","碘","汞","金","铅","化合物","铀","分子","原子","离子","化学键","共价键","离子键","金属键","氢键","化学反应","氧化","燃烧","水解","催化","化学平衡","电解","溶液","溶解度","浓度","摩尔","有机物","无机物","烃","烷烃","烯烃","炔烃","苯","乙醇","阿伏伽德罗常数","乙酸","酯","蛋白质","糖类","脂肪","高分子","聚合物","塑料","橡胶","纤维"],"数学":["加法","乘法","除法","分数","质数","小数","负数","合数","奇数","最大公约数","偶数","函数","方程","指数函数","三角函数","一次函数","余弦","正弦","正切","数列","二次函数","等差数列","概率","统计","方差","标准差","平均数","排列","组合","等比数列","映射","积分","微分","导数","向量","几何","三角形","圆","行列式","椭圆","矩阵","抛物线","双曲线","勾股定理","黄金分割","圆周率","有理数","虚数","无理数","微积分","拓扑学","数论","哥德巴赫猜想","费马大定理","黎曼猜想","欧拉公式"],"地理":["亚洲","欧洲","非洲","北美洲","南美洲","南极洲","大洋洲","大西洋","印度洋","太平洋","北冰洋","赤道","纬线","时区","季风","洋流","大陆漂移","本初子午线","地震带","沙漠","雨林","草原","冰川","三角洲","平原","高原","河流","海峡","湖泊","半岛","岛屿","群岛","海湾","苏伊士运河","巴拿马运河","长江","运河","黄河","尼罗河","密西西比河","恒河","多瑙河","莱茵河","贝加尔湖","死海","里海","珠穆朗玛峰","富士山","阿尔卑斯山","喜马拉雅山","五大湖","撒哈拉沙漠","马里亚纳海沟"],"音乐":["简谱","音阶","音符","节奏","节拍","和声","和弦","调式","音程","小调","八度","十二平均律","大调","交响乐","奏鸣曲","室内乐","歌剧","协奏曲","清唱剧","弥撒曲","爵士乐","摇滚","蓝调","电子音乐","古典音乐","乡村音乐","民族音乐","交响乐团","小提琴","大提琴","中提琴","低音提琴","钢琴","管风琴","长笛","双簧管","巴松","小号","圆号","长号","大号","吉他","二胡","古筝","琵琶","笛子","定音鼓","箫","唢呐","京剧","昆曲","编钟","苏州评弹"],"绘画":["油画","水彩画","素描","版画","壁画","国画","水墨画","白描","书法","篆刻","透视","色彩","三原色","印象派","后印象派","野兽派","立体主义","未来主义","达达主义","超现实主义","波普艺术","巴洛克","洛可可","文艺复兴","浪漫主义","写实主义","自然主义","象征主义","新艺术运动","蒙娜丽莎","向日葵","清明上河图","千里江山图","富春山居图","韩熙载夜宴图"],"建筑":["天坛","长城","故宫","布达拉宫","赵州桥","应县木塔","卢浮宫","埃菲尔铁塔","凡尔赛宫","凯旋门","大雁塔","比萨斜塔","罗马斗兽场","万神殿","帕特农神庙","金字塔","泰姬陵","圣彼得大教堂","狮身人面像","吴哥窟","悉尼歌剧院","帝国大厦","金门大桥","自由女神像","水立方","上海中心","港珠澳大桥","四合院","大兴机场","徽派建筑","窑洞","广州塔","蒙古包","哥特式建筑","巴洛克建筑","罗马式建筑","拜占庭建筑","现代主义建筑","摩天大楼","悬索桥","拱桥","斗拱","包豪斯","榫卯"],"神话":["嫦娥奔月","女娲补天","大禹治水","二郎神","玉皇大帝","哪吒闹海","孙悟空","王母娘娘","太上老君","观音菩萨","如来佛祖","牛郎织女","孟姜女","阎王","白蛇传","梁山伯与祝英台","土地公","雷公","雨师","希腊神话","宙斯","龙王","赫拉","波塞冬","哈迪斯","雅典娜","阿波罗","阿尔忒弥斯","阿瑞斯","阿佛洛狄忒","赫拉克勒斯","普罗米修斯","忒修斯","美杜莎","塞壬","北欧神话","奥丁","芬里尔","托尔","梵天","洛基","毗湿奴","湿婆"],"军事":["空军","海军","步兵","陆军","骑兵","海军陆战队","民兵","军衔","元帅","上校","将军","少校","中士","列兵","步枪","手枪","上尉","机枪","冲锋枪","手榴弹","迫击炮","加农炮","坦克","装甲车","自行火炮","轰炸机","攻击机","运输机","直升机","无人机","航空母舰","驱逐舰","护卫舰","潜艇","核潜艇","巡洋舰","导弹","弹道导弹","反舰导弹","雷达","声呐","巡航导弹","核武器","原子弹","化学武器","军事演习","氢弹","后勤","军备竞赛"],"交通":["汽车","出租车","公交车","地铁","火车","高铁","飞机","直升机","帆船","自行车","摩托车","货车","救护车","警车","有轨电车","索道","电梯","自动扶梯","立交桥","校车","地铁站","隧道","高架桥","火车站","机场","码头","高速公路","港口","斑马线","人行道","交通标志","限速","红绿灯","防抱死制动系统","安全气囊","新能源汽车","加油站","收费站","共享单车","充电桩","网约车"],"计算机":["操作系统","Windows","Linux","macOS","Unix","安卓","iOS","编程语言","C语言","Java","C++","Python","TypeScript","JavaScript","Go","PHP","Ruby","Kotlin","数据结构","算法","数组","链表","栈","树","二叉树","哈希表","排序","递归","迭代","编译器","解释器","数据库","SQL","服务器","网络协议","TCP","HTTP","HTTPS","DNS","防火墙","计算机病毒","加密","哈希函数","公钥","私钥","区块链","人工智能","机器学习","深度学习","大语言模型","云计算","容器","虚拟机","分布式系统","并发","线程","进程","内存","开源","版本控制","应用程序接口","后端","前端"]};
    var ENC_REFS = /^(参考文献|参见|参考资料|外部链接|注释|延伸阅读|图集|画廊|参考|脚注)/;
    var ENC_TITLE_BAD = /(列表|年表|消歧义|分类|索引|大事记|作品集|列表$)/;
    var ENC_PUNCT = '，。！？；：、（）《》“”‘’—…·,.!?;:()[]<>"\'~`@#$%^&*+=|\\/ ';
    var ENC_LIMIT = 6;
    // 关掉弹窗时不销毁棋局：下次点图标接着上次的盘面，不重新取题
    var ENC_LAST = null;

    function encIsPunct(ch) {
      return ENC_PUNCT.indexOf(ch) >= 0 || /\s/.test(ch);
    }

    // 剥掉正文里泄底的外语括号：猫（英语：cat）、狮（学名：Panthera leo）。
    // 两条规则：① 括号内以「英语：/学名：」这类语言标记词开头 → 整个括号删；
    // ② 括号内一个汉字都没有、却有字母 → 也删（抓无标记词的（Felis catus））。
    // 只动括号内的，正文句子里的正常英文（人名、术语）不碰。
    var ENC_FOREIGN_LANG = /(?:英语|英文|学名|拉丁文|拉丁学名|日文|日语|韩语|朝鲜语|法语|德语|俄语|西班牙语|葡萄牙语|意大利语|阿拉伯语|希腊语|梵语|藏语|蒙古语|满语|希伯来语|波斯语|荷兰语|泰语|越南语|印尼语)[：:]/;
    function encStripForeign(s) {
      return String(s)
        .replace(new RegExp('（' + ENC_FOREIGN_LANG.source + '[^（）]*）', 'g'), '')
        .replace(/（[^（）]*）/g, function (m) {
          // 无汉字但有字母 → 外语/缩写，删；纯数字括号（生卒年如（206－278））留着
          return /[\u4e00-\u9fa5]/.test(m) || !/[A-Za-z]/.test(m) ? m : '';
        });
    }

    // 把整篇纯文本切成正文段：丢章节小标题，参考文献之后一律不要
    function encPickText(extract) {
      var lines = String(extract || '').split(/\r?\n/);
      var out = [];
      for (var i = 0; i < lines.length; i++) {
        // 先剥外语括号再切段，标题字校验用的也是干净正文
        var s = encStripForeign(lines[i].trim());
        if (!s) continue;
        if (ENC_REFS.test(s)) break;
        // 章节标题：很短且没有句读，正文里不该出现
        if (s.length <= 12 && !/[，。；：、！？“”]/.test(s)) continue;
        out.push(s);
      }
      return out;
    }

    function encRow(text, isTitle) {
      var row = { title: !!isTitle, cells: [] };
      Array.from(text).forEach(function (ch) {
        row.cells.push({ ch: ch, s: encIsPunct(ch) ? 0 : 1 });
      });
      return row;
    }

    // 校验并造棋盘：标题 1–8 汉字、正文 300 字起、标题每个字都要在正文里出现
    // preferTitle 是题库里的简体词：求闻会把「兔子」跳成「兔」、把「绵羊」回成「綿羊」，展示要用我们的词
    function encBuild(page, preferTitle) {
      var title = String(preferTitle || (page && page.title) || '').trim();
      // 题库里有 Linux / Java / 哆啦A梦 这类词，拉丁字母和数字也算合法字符
      if (!/^[\u4e00-\u9fa5A-Za-z0-9+#.]{1,12}$/.test(title) || ENC_TITLE_BAD.test(title)) {
        return { ok: false, reason: 'title' };
      }
      var paras = encPickText(page.extract);
      var kept = [];
      var body = '';
      for (var i = 0; i < paras.length; i++) {
        if (body.length >= 300) break;
        kept.push(paras[i]);
        body += paras[i];
      }
      if (body.length < 300) return { ok: false, reason: 'short' };
      // 第一段就超 620 字，多半是术语堆砌，猜起来没节奏
      if (kept[0] && kept[0].length > 620) return { ok: false, reason: 'long' };
      for (var j = 0; j < title.length; j++) {
        if (body.indexOf(title.charAt(j)) < 0) return { ok: false, reason: 'char' };
      }
      var rows = [encRow(title, true)];
      for (var k = 0; k < kept.length; k++) rows.push(encRow(kept[k], false));
      return { ok: true, game: { title: title, rows: rows, total: 0, hits: 0, history: [], done: false } };
    }

    function encUrl(params) {
      var q = ['action=query', 'format=json', 'variant=zh-cn', 'prop=extracts', 'explaintext=1',
        'redirects=1', 'exlimit=max', 'origin=*'];
      return ENC_API + '?' + q.concat(params).join('&');
    }

    // 从题库随机抽一个标题；库空返回 null
    function encPickBank() {
      var cats = Object.keys(ENC_BANK);
      if (!cats.length) return null;
      var cat = cats[Math.floor(Math.random() * cats.length)];
      var list = ENC_BANK[cat] || [];
      if (!list.length) return null;
      return { title: list[Math.floor(Math.random() * list.length)], cat: cat };
    }

    function encPages(json) {
      var pages = (json && json.query && json.query.pages) || {};
      return Object.keys(pages).map(function (k) { return pages[k]; })
        .filter(function (p) { return p && !p.missing && p.extract; });
    }

    // 预猜测词组：配置里英文逗号分隔的字符串拆成按钮数组；trim 去空组，长度不限（按钮行自动换行）
    function encPresetList(raw) {
      if (typeof raw !== 'string') return [];
      // 词中间的空白也一并滤掉（\s 含全角空格 U+3000），按钮上不留「一 个」这种词
      return raw.split(',').map(function (s) { return s.replace(/\s+/g, ''); })
        .filter(function (s) { return s.length > 0; });
    }

    // 游戏本体：一次只猜一个字，标题那一行全猜出来就赢，剩余未猜的转灰揭晓
    function EncyclopediaModal(props) {
      var t = props.t;
      var presets = encPresetList(props.presets);
      var dismiss = useModalDismiss(props.onClose);
      var mask = useMaskClose(dismiss.requestClose);
      var cached = ENC_LAST;
      var phaseState = React.useState(cached ? cached.phase : 'load');
      var phase = phaseState[0], setPhase = phaseState[1];
      var tipState = React.useState(cached ? cached.tip : '');
      var tip = tipState[0], setTip = tipState[1];
      var gameState = React.useState(cached ? cached.game : null);
      var game = gameState[0], setGame = gameState[1];
      var inputState = React.useState('');
      var input = inputState[0], setInput = inputState[1];
      var spinState = React.useState(0);
      var spin = spinState[0], setSpin = spinState[1];
      // 首帧带着旧棋局回来时不取题，只有点「换一篇」才会重新打乱
      var skipRef = React.useRef(!!(cached && cached.phase === 'play' && cached.game));

      React.useEffect(function () {
        if (phase === 'play' && game) {
          ENC_LAST = { phase: phase, game: game, tip: tip };
        }
      }, [phase, game, tip]);

      React.useEffect(function () {
        function onKey(e) { if (e.key === 'Escape') dismiss.requestClose(); }
        document.addEventListener('keydown', onKey, true);
        return function () { document.removeEventListener('keydown', onKey, true); };
      }, []);

      // 开局 / 换一篇：最多 6 轮，每轮 10 条随机条目，逐条校验，不合格就提示原因再抽
      React.useEffect(function () {
        if (skipRef.current) { skipRef.current = false; return undefined; }
        var cancelled = false;
        var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        setPhase('load');
        setGame(null);
        setInput('');
        setTip('');
        function fail(code) {
          if (cancelled) return;
          setPhase('error');
          setTip(t('enc.bad.' + (code || 'fetch')));
        }
        function round(n, lastCode) {
          if (cancelled) return;
          if (n > ENC_LIMIT) { fail(lastCode || 'fetch'); return; }
          var bank = encPickBank();
          // 题库优先；空库时退回随机。多条标题一起要全文只会回来第一条，所以随机分支只取导语
          var params = bank
            ? ['titles=' + encodeURIComponent(bank.title), 'exchars=1400']
            : ['generator=random', 'grnnamespace=0', 'grnlimit=10', 'exintro=1', 'exchars=600'];
          var tag = t('enc.attempt').replace('{n}', String(n));
          setTip(lastCode ? t('enc.bad.' + lastCode) + ' · ' + tag : tag);
          fetch(encUrl(params), ctrl ? { signal: ctrl.signal } : undefined)
            .then(function (r) { return r.json(); })
            .then(function (json) {
              if (cancelled) return;
              var pages = encPages(json);
              for (var i = 0; i < pages.length; i++) {
                var built = encBuild(pages[i], bank ? bank.title : '');
                if (built.ok) {
                  if (bank) built.game.cat = bank.cat;
                  setGame(built.game);
                  setPhase('play');
                  setTip('');
                  return;
                }
                lastCode = built.reason;
              }
              setTimeout(function () { round(n + 1, lastCode || 'fetch'); }, 320);
            })
            .catch(function () { if (!cancelled) fail('fetch'); });
        }
        round(1, '');
        return function () { cancelled = true; if (ctrl) ctrl.abort(); };
      }, [spin]);

      // 一次可输入多个字：按顺序逐个当单字猜，重复/标点跳过并给提示
      function guessMany(chars) {
        var g = game;
        if (!g || g.done || !chars.length) return;
        var rows = g.rows;
        var history = g.history;
        var total = g.total;
        var hits = g.hits;
        for (var i = 0; i < chars.length; i++) {
          var ch = chars[i];
          if (encIsPunct(ch)) continue;
          if (history.some(function (x) { return x.ch === ch; })) continue;
          var hit = false;
          rows = rows.map(function (row) {
            return { title: row.title, cells: row.cells.map(function (c) {
              if (c.ch === ch && c.s === 1) { hit = true; return { ch: c.ch, s: 2 }; }
              return c;
            }) };
          });
          total += 1;
          if (hit) hits += 1;
          history = history.concat([{ ch: ch, ok: hit }]);
          var won = rows[0].cells.every(function (c) { return c.s === 2 || c.s === 0; });
          if (won) {
            rows = rows.map(function (row) {
              return { title: row.title, cells: row.cells.map(function (c) {
                return c.s === 1 ? { ch: c.ch, s: 3 } : c;
              }) };
            });
            setGame({ title: g.title, cat: g.cat, rows: rows, done: true, total: total, hits: hits, history: history });
            return;
          }
        }
        setGame({ title: g.title, cat: g.cat, rows: rows, done: false, total: total, hits: hits, history: history });
      }

      function submit() {
        // 中间空格一样滤掉：输入「一 个」等价「一个」，空格不算字也不显示
        var raw = String(input || '').replace(/\s+/g, '');
        setInput('');
        if (!raw) return;
        guessMany(Array.from(raw));
      }

      // 放弃：不判胜负，把剩下的字全部揭晓
      function giveUp() {
        var g = game;
        if (!g || g.done) return;
        var rows = g.rows.map(function (row) {
          return { title: row.title, cells: row.cells.map(function (c) {
            return c.s === 1 ? { ch: c.ch, s: 3 } : c;
          }) };
        });
        setGame({ title: g.title, cat: g.cat, rows: rows, done: true, total: g.total, hits: g.hits, history: g.history });
      }

      var body;
      if (phase !== 'play' || !game) {
        body = h('div', { className: 'wcd-enc-load', 'data-bad': phase === 'error' ? 'true' : 'false' },
          h('span', null, phase === 'error' ? tip || t('enc.bad.fetch') : t('enc.loading')),
          phase !== 'error' && tip ? h('span', { className: 'wcd-enc-attempt' }, tip) : null,
          phase === 'error'
            ? h('button', { type: 'button', className: 'wcd-enc-new', onClick: function (e) {
                e.stopPropagation();
                setSpin(spin + 1);
              } }, t('enc.retry'))
            : null);
      } else {
        body = h('div', { className: 'wcd-enc-body' }, game.rows.map(function (row, ri) {
          return h('p', {
            key: 'p' + ri,
            className: 'wcd-enc-p',
            'data-title': row.title ? 'true' : 'false',
          }, row.cells.map(function (c, ci) {
            return h('span', {
              key: ri + '-' + ci,
              className: 'wcd-enc-c',
              'data-s': String(c.s),
            }, c.s === 1 ? '' : c.ch);
          }));
        }));
      }

      var rate = game && game.total ? Math.round(game.hits / game.total * 100) : 0;
      return h('div', Object.assign({ className: 'wcd-mask', 'data-closing': dismiss.closing ? 'true' : 'false' }, mask),
        h('div', { className: 'wcd-rgb wcd-enc', onClick: function (e) { e.stopPropagation(); } },
          h('div', { className: 'wcd-enc-head' },
            h('span', { className: 'wcd-enc-title' }, t('enc.title')),
            game && game.cat ? h('span', { className: 'wcd-enc-cat' },
              t('enc.cat').split('{c}')[0],
              h('span', { className: 'wcd-enc-catv' }, game.cat)) : null,
            h('button', { type: 'button', className: 'wcd-rgb-close', title: t('note.close'), onClick: function (e) {
              e.stopPropagation();
              dismiss.requestClose();
            } }, '×')),
          h('div', { className: 'wcd-enc-stat' },
            h('span', null, game ? t('enc.stats').replace('{n}', String(game.total)).replace('{r}', String(rate)) : ''),
            h('span', { className: 'wcd-enc-acts' },
              game && !game.done
                ? h('button', { type: 'button', className: 'wcd-enc-new', onClick: function (e) {
                    e.stopPropagation();
                    giveUp();
                  } }, t('enc.giveup'))
                : null,
              h('button', { type: 'button', className: 'wcd-enc-new', onClick: function (e) {
                e.stopPropagation();
                setSpin(spin + 1);
              } }, t('enc.new')))),
          body,
          // 猜错的字集中排在底部：红底白字
          game && game.history.some(function (x) { return !x.ok; })
            ? h('div', { className: 'wcd-enc-miss' },
                game.history.filter(function (x) { return !x.ok; }).map(function (x, i) {
                  return h('span', { key: 'm' + i }, x.ch);
                }))
            : null,
          h('div', { className: 'wcd-enc-bar' },
            h('input', {
              className: 'wcd-enc-in',
              value: input,
              spellCheck: false,
              autoFocus: true,
              disabled: !game || game.done,
              onChange: function (e) { setInput(e.target.value); },
              onKeyDown: function (e) {
                if (e.key === 'Enter') { e.stopPropagation(); submit(); }
                else e.stopPropagation();
              },
            }),
            h('button', { type: 'button', className: 'wcd-enc-go', disabled: !game || game.done, onClick: function (e) {
              e.stopPropagation();
              submit();
            } }, t('enc.guess'))),
          // 预猜测词组：一键连猜组内每个字，与在输入框打整组再回车等价
          presets.length
            ? h('div', { className: 'wcd-enc-presets' },
                presets.map(function (w, i) {
                  return h('button', { type: 'button', key: 'p' + i, className: 'wcd-enc-preset', disabled: !game || game.done, onClick: function (e) {
                    e.stopPropagation();
                    guessMany(Array.from(w));
                  } }, w);
                }),
                // 全猜：把所有词组的字合并去重，一次当单字全猜一遍
                h('button', { type: 'button', key: 'pall', className: 'wcd-enc-preset wcd-enc-preset-all', disabled: !game || game.done, onClick: function (e) {
                  e.stopPropagation();
                  var seen = {};
                  var chars = [];
                  presets.forEach(function (w) {
                    Array.prototype.forEach.call(w, function (ch) {
                      if (!seen[ch]) { seen[ch] = true; chars.push(ch); }
                    });
                  });
                  guessMany(chars);
                } }, t('enc.all')))
            : null));
    }


    // 便笺图标：黄色便利贴，右下角折起
        // 一张便笺：顶栏中间三横能拖、右上角 × 表示办完、正文多高它就多高
    function NoteCard(props) {
      var note = props.note;
      var ctx = props.ctx;
      var t = props.t;
      var posState = React.useState({ x: Number(note.x) || 0, y: Number(note.y) || 0 });
      var pos = posState[0];
      var setPos = posState[1];
      var startRef = React.useRef(null);
      var posRef = React.useRef(pos);
      var taRef = React.useRef(null);
      posRef.current = pos;

      // 正文变长变短，输入框跟着长高，不出现内部滚动条
      React.useEffect(function () {
        var el = taRef.current;
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = Math.max(52, el.scrollHeight) + 'px';
      }, [note.text]);

      function onDown(e) {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        startRef.current = { x: e.clientX, y: e.clientY, px: posRef.current.x, py: posRef.current.y };
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch (err) {
          /* 没有指针捕获也能拖，只是移出把手会断 */
        }
      }
      function onMove(e) {
        var s = startRef.current;
        if (!s) return;
        var vw = (typeof window !== 'undefined' && window.innerWidth) || 1280;
        var vh = (typeof window !== 'undefined' && window.innerHeight) || 800;
        var nx = Math.min(Math.max(0, s.px + (e.clientX - s.x)), Math.max(0, vw - 240));
        var ny = Math.min(Math.max(0, s.py + (e.clientY - s.y)), Math.max(0, vh - 40));
        var next = { x: nx, y: ny };
        posRef.current = next;
        setPos(next);
      }
      function onUp() {
        if (!startRef.current) return;
        startRef.current = null;
        // 松手才落盘，拖动过程不写配置
        setNotePos(ctx, note.id, Math.round(posRef.current.x), Math.round(posRef.current.y));
      }

      return h(
        'div',
        { className: 'wcd-note', style: { left: Math.round(pos.x) + 'px', top: Math.round(pos.y) + 'px' } },
        h(
          'div',
          {
            className: 'wcd-note-head',
            onPointerDown: onDown,
            onPointerMove: onMove,
            onPointerUp: onUp,
            onPointerCancel: onUp,
          },
          h(
            'span',
            { className: 'wcd-note-grip', 'aria-hidden': 'true' },
            h('span', { className: 'wcd-note-grip-bar' }),
            h('span', { className: 'wcd-note-grip-bar' }),
            h('span', { className: 'wcd-note-grip-bar' }),
          ),
          h(
            'button',
            {
              className: 'wcd-note-close',
              type: 'button',
              title: t('note.done'),
              'aria-label': t('note.done'),
              onPointerDown: function (e) { e.stopPropagation(); },
              onClick: function (e) {
                e.stopPropagation();
                doneNote(ctx, note.id);
              },
            },
            '×',
          ),
        ),
        h('textarea', {
          className: 'wcd-note-body',
          ref: taRef,
          value: note.text,
          placeholder: t('note.ph'),
          spellCheck: false,
          onChange: function (e) {
            setNoteText(ctx, note.id, e.target.value);
            noteNotify();
          },
        }),
      );
    }

    function NoteLayer(props) {
      return h(
        'div',
        { className: 'wcd-note-layer' },
        props.notes.map(function (n) {
          return h(NoteCard, { key: n.id, note: n, ctx: props.ctx, t: props.t });
        }),
      );
    }

    function KbdPanel(props) {
      // 位置记在配置里：打开时从 props 读回上次拖到的偏移
      var dragState = React.useState({
        dx: Number(props.initialX) || 0,
        dy: Number(props.initialY) || 0,
      });
      var drag = dragState[0];
      var setDrag = dragState[1];
      // 一键收割的自增版本号：收获后立刻重渲染键盘（满级格子瞬间变荒地），不等父级的秒级 tick
      var reapedState = React.useState(0);
      var bumpReaped = reapedState[1];
      var startRef = React.useRef(null);
      var dragRef = React.useRef(drag);
      dragRef.current = drag;

      // 配置可能晚于组件就绪：到位后把记忆位置补上，避免先停在右下角
      React.useEffect(function () {
        if (startRef.current) return;
        setDrag({ dx: Number(props.initialX) || 0, dy: Number(props.initialY) || 0 });
      }, [props.initialX, props.initialY]);

      function onDown(e) {
        if (e.button !== 0) return;
        e.preventDefault();
        startRef.current = {
          x: e.clientX,
          y: e.clientY,
          dx: dragRef.current.dx,
          dy: dragRef.current.dy,
        };
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch (err) {
          /* 没有指针捕获也能拖，只是移出把手会断 */
        }
      }
      function onMove(e) {
        var s = startRef.current;
        if (!s) return;
        var next = { dx: s.dx + (e.clientX - s.x), dy: s.dy + (e.clientY - s.y) };
        dragRef.current = next;
        setDrag(next);
      }
      function onUp() {
        var s = startRef.current;
        startRef.current = null;
        if (!s) return;
        // 松手才落盘，拖动过程不写配置
        if (props.onDrop) {
          props.onDrop(Math.round(dragRef.current.dx), Math.round(dragRef.current.dy));
        }
      }

      var shift = 'translate(' + Math.round(drag.dx) + 'px,' + Math.round(drag.dy) + 'px)';

      // 尺寸档：small 0.85 / medium 1 / large 1.5；屏幕放不下时按视口自动收窄
      var size = props.size || 'medium';
      var scale = size === 'large' ? 1.5 : size === 'small' ? 0.85 : 1;
      if (typeof window !== 'undefined' && window.innerWidth > 0) {
        var maxK = (window.innerWidth - 60) / 780;
        if (maxK > 0 && maxK < scale) scale = maxK;
      }
      return h(
        'div',
        { className: 'wcd-kbd-wrap', style: { transform: shift } },
        h(
          'div',
          {
            className: 'wcd-kbd-win',
            'data-anim': props.animate ? 'true' : 'false',
            style: { transform: 'scale(' + scale.toFixed(3) + ')' },
          },
        // 关闭按钮浮在小键盘第一行最右列，三横线把手在它左边一格
        h('button', { className: 'wcd-kbd-close', type: 'button', onClick: props.onClose }, '×'),
        // 一键收割：把手左边一格；场上没有满级作物时置灰（ripe 由父级轮询传入）
        h(
          'button',
          {
            className: 'wcd-kbd-reap',
            type: 'button',
            title: props.t ? props.t('keymap.reap') : '',
            disabled: props.ripe === false,
            onClick: function () {
              var got = harvestAll(props.ctx);
              if (got > 0) bumpReaped(reapedState[0] + 1);
              if (props.onReaped) props.onReaped();
            },
          },
          h(
            'svg',
            { className: 'wcd-kbd-reap-svg', viewBox: '0 0 16 16', 'aria-hidden': 'true' },
            // 镰刀：左边一弯月牙刃 + 一根斜杆
            h('path', {
              d: 'M5.6 3.9C3.4 2.2 1 3 .8 5.7',
              fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round',
            }),
            h('path', {
              d: 'M5.6 3.9L12 13.4',
              fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round',
            }),
          ),
        ),
        h(
          'div',
          {
            className: 'wcd-kbd-grip',
            onPointerDown: onDown,
            onPointerMove: onMove,
            onPointerUp: onUp,
            onPointerCancel: onUp,
          },
          h('span', { className: 'wcd-kbd-grip-bar' }),
          h('span', { className: 'wcd-kbd-grip-bar' }),
          h('span', { className: 'wcd-kbd-grip-bar' }),
        ),
          h(FarmDeco),
          h(KeyBoard, { stats: KEY_STATS, t: props.t, ctx: props.ctx }),
        ),
      );
    }

    // 未来 24 小时 / 未来 3 天：详情面板
    function WeatherPanel(props) {
      var wx = props.wx;
      var t = props.t;
      var open = props.open;
      var panelRef = props.panelRef;
      var stripRef = props.stripRef;
      var usageBlock = props.usageBlock;
      var has = wx && wx.code >= 0 && wx.city !== '';

      // 「今天 11-20」这种缩写不好认，展开成「11月20日」；英文界面给 Nov 20 这类月名
      function dayLabel(s) {
        var p = String(s || '').split('-');
        if (p.length !== 2) return s || '';
        var m = Number(p[0]);
        var d = Number(p[1]);
        if (/[\u4e00-\u9fa5]/.test(t('panel.today'))) return m + '月' + d + '日';
        return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] + ' ' + d;
      }

      // 内容永远是数组：空态（没有天气）也要能展开，绝不能拿单个元素去 spread
      var body = [];
      if (props.almanacBlock) body.push(props.almanacBlock);
      if (usageBlock) body.push(usageBlock);
      if (!has) {
        body.push(h('div', { className: 'wcd-empty', key: 'empty' }, t('panel.empty')));
      } else {
        body.push(
          h(
            'div',
            { className: 'wcd-panel-head', key: 'head' },
            h(WeatherGlyph, { code: wx.code, size: 14 }),
            h('span', { className: 'wcd-city' }, wx.city),
            h('span', { className: 'wcd-head-wx' }, weatherText(wx.code, t)),
            h('span', { className: 'wcd-head-temp' }, tempText(wx.temp)),
            h('span', { className: 'wcd-head-dim' }, t('panel.feels') + ' ' + tempText(wx.feels)),
            h('span', { className: 'wcd-head-dim' }, tempText(wx.low) + '~' + tempText(wx.high)),
            h(RefreshBtn, {
              label: t('panel.refresh'),
              spin: props.spin === true,
              ok: props.ok === true,
              onClick: props.onRefreshWx,
            }),
          ),
          wx.error
            ? h('div', { className: 'wcd-err', key: 'wxerr' }, t('panel.error') + wx.error)
            : null,
          h(
            'div',
            { className: 'wcd-strip-wrap', key: 'stripwrap' },
            h(
              'div',
              { className: 'wcd-strip', ref: stripRef },
              wx.hours.map(function (item, i) {
                var hh = Number(String(item.t || '').slice(0, 2));
                var mark = (props.workMarks && props.workMarks[hh]) || '';
                return h(
                  'div',
                  {
                    className: 'wcd-cell',
                    key: 'h' + i,
                    style: { background: hourTint(hh) },
                    'data-light': hourTone(hh),
                    'data-first': i === 0 ? 'true' : 'false',
                    'data-work': mark || 'false',
                    title: mark ? t('panel.work.' + mark) : undefined,
                  },
                  h('span', { className: 'wcd-cell-time' }, String(item.t || '')),
                  h('span', { className: 'wcd-cell-temp' }, tempText(item.temp)),
                  h('span', { className: 'wcd-cell-wx' }, weatherText(item.code, t)),
                  h(WeatherGlyph, { code: item.code, size: 14 }),
                );
              }),
            ),
          ),
          h(
            'div',
            { className: 'wcd-days', key: 'days' },
            wx.days.slice(0, 3).map(function (day, i) {
              var name = i === 0 ? t('panel.today') : i === 1 ? t('panel.tomorrow') : t('panel.after');
              return h(
                'div',
                { className: 'wcd-day', key: 'd' + i },
                h('span', { className: 'wcd-day-name' }, name + ' ' + dayLabel(day.d)),
                h('span', { className: 'wcd-day-temp' }, tempText(day.min) + '~' + tempText(day.max)),
                h('span', { className: 'wcd-day-wx' }, weatherText(day.code, t)),
                h(WeatherGlyph, { code: day.code, size: 14 }),
              );
            }),
          ),
        );
        if (wx.error) body.push(h('div', { className: 'wcd-stale', key: 'stale' }, t('panel.stale')));
      }


      return h(
        'div',
        {
          className: 'wcd-panel',
          ref: panelRef,
          'data-out': props.leaving ? 'true' : 'false',
          style: { left: open.left + 'px', top: open.top + 'px', width: open.width + 'px' },
          // 鼠标停在详情页里不收起；挪出去重新起 200ms 计时
          onPointerEnter: props.onEnter,
          onPointerLeave: props.onLeave,
        },
        ...body,
      );
    }

    // 彩色天气图标：形状 + 固定色值（图标属于美术素材，不跟主题令牌走）
    const WX_COLOR = {
      clear: '#F2A93B',
      partly: '#E8A33D',
      cloudy: '#8B98A5',
      fog: '#9AA6B2',
      drizzle: '#6FA8E8',
      rain: '#4C8DFF',
      snow: '#8FD0FF',
      shower: '#4C8DFF',
      snowshower: '#8FD0FF',
      storm: '#A66BFF',
      unknown: '#9AA6B2',
    };

    // 两个半圆弧 + 两个箭头的手动刷新图标；spinning 时整枚图标匀速转
    function RefreshIcon() {
      return h(
        'svg',
        { className: 'wcd-refresh-ico', viewBox: '0 0 16 16', width: 13, height: 13, 'aria-hidden': 'true', focusable: 'false' },
        h('path', { d: 'M2.4 8.6A6 6 0 0 1 12 4.2', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }),
        h('path', { d: 'M13.6 7.4A6 6 0 0 1 4 11.8', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }),
        h('path', { d: 'M12.1 1.9v3.2H8.9', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        h('path', { d: 'M3.9 14.1v-3.2h3.2', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      );
    }

    // 刷新成功的绿色对勾：只在 props.ok 为真时出现，靠 setTimeout 一秒后卸载
    function RefreshOk() {
      return h(
        'svg',
        { className: 'wcd-refresh-ok', viewBox: '0 0 16 16', width: 12, height: 12, 'aria-hidden': 'true', focusable: 'false' },
        h('path', {
          d: 'M3.2 8.4l3.1 3.1 6.5-6.8',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      );
    }

    // 首行最右侧的小按钮：点一下让宿主立刻补刷一次；成功时左边先闪一枚对勾
    function RefreshBtn(props) {
      return h(
        'span',
        { className: 'wcd-refresh-group' },
        props.ok ? h(RefreshOk) : null,
        h(
          'button',
          {
            className: 'wcd-refresh',
            type: 'button',
            title: props.label,
            'aria-label': props.label,
            'data-spin': props.spin ? 'true' : 'false',
            onClick: function (e) {
              e.stopPropagation();
              e.preventDefault();
              if (props.onClick) props.onClick();
            },
          },
          h(RefreshIcon),
        ),
      );
    }

    function WeatherGlyph(props) {
      var kind = WX_GROUP[props.code] || 'unknown';
      var size = props.size || 14;
      var color = WX_COLOR[kind] || WX_COLOR.unknown;

      function cloud(dx, dy, fill) {
        return h('path', {
          d: 'M4.9 10.9h5.9a2.3 2.3 0 0 0 .2-4.6 3.3 3.3 0 0 0-6.3-.7 2.2 2.2 0 0 0 .2 5.3Z',
          fill: fill || color,
          transform: 'translate(' + (dx || 0) + ',' + (dy || 0) + ')',
        });
      }

      function drops(y, n) {
        var list = [];
        for (var i = 0; i < n; i++) {
          list.push(h('path', {
            d: 'M' + (5.6 + i * 2.1) + ' ' + y + 'v1.6',
            stroke: color,
            strokeWidth: 1.5,
            strokeLinecap: 'round',
          }));
        }
        return list;
      }

      var kids;
      if (kind === 'clear') {
        kids = [
          h('circle', { cx: 8, cy: 8, r: 3.1, fill: '#F2A93B' }),
          h(
            'g',
            { stroke: '#F2A93B', strokeWidth: 1.5, strokeLinecap: 'round' },
            h('path', { d: 'M8 1.5v1.7' }),
            h('path', { d: 'M8 12.8v1.7' }),
            h('path', { d: 'M1.5 8h1.7' }),
            h('path', { d: 'M12.8 8h1.7' }),
            h('path', { d: 'M3.4 3.4l1.2 1.2' }),
            h('path', { d: 'M11.4 11.4l1.2 1.2' }),
            h('path', { d: 'M12.6 3.4l-1.2 1.2' }),
            h('path', { d: 'M4.6 11.4l-1.2 1.2' }),
          ),
        ];
      } else if (kind === 'partly') {
        kids = [
          h('circle', { cx: 10.6, cy: 5.4, r: 2.4, fill: '#F2A93B' }),
          h(
            'g',
            { stroke: '#F2A93B', strokeWidth: 1.3, strokeLinecap: 'round' },
            h('path', { d: 'M10.6 1.6v1.1' }),
            h('path', { d: 'M14.4 5.4h-1.1' }),
            h('path', { d: 'M13.3 2.7l-.8.8' }),
            h('path', { d: 'M13.3 8.1l-.8-.8' }),
          ),
          cloud(0, 2.4, '#8B98A5'),
        ];
      } else if (kind === 'cloudy') {
        kids = [cloud(0, 0, '#8B98A5')];
      } else if (kind === 'fog') {
        kids = [
          cloud(0, -1.2, '#9AA6B2'),
          h(
            'g',
            { stroke: '#9AA6B2', strokeWidth: 1.4, strokeLinecap: 'round' },
            h('path', { d: 'M4.6 12.4h6.4' }),
            h('path', { d: 'M6 14.2h5' }),
          ),
        ];
      } else if (kind === 'drizzle') {
        kids = [cloud(0, -0.8, '#8FA9C4'), h('g', null, ...drops(11.6, 2))];
      } else if (kind === 'snow' || kind === 'snowshower') {
        kids = [
          cloud(0, -0.8, '#9FB6C9'),
          h(
            'g',
            { fill: '#8FD0FF' },
            h('circle', { cx: 5.6, cy: 12.4, r: 0.9 }),
            h('circle', { cx: 8, cy: 12.4, r: 0.9 }),
            h('circle', { cx: 10.4, cy: 12.4, r: 0.9 }),
          ),
        ];
      } else if (kind === 'storm') {
        kids = [
          cloud(0, 0, '#8B98A5'),
          h('path', { d: 'M8.6 10.4 6.7 13.6h1.6l-.6 2 2.4-3.1H8.7l.7-2.1Z', fill: '#A66BFF' }),
        ];
      } else if (kind === 'rain' || kind === 'shower') {
        kids = [cloud(0, -0.8, '#8FA9C4'), h('g', null, ...drops(11.6, 3))];
      } else {
        kids = [h('circle', { cx: 8, cy: 8, r: 3, fill: color })];
      }

      return h(
        'svg',
        {
          className: 'wcd-glyph',
          viewBox: '0 0 16 16',
          width: size,
          height: size,
          'aria-hidden': true,
          focusable: false,
        },
        ...kids,
      );
    }

    // 同一个组件服务两个席位：seat='header' 走布局内的胶囊，seat='float' 走可拖动浮窗。
    function WorkCountdown(props) {
      var ctx = props.ctx;
      var t = props.t;
      var cfg = useConfig(ctx);
      var now = useNow();
      var dragState = React.useState(null);
      var drag = dragState[0];
      var setDrag = dragState[1];
      var openState = React.useState(null);
      var open = openState[0];
      var setOpen = openState[1];
      var leavingState = React.useState(false);
      var leaving = leavingState[0];
      var setLeaving = leavingState[1];
      var leaveTimerRef = React.useRef(null);
      var exitTimerRef = React.useRef(null);
      var closeRef = React.useRef(null);
      var placeRef = React.useRef(null);
      var openRef = React.useRef(null);
      var startRef = React.useRef(null);
      var movedRef = React.useRef(false);
      var pendingRef = React.useRef(null);
      var pillRef = React.useRef(null);
      var panelRef = React.useRef(null);
      var stripRef = React.useRef(null);
      var bonkState = React.useState(0);
      var bonk = bonkState[0];
      var setBonk = bonkState[1];
      // 便笺列表存在模块级（配置回读后直接可见），这里只用一个自增版本号触发重渲染
      var noteVersion = React.useState(0);
      // 颜色小窗：记住上一次输入，重新打开还在（QQ 吸色常常连着转好几个值）
      var rgbOpenState = React.useState(false);
      var rgbOpen = rgbOpenState[0];
      var setRgbOpen = rgbOpenState[1];
      // 时间戳小窗
      var tsOpenState = React.useState(false);
      var tsOpen = tsOpenState[0];
      var setTsOpen = tsOpenState[1];
      var b64OpenState = React.useState(false);
      var b64Open = b64OpenState[0];
      var setB64Open = b64OpenState[1];
      // 猜百科小窗
      var encOpenState = React.useState(false);
      var encOpen = encOpenState[0];
      var setEncOpen = encOpenState[1];
      // 数独小窗
      var sudOpenState = React.useState(false);
      var sudOpen = sudOpenState[0];
      var setSudOpen = sudOpenState[1];
      // 像素画小窗
      var drawOpenState = React.useState(false);
      var drawOpen = drawOpenState[0];
      var setDrawOpen = drawOpenState[1];
      // 宝可梦属性小窗
      var pokeOpenState = React.useState(false);
      var pokeOpen = pokeOpenState[0];
      var setPokeOpen = pokeOpenState[1];
      var setNoteVersion = noteVersion[1];
      React.useEffect(function () {
        var fn = function () { setNoteVersion(function (n) { return n + 1; }); };
        NOTE_SUBS.push(fn);
        return function () {
          var i = NOTE_SUBS.indexOf(fn);
          if (i >= 0) NOTE_SUBS.splice(i, 1);
          flushNotes(ctx);
        };
      }, []);
      // 木鱼上飘的「功德+1」：每条一个 id，动画结束自己摘掉，最多留 8 条
      var meritState = React.useState([]);
      var merits = meritState[0];
      var setMerits = meritState[1];
      var meritSeq = React.useRef(0);
      var guaState = React.useState(null);
      var gua = guaState[0];
      var setGua = guaState[1];
      var shakeState = React.useState(false);
      var shaking = shakeState[0];
      var setShaking = shakeState[1];
      var spinState = React.useState(0);
      var spin = spinState[0];
      var setSpin = spinState[1];
      var tarotState = React.useState(null);
      // 键盘浮窗的开关：独立于详情面板，开了就一直挂着
      var keyWinState = React.useState(false);
      var keyWin = keyWinState[0];
      var setKeyWin = keyWinState[1];
      // 场上有没有可收获的植物：定时看内存里的统计，出现/消失才重渲染
      var ripeState = React.useState(false);
      var ripeOn = ripeState[0];
      var setRipeOn = ripeState[1];
      // 手动刷新：写 ping 让宿主立刻补刷。天气和用量各有一套转圈 / 对勾，互不打断；
      // 转圈值就是「这次开始转的时间戳」（0 = 没在转），30 秒兜底用它计时
      var spinState = React.useState({ wx: 0, usage: 0 });
      var spinMap = spinState[0];
      var setSpinMap = spinState[1];
      var okState = React.useState({ wx: false, usage: false });
      var okMap = okState[0];
      var setOkMap = okState[1];
      var sigRef = React.useRef({ wx: null, usage: null });
      // 只改其中一边，另一边原样保留——这是「互不影响」的关键
      function patchSide(setter, which, value) {
        setter(function (prev) {
          var next = Object.assign({}, prev);
          next[which] = value;
          return next;
        });
      }
      function manualRefresh(which) {
        patchSide(setSpinMap, which, Date.now());
        // 先清掉旧对勾，连点两次也能各闪一次
        patchSide(setOkMap, which, false);
        persistPing(ctx);
      }
      // 快照指纹：at 变了＝这次成功了，errorAt 变了＝这次失败了。天气、用量各看各的
      function snapSig(snap) {
        if (!snap) return '';
        return String(snap.at || '') + '|' + String(snap.errorAt || '') + '|' + String(snap.error || '');
      }
      React.useEffect(function () {
        var wxSig = snapSig(cfg.weather);
        var usageSig = snapSig(cfg.usage);
        var prev = sigRef.current;
        sigRef.current = { wx: wxSig, usage: usageSig };
        // 首次挂载只记基线，不当作「请求回来了」
        var doneWx = spinMap.wx > 0 && prev.wx !== null && wxSig !== prev.wx;
        var doneUsage = spinMap.usage > 0 && prev.usage !== null && usageSig !== prev.usage;
        if (!doneWx && !doneUsage) return;
        if (doneWx) {
          patchSide(setSpinMap, 'wx', 0);
          if (!((cfg.weather && cfg.weather.error) || '')) patchSide(setOkMap, 'wx', true);
        }
        if (doneUsage) {
          patchSide(setSpinMap, 'usage', 0);
          if (!((cfg.usage && cfg.usage.error) || '')) patchSide(setOkMap, 'usage', true);
        }
      }, [cfg.weather, cfg.usage, spinMap]);
      // 兜底：按设置里的请求超时（默认 30 秒）停转圈，和宿主那边的判定窗口对齐
      var spinLimitMs = (Number(cfg.requestTimeoutSeconds) || 30) * 1000;
      React.useEffect(function () {
        if (!(spinMap.wx > 0)) return undefined;
        var id = setTimeout(function () { patchSide(setSpinMap, 'wx', 0); }, spinLimitMs);
        return function () { clearTimeout(id); };
      }, [spinMap.wx]);
      React.useEffect(function () {
        if (!(spinMap.usage > 0)) return undefined;
        var id = setTimeout(function () { patchSide(setSpinMap, 'usage', 0); }, spinLimitMs);
        return function () { clearTimeout(id); };
      }, [spinMap.usage]);
      // 对勾各管各的：一秒后自己消失，不影响另一边
      React.useEffect(function () {
        if (!okMap.wx) return undefined;
        var id = setTimeout(function () { patchSide(setOkMap, 'wx', false); }, 1000);
        return function () { clearTimeout(id); };
      }, [okMap.wx]);
      React.useEffect(function () {
        if (!okMap.usage) return undefined;
        var id = setTimeout(function () { patchSide(setOkMap, 'usage', false); }, 1000);
        return function () { clearTimeout(id); };
      }, [okMap.usage]);
      React.useEffect(function () {
        setRipeOn(keyStatsHasRipe());
        var id = setInterval(function () { setRipeOn(keyStatsHasRipe()); }, 3000);
        return function () { clearInterval(id); };
      }, []);
      var tarot = tarotState[0];
      var setTarot = tarotState[1];

      var isFloat = cfg.float === true;
      var seatIsFloat = props.seat === 'float';
      var wx = cfg.weather || normalizeWeather(null);
      var showWx = cfg.weatherVisible !== false && wx.code >= 0 && wx.city !== '';
      var usage = cfg.usage || normalizeUsage(null);
      // 只有真正拉到过用量才出环（缺 Key / 从没成功过时整组不画）
      var usageReady = cfg.usageVisible !== false && usage.at !== '' && usage.keyStatus !== 'missing';

      function usageItems(size, withReset) {
        var rows = [
          ['usage.5h', usage.rolling],
          ['usage.week', usage.weekly],
          ['usage.month', usage.monthly],
        ];
        return rows.map(function (row, i) {
          var reset = withReset ? resetText(row[1].resetsAt) : '';
          return h(
            'span',
            { className: 'wcd-usage-item', key: 'u' + i },
            h(UsageRing, { percent: row[1].percent, size: size }),
            h('span', { className: 'wcd-usage-label' }, t(row[0])),
            reset ? h('span', { className: 'wcd-usage-reset' }, reset) : null,
          );
        });
      }

      // 今日黄历：面板最顶上的一块，像日历页
      var al = cfg.almanac || normalizeAlmanac(null);
      function alDate(iso) {
        var p = String(iso || '').split('-');
        if (p.length !== 3) return iso || '';
        var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
        var wd = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()] || '';
        return Number(p[1]) + '月' + Number(p[2]) + '日 ' + wd;
      }
      function alRow(kind, text, items) {
        if (!items.length) return null;
        return h(
          'div',
          { className: 'wcd-al-row' },
          h('span', { className: 'wcd-al-tag', 'data-k': kind }, text),
          h(
            'span',
            { className: 'wcd-al-items' },
            items.map(function (x, i) { return h('span', { className: 'wcd-al-item', key: kind + i }, x); }),
          ),
        );
      }
      var almanacBlock = al.date
        ? h(
            'div',
            { className: 'wcd-almanac', key: 'almanac' },
            h(
              'div',
              { className: 'wcd-al-top' },
              h('span', { className: 'wcd-al-date' }, alDate(al.date)),
              h('span', { className: 'wcd-al-lunar' }, al.lunar),
            ),
            h(
              'div',
              { className: 'wcd-al-meta' },
              h('span', null, al.ganzhi),
              al.tianShen
                ? h('span', null, al.tianShen + (al.tianShenType ? ' · ' + al.tianShenType : ''))
                : null,
            ),
            (function () {
              // 「冲(壬辰)龙」→「冲龙」：去掉括号里的干支，只留生肖，好读
              var chongText = String(al.chong || '').replace(/^\([^)]*\)/, '').trim();
              var parts = [
                chongText ? '冲' + chongText : '',
                al.sha ? '煞' + al.sha : '',
                al.zhiXing ? al.zhiXing + '日' : '',
                al.xiu ? al.xiu + '宿' + (al.xiuLuck || '') : '',
              ].filter(Boolean);
              return parts.length ? h('div', { className: 'wcd-al-meta' }, parts.join(' · ')) : null;
            })(),
            alRow('yi', '宜', al.yi),
            alRow('ji', '忌', al.ji),
          )
        : null;

      // 详情面板顶部的用量块：没数据时按真实原因给提示，开关关掉则整块不出现
      var usageHint =
        usage.keyStatus === 'missing'
          ? t('usage.hint')
          : usage.error
            ? usage.error
            : t('usage.loading');
      var usageBlock =
        cfg.usageVisible === false
          ? null
          : usageReady
            ? h(
                'div',
                { className: 'wcd-usage-block', key: 'usage' },
                h(
                  'div',
                  { className: 'wcd-usage-title' },
                  t('usage.title'),
                  h(RefreshBtn, {
                    label: t('usage.refresh'),
                    spin: spinMap.usage > 0,
                    ok: okMap.usage === true,
                    onClick: function () { manualRefresh('usage'); },
                  }),
                ),
                usage.error
                  ? h('div', { className: 'wcd-err', key: 'usageerr' }, t('usage.error') + usage.error)
                  : null,
                h('div', { className: 'wcd-usage-row' }, usageItems(34, true)),
              )
            : h('div', { className: 'wcd-usage-hint', key: 'usage', title: usageHint }, usageHint);

      // 客户端每秒重渲染时顺带检查快照是否过期：超过 1 小时就写 ping 让宿主补刷，
      // 这是系统睡眠导致宿主定时器停摆时的兜底
      var pingAtRef = React.useRef(0);
      React.useEffect(function () {
        var at = cfg.weather && cfg.weather.at ? Date.parse(cfg.weather.at) : 0;
        if (!at || Date.now() - at < 1200000) return;
        if (Date.now() - pingAtRef.current < 300000) return;
        pingAtRef.current = Date.now();
        persistPing(ctx);
      });

      // 浮窗挂上后回报一次自检（每个页面会话一次）
      React.useEffect(function () {
        if (!isFloat) return;
        reportDiag(
          ctx,
          'b' + Date.now().toString(36).slice(-3) + ';seat=' + floatSeat + ';mount=' + (seatIsFloat ? 'overlay' : 'fallback'),
        );
      }, [isFloat, seatIsFloat]);

      // 配置追上落点：这本就是同一次渲染（caughtUp 已让位移失效），这里只清状态
      React.useEffect(function () {
        var p = pendingRef.current;
        if (!p) return;
        if (Math.round(cfg.offsetX) === p.x && Math.round(cfg.offsetY) === p.y) {
          pendingRef.current = null;
          setDrag(null);
        }
      }, [cfg.offsetX, cfg.offsetY]);

      // 兜底：写入失败时别把位移永远挂在屏幕上
      React.useEffect(function () {
        if (!drag || !pendingRef.current) return undefined;
        var id = setTimeout(function () {
          if (pendingRef.current) {
            pendingRef.current = null;
            setDrag(null);
          }
        }, 1600);
        return function () { clearTimeout(id); };
      }, [drag]);

      // 卦象弹窗：Esc 关闭
      React.useEffect(function () {
        if (!gua && !tarot) return undefined;
        function onKey(e) {
          if (e.key === "Escape") {
            setGua(null);
            setTarot(null);
          }
        }
        document.addEventListener("keydown", onKey);
        return function () { document.removeEventListener("keydown", onKey); };
      }, [gua, tarot]);

      // 点击面板外面 / 按 Esc 收起
      React.useEffect(function () {
        if (!open) return undefined;
        function onDown(e) {
          var panel = panelRef.current;
          var pill = pillRef.current;
          if (panel && panel.contains(e.target)) return;
          if (pill && pill.contains(e.target)) return;
          if (closeRef.current) closeRef.current(false);
        }
        function onKey(e) {
          if (e.key === 'Escape' && closeRef.current) closeRef.current(false);
        }
        document.addEventListener('pointerdown', onDown, true);
        document.addEventListener('keydown', onKey);
        return function () {
          document.removeEventListener('pointerdown', onDown, true);
          document.removeEventListener('keydown', onKey);
        };
      }, [open]);

      // 浮窗会随 hover 展开 / 收起改变高度：详情页跟着重算位置，别被工具行顶住
      React.useEffect(function () {
        if (!open) return undefined;
        if (typeof ResizeObserver === "undefined") return undefined;
        var el = pillRef.current;
        if (!el) return undefined;
        var raf = null;
        var ro = new ResizeObserver(function () {
          if (raf) return;
          raf = requestAnimationFrame(function () {
            raf = null;
            if (!openRef.current || !placeRef.current || !pillRef.current) return;
            setOpen(placeRef.current(pillRef.current));
          });
        });
        ro.observe(el);
        return function () {
          ro.disconnect();
          if (raf) cancelAnimationFrame(raf);
        };
      }, [open ? 1 : 0]);

      // 卸载时清掉防抖与淡出计时器，避免在已卸载的组件上 setState
      React.useEffect(function () {
        return function () {
          if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
          if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
          leaveTimerRef.current = null;
          exitTimerRef.current = null;
        };
      }, []);

      // 24 小时横条：滚轮左右滑 + 按住鼠标拖拽滑（都挂原生监听，React 的 onWheel 是被动的）
      React.useEffect(function () {
        if (!open) return undefined;
        var el = stripRef.current;
        if (!el) return undefined;

        function onWheel(e) {
          if (el.scrollWidth <= el.clientWidth) return;
          var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
          if (!d) return;
          el.scrollLeft += d;
          e.preventDefault();
        }

        // 拖拽：按下记录起点，移动时反向改 scrollLeft；指针捕获保证移出面板也跟手
        var pan = { active: false, x: 0, left: 0 };
        function onDown(e) {
          if (e.button !== 0) return;
          if (el.scrollWidth <= el.clientWidth) return;
          pan.active = true;
          pan.x = e.clientX;
          pan.left = el.scrollLeft;
          try {
            el.setPointerCapture(e.pointerId);
          } catch (err) {
            /* 没有指针捕获也能拖，只是移出面板会断 */
          }
        }
        function onMove(e) {
          if (!pan.active) return;
          var dx = e.clientX - pan.x;
          if (dx) el.scrollLeft = pan.left - dx;
          e.preventDefault();
        }
        function onUp() {
          pan.active = false;
        }

        el.addEventListener('wheel', onWheel, { passive: false });
        el.addEventListener('pointerdown', onDown);
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', onUp);
        el.addEventListener('pointercancel', onUp);
        return function () {
          el.removeEventListener('wheel', onWheel);
          el.removeEventListener('pointerdown', onDown);
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerup', onUp);
          el.removeEventListener('pointercancel', onUp);
        };
      }, [open]);

      // 浮窗模式下：浮层席位出画；浮层席位登记失败时由头部席位兜底出画。
      // 头部模式下：只有头部席位出画。
      if (isFloat) {
        if (!seatIsFloat && floatSeat === 'overlay') return null;
      } else if (seatIsFloat || props.seat !== 'header') {
        return null;
      }

      var info = describe(cfg, now, t);

      // 24 小时横条里的工作时段标记：取最近的整点，等距时落到较早那格（8:30 → 8:00）
      var workMarks = (function () {
        var map = {};
        function mark(hhmm, kind) {
          var p = String(hhmm || '').split(':');
          if (p.length < 2) return;
          var h = Number(p[0]);
          var mm = Number(p[1]);
          if (!isFinite(h) || !isFinite(mm)) return;
          var target = (mm > 30 ? h + 1 : h) % 24;
          if (!map[target]) map[target] = kind;
        }
        mark(cfg.workStart, 'start');
        mark(cfg.workEnd, 'end');
        return map;
      })();

      var pending = pendingRef.current;
      var caughtUp = !!pending
        && Math.round(cfg.offsetX) === pending.x
        && Math.round(cfg.offsetY) === pending.y;
      var dragging = !!drag && !caughtUp;

      // 详情面板生命周期：hover 基础面板即展开；离开基础面板与详情页累计 200ms 才收起；
      // 收起先播淡出动画（160ms）再卸载，避免「瞬间消失」
      var HOVER_HIDE_MS = 200;
      var FADE_OUT_MS = 160;

      function stopTimers() {
        if (leaveTimerRef.current) {
          clearTimeout(leaveTimerRef.current);
          leaveTimerRef.current = null;
        }
        if (exitTimerRef.current) {
          clearTimeout(exitTimerRef.current);
          exitTimerRef.current = null;
        }
      }

      // 面板位置：与胶囊同宽并水平居中，下方放不下就翻到上方
      function panelPlacement(el) {
        var rect = el.getBoundingClientRect();
        var vp = viewport();
        // 面板宽度 320：键盘挪到独立浮窗后，这里不需要再撑宽
        var W = Math.min(320, Math.max(240, vp.w - 24));
        // 用量块 + 天气块 + 键盘块的高度估算，用来决定向下展开还是向上翻
        var H = (almanacBlock ? 130 : 0) + (usageBlock ? 122 : 0) + (wx.hours.length ? 250 : 130);
        // 与卡片水平居中：浮窗卡片也是 320 宽，两者中线对齐；拖到边缘时交给 clamp 夹住
        var left = clamp(rect.left + rect.width / 2 - W / 2, 12, Math.max(12, vp.w - W - 12));
        var below = rect.bottom + 8;
        var top = below + H > vp.h - 12 ? Math.max(12, rect.top - 8 - H) : below;
        return { left: left, top: top, width: W };
      }

      // 展开
      function openPanel(el) {
        if (!el) return;
        stopTimers();
        // 已经在显示（含淡出中途）：撤销淡出，保留原位置
        if (open) {
          if (leaving) setLeaving(false);
          return;
        }
        // 浮窗拖动中不弹面板，避免拖拽过程里闪一下
        if (isFloat && drag) return;
        setOpen(panelPlacement(el));
      }

      // 关：immediate=true 用于拖拽/点击外部这类「必须马上没」的场景
      function closePanel(immediate) {
        if (!open) return;
        if (leaveTimerRef.current) {
          clearTimeout(leaveTimerRef.current);
          leaveTimerRef.current = null;
        }
        if (immediate) {
          stopTimers();
          setOpen(null);
          setLeaving(false);
          return;
        }
        if (!leaving) setLeaving(true);
        if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
        exitTimerRef.current = setTimeout(function () {
          exitTimerRef.current = null;
          setOpen(null);
          setLeaving(false);
        }, FADE_OUT_MS);
      }

      // 指针离开：起一个 200ms 的计时；期间回到基础面板或详情页就作废
      function scheduleClose() {
        if (!open) return;
        if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = setTimeout(function () {
          leaveTimerRef.current = null;
          // 走 ref：200ms 内组件可能已重渲染，不能拿旧闭包里的 open 判断
          if (closeRef.current) closeRef.current(false);
        }, HOVER_HIDE_MS);
      }

      function cancelClose() {
        if (leaveTimerRef.current) {
          clearTimeout(leaveTimerRef.current);
          leaveTimerRef.current = null;
        }
      }

      // 事件监听器挂在 document 上、只注册一次，必须拿到最新闭包里的关闭函数
      closeRef.current = closePanel;
      placeRef.current = panelPlacement;
      openRef.current = open;

      // 木鱼：敲一下飘一条「功德+1」，随机左右偏移，连敲时不会完全叠在一起
      function addMerit() {
        var id = meritSeq.current++;
        var dx = Math.round(Math.random() * 24 - 12);
        setMerits(function (prev) {
          return prev.concat([{ id: id, dx: dx }]).slice(-8);
        });
      }
      function dropMerit(id) {
        setMerits(function (prev) {
          return prev.filter(function (m) { return m.id !== id; });
        });
      }

      var style;
      var handlers = null;
      if (isFloat) {
        style = anchorStyle(cfg);
        if (dragging) {
          style.transform = 'translate(' + Math.round(drag.dx) + 'px,' + Math.round(drag.dy) + 'px)';
        }
      }
      handlers = {
        onPointerDown: function (e) {
          if (e.button !== 0) return;
          // 把手是独立元素：几何量胶囊、捕获给把手，拖动只从这里开始
          var pillEl = pillRef.current;
          var gripEl = e.currentTarget;
          if (!pillEl) return;
          var rect = pillEl.getBoundingClientRect();
          var vp = viewport();
          var tb = titlebarHeight();
          startRef.current = {
            x: e.clientX,
            y: e.clientY,
            offsetX: cfg.offsetX,
            offsetY: cfg.offsetY,
            minDx: -rect.left,
            maxDx: Math.max(-rect.left, vp.w - rect.right),
            minDy: Math.max(-rect.top, tb - rect.top),
            maxDy: Math.max(tb - rect.top, vp.h - rect.bottom),
          };
          movedRef.current = false;
          setDrag({ dx: 0, dy: 0 });
          try {
            gripEl.setPointerCapture(e.pointerId);
          } catch (err) {
            /* 没有指针捕获也能拖，只是移出把手会断 */
          }
        },
        onPointerMove: function (e) {
          var s = startRef.current;
          if (!s) return;
          var dx = e.clientX - s.x;
          var dy = e.clientY - s.y;
          // 超过 3px 才算拖动：纯点击不再负责展开（改为 hover）
          if (!movedRef.current && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
            movedRef.current = true;
            if (open) closePanel(true);
          }
          if (!isFloat || !drag || !movedRef.current) return;
          setDrag({ dx: clamp(dx, s.minDx, s.maxDx), dy: clamp(dy, s.minDy, s.maxDy) });
        },
        onPointerUp: function (e) {
          var s = startRef.current;
          startRef.current = null;
          if (!s) return;
          var wasDrag = movedRef.current;
          movedRef.current = false;
          if (!wasDrag) {
            // 纯点击不再开合面板（展开已改为 hover），只复位拖动状态
            if (isFloat) setDrag(null);
            return;
          }
          if (!isFloat || !drag) {
            setDrag(null);
            return;
          }
          // 位移 → 到锚边的距离：锚线不变，窗口缩放时继续贴同一条边
          var nextX = cfg.anchorX === 'left' ? s.offsetX + drag.dx : s.offsetX - drag.dx;
          var nextY = cfg.anchorY === 'bottom' ? s.offsetY - drag.dy : s.offsetY + drag.dy;
          var x = Math.round(Math.max(0, nextX));
          var y = Math.round(Math.max(0, nextY));
          pendingRef.current = { x: x, y: y };
          persistOffsets(ctx, x, y, false);
        },
        onPointerCancel: function () {
          startRef.current = null;
          movedRef.current = false;
          pendingRef.current = null;
          setDrag(null);
        },
      };

      var attrs = {
        className: isFloat ? 'wcd-pill wcd-float' : 'wcd-pill',
        ref: pillRef,
        'data-kind': info.kind,
        'data-tone': info.tone,
        'data-dragging': dragging ? 'true' : 'false',
        'data-open': open ? 'true' : 'false',
        // 工具行与详情页同一生命周期：淡出（leaving）时一起收起
        'data-expand': open && !leaving ? 'true' : 'false',
        // 主面板悬停会冒出原生 title 气泡（「上班 09:00 · 下班 18:00」），用户要求浮窗形态别显示；
        // 收起成小胶囊时仍保留，鼠标停上去还能看到班次
        title: isFloat ? undefined : info.title,
        // 展开/收起全交给 hover：进入即开，离开起 200ms 防抖
        onPointerEnter: function (e) { openPanel(e.currentTarget); },
        onPointerLeave: function () { scheduleClose(); },
      };
      if (isFloat) attrs.style = style;

      var pill = h(
        'div',
        attrs,
        isFloat
          ? h(
              'div',
              // 拖动把手：主面板唯一能拖的地方，其余区域只响应 hover
              Object.assign({ className: 'wcd-grip', key: 'grip' }, handlers),
              h('span', { className: 'wcd-grip-bar' }),
              h('span', { className: 'wcd-grip-bar' }),
              h('span', { className: 'wcd-grip-bar' }),
            )
          : null,
        h(
          'div',
          { className: 'wcd-row1' },
          h(
            'span',
            { className: 'wcd-left' },
            h(
              'span',
              { className: 'wcd-count' },
              h('span', { className: 'wcd-label' }, info.label),
              info.num ? h('span', { className: 'wcd-num' }, info.num) : null,
            ),
          ),
          showWx
            ? h(
                'span',
                { className: 'wcd-right' },
                h(WeatherGlyph, { code: wx.code, size: 16 }),
                h('span', { className: 'wcd-wx-text' }, weatherText(wx.code, t)),
                h('span', { className: 'wcd-wx-temp' }, tempText(wx.temp)),
              )
            : null,
        ),
        isFloat
          ? h(
              'div',
              { className: 'wcd-fish-row' },
              h(
                'div',
                {
                  className: 'wcd-tool-card',
                  role: 'button',
                  title: t('fish.title'),
                  // 阻断冒泡：敲木鱼不能顺带开合详情面板，也不能启动拖动
                  onPointerDown: function (e) { e.stopPropagation(); },
                  onPointerUp: function (e) { e.stopPropagation(); },
                  onClick: function (e) {
                    e.stopPropagation();
                    playKnock(cfg.volume);
                    setBonk(bonk + 1);
                    addMerit();
                  },
                },
                h(
                  'span',
                  { className: 'wcd-fish-wrap' },
                  h(
                    'span',
                    {
                      className: 'wcd-tool wcd-fish',
                      // 每次敲击换 key 触发重挂，让 CSS 动画从头播一遍
                      key: 'fish' + bonk,
                      'data-bonk': bonk > 0 ? 'true' : 'false',
                    },
                    h(FishIcon),
                  ),
                  // 飘字层：不吃鼠标事件，每条动画结束自己摘掉
                  h(
                    'span',
                    { className: 'wcd-merit-layer', 'aria-hidden': 'true' },
                    merits.map(function (m) {
                      return h(
                        'span',
                        {
                          className: 'wcd-merit',
                          key: 'merit' + m.id,
                          style: { '--dx': m.dx + 'px' },
                          onAnimationEnd: function () { dropMerit(m.id); },
                        },
                        t('fish.merit'),
                      );
                    }),
                  ),
                ),
                h('span', { className: 'wcd-tool-label' }, t('tool.fish')),
              ),
              h(
                'div',
                {
                  className: 'wcd-tool-card',
                  role: 'button',
                  title: t('tube.title'),
                  onPointerDown: function (e) { e.stopPropagation(); },
                  onPointerUp: function (e) { e.stopPropagation(); },
                  onClick: function (e) {
                    e.stopPropagation();
                    setGua(pickGua());
                    setTarot(null);
                    setShaking(true);
                    setTimeout(function () { setShaking(false); }, 520);
                  },
                },
                h(
                  'span',
                  { className: 'wcd-tool wcd-tube', 'data-shake': shaking ? 'true' : 'false' },
                  h(TubeIcon),
                ),
                h('span', { className: 'wcd-tool-label' }, t('tool.tube')),
              ),
              h(
                'div',
                {
                  className: 'wcd-tool-card',
                  role: 'button',
                  title: t('tarot.title'),
                  onPointerDown: function (e) { e.stopPropagation(); },
                  onPointerUp: function (e) { e.stopPropagation(); },
                  onClick: function (e) {
                    e.stopPropagation();
                    setGua(null);
                    setTarot(pickSpread());
                    setSpin(spin + 1);
                  },
                },
                h(
                  'span',
                  {
                    className: 'wcd-tool wcd-tarot',
                    key: 'tarot' + spin,
                    'data-spin': spin > 0 ? 'true' : 'false',
                  },
                  h(TarotIcon),
                ),
                h('span', { className: 'wcd-tool-label' }, t('tool.tarot')),
              ),
              // 便笺：每点一次就新开一张，所以不做开关
              h(
                'div',
                {
                  className: 'wcd-tool-card',
                  role: 'button',
                  title: t('note.title'),
                  onPointerDown: function (e) { e.stopPropagation(); },
                  onPointerUp: function (e) { e.stopPropagation(); },
                  onClick: function (e) {
                    e.stopPropagation();
                    addNote(ctx);
                  },
                },
                h('span', { className: 'wcd-tool wcd-note-btn' }, h(NoteIcon)),
                h('span', { className: 'wcd-tool-label' }, t('tool.note')),
              ),
              h(
                'div',
                {
                  className: 'wcd-tool-card',
                  role: 'button',
                  title: t('keymap.open'),
                  onPointerDown: function (e) { e.stopPropagation(); },
                  onPointerUp: function (e) { e.stopPropagation(); },
                  onClick: function (e) {
                    e.stopPropagation();
                    setKeyWin(!keyWin);
                  },
                },
                h(
                  'span',
                  { className: 'wcd-tool wcd-farm' },
                  h(FarmIcon),
                  ripeOn
                    ? h(
                        'svg',
                        {
                          className: 'wcd-tool-dot',
                          width: 10,
                          height: 10,
                          viewBox: '0 0 10 10',
                          'aria-hidden': 'true',
                        },
                        h('circle', { cx: 5, cy: 5, r: 4, fill: '#e5484d', stroke: '#fff', strokeWidth: 1.5 }),
                      )
                    : null,
                ),
                h('span', { className: 'wcd-tool-label' }, t('tool.farm')),
              ),
              // 第二行起由 grid 自动折行（一行 3 个），不再需要硬换行分隔块
              // 颜色转换：第六个工具，落在第二行
              h(
                'div',
                {
                  className: 'wcd-tool-card',
                  role: 'button',
                  title: t('rgb.title'),
                  onPointerDown: function (e) { e.stopPropagation(); },
                  onPointerUp: function (e) { e.stopPropagation(); },
                  onClick: function (e) {
                    e.stopPropagation();
                    setRgbOpen(true);
                  },
                },
                h('span', { className: 'wcd-tool wcd-rgb-btn' }, h(RgbIcon)),
                h('span', { className: 'wcd-tool-label' }, t('tool.rgb')),
              ),
              // 时间戳转换：第七个工具，第三行第一列
              h(
                'div',
                {
                  className: 'wcd-tool-card',
                  role: 'button',
                  title: t('ts.title'),
                  onPointerDown: function (e) { e.stopPropagation(); },
                  onPointerUp: function (e) { e.stopPropagation(); },
                  onClick: function (e) {
                    e.stopPropagation();
                    setTsOpen(true);
                  },
                },
                h('span', { className: 'wcd-tool wcd-ts-btn' }, h(ClockIcon)),
                h('span', { className: 'wcd-tool-label' }, t('tool.ts')),
              ),
              // Base64 转换：第八个工具，第三行第二列，最后一格空着（靠左）
              h(
                'div',
                {
                  className: 'wcd-tool-card',
                  role: 'button',
                  title: t('b64.title'),
                  onPointerDown: function (e) { e.stopPropagation(); },
                  onPointerUp: function (e) { e.stopPropagation(); },
                  onClick: function (e) {
                    e.stopPropagation();
                    setB64Open(true);
                  },
                },
                h('span', { className: 'wcd-tool wcd-b64-btn' }, h(Base64Icon)),
                h('span', { className: 'wcd-tool-label' }, t('tool.b64')),
              ),
              h(
                'div',
                {
                  className: 'wcd-tool-card',
                  role: 'button',
                  title: t('enc.title'),
                  onPointerDown: function (e) { e.stopPropagation(); },
                  onPointerUp: function (e) { e.stopPropagation(); },
                  onClick: function (e) {
                    e.stopPropagation();
                    setEncOpen(true);
                  },
                },
                h('span', { className: 'wcd-tool wcd-enc-btn' }, h(EncyclopediaIcon)),
                h('span', { className: 'wcd-tool-label' }, t('tool.encyclopedia')),
              ),
              h(
                'div',
                {
                  className: 'wcd-tool-card',
                  role: 'button',
                  title: t('sud.title'),
                  onPointerDown: function (e) { e.stopPropagation(); },
                  onPointerUp: function (e) { e.stopPropagation(); },
                  onClick: function (e) {
                    e.stopPropagation();
                    setSudOpen(true);
                  },
                },
                h('span', { className: 'wcd-tool wcd-sud-btn' }, h(SudokuIcon)),
                h('span', { className: 'wcd-tool-label' }, t('tool.sudoku')),
              ),
              h(
                'div',
                {
                  className: 'wcd-tool-card',
                  role: 'button',
                  title: t('pix.title'),
                  onPointerDown: function (e) { e.stopPropagation(); },
                  onPointerUp: function (e) { e.stopPropagation(); },
                  onClick: function (e) {
                    e.stopPropagation();
                    setDrawOpen(true);
                  },
                },
                h('span', { className: 'wcd-tool wcd-draw-btn' }, h(DrawIcon)),
                h('span', { className: 'wcd-tool-label' }, t('tool.draw')),
              ),
              h(
                'div',
                {
                  className: 'wcd-tool-card',
                  role: 'button',
                  title: t('poke.title'),
                  onPointerDown: function (e) { e.stopPropagation(); },
                  onPointerUp: function (e) { e.stopPropagation(); },
                  onClick: function (e) {
                    e.stopPropagation();
                    setPokeOpen(true);
                  },
                },
                h('span', { className: 'wcd-tool wcd-poke-btn' }, h(PokeIcon)),
                h('span', { className: 'wcd-tool-label' }, t('tool.poke')),
              ),
            )
          : null,
      );

      var panel = open
        ? h(WeatherPanel, {
            wx: wx,
            t: t,
            open: open,
            panelRef: panelRef,
            stripRef: stripRef,
            spin: spinMap.wx > 0,
            ok: okMap.wx,
            onRefreshWx: function () { manualRefresh('wx'); },
            usageBlock: usageBlock,
            almanacBlock: almanacBlock,
            workMarks: workMarks,
            // 淡出中挂 data-out；进入详情页取消关闭计时，离开重新计 200ms
            leaving: leaving,
            onEnter: cancelClose,
            onLeave: scheduleClose,
          })
        : null;

      return h(
        React.Fragment,
        null,
        pill,
        panel,
        NOTES.length ? h(NoteLayer, { notes: NOTES, ctx: ctx, t: t }) : null,
        gua ? h(GuaModal, { spread: gua, t: t, onClose: function () { setGua(null); } }) : null,
        rgbOpen
          ? h(RgbModal, {
              t: t,
              initial: RGB_LAST,
              onClose: function () {
                setRgbOpen(false);
              },
            })
          : null,
        tsOpen
          ? h(TsModal, {
              t: t,
              initial: TS_LAST,
              onClose: function () {
                setTsOpen(false);
              },
            })
          : null,
        b64Open
          ? h(Base64Modal, {
              t: t,
              initial: B64_LAST,
              onClose: function () {
                setB64Open(false);
              },
            })
          : null,
        encOpen
          ? h(EncyclopediaModal, {
              t: t,
              presets: cfg.encPresets,
              onClose: function () {
                setEncOpen(false);
              },
            })
          : null,
        sudOpen
          ? h(SudokuModal, {
              t: t,
              onClose: function () {
                setSudOpen(false);
              },
            })
          : null,
        drawOpen
          ? h(PixModal, {
              t: t,
              onClose: function () {
                setDrawOpen(false);
              },
            })
          : null,
        pokeOpen
          ? h(PokeModal, {
              t: t,
              onClose: function () {
                setPokeOpen(false);
              },
            })
          : null,
        keyWin
          ? h(KbdPanel, {
              t: t,
              ctx: ctx,
              animate: cfg.keyAnim !== false,
              size: cfg.keySize,
              initialX: cfg.keyPanelDX,
              initialY: cfg.keyPanelDY,
              // 有没有可收获的作物（红点同款信号）；收割完立刻重查，按钮马上回灰
              ripe: ripeOn,
              onReaped: function () { setRipeOn(keyStatsHasRipe()); },
              onClose: function () { setKeyWin(false); },
              onDrop: function (dx, dy) { persistKeyPanel(ctx, dx, dy, false); },
            })
          : null,
        tarot
          ? h(TarotModal, { spread: tarot, t: t, onClose: function () { setTarot(null); } })
          : null,
      );
    }

    // 设置页：字段 + 保存。写入走 settings.update（带 revision，冲突时重读一次再试）。
    function SettingsPage(props) {
      var ctx = props.ctx;
      var t = props.t;
      var viewState = React.useState(null);
      var view = viewState[0];
      var setView = viewState[1];
      var draftState = React.useState(editable(FALLBACK));
      var draft = draftState[0];
      var setDraft = draftState[1];
      var statusState = React.useState('idle'); // idle | saving | saved | failed
      var status = statusState[0];
      var setStatus = statusState[1];
      var errorState = React.useState('');
      var errorText = errorState[0];
      var setErrorText = errorState[1];

      function sync(hit) {
        if (hit) setView(hit);
      }

      React.useEffect(function () {
        var alive = true;
        var retry = null;
        var tries = 0;
        var off = null;

        function load(force) {
          if (!getRemote(ctx)) return false;
          describeNamespace(ctx).then(function (hit) {
            if (!alive || !hit) return;
            sync(hit);
            if (force) setDraft(editable(hit.value));
          }).catch(function () { /* 读不到就保持缺省值 */ });
          return true;
        }

        if (!load(true)) {
          retry = setInterval(function () {
            tries += 1;
            if (load(true) || tries >= 40) {
              clearInterval(retry);
              retry = null;
            }
          }, 500);
        }

        var remote = getRemote(ctx);
        if (remote && typeof remote.$on === 'function') {
          try {
            off = remote.$on('settings/document-updated', function () { load(false); });
          } catch (e) {
            off = null;
          }
        }

        return function () {
          alive = false;
          if (retry) clearInterval(retry);
          if (typeof off === 'function') {
            try {
              off();
            } catch (e) {
              /* 退订失败不影响其它清理 */
            }
          }
        };
      }, []);

      function patch(part) {
        setDraft(Object.assign({}, draft, part));
        setStatus('idle');
      }

      function save() {
        var remote = getRemote(ctx);
        if (!view || !remote || !remote.settings || typeof remote.settings.update !== 'function') {
          setStatus('failed');
          setErrorText(t('settings.noService'));
          return;
        }
        var start = parseHM(draft.workStart);
        var end = parseHM(draft.workEnd);
        if (start < 0 || end < 0 || end <= start) {
          setStatus('failed');
          setErrorText(t('settings.invalid'));
          return;
        }
        setStatus('saving');
        setErrorText('');
        // 只写可编辑字段：锚点 / 偏移留给拖动，保存不能把它们冲掉
        remote.settings.update(NS, editable(draft), view.revision).then(function (res) {
          if (res && res.ok) {
            setStatus('saved');
            setErrorText('');
            describeNamespace(ctx).then(function (hit) { if (hit) setView(hit); }).catch(function () {});
            return;
          }
          var msg = (res && res.error && res.error.message) || '';
          setStatus('failed');
          setErrorText(msg || t('settings.failed'));
          // revision 过期是最常见的失败原因：重读一次，用户再点保存即可
          describeNamespace(ctx).then(function (hit) { if (hit) setView(hit); }).catch(function () {});
        }).catch(function (e) {
          setStatus('failed');
          setErrorText((e && e.message) || t('settings.failed'));
        });
      }

      var stored = editable(view && view.value);
      var dirty = JSON.stringify(stored) !== JSON.stringify(editable(draft));

      function field(nameKey, descKey) {
        var controls = Array.prototype.slice.call(arguments, 2);
        return h(
          'div',
          { className: 'wcd-field' },
          h(
            'div',
            { className: 'wcd-meta' },
            h('div', { className: 'wcd-name' }, t(nameKey)),
            h('div', { className: 'wcd-desc' }, t(descKey)),
          ),
          h('div', { className: 'wcd-ctl' }, ...controls),
        );
      }

      return h(
        'div',
        { className: 'wcd-form' },
        h(
          'div',
          { className: 'wcd-head' },
          h('h3', { className: 'wcd-title' }, t('settings.title')),
          h('p', { className: 'wcd-intro' }, t('settings.intro')),
        ),
        field(
          'settings.start',
          'settings.start.desc',
          h('input', {
            className: 'wcd-input',
            type: 'time',
            value: timeInputValue(draft.workStart),
            onChange: function (e) { patch({ workStart: e.target.value }); },
          }),
        ),
        field(
          'settings.end',
          'settings.end.desc',
          h('input', {
            className: 'wcd-input',
            type: 'time',
            value: timeInputValue(draft.workEnd),
            onChange: function (e) { patch({ workEnd: e.target.value }); },
          }),
        ),
        field(
          'settings.days',
          'settings.days.desc',
          h('input', {
            className: 'wcd-input',
            'data-wide': 'true',
            type: 'text',
            value: draft.workdays,
            spellCheck: false,
            onChange: function (e) { patch({ workdays: e.target.value }); },
          }),
        ),
        field(
          'settings.seconds',
          'settings.seconds.desc',
          h('input', {
            className: 'wcd-check',
            type: 'checkbox',
            checked: draft.showSeconds === true,
            onChange: function (e) { patch({ showSeconds: !!e.target.checked }); },
          }),
        ),
        field(
          'settings.float',
          'settings.float.desc',
          h('input', {
            className: 'wcd-check',
            type: 'checkbox',
            checked: draft.float === true,
            onChange: function (e) { patch({ float: !!e.target.checked }); },
          }),
        ),
        field(
          'settings.city',
          'settings.city.desc',
          h('input', {
            className: 'wcd-input',
            'data-wide': 'true',
            type: 'text',
            value: draft.city,
            spellCheck: false,
            placeholder: '杭州',
            onChange: function (e) { patch({ city: e.target.value }); },
          }),
        ),
        field(
          'settings.timeout',
          'settings.timeout.desc',
          h('input', {
            className: 'wcd-range',
            type: 'range',
            min: '5',
            max: '120',
            step: '5',
            value: String(draft.requestTimeoutSeconds),
            onChange: function (e) { patch({ requestTimeoutSeconds: Number(e.target.value) }); },
          }),
          h('span', { className: 'wcd-range-value' }, draft.requestTimeoutSeconds + 's'),
        ),
        field(
          'settings.weather',
          'settings.weather.desc',
          h('input', {
            className: 'wcd-check',
            type: 'checkbox',
            checked: draft.weatherVisible !== false,
            onChange: function (e) { patch({ weatherVisible: !!e.target.checked }); },
          }),
        ),
        field(
          'settings.usage',
          'settings.usage.desc',
          h('input', {
            className: 'wcd-check',
            type: 'checkbox',
            checked: draft.usageVisible !== false,
            onChange: function (e) { patch({ usageVisible: !!e.target.checked }); },
          }),
        ),
        field(
          'settings.volume',
          'settings.volume.desc',
          h('input', {
            className: 'wcd-range',
            type: 'range',
            min: '0',
            max: '100',
            step: '5',
            value: String(draft.volume),
            onChange: function (e) { patch({ volume: Number(e.target.value) }); },
          }),
          h('span', { className: 'wcd-range-value' }, draft.volume + '%'),
        ),
        field(
          'settings.keyAnim',
          'settings.keyAnim.desc',
          h('input', {
            className: 'wcd-check',
            type: 'checkbox',
            checked: draft.keyAnim !== false,
            onChange: function (e) { patch({ keyAnim: !!e.target.checked }); },
          }),
        ),
        field(
          'settings.keySize',
          'settings.keySize.desc',
          h('select', {
            className: 'wcd-input',
            value: draft.keySize || 'medium',
            onChange: function (e) { patch({ keySize: e.target.value }); },
          },
            h('option', { value: 'small' }, t('settings.keySize.small')),
            h('option', { value: 'medium' }, t('settings.keySize.medium')),
            h('option', { value: 'large' }, t('settings.keySize.large')),
          ),
        ),
        field(
          'settings.keymap',
          'settings.keymap.desc',
          h(
            'button',
            {
              className: 'wcd-btn',
              type: 'button',
              onClick: function () {
                if (window.confirm && !window.confirm(t('settings.keymap.confirm'))) return;
                resetKeyStats(ctx);
                // 重新渲染一次，让总计立刻归零
                setDraft(Object.assign({}, draft));
              },
            },
            t('settings.keymap.reset'),
          ),
          h('span', { className: 'wcd-status' }, t('settings.keymap.total') + ' ' + keyStatsTotal()),
        ),
        field(
          'settings.encPresets',
          'settings.encPresets.desc',
          h('input', {
            className: 'wcd-input',
            'data-wide': 'true',
            type: 'text',
            value: draft.encPresets,
            spellCheck: false,
            placeholder: '一个,东南西北,年月日',
            onChange: function (e) { patch({ encPresets: e.target.value }); },
          }),
        ),
        h(
          'div',
          { className: 'wcd-actions' },
          h(
            'button',
            {
              className: 'wcd-btn',
              type: 'button',
              disabled: status === 'saving' || !dirty,
              onClick: save,
            },
            status === 'saving' ? t('settings.saving') : t('settings.save'),
          ),
          h(
            'span',
            { className: 'wcd-status', 'data-kind': status },
            status === 'saved' ? t('settings.saved') : status === 'failed' ? errorText : '',
          ),

        ),
      );
    }

    function SettingsIcon() {
      // 设置导航图标：单色随 currentColor 着色（宿主按主题派生颜色）
      return h(
        'svg',
        { viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': true, fill: 'none' },
        h('circle', {
          cx: 8, cy: 8, r: 6.1,
          stroke: 'currentColor', strokeWidth: 1.5,
        }),
        h('path', {
          d: 'M8 4.6V8l2.5 1.7',
          stroke: 'currentColor', strokeWidth: 1.5,
          strokeLinecap: 'round', strokeLinejoin: 'round',
        }),
      );
    }

    function apply(ctx) {
      // 语言服务：不在 inject 里就取不到，文案会整体退回内置中文
      var locale = null;
      try {
        locale = (ctx.locale && typeof ctx.locale.register === 'function') ? ctx.locale : ctx.get('locale');
      } catch (e) {
        locale = null;
      }
      if (locale && typeof locale.register === 'function') {
        ctx.effect(function () { return locale.register(NS, DICT); });
      }

      var bound = null;
      if (locale && typeof locale.bind === 'function') {
        try {
          bound = locale.bind(NS);
        } catch (e) {
          bound = null;
        }
      }
      // 查不到词条时退回内置中文；组件每秒重算一次，切语言后最迟一秒内跟手
      function t(key) {
        if (bound) {
          try {
            var v = bound(key);
            if (v && v !== key) return v;
          } catch (e) {
            /* 退回内置字典 */
          }
        }
        return DICT.zh[key] || key;
      }

      ctx.effect(function () {
        var tag = document.createElement('style');
        tag.setAttribute('data-plugin', NS);
        tag.textContent = CSS;
        document.head.appendChild(tag);
        return function () {
          if (tag.parentNode) tag.parentNode.removeChild(tag);
        };
      });

      // 键盘统计：只数本窗口内的按键，按 event.code 累计；停手 5 秒或页面隐藏时落盘。
      try {
        var statsTimer = null;
        function flushSoon() {
          if (statsTimer) return;
          statsTimer = setTimeout(function () {
            statsTimer = null;
            flushKeyStats(ctx);
          }, 5000);
        }
        function onKeyDown(e) {
          if (!e || e.repeat) return;
          var code = typeof e.code === 'string' ? e.code : '';
          if (!code) return;
          KEY_STATS[code] = (KEY_STATS[code] || 0) + 1;
          KEY_STATS_DIRTY = true;
          // 0 次 → 第一次按下：这一格的作物和姿态从此定型
          if (!KEY_LOOKS[code]) {
            KEY_LOOKS[code] = randomLook();
            LOOKS_DIRTY = true;
          }
          flushSoon();
        }
        function onVisibility() {
          if (document.visibilityState === 'hidden') {
            flushKeyStats(ctx);
          }
        }
        function loadOnce(tries) {
          if (KEY_STATS_LOADED) return;
          describeNamespace(ctx).then(function (hit) {
            if (!hit || !hit.value) {
              // 远程还没就绪：最多重试约 10 秒，期间先不写盘
              if (tries < 20) setTimeout(function () { loadOnce(tries + 1); }, 500);
              return;
            }
            KEY_STATS_LOADED = true;
            var parsed = parseKeyStats(hit.value.keyStats);
            for (var k in parsed) {
              // 与本次会话已累计的合并，别把历史冲掉
              KEY_STATS[k] = (KEY_STATS[k] || 0) + (Number(parsed[k]) || 0);
            }
            KEY_LOOKS = parseLooks(hit.value.keyCrops);
            CROP_STOCK = parseStock(hit.value.cropStock);
            // 便笺只在启动时读一次，之后以内存里的为准（避免边打字边被回读覆盖）
            NOTES = parseNotes(hit.value.notes);
            NOTES_LOADED = true;
            noteNotify();
            // 老数据只有次数、没有外观：统一随机一次，次数保留
            var filled = false;
            for (var kk in KEY_STATS) {
              if (Number(KEY_STATS[kk]) > 0 && !KEY_LOOKS[kk]) {
                KEY_LOOKS[kk] = randomLook();
                filled = true;
              }
            }
            if (filled) {
              // 迁移出来的随机外观立刻落盘，下次启动就不会再抽一次
              LOOKS_DIRTY = true;
              flushKeyStats(ctx);
            }
            KEY_STATS_DIRTY = true;
          }).catch(function () {
            if (tries < 20) setTimeout(function () { loadOnce(tries + 1); }, 500);
          });
        }
        loadOnce(0);
        document.addEventListener('keydown', onKeyDown, true);
        document.addEventListener('visibilitychange', onVisibility);
        ctx.effect(function () {
          return function () {
            document.removeEventListener('keydown', onKeyDown, true);
            document.removeEventListener('visibilitychange', onVisibility);
            if (statsTimer) {
              clearTimeout(statsTimer);
              statsTimer = null;
            }
            flushKeyStats(ctx);
          };
        });
      } catch (e) {
        /* 统计挂了也不能影响倒计时 */
      }

      ctx.slots.inject('conversation.session.header.utilities', function () {
        try {
          return ctx.slots.register(
            {
              name: 'conversation.session.header.utilities',
              id: NS,
              order: 40,
              label: function () { return t('label.pill'); },
            },
            function (ownerProps) {
              return h(WorkCountdown, { ctx: ctx, t: t, seat: 'header', ownerProps: ownerProps });
            },
          );
        } catch (e) {
          console.warn('[work-countdown] 倒计时席位注册失败：' + ((e && e.message) || e));
          return function () {};
        }
      });

      // 席位二：官方浮层（Frame-wide floating layer）。float 为假时这份返回 null，等于不占位。
      ctx.slots.inject('shell.overlay', function () {
        try {
          var off = ctx.slots.register(
            {
              name: 'shell.overlay',
              id: NS + '-float',
              order: 45,
              label: function () { return t('label.pill'); },
            },
            function (ownerProps) {
              return h(WorkCountdown, { ctx: ctx, t: t, seat: 'float', ownerProps: ownerProps });
            },
          );
          floatSeat = 'overlay';
          reportDiag(ctx, 'b' + Date.now().toString(36).slice(-3) + ';seat=overlay;mount=pending');
          return off;
        } catch (e) {
          // 浮层席位不可用：记下来，由头部席位兜底出画浮窗（只在有会话时可见）
          floatSeat = 'header';
          reportDiag(ctx, 'seat=header;reason=' + String((e && e.message) || e).slice(0, 80));
          console.warn('[work-countdown] 浮窗席位注册失败，改由头部席位兜底：' + ((e && e.message) || e));
          return function () {};
        }
      });

      // 席位三：设置页（设置 → 下班倒计时）
      ctx.slots.inject('settings.section', function () {
        try {
          return ctx.slots.register(
            {
              name: 'settings.section',
              id: NS,
              order: 60,
              label: function () { return t('settings.title'); },
            },
            function (ownerProps) {
              return h(SettingsPage, { ctx: ctx, t: t, ownerProps: ownerProps });
            },
          );
        } catch (e) {
          console.warn('[work-countdown] 设置页注册失败：' + ((e && e.message) || e));
          return function () {};
        }
      });

      // 设置导航图标（id 必须与 settings.section 一致）
      ctx.slots.inject('settings.section.icon', function () {
        try {
          return ctx.slots.register(
            { name: 'settings.section.icon', id: NS, order: 60 },
            function () { return h(SettingsIcon); },
          );
        } catch (e) {
          return function () {};
        }
      });
    }

    return {
      name: 'work-countdown',
      inject: ['slots', 'locale', 'remote', 'remote.settings'],
      apply: apply,
    };
  },
});
