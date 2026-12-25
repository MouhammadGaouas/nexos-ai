export type Language = 'en' | 'ar';

export const en = {
  'common.cancel': 'Cancel',
  'common.delete': 'Delete',
  'common.retry': 'Retry',
  'common.english': 'English',
  'common.arabic': 'العربية',

  'app.storageUnavailableTitle': 'Storage unavailable',
  'app.storageUnavailableMessage':
    'Your latest changes may not persist on this device.',
  'app.chatGenericError':
    'Something went wrong talking to Nexos AI. Please try again.',

  'tabs.home': 'Home',
  'tabs.chat': 'Chat',
  'tabs.memory': 'Memory',
  'tabs.settings': 'Settings',

  'provider.openrouter': 'OpenRouter',
  'provider.gemini': 'Gemini',

  'dashboard.quickActions': 'Quick actions',
  'dashboard.greeting': 'Hi, there',
  'dashboard.title': "Let's have a chat",
  'dashboard.startNow': 'Start Now',
  'dashboard.rolePlay': 'Role-Play',
  'dashboard.scenarioInterviewTitle': 'Job Interview Warm-Up',
  'dashboard.scenarioInterviewSubtitle':
    'Practice introducing yourself and describing your experience',
  'dashboard.scenarioPresentationTitle': 'Starting a Presentation',
  'dashboard.scenarioPresentationSubtitle':
    'Practice opening a business presentation with confidence',
  'dashboard.scenarioPitchTitle': 'Pitching a New Idea',
  'dashboard.scenarioPitchSubtitle':
    'Convince your team or manager to support your project',
  'dashboard.extraPractice': 'For extra practice',

  'memory.eyebrow': 'WHAT YOUR AI CAN REMEMBER',
  'memory.title': 'Memory',
  'memory.subtitle': 'You stay in control of your personal context.',
  'memory.placeholder': 'Add a useful memory...',
  'memory.addLabel': 'Add memory',
  'memory.removeA11y': 'Remove {text}',
  'memory.empty': 'No saved memories. Add information you want to keep.',
  'memory.privacy': 'Memories are currently stored on this device only.',
  'memory.deleteTitle': 'Delete memory?',
  'memory.deleteMessage': 'Remove this saved memory?',

  'chat.aiLabel': 'Nexos AI',
  'chat.userRole': 'YOU',
  'chat.autoModelName': 'Auto (Free router)',
  'chat.autoModelSubtitle': 'Picks an available free model automatically',
  'chat.geminiDefaultModelName': 'Gemini Flash (latest)',
  'chat.geminiDefaultModelSubtitle': 'Latest Gemini Flash model from Google',
  'chat.thinking': 'Nexos AI is thinking…',
  'chat.headingTitle': "Let's talk.",
  'chat.headingSubtitle': 'Think out loud. Plan. Reflect.',
  'chat.newChat': 'New chat',
  'chat.newChatA11y': 'Start new chat',
  'chat.history': 'History',
  'chat.historyA11y': 'Open chat history',
  'chat.historyTitle': 'Chat history',
  'chat.historySubtitle': 'Conversations saved on this device.',
  'chat.closeHistoryA11y': 'Close chat history',
  'chat.historyEmpty': 'No saved conversations yet.',
  'chat.loadConversationError':
    'Couldn’t load this conversation. Please try again.',
  'chat.loadingConversation': 'Loading conversation…',
  'chat.untitled': 'New chat',
  'chat.openConversationA11y': 'Open conversation {title}',
  'chat.deleteConversationA11y': 'Delete conversation {title}',
  'chat.deleteConversationTitle': 'Delete conversation?',
  'chat.deleteConversationMessage':
    'This will permanently remove this conversation and its messages.',
  'chat.noPreview': 'No messages yet',
  'chat.modelLabel': 'Model · {model}',
  'chat.placeholder': 'Message Nexos AI...',
  'chat.sendA11y': 'Send message',
  'chat.disclaimer':
    'Nexos AI can make mistakes. Double-check important details.',

  'apiKey.validationError':
    'Enter a valid OpenRouter API key. It should start with "sk-or-v1-".',
  'apiKey.saveError': 'Couldn’t save your API key. Please try again.',
  'apiKey.updateTitle': 'Update API key',
  'apiKey.connectTitle': 'Connect OpenRouter',
  'apiKey.subtitle':
    'Paste your own OpenRouter API key to chat with Nexos AI on free models.',
  'apiKey.getKeyLink': 'Get a key at openrouter.ai/keys',
  'apiKey.inputA11y': 'OpenRouter API key',
  'apiKey.showKeyA11y': 'Show API key',
  'apiKey.hideKeyA11y': 'Hide API key',
  'apiKey.save': 'Save key',
  'apiKey.note':
    'Stored securely on this device only. Requests go directly to OpenRouter.',
  'apiKey.geminiValidationError': 'Enter a valid Google Gemini API key.',
  'apiKey.connectGeminiTitle': 'Connect Gemini',
  'apiKey.geminiSubtitle':
    'Paste your own Google Gemini API key to chat with Nexos AI.',
  'apiKey.geminiKeyLink': 'Get a key at aistudio.google.com/apikey',
  'apiKey.geminiPlaceholder': 'AIza... or AQ...',
  'apiKey.geminiInputA11y': 'Google Gemini API key',
  'apiKey.geminiNote':
    'Stored securely on this device only. Requests go directly to Google Gemini.',

  'settings.confirmRemoveKeyTitle': 'Remove API key?',
  'settings.confirmRemoveKeyMessage':
    'You will need to add a key again before chatting with Nexos AI.',
  'settings.confirmRemoveKeyAction': 'Remove',
  'settings.eyebrow': 'PREFERENCES',
  'settings.title': 'Settings.',
  'settings.subtitle': 'Manage how Nexos AI connects.',
  'settings.languageSection': 'LANGUAGE',
  'settings.languageCardTitle': 'App language',
  'settings.languageCardSubtitle':
    'Choose the language used across the app.',
  'settings.selectEnglishA11y': 'Switch app language to English',
  'settings.selectArabicA11y': 'Switch app language to Arabic',
  'settings.providerSection': 'AI PROVIDER',
  'settings.providerCardTitle': 'AI provider',
  'settings.providerCardSubtitle': 'Choose which API powers Nexos AI chat.',
  'settings.selectOpenRouterA11y': 'Use OpenRouter as the AI provider',
  'settings.selectGeminiA11y': 'Use Google Gemini as the AI provider',
  'settings.apiKeySection': 'OPENROUTER API KEY',
  'settings.geminiApiKeySection': 'GEMINI API KEY',
  'settings.connected': 'Connected',
  'settings.change': 'Change',
  'settings.changeKeyA11y': 'Change API key',
  'settings.removeKeyA11y': 'Remove API key',
  'settings.modelSection': 'CHAT MODEL',
  'settings.changeModelA11y': 'Change chat model, currently {model}',
  'settings.note':
    'Your key stays on this device. Chat requests go directly from the app to OpenRouter.',
  'settings.geminiNote':
    'Your key stays on this device. Chat requests go directly from the app to Google Gemini.',
  'settings.closePickerA11y': 'Close model picker',
  'settings.modalTitle': 'Choose a model',
  'settings.modalSubtitle': 'Live free models from OpenRouter',
  'settings.searchPlaceholder': 'Search free models...',
  'settings.loadingModels': 'Loading free models…',
  'settings.retryModelsA11y': 'Retry loading models',
  'settings.noMatch': 'No free models match your search.',
  'settings.noModels': 'No free models are available right now.',
  'settings.modalHint':
    'Only models with free prompt and completion pricing are listed.',
  'settings.noKeyHint': 'Add an API key in Settings to load available models.',
  'settings.modelsErrorGeneric':
    'Couldn’t load free models. Please try again.',
  'settings.geminiModalSubtitle': 'Live models from Google Gemini',
  'settings.geminiSearchPlaceholder': 'Search Gemini models...',
  'settings.geminiLoadingModels': 'Loading Gemini models…',
  'settings.geminiNoMatch': 'No Gemini models match your search.',
  'settings.geminiNoModels': 'No Gemini models are available right now.',
  'settings.geminiModalHint':
    'Only Gemini models that support chat (generateContent) are listed.',
  'settings.geminiModelsErrorGeneric':
    'Couldn’t load Gemini models. Please try again.',
  'settings.setupSection': 'APP SETUP',
  'settings.setupCardTitle': 'Run setup again',
  'settings.setupCardSubtitle': 'Revisit language, AI provider, and API key.',
  'settings.setupCardA11y': 'Run app setup again',

  'setup.progressA11y': 'Setup step {step} of {total}',
  'setup.backA11y': 'Go back',
  'setup.closeA11y': 'Close setup',
  'setup.getStarted': 'Get started',
  'setup.continue': 'Continue',
  'setup.skipForNow': 'Skip for now',
  'setup.startChatting': 'Start chatting',
  'setup.finish': 'Finish',
  'setup.eyebrowWelcome': 'WELCOME',
  'setup.welcomeTitle': 'Meet Nexos AI',
  'setup.welcomeSubtitle':
    'Your private AI companion for conversations, practice, and new ideas.',
  'setup.languageEyebrow': 'LANGUAGE',
  'setup.languageTitle': 'Choose your language',
  'setup.languageSubtitle': 'You can change this anytime in Settings.',
  'setup.languageEnglishDesc': 'Use the app in English.',
  'setup.languageArabicDesc': 'Use the app in Arabic.',
  'setup.providerEyebrow': 'AI PROVIDER',
  'setup.providerTitle': 'Pick your AI provider',
  'setup.providerSubtitle':
    'Nexos AI chats through your own API key. Choose the provider you want to connect.',
  'setup.providerOpenRouterDesc': 'Free models with a single OpenRouter key.',
  'setup.providerGeminiDesc': 'Google Gemini models straight from Google.',
  'setup.apiKeyEyebrow': 'API KEY',
  'setup.apiKeyTitle': 'Connect your AI',
  'setup.apiKeySubtitle':
    'Add your key now, or skip and add it later in Settings.',
  'setup.doneEyebrow': 'ALL SET',
  'setup.doneTitle': 'You’re ready to chat',
  'setup.doneSubtitleWithKey': 'Connected to {provider} with your API key.',
  'setup.doneSubtitleNoKey':
    'No API key yet — add one in Settings whenever you’re ready.',

  'codeBlock.copy': 'Copy',
  'codeBlock.copied': 'Copied',
  'codeBlock.copyA11y': 'Copy code',
  'codeBlock.copiedA11y': 'Code copied',

  'ai.missingKey': 'Add your OpenRouter API key in Settings to start chatting.',
  'ai.invalidKeyPrefix':
    'Your OpenRouter API key looks invalid. It should start with "sk-or-v1-".',
  'ai.emptyMessage': 'Type a message to start chatting.',
  'ai.keyInvalidRevoked':
    'Your OpenRouter API key is invalid or revoked. Update it in Settings.',
  'ai.outOfCredits':
    'Your OpenRouter account is out of credits. Add credits at openrouter.ai or use another API key.',
  'ai.rateLimited':
    'OpenRouter rate-limited the request. Wait a moment and try again.',
  'ai.rateLimitedDaily':
    'Daily free-model request limit reached. Wait until 00:00 UTC for it to reset, or add credits at openrouter.ai to raise the daily limit.',
  'ai.rateLimitedMinute':
    'Free models are limited to 20 requests per minute. Try again in {seconds} seconds.',
  'ai.rateLimitedProvider':
    'The model provider is temporarily rate-limited. Try again shortly or choose another free model in Settings.',
  'ai.upstreamError': 'OpenRouter error ({status}): {message}',
  'ai.badStatus': 'OpenRouter returned {status}. Please try again.',
  'ai.emptyReply': 'The AI returned an empty reply. Please try again.',
  'ai.timeout': 'Nexos AI took too long to respond. Please try again.',
  'ai.unreachable':
    'Can’t reach OpenRouter. Check your internet connection and try again.',
  'ai.geminiMissingKey':
    'Add your Google Gemini API key in Settings to start chatting.',
  'ai.invalidGeminiKey':
    'Your Google Gemini API key looks invalid. Check it in Settings.',
  'ai.geminiKeyInvalid':
    'Your Google Gemini API key is invalid or not active yet. Check it in Settings.',
  'ai.geminiRateLimited':
    'Gemini rate-limited the request. Wait a moment and try again.',
  'ai.geminiDailyLimit':
    'Gemini daily request limit reached. Wait for the limit to reset or try another model.',
  'ai.geminiModelUnavailable':
    'That Gemini model is unavailable. Choose another model in Settings.',
  'ai.geminiBlocked': 'Gemini blocked this response. Try rephrasing your message.',
  'ai.geminiError': 'Gemini error ({status}): {message}',
  'ai.geminiBadStatus': 'Gemini returned {status}. Please try again.',
  'ai.geminiUnreachable':
    'Can’t reach Google Gemini. Check your internet connection and try again.',

  'models.keyRejected':
    'OpenRouter rejected the API key while loading models.',
  'models.loadError':
    'Couldn’t load free models ({status}). Please try again.',
  'models.timeout': 'Loading free models timed out. Please try again.',
  'models.unreachable':
    'Can’t reach OpenRouter to load models. Check your connection.',
  'models.geminiKeyRejected':
    'Google Gemini rejected the API key while loading models.',
  'models.geminiLoadError':
    'Couldn’t load Gemini models ({status}). Please try again.',
  'models.geminiTimeout': 'Loading Gemini models timed out. Please try again.',
  'models.geminiUnreachable':
    'Can’t reach Google Gemini to load models. Check your connection.',
} as const;

export type TranslationKey = keyof typeof en;
export type TranslationParams = Record<string, string | number>;

export const ar: Record<TranslationKey, string> = {
  'common.cancel': 'إلغاء',
  'common.delete': 'حذف',
  'common.retry': 'إعادة المحاولة',
  'common.english': 'English',
  'common.arabic': 'العربية',

  'app.storageUnavailableTitle': 'التخزين غير متاح',
  'app.storageUnavailableMessage':
    'قد لا تُحفظ أحدث تغييراتك على هذا الجهاز.',
  'app.chatGenericError':
    'حدث خطأ أثناء التواصل مع Nexos AI. يرجى المحاولة مرة أخرى.',

  'tabs.home': 'الرئيسية',
  'tabs.chat': 'المحادثة',
  'tabs.memory': 'الذاكرة',
  'tabs.settings': 'الإعدادات',

  'provider.openrouter': 'OpenRouter',
  'provider.gemini': 'Gemini',

  'dashboard.quickActions': 'إجراءات سريعة',
  'dashboard.greeting': 'مرحباً',
  'dashboard.title': 'لنتحدث قليلاً',
  'dashboard.startNow': 'ابدأ الآن',
  'dashboard.rolePlay': 'تمثيل الأدوار',
  'dashboard.scenarioInterviewTitle': 'تدريب على مقابلة عمل',
  'dashboard.scenarioInterviewSubtitle':
    'تدرّب على تقديم نفسك ووصف خبراتك',
  'dashboard.scenarioPresentationTitle': 'بدء عرض تقديمي',
  'dashboard.scenarioPresentationSubtitle':
    'تدرّب على افتتاح عرض تقديمي احترافي بثقة',
  'dashboard.scenarioPitchTitle': 'عرض فكرة جديدة',
  'dashboard.scenarioPitchSubtitle':
    'أقنع فريقك أو مديرك بدعم مشروعك',
  'dashboard.extraPractice': 'لمزيد من التدريب',

  'memory.eyebrow': 'ما يمكن لمساعدك تذكّره',
  'memory.title': 'الذاكرة',
  'memory.subtitle': 'أنت من يتحكم في سياقك الشخصي.',
  'memory.placeholder': 'أضف معلومة مفيدة...',
  'memory.addLabel': 'إضافة معلومة',
  'memory.removeA11y': 'إزالة {text}',
  'memory.empty': 'لا توجد معلومات محفوظة. أضف ما تريد الاحتفاظ به.',
  'memory.privacy': 'تُحفظ الذكريات حالياً على هذا الجهاز فقط.',
  'memory.deleteTitle': 'حذف الذكرى؟',
  'memory.deleteMessage': 'هل تريد إزالة هذه الذكرى المحفوظة؟',

  'chat.aiLabel': 'Nexos AI',
  'chat.userRole': 'أنت',
  'chat.autoModelName': 'تلقائي (الموجّه المجاني)',
  'chat.autoModelSubtitle': 'يختار نموذجاً مجانياً متاحاً تلقائياً',
  'chat.geminiDefaultModelName': 'Gemini Flash (الأحدث)',
  'chat.geminiDefaultModelSubtitle': 'أحدث نموذج Gemini Flash من Google',
  'chat.thinking': 'Nexos AI يفكّر…',
  'chat.headingTitle': 'لنتحدث.',
  'chat.headingSubtitle': 'فكّر بصوت عالٍ. خطّط. تأمّل.',
  'chat.newChat': 'محادثة جديدة',
  'chat.newChatA11y': 'بدء محادثة جديدة',
  'chat.history': 'السجل',
  'chat.historyA11y': 'فتح سجل المحادثات',
  'chat.historyTitle': 'سجل المحادثات',
  'chat.historySubtitle': 'المحادثات المحفوظة على هذا الجهاز.',
  'chat.closeHistoryA11y': 'إغلاق سجل المحادثات',
  'chat.historyEmpty': 'لا توجد محادثات محفوظة بعد.',
  'chat.loadConversationError':
    'تعذّر تحميل هذه المحادثة. يرجى المحاولة مرة أخرى.',
  'chat.loadingConversation': 'جارٍ تحميل المحادثة…',
  'chat.untitled': 'محادثة جديدة',
  'chat.openConversationA11y': 'فتح المحادثة {title}',
  'chat.deleteConversationA11y': 'حذف المحادثة {title}',
  'chat.deleteConversationTitle': 'حذف المحادثة؟',
  'chat.deleteConversationMessage':
    'سيؤدي هذا إلى إزالة هذه المحادثة ورسائلها نهائياً.',
  'chat.noPreview': 'لا توجد رسائل بعد',
  'chat.modelLabel': 'النموذج · {model}',
  'chat.placeholder': 'اكتب رسالة إلى Nexos AI...',
  'chat.sendA11y': 'إرسال الرسالة',
  'chat.disclaimer':
    'قد يخطئ Nexos AI. تحقّق من التفاصيل المهمة.',

  'apiKey.validationError':
    'أدخل مفتاح OpenRouter API صالحاً. يجب أن يبدأ بـ "sk-or-v1-".',
  'apiKey.saveError': 'تعذّر حفظ مفتاح API. يرجى المحاولة مرة أخرى.',
  'apiKey.updateTitle': 'تحديث مفتاح API',
  'apiKey.connectTitle': 'ربط OpenRouter',
  'apiKey.subtitle':
    'الصق مفتاح OpenRouter API الخاص بك للتحدث مع Nexos AI على النماذج المجانية.',
  'apiKey.getKeyLink': 'احصل على مفتاح من openrouter.ai/keys',
  'apiKey.inputA11y': 'مفتاح OpenRouter API',
  'apiKey.showKeyA11y': 'إظهار مفتاح API',
  'apiKey.hideKeyA11y': 'إخفاء مفتاح API',
  'apiKey.save': 'حفظ المفتاح',
  'apiKey.note':
    'يُحفظ بأمان على هذا الجهاز فقط. تُرسل الطلبات مباشرةً إلى OpenRouter.',
  'apiKey.geminiValidationError': 'أدخل مفتاح Google Gemini API صالحاً.',
  'apiKey.connectGeminiTitle': 'ربط Gemini',
  'apiKey.geminiSubtitle':
    'الصق مفتاح Google Gemini API الخاص بك للتحدث مع Nexos AI.',
  'apiKey.geminiKeyLink': 'احصل على مفتاح من aistudio.google.com/apikey',
  'apiKey.geminiPlaceholder': 'AIza... أو AQ...',
  'apiKey.geminiInputA11y': 'مفتاح Google Gemini API',
  'apiKey.geminiNote':
    'يُحفظ بأمان على هذا الجهاز فقط. تُرسل الطلبات مباشرةً إلى Google Gemini.',

  'settings.confirmRemoveKeyTitle': 'إزالة مفتاح API؟',
  'settings.confirmRemoveKeyMessage':
    'ستحتاج إلى إضافة مفتاح من جديد قبل التحدث مع Nexos AI.',
  'settings.confirmRemoveKeyAction': 'إزالة',
  'settings.eyebrow': 'التفضيلات',
  'settings.title': 'الإعدادات.',
  'settings.subtitle': 'تحكّم في طريقة اتصال Nexos AI.',
  'settings.languageSection': 'اللغة',
  'settings.languageCardTitle': 'لغة التطبيق',
  'settings.languageCardSubtitle': 'اختر اللغة المستخدمة في التطبيق.',
  'settings.selectEnglishA11y': 'تغيير لغة التطبيق إلى الإنجليزية',
  'settings.selectArabicA11y': 'تغيير لغة التطبيق إلى العربية',
  'settings.providerSection': 'مزوّد الذكاء الاصطناعي',
  'settings.providerCardTitle': 'مزوّد الذكاء الاصطناعي',
  'settings.providerCardSubtitle': 'اختر واجهة API التي تشغّل محادثات Nexos AI.',
  'settings.selectOpenRouterA11y': 'استخدام OpenRouter مزوّداً للذكاء الاصطناعي',
  'settings.selectGeminiA11y': 'استخدام Google Gemini مزوّداً للذكاء الاصطناعي',
  'settings.apiKeySection': 'مفتاح OPENROUTER API',
  'settings.geminiApiKeySection': 'مفتاح GEMINI API',
  'settings.connected': 'متصل',
  'settings.change': 'تغيير',
  'settings.changeKeyA11y': 'تغيير مفتاح API',
  'settings.removeKeyA11y': 'إزالة مفتاح API',
  'settings.modelSection': 'نموذج المحادثة',
  'settings.changeModelA11y': 'تغيير نموذج المحادثة، الحالي: {model}',
  'settings.note':
    'يبقى مفتاحك على هذا الجهاز. تُرسل طلبات المحادثة مباشرةً من التطبيق إلى OpenRouter.',
  'settings.geminiNote':
    'يبقى مفتاحك على هذا الجهاز. تُرسل طلبات المحادثة مباشرةً من التطبيق إلى Google Gemini.',
  'settings.closePickerA11y': 'إغلاق منتقي النماذج',
  'settings.modalTitle': 'اختر نموذجاً',
  'settings.modalSubtitle': 'نماذج مجانية متاحة الآن من OpenRouter',
  'settings.searchPlaceholder': 'ابحث في النماذج المجانية...',
  'settings.loadingModels': 'جارٍ تحميل النماذج المجانية…',
  'settings.retryModelsA11y': 'إعادة محاولة تحميل النماذج',
  'settings.noMatch': 'لا توجد نماذج مجانية تطابق بحثك.',
  'settings.noModels': 'لا توجد نماذج مجانية متاحة حالياً.',
  'settings.modalHint':
    'تظهر فقط النماذج التي يكون سعر الإدخال والإخراج فيها مجانياً.',
  'settings.noKeyHint':
    'أضف مفتاح API في الإعدادات لتحميل النماذج المتاحة.',
  'settings.modelsErrorGeneric':
    'تعذّر تحميل النماذج المجانية. يرجى المحاولة مرة أخرى.',
  'settings.geminiModalSubtitle': 'نماذج متاحة الآن من Google Gemini',
  'settings.geminiSearchPlaceholder': 'ابحث في نماذج Gemini...',
  'settings.geminiLoadingModels': 'جارٍ تحميل نماذج Gemini…',
  'settings.geminiNoMatch': 'لا توجد نماذج Gemini تطابق بحثك.',
  'settings.geminiNoModels': 'لا توجد نماذج Gemini متاحة حالياً.',
  'settings.geminiModalHint':
    'تظهر فقط نماذج Gemini التي تدعم المحادثة (generateContent).',
  'settings.geminiModelsErrorGeneric':
    'تعذّر تحميل نماذج Gemini. يرجى المحاولة مرة أخرى.',
  'settings.setupSection': 'إعداد التطبيق',
  'settings.setupCardTitle': 'إعادة الإعداد',
  'settings.setupCardSubtitle':
    'راجع اللغة ومزوّد الذكاء الاصطناعي ومفتاح API.',
  'settings.setupCardA11y': 'إعادة إعداد التطبيق',

  'setup.progressA11y': 'خطوة الإعداد {step} من {total}',
  'setup.backA11y': 'رجوع',
  'setup.closeA11y': 'إغلاق الإعداد',
  'setup.getStarted': 'ابدأ الآن',
  'setup.continue': 'متابعة',
  'setup.skipForNow': 'تخطَّ الآن',
  'setup.startChatting': 'ابدأ المحادثة',
  'setup.finish': 'إنهاء',
  'setup.eyebrowWelcome': 'مرحباً',
  'setup.welcomeTitle': 'تعرّف على Nexos AI',
  'setup.welcomeSubtitle':
    'رفيقك الخاص للذكاء الاصطناعي للمحادثات والتدريب والأفكار الجديدة.',
  'setup.languageEyebrow': 'اللغة',
  'setup.languageTitle': 'اختر لغتك',
  'setup.languageSubtitle': 'يمكنك تغييرها في أي وقت من الإعدادات.',
  'setup.languageEnglishDesc': 'استخدم التطبيق بالإنجليزية.',
  'setup.languageArabicDesc': 'استخدم التطبيق بالعربية.',
  'setup.providerEyebrow': 'مزوّد الذكاء الاصطناعي',
  'setup.providerTitle': 'اختر مزوّد الذكاء الاصطناعي',
  'setup.providerSubtitle':
    'يتحدث Nexos AI عبر مفتاح API الخاص بك. اختر المزوّد الذي تريد ربطه.',
  'setup.providerOpenRouterDesc': 'نماذج مجانية بمفتاح OpenRouter واحد.',
  'setup.providerGeminiDesc': 'نماذج Google Gemini مباشرةً من Google.',
  'setup.apiKeyEyebrow': 'مفتاح API',
  'setup.apiKeyTitle': 'اربط الذكاء الاصطناعي',
  'setup.apiKeySubtitle':
    'أضف مفتاحك الآن، أو تخطَّ وأضفه لاحقاً من الإعدادات.',
  'setup.doneEyebrow': 'كل شيء جاهز',
  'setup.doneTitle': 'أنت جاهز للمحادثة',
  'setup.doneSubtitleWithKey': 'تم الاتصال بـ {provider} باستخدام مفتاح API.',
  'setup.doneSubtitleNoKey':
    'لا يوجد مفتاح API بعد — أضف واحداً في الإعدادات متى شئت.',

  'codeBlock.copy': 'نسخ',
  'codeBlock.copied': 'تم النسخ',
  'codeBlock.copyA11y': 'نسخ الكود',
  'codeBlock.copiedA11y': 'تم نسخ الكود',

  'ai.missingKey':
    'أضف مفتاح OpenRouter API في الإعدادات لبدء المحادثة.',
  'ai.invalidKeyPrefix':
    'يبدو أن مفتاح OpenRouter API غير صالح. يجب أن يبدأ بـ "sk-or-v1-".',
  'ai.emptyMessage': 'اكتب رسالة لبدء المحادثة.',
  'ai.keyInvalidRevoked':
    'مفتاح OpenRouter API غير صالح أو تم إلغاؤه. حدّثه في الإعدادات.',
  'ai.outOfCredits':
    'نفدت أرصدة حسابك في OpenRouter. أضف رصيداً من openrouter.ai أو استخدم مفتاح API آخر.',
  'ai.rateLimited':
    'حدّ OpenRouter من معدل الطلبات. انتظر لحظة ثم أعد المحاولة.',
  'ai.rateLimitedDaily':
    'تم بلوغ الحد اليومي لطلبات النماذج المجانية. انتظر حتى الساعة 00:00 بتوقيت UTC لإعادة الضبط، أو أضف رصيداً على openrouter.ai لرفع الحد اليومي.',
  'ai.rateLimitedMinute':
    'النماذج المجانية محدودة بـ 20 طلباً في الدقيقة. أعد المحاولة بعد {seconds} ثانية.',
  'ai.rateLimitedProvider':
    'مزوّد النموذج محدود المعدل مؤقتاً. أعد المحاولة بعد قليل أو اختر نموذجاً مجانياً آخر في الإعدادات.',
  'ai.upstreamError': 'خطأ من OpenRouter ({status}): {message}',
  'ai.badStatus': 'أعاد OpenRouter الحالة {status}. يرجى المحاولة مرة أخرى.',
  'ai.emptyReply': 'أعاد الذكاء الاصطناعي رداً فارغاً. يرجى المحاولة مرة أخرى.',
  'ai.timeout': 'استغرق Nexos AI وقتاً طويلاً للرد. يرجى المحاولة مرة أخرى.',
  'ai.unreachable':
    'تعذّر الوصول إلى OpenRouter. تحقّق من اتصالك بالإنترنت وأعد المحاولة.',
  'ai.geminiMissingKey':
    'أضف مفتاح Google Gemini API في الإعدادات لبدء المحادثة.',
  'ai.invalidGeminiKey':
    'يبدو أن مفتاح Google Gemini API غير صالح. تحقّق منه في الإعدادات.',
  'ai.geminiKeyInvalid':
    'مفتاح Google Gemini API غير صالح أو لم يُفعَّل بعد. تحقّق منه في الإعدادات.',
  'ai.geminiRateLimited':
    'حدّ Gemini من معدل الطلبات. انتظر لحظة ثم أعد المحاولة.',
  'ai.geminiDailyLimit':
    'تم بلوغ الحد اليومي لطلبات Gemini. انتظر إعادة ضبط الحد أو جرّب نموذجاً آخر.',
  'ai.geminiModelUnavailable':
    'نموذج Gemini هذا غير متاح. اختر نموذجاً آخر في الإعدادات.',
  'ai.geminiBlocked': 'حجب Gemini هذا الرد. جرّب إعادة صياغة رسالتك.',
  'ai.geminiError': 'خطأ من Gemini ({status}): {message}',
  'ai.geminiBadStatus': 'أعاد Gemini الحالة {status}. يرجى المحاولة مرة أخرى.',
  'ai.geminiUnreachable':
    'تعذّر الوصول إلى Google Gemini. تحقّق من اتصالك بالإنترنت وأعد المحاولة.',

  'models.keyRejected':
    'رفض OpenRouter مفتاح API أثناء تحميل النماذج.',
  'models.loadError':
    'تعذّر تحميل النماذج المجانية ({status}). يرجى المحاولة مرة أخرى.',
  'models.timeout': 'انتهت مهلة تحميل النماذج المجانية. يرجى المحاولة مرة أخرى.',
  'models.unreachable':
    'تعذّر الوصول إلى OpenRouter لتحميل النماذج. تحقّق من اتصالك.',
  'models.geminiKeyRejected':
    'رفض Google Gemini مفتاح API أثناء تحميل النماذج.',
  'models.geminiLoadError':
    'تعذّر تحميل نماذج Gemini ({status}). يرجى المحاولة مرة أخرى.',
  'models.geminiTimeout': 'انتهت مهلة تحميل نماذج Gemini. يرجى المحاولة مرة أخرى.',
  'models.geminiUnreachable':
    'تعذّر الوصول إلى Google Gemini لتحميل النماذج. تحقّق من اتصالك.',
};
