import React, { useState, useEffect, useRef } from 'react';
import { Github, Mail, Phone, ExternalLink, Award, Layers, Zap, BookOpen, ArrowRight, Menu, X, MessageSquare, Send, Sparkles, Bot } from 'lucide-react';

// --- 模拟数据 ---
const projects = [
  {
    id: 1,
    title: "澳门人工智能超算中心 (MAISC)",
    category: "UI/UX",
    image: "https://placehold.co/800x600/1a1a2e/FFF?text=MAISC+Supercomputing",
    description: "为澳门首个AI超算中心打造的B端/G端可视化界面。基于'莲花'与'运算'理念构建视觉系统，平衡了科技感与政务严谨性。",
    tags: ["Figma", "Data Viz", "B-End"]
  },
  {
    id: 2,
    title: "Pass记港办 - 0到1新媒体增长",
    category: "Operations",
    image: "https://placehold.co/800x600/e11d48/FFF?text=Pass+HK+Growth",
    description: "一个月内实现账号从0到1搭建，自然流量涨粉130+，阅读量3.6W+。建立私域闭环，实习期直接变现5000元+。",
    tags: ["小红书运营", "私域增长", "数据分析"],
    highlight: true
  },
  {
    id: 3,
    title: "AI辅助ADHD儿童绘画疗愈",
    category: "Research & AI",
    image: "https://placehold.co/800x600/4f46e5/FFF?text=AI+Therapy+Research",
    description: "发表于SCI期刊《Complementary Therapies in Medicine》。验证了AIGC技术在特殊儿童艺术疗愈中的临床有效性。",
    tags: ["SCI论文", "Midjourney", "Art Therapy"],
    link: "#"
  },
  {
    id: 4,
    title: "Power13 & 澳门康普茶",
    category: "Branding",
    image: "https://placehold.co/800x600/fbbf24/000?text=Packaging+Design",
    description: "结合澳门地标与亡灵节元素的商业包装设计。通过高饱和视觉提升货架竞争力，体现'自然能量'品牌主张。",
    tags: ["包装设计", "C4D/Blender", "品牌策略"]
  },
  {
    id: 5,
    title: "《三羊开泰》AI实验短片",
    category: "Research & AI",
    image: "https://placehold.co/800x600/10b981/FFF?text=AI+Video+Generation",
    description: "3天内完成全流程创作。整合GPT-4(脚本)、Midjourney(分镜)、Suno(配乐)与Runway(视频)，探索AIGC叙事边界。",
    tags: ["AIGC视频", "Workflow", "传统文化"]
  },
  {
    id: 6,
    title: "北方澳生之家 Logo设计",
    category: "Branding",
    image: "https://placehold.co/800x600/059669/FFF?text=Logo+Design",
    description: "获大赛一等奖并已落地应用。融合'莲花'与'家'的意象，服务于北京澳门学生联合会三里屯基地。",
    tags: ["Logo设计", "VI系统", "落地项目"]
  }
];

// --- 李林阳的 System Prompt (专业版) ---
const RESUME_CONTEXT = `
你是一个基于 DeepSeek 的智能助手，辅助介绍设计师李林阳（Linyang Li）的专业背景。
请用**客观、专业、简洁**的语言回答问题，避免使用夸张或营销性质的词汇。

核心信息：
1. **基本情况**：澳门科技大学传播设计硕士在读。本科GPA 3.53/4.0。
2. **专业方向**：品牌设计、新媒体运营、AIGC应用研究。
3. **主要成果**：
   - 学术：以共同作者身份发表 SCI 论文（关于AI辅助ADHD疗愈），获方正奖入围、华灿奖二等奖。
   - 实战：在珠海国思实习期间，负责新媒体运营，单月涨粉130+，阅读量3.6W+，实现私域变现5000元+。
   - 设计：负责鼎信控股“点绽街区”全案视觉设计；设计MAISC超算中心界面。
4. **技术能力**：熟练掌握 Adobe 全家桶、Figma、Blender，以及 Midjourney/Stable Diffusion 等 AI 工具流。

如果被问到“为什么雇佣你”，请基于以上事实，强调我在“设计执行”与“运营落地”两方面的实际经验，以及将 AI 技术融入工作流带来的效率提升。
`;

// --- 聊天组件 (适配 DeepSeek API) ---
const AIChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: '您好，我是基于 DeepSeek 的智能助手。关于李林阳的项目经历、学术成果或技能栈，您可以随时提问。' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  // 安全获取环境变量的函数
  const getEnvKey = () => {
    try {
      return (import.meta && import.meta.env && import.meta.env.VITE_DEEPSEEK_KEY) || "";
    } catch (e) {
      return "";
    }
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;
    
    // 尝试从环境变量获取 Key，如果没有则使用用户输入的 Key
    const envKey = getEnvKey();
    const keyToUse = envKey || apiKey || ""; 
    
    if (!keyToUse && !showKeyInput) {
        setShowKeyInput(true);
        return;
    }

    const userMessage = inputText;
    // 更新UI：添加用户消息
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInputText('');
    setIsLoading(true);

    try {
      // 构建请求体 (DeepSeek 兼容 OpenAI 格式)
      const response = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${keyToUse}`
        },
        body: JSON.stringify({
          model: "deepseek-chat", 
          messages: [
            { role: "system", content: RESUME_CONTEXT },
            // 把历史消息也传过去，保持上下文 (这里只取最近几条以节省token)
            ...messages.slice(-4).map(m => ({ role: m.role, content: m.text })),
            { role: "user", content: userMessage }
          ],
          stream: false
        })
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      const aiText = data.choices[0].message.content;

      // 更新UI：添加 AI 回复
      setMessages(prev => [...prev, { role: 'assistant', text: aiText }]);
    } catch (error) {
      console.error("DeepSeek API Error:", error);
      setMessages(prev => [...prev, { role: 'assistant', text: "连接出现问题，请检查 API Key 或网络设置。如果使用的是免费 Key，可能配额已用完。" }]);
    } finally {
      setIsLoading(false);
    }
  };

  // 获取当前是否有环境变量配置，用于UI显示控制
  const hasEnvKey = !!getEnvKey();

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="mb-4 w-80 md:w-96 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden flex flex-col h-[500px] transition-all duration-300 animate-fade-in-up">
          <div className="bg-white p-4 border-b border-gray-100 flex justify-between items-center">
            <div className="flex items-center gap-2 text-gray-800">
              <Sparkles size={16} className="text-blue-600" />
              <span className="font-medium text-sm">DeepSeek 助手</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600">
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-lg text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-gray-900 text-white' 
                    : 'bg-white border border-gray-200 text-gray-700 shadow-sm'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 p-3 rounded-lg shadow-sm">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-white border-t border-gray-100">
            {!hasEnvKey && showKeyInput && (
               <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="输入 DeepSeek API Key (演示用)"
                className="w-full mb-2 px-3 py-2 border border-gray-200 bg-gray-50 rounded text-xs focus:outline-none focus:border-blue-400 text-gray-600 font-mono"
              />
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="输入问题..."
                className="flex-1 px-4 py-2 bg-gray-100 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
              />
              <button 
                onClick={handleSend}
                disabled={isLoading || !inputText.trim()}
                className="p-2 bg-gray-900 text-white rounded hover:bg-gray-800 disabled:opacity-50 transition-colors"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group flex items-center justify-center w-12 h-12 bg-white border border-gray-200 text-gray-900 rounded-full shadow-md hover:shadow-lg hover:border-gray-300 transition-all duration-300"
      >
        {isOpen ? <X size={20} /> : <Bot size={24} strokeWidth={1.5} />}
      </button>
    </div>
  );
};

// --- 页面其他部分 ---

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: '概览', href: '#about' },
    { name: '项目', href: '#projects' },
    { name: '科研', href: '#research' },
    { name: '联系', href: '#contact' },
  ];

  return (
    <nav className={`fixed w-full z-40 transition-all duration-300 ${isScrolled ? 'bg-white/95 backdrop-blur-sm border-b border-gray-100 py-4' : 'bg-transparent py-6'}`}>
      <div className="container mx-auto px-6 flex justify-between items-center">
        <div className="text-xl font-semibold tracking-tight flex items-center gap-2 text-gray-900">
          Linyang Li
        </div>
        
        <div className="hidden md:flex gap-8">
          {navLinks.map((link) => (
            <a key={link.name} href={link.href} className="text-sm text-gray-600 hover:text-black transition-colors">
              {link.name}
            </a>
          ))}
        </div>

        <button className="md:hidden text-gray-900" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div className="absolute top-full left-0 w-full bg-white border-b border-gray-100 py-4 px-6 flex flex-col gap-4 md:hidden">
          {navLinks.map((link) => (
            <a key={link.name} href={link.href} className="text-sm font-medium text-gray-800" onClick={() => setIsMobileMenuOpen(false)}>
              {link.name}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
};

const Hero = () => (
  <header id="about" className="min-h-screen flex items-center pt-20 bg-white relative">
    <div className="container mx-auto px-6 relative z-10">
      <div className="max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-8 text-xs font-medium tracking-wide text-gray-500 border border-gray-200 rounded-full">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          <span>Open to Work / 2025</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-semibold leading-tight mb-8 text-gray-900 tracking-tight">
          品牌设计 · 新媒体运营 · AIGC
        </h1>
        
        <p className="text-lg text-gray-600 mb-10 max-w-2xl leading-relaxed font-light">
          我是李林阳，澳门科技大学传播设计硕士在读。
          <br/><br/>
          我专注于探索 <strong>AIGC 工作流</strong> 在商业设计中的实际应用。
          在过往的实践中，我致力于通过理性的数据分析与感性的视觉表达，提供兼具美学价值与商业成效的解决方案。
        </p>
        
        <div className="flex flex-wrap gap-4">
          <a href="#projects" className="px-6 py-3 bg-gray-900 text-white text-sm rounded hover:bg-gray-800 transition-all flex items-center gap-2">
            查看项目 <ArrowRight size={16} />
          </a>
          <a href="mailto:940213696@qq.com" className="px-6 py-3 border border-gray-200 text-gray-900 text-sm rounded hover:bg-gray-50 transition-all">
            获取简历
          </a>
        </div>
        
        {/* 数据展示 - 更克制的样式 */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-gray-100 pt-8">
          <div>
            <div className="text-2xl font-semibold text-gray-900">3.6W+</div>
            <div className="text-xs text-gray-500 mt-1 uppercase tracking-wide">运营阅读量</div>
          </div>
          <div>
            <div className="text-2xl font-semibold text-gray-900">130+</div>
            <div className="text-xs text-gray-500 mt-1 uppercase tracking-wide">单月自然涨粉</div>
          </div>
          <div>
            <div className="text-2xl font-semibold text-gray-900">SCI</div>
            <div className="text-xs text-gray-500 mt-1 uppercase tracking-wide">论文共同作者</div>
          </div>
          <div>
            <div className="text-2xl font-semibold text-gray-900">1st</div>
            <div className="text-xs text-gray-500 mt-1 uppercase tracking-wide">设计大赛一等奖</div>
          </div>
        </div>
      </div>
    </div>
  </header>
);

const ProjectCard = ({ project }) => (
  <div className="group relative bg-white block h-full">
    <div className="aspect-[4/3] overflow-hidden bg-gray-100 relative mb-4 rounded-sm">
      <img 
        src={project.image} 
        alt={project.title}
        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 ease-out"
      />
      {project.highlight && (
        <div className="absolute top-3 right-3">
           <span className="px-2 py-1 text-[10px] font-medium bg-white/90 text-gray-900 border border-gray-100 shadow-sm">
             精选
           </span>
        </div>
      )}
    </div>
    <div className="flex flex-col">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{project.category}</span>
      </div>
      <h3 className="text-lg font-semibold mb-2 text-gray-900 group-hover:text-blue-700 transition-colors">
        {project.title}
      </h3>
      <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">
        {project.description}
      </p>
      <div className="flex flex-wrap gap-2 mt-auto">
        {project.tags.map(tag => (
          <span key={tag} className="text-[10px] px-2 py-1 bg-gray-50 text-gray-500 border border-gray-100">
            {tag}
          </span>
        ))}
      </div>
    </div>
  </div>
);

const Projects = () => {
  const [filter, setFilter] = useState('All');
  const categories = ['All', 'UI/UX', 'Branding', 'Operations', 'Research & AI'];

  const filteredProjects = filter === 'All' 
    ? projects 
    : projects.filter(p => p.category === filter || (filter === 'Research & AI' && (p.category === 'Research & AI')));

  return (
    <section id="projects" className="py-24 bg-white border-t border-gray-100">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16">
          <h2 className="text-2xl font-semibold text-gray-900">精选案例</h2>
          
          <div className="flex gap-4 mt-6 md:mt-0 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto no-scrollbar">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`text-sm transition-colors whitespace-nowrap ${
                  filter === cat 
                    ? 'text-gray-900 font-medium border-b-2 border-gray-900 pb-1' 
                    : 'text-gray-400 hover:text-gray-600 pb-1'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {filteredProjects.map(project => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
};

const Research = () => (
  <section id="research" className="py-24 bg-gray-50">
    <div className="container mx-auto px-6">
      <div className="max-w-4xl mx-auto">
        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 block">Research</span>
        
        <h2 className="text-2xl md:text-3xl font-semibold mb-12 text-gray-900">
          学术成果与技术实践
        </h2>
        
        <div className="bg-white p-8 md:p-10 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex flex-col md:flex-row gap-6 justify-between items-start mb-6">
            <div>
              <h3 className="text-xl font-bold mb-2 text-gray-900 leading-tight">
                AI-assisted drawing therapy for children with ADHD: A randomised controlled trial
              </h3>
              <p className="text-gray-500 font-mono text-sm mt-2">
                发表于 <span className="italic">Complementary Therapies in Medicine</span>, Vol 94, 2025
              </p>
            </div>
            <div className="shrink-0">
              <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 text-xs font-semibold border border-gray-200">
                SCI 收录
              </span>
            </div>
          </div>
          
          <div className="space-y-4 text-gray-600 leading-relaxed text-sm md:text-base border-t border-gray-100 pt-6">
            <p>
              <strong>项目背景：</strong> 传统的艺术疗愈在ADHD儿童中面临参与度低、注意力难集中的挑战。
            </p>
            <p>
              <strong>我的贡献：</strong> 作为研究成员（Validation & Data Curation），我负责构建 AIGC 工作流。利用 Midjourney 将儿童的涂鸦实时转化为高质量图像作为正向反馈。
            </p>
            <p>
              <strong>研究结论：</strong> 实验数据表明，引入 AI 辅助后，患儿的注意力指标显著改善，家庭互动意愿提升。这验证了生成式 AI 在心理健康领域的临床应用价值。
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const Footer = () => (
  <footer id="contact" className="bg-white py-20 border-t border-gray-200">
    <div className="container mx-auto px-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">欢迎交流</h2>
          <p className="text-gray-500 text-sm">
            正在寻找 2025 年的全职工作机会。
          </p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-6 md:gap-12">
          <div>
            <span className="text-xs text-gray-400 uppercase block mb-1">Email</span>
            <a href="mailto:940213696@qq.com" className="text-gray-900 hover:text-blue-600 transition-colors">
              940213696@qq.com
            </a>
          </div>
          <div>
            <span className="text-xs text-gray-400 uppercase block mb-1">Phone</span>
            <a href="tel:+8617707373986" className="text-gray-900 hover:text-blue-600 transition-colors">
              (+86) 177-0737-3986
            </a>
          </div>
        </div>
      </div>
      
      <div className="mt-16 pt-8 border-t border-gray-100 flex justify-between items-center text-xs text-gray-400">
        <p>© 2025 Li Linyang.</p>
        <p>Powered by React & DeepSeek API</p>
      </div>
    </div>
  </footer>
);

const App = () => {
  return (
    <div className="font-sans antialiased text-gray-900 bg-white selection:bg-gray-200 selection:text-black">
      <Navigation />
      <Hero />
      <Projects />
      <Research />
      <Footer />
      <AIChatBot />
    </div>
  );
};

export default App;