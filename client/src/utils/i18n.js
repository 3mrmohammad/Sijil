const enToAr = {
  'Overview': 'نظرة عامة', 'Transactions': 'المعاملات', 'Categories': 'الفئات', 'Habits': 'العادات',
  'Daily notes': 'الملاحظات اليومية', 'Your data': 'بياناتك', 'Personal space': 'المساحة الشخصية',
  'Personal workspace': 'مساحة شخصية', 'WORKSPACE': 'مساحة العمل', 'Profile settings': 'إعدادات الملف الشخصي',
  'YOUR ROUTINES': 'روتينك', 'YOUR JOURNAL': 'مفكرتك', 'BACKUP & PORTABILITY': 'النسخ الاحتياطي ونقل البيانات',
  'ACCOUNT SETTINGS': 'إعدادات الحساب', 'FINANCIAL OVERVIEW': 'نظرة مالية عامة', 'FINANCES': 'الشؤون المالية',
  'Create your account': 'أنشئ حسابك', 'Welcome back': 'مرحباً بعودتك', 'Reset your password': 'إعادة تعيين كلمة المرور',
  'Verify your email': 'تحقق من بريدك الإلكتروني', 'Your finances, habits, and notes stay private to your account.': 'تبقى أموالك وعاداتك وملاحظاتك خاصة بحسابك.',
  'Name': 'الاسم', 'Email': 'البريد الإلكتروني', 'Password': 'كلمة المرور', 'Create account': 'إنشاء حساب', 'Sign in': 'تسجيل الدخول',
  'Already have an account? Sign in': 'لديك حساب بالفعل؟ سجّل الدخول', 'New here?': 'مستخدم جديد؟', 'Forgot password?': 'هل نسيت كلمة المرور؟',
  'Search transactions': 'ابحث في المعاملات', 'Add income': 'إضافة دخل', 'Add expense': 'إضافة مصروف', 'Add transaction': 'إضافة معاملة',
  'Income': 'الدخل', 'Expense': 'المصروف', 'Amount': 'المبلغ', 'Date': 'التاريخ', 'Category': 'الفئة', 'Title': 'العنوان',
  'Description': 'الوصف', 'Save': 'حفظ', 'Save changes': 'حفظ التغييرات', 'Cancel': 'إلغاء', 'Delete': 'حذف', 'Edit': 'تعديل',
  'Loading…': 'جارٍ التحميل…', 'Loading your private workspace…': 'جارٍ تحميل مساحتك الخاصة…', 'No data for this period': 'لا توجد بيانات لهذه الفترة',
  'This month': 'هذا الشهر', 'Last month': 'الشهر الماضي', 'Last 7 days': 'آخر 7 أيام', 'Last 30 days': 'آخر 30 يوماً', 'This year': 'هذا العام',
  'Total income': 'إجمالي الدخل', 'Total expenses': 'إجمالي المصروفات', 'Balance': 'الرصيد', 'Recent transactions': 'المعاملات الأخيرة',
  'Income vs expenses': 'الدخل مقابل المصروفات', 'Spending by category': 'الإنفاق حسب الفئة', 'No transactions yet. Add your first one.': 'لا توجد معاملات بعد. أضف معاملتك الأولى.',
  'Add a habit, for example Fajr': 'أضف عادة، مثل صلاة الفجر', 'Folder': 'المجلد', 'End date': 'تاريخ الانتهاء',
  'Done': 'تم', 'Skip': 'تخطي', 'Partially done': 'تم جزئياً', 'Uncompleted': 'غير مكتمل', 'Checked': 'تم', 'Skipped': 'تم التخطي',
  'Missed or unassigned': 'غير مكتمل أو غير محدد', 'Uncompleted or unassigned': 'غير مكتمل أو غير محدد',
  'Done means checked, light green means skipped, and gray means uncompleted or unassigned. Click any day to edit its status or add a note.': 'الأخضر يعني تم، والأزرق الفاتح يعني تخطي، والرمادي يعني غير مكتمل أو غير محدد. اضغط على أي يوم لتعديل حالته أو إضافة ملاحظة.',
  'Habits': 'العادات', 'Daily history': 'السجل اليومي', 'Monthly progress': 'التقدم الشهري', 'Completion rate': 'نسبة الإنجاز',
  'Completed': 'مكتمل', 'Missed': 'فائت', 'Partially done': 'مكتمل جزئياً', 'Skipped': 'تم تخطيه', 'Unassigned': 'غير محدد',
  'Current streak': 'سلسلة الإنجاز الحالية', 'of completed and missed days': 'من الأيام المكتملة والفائتة', 'done days': 'أيام مكتملة',
  'streak preserved': 'تحافظ على السلسلة', 'one skip can pause the streak': 'تخطي واحد يوقف السلسلة مؤقتاً', 'no status recorded': 'لم تُسجل حالة',
  'Every square is one calendar day. Scroll across the timeline to review the full history.': 'يمثل كل مربع يوماً واحداً. مرر عبر الجدول لمراجعة السجل كاملاً.',
  'Note for this day': 'ملاحظة لهذا اليوم', 'Add note': 'إضافة ملاحظة', 'Edit note': 'تعديل الملاحظة', 'No note saved for this day.': 'لا توجد ملاحظة محفوظة لهذا اليوم.',
  'Save note': 'حفظ الملاحظة', 'Write a note for this day': 'اكتب ملاحظة لهذا اليوم', 'Status': 'الحالة',
  'Counts toward your streak': 'تُحتسب ضمن سلسلة الإنجاز', 'Keeps the streak without adding a day': 'تحافظ على السلسلة دون إضافة يوم',
  'Pauses the streak once': 'توقف السلسلة مؤقتاً لمرة واحدة', 'Ends the streak': 'تنهي سلسلة الإنجاز', 'Close day editor': 'إغلاق محرر اليوم',
  'A private space for reflections and thoughts.': 'مساحة خاصة لأفكارك وتأملاتك.', 'Your note': 'ملاحظتك', 'Save daily note': 'حفظ الملاحظة اليومية',
  'Your saved notes will appear here.': 'ستظهر ملاحظاتك المحفوظة هنا.', 'Search title and content': 'ابحث في العنوان والمحتوى',
  'Create a category': 'إنشاء فئة', 'Rename category': 'إعادة تسمية الفئة', 'Categories help you understand your spending.': 'تساعدك الفئات على فهم إنفاقك.',
  'Category name': 'اسم الفئة', 'Create category': 'إنشاء فئة', 'Your data': 'بياناتك', 'Export a backup': 'تصدير نسخة احتياطية',
  'Import a backup': 'استيراد نسخة احتياطية', 'Download backup': 'تنزيل نسخة احتياطية', 'Choose JSON backup': 'اختر نسخة JSON احتياطية',
  'Export or restore your personal information.': 'صدّر معلوماتك الشخصية أو استعدها.', 'Keep another copy somewhere safe.': 'احتفظ بنسخة أخرى في مكان آمن.',
  'Manage your account details and display preferences.': 'أدر تفاصيل حسابك وتفضيلات العرض.', 'Display preferences': 'تفضيلات العرض',
  'Choose your app language and appearance.': 'اختر لغة التطبيق ومظهره.', 'App language': 'لغة التطبيق', 'Appearance': 'المظهر',
  'Use light theme': 'استخدام المظهر الفاتح', 'Use dark theme': 'استخدام المظهر الداكن', 'Light': 'فاتح', 'Dark': 'داكن',
  'English': 'English', 'Arabic': 'العربية', 'Personal Sijil account': 'حساب سِجِل الشخصي', 'Open menu': 'فتح القائمة',
  'Toggle dark mode': 'تبديل المظهر الداكن', 'All habits': 'كل العادات', 'Choose export folder': 'اختر مجلد التصدير',
  'Import Loop history': 'استيراد سجل Loop', 'Import reviewed history': 'استيراد السجل الذي تمت مراجعته',
  'Create a habit to start your history. Click any day square to choose Done, Skip, or Uncompleted.': 'أنشئ عادة لبدء سجلك. اضغط على أي مربع يوم لاختيار تم أو تخطي أو غير مكتمل.',
  'No days recorded yet': 'لم تُسجل أيام بعد', 'Habit name': 'اسم العادة', 'Archive habit': 'أرشفة العادة', 'Edit habit': 'تعديل العادة',
  'Back to habits': 'العودة إلى العادات', 'Choose a new password': 'اختر كلمة مرور جديدة', 'Update password': 'تحديث كلمة المرور',
  'Send reset link': 'إرسال رابط إعادة التعيين', 'Return to sign in': 'العودة إلى تسجيل الدخول', 'Need a hand?': 'هل تحتاج إلى مساعدة؟',
  'Your finances, made simple.': 'أموالك، بطريقة أبسط.', 'View transactions': 'عرض المعاملات', 'Sign out': 'تسجيل الخروج',
  'Delete this note?': 'حذف هذه الملاحظة؟', 'New note': 'ملاحظة جديدة', 'Untitled note': 'ملاحظة بلا عنوان', 'All dates': 'كل التواريخ',
  'Your financial overview': 'نظرة عامة على أموالك', 'Here’s what’s happening with your money.': 'إليك ملخص ما يحدث لأموالك.',
  'A clear view of everything coming in and going out.': 'عرض واضح لكل ما يدخل ويخرج من أموالك.',
  'Create categories that fit the way you spend.': 'أنشئ فئات تناسب طريقة إنفاقك.', 'MAKE IT YOURS': 'اجعلها تناسبك',
  'YOUR FINANCES': 'أموالك', 'Welcome back,': 'مرحباً بعودتك،', 'All transactions': 'كل المعاملات',
  'No transactions found': 'لم يتم العثور على معاملات', 'No transactions yet': 'لا توجد معاملات بعد',
  'Filter': 'تصفية', 'Search': 'بحث', 'Clear filters': 'مسح عوامل التصفية', 'Apply': 'تطبيق',
  'Type': 'النوع', 'All types': 'كل الأنواع', 'All categories': 'كل الفئات', 'From': 'من', 'To': 'إلى',
  'Transaction details': 'تفاصيل المعاملة', 'Add a transaction': 'إضافة معاملة', 'Edit transaction': 'تعديل المعاملة',
  'Save transaction': 'حفظ المعاملة', 'Delete transaction': 'حذف المعاملة', 'Are you sure?': 'هل أنت متأكد؟',
  'No categories yet': 'لا توجد فئات بعد', 'Manage categories': 'إدارة الفئات', 'Add category': 'إضافة فئة',
  'New category name': 'اسم الفئة الجديدة', 'Create a habit to start your history. Click any day square to choose Done, Skip, or Uncompleted.': 'أنشئ عادة لبدء سجلك. اضغط على أي مربع يوم لاختيار تم أو تخطي أو غير مكتمل.',
  'Green means done, light green means skipped, and gray means uncompleted or unassigned. Click any day to edit its status or add a note.': 'الأخضر يعني تم، والأزرق الفاتح يعني تخطي، والرمادي يعني غير مكتمل أو غير محدد. اضغط على أي يوم لتعديل حالته أو إضافة ملاحظة.',
  'Every square is one calendar day. Scroll across the timeline to review the full history.': 'يمثل كل مربع يوماً واحداً. مرر عبر الجدول لمراجعة السجل كاملاً.',
  'Import Loop history': 'استيراد سجل Loop', 'Only the five prayer folders and Deutsch Lernen are read. Other export folders are ignored.': 'تتم قراءة مجلدات الصلوات الخمس وDeutsch Lernen فقط. ويتم تجاهل مجلدات التصدير الأخرى.',
  'Choose the extracted export directory. Sijil will show a summary and check for duplicates before saving anything.': 'اختر مجلد التصدير المستخرج. سيعرض سِجِل ملخصاً ويتحقق من التكرار قبل حفظ أي شيء.',
  'Review before importing': 'راجع قبل الاستيراد', 'new records': 'سجلات جديدة', 'matching records already present': 'سجلات مطابقة موجودة بالفعل',
  'conflicts will be left unchanged': 'سيتم ترك السجلات المتعارضة دون تغيير', 'invalid or ambiguous rows': 'صفوف غير صالحة أو غير واضحة',
  'Other habits to archive': 'عادات أخرى للأرشفة', 'Show first': 'عرض أول', 'issues': 'مشكلات',
  'Last 7 days': 'آخر 7 أيام', 'Last 30 days': 'آخر 30 يوماً', 'Daily history': 'السجل اليومي',
  'Completed, partially done, missed, and skipped records by month': 'السجلات المكتملة والجزئية والفائتة والمتخطاة حسب الشهر',
  'Recent activity': 'النشاط الأخير', 'See all': 'عرض الكل', 'View all': 'عرض الكل',
  'Financial overview': 'نظرة مالية عامة', 'Total balance': 'إجمالي الرصيد', 'This month so far': 'هذا الشهر حتى الآن',
  'Compared to last month': 'مقارنة بالشهر الماضي', 'No data available': 'لا توجد بيانات متاحة',
  'Your journal': 'مفكرتك', 'A private space for reflections and thoughts.': 'مساحة خاصة لأفكارك وتأملاتك.',
  'Write anything you want to remember…': 'اكتب أي شيء تريد تذكره…', 'A title for today': 'عنوان لليوم',
  'Browse notes by date': 'تصفح الملاحظات حسب التاريخ', 'Delete note': 'حذف الملاحظة',
  'Export a backup': 'تصدير نسخة احتياطية', 'Import a backup': 'استيراد نسخة احتياطية',
  'Download your transactions, categories, habits, completion history, daily notes, and settings as JSON.': 'نزّل معاملاتك وفئاتك وعاداتك وسجل الإنجاز وملاحظاتك اليومية وإعداداتك بصيغة JSON.',
  'Restore supported personal data. Existing matching records are skipped to help avoid duplicates.': 'استعد البيانات الشخصية المدعومة. يتم تخطي السجلات المطابقة الموجودة لتجنب التكرار.',
  'Choose JSON backup': 'اختر نسخة JSON احتياطية', 'Download backup': 'تنزيل نسخة احتياطية',
  'Language preference saved.': 'تم حفظ تفضيل اللغة.', 'Account settings': 'إعدادات الحساب',
  'Profile': 'الملف الشخصي', 'Profile settings': 'إعدادات الملف الشخصي', 'Personal space': 'المساحة الشخصية',
  'Open menu': 'فتح القائمة', 'Profile settings': 'إعدادات الملف الشخصي', 'Search transactions': 'ابحث في المعاملات',
  'Press to add': 'اضغط للإضافة', 'Show password': 'إظهار كلمة المرور', 'Hide password': 'إخفاء كلمة المرور',
  'Please wait…': 'يرجى الانتظار…', 'Email delivery is not configured.': 'لم يتم إعداد إرسال البريد الإلكتروني.',
  'Verify your email before signing in.': 'تحقق من بريدك الإلكتروني قبل تسجيل الدخول.',
  'No days recorded yet': 'لم تُسجل أيام بعد', 'No recorded history yet': 'لا يوجد سجل محفوظ بعد',
  'of recorded days completed': 'من الأيام المسجلة مكتملة', 'day streak': 'أيام متتالية',
  'completed ·': 'مكتملة ·', 'days': 'أيام', 'days recorded': 'أيام مسجلة',
  'English': 'English', 'Arabic': 'العربية', 'العربية': 'العربية',
  'المعاملات': 'المعاملات', 'الفئات': 'الفئات', 'العادات': 'العادات', 'الملاحظات اليومية': 'الملاحظات اليومية',
  'نظرة عامة': 'نظرة عامة', 'المساحة الشخصية': 'المساحة الشخصية', 'بياناتك': 'بياناتك', 'الملف الشخصي': 'الملف الشخصي',
  'ابحث في المعاملات': 'ابحث في المعاملات', 'إعدادات الملف الشخصي': 'إعدادات الملف الشخصي', 'تسجيل الخروج': 'تسجيل الخروج',
};

Object.assign(enToAr, {
  'Your overview': 'نظرة عامة', 'updated just now': 'تم التحديث الآن', 'Money in this period': 'الأموال الواردة خلال هذه الفترة',
  'Money out this period': 'الأموال المصروفة خلال هذه الفترة', 'All time · income minus expenses': 'الإجمالي · الدخل ناقص المصروفات',
  'Income less expenses': 'الدخل ناقص المصروفات', 'Income vs. expenses': 'الدخل مقابل المصروفات',
  'Daily cash flow for this period': 'التدفق النقدي اليومي لهذه الفترة', 'See where your money goes': 'تعرف على وجهة أموالك',
  'Total spent': 'إجمالي الإنفاق', 'Average daily expenses': 'متوسط المصروفات اليومية', 'Highest spending category': 'الفئة الأعلى إنفاقاً',
  'Income minus expenses': 'الدخل ناقص المصروفات', 'Spending over time': 'الإنفاق بمرور الوقت',
  'Your daily expenses throughout the period': 'مصروفاتك اليومية خلال الفترة',
  'No income or expenses in this period': 'لا يوجد دخل أو مصروفات خلال هذه الفترة',
  'Your category breakdown will appear here': 'سيظهر توزيع الفئات هنا', 'No expenses to chart for this period': 'لا توجد مصروفات لعرضها في هذه الفترة',
  'Your latest activity': 'أحدث أنشطتك', 'Add your first income or expense to get started.': 'أضف أول دخل أو مصروف للبدء.',
  'Current balance': 'الرصيد الحالي', 'Net savings': 'صافي المدخرات', 'Income for period': 'الدخل خلال الفترة', 'Expenses for period': 'المصروفات خلال الفترة',
  'Today': 'اليوم', '7 days': '7 أيام', '30 days': '30 يوماً', 'Custom': 'مخصص', 'Newest first': 'الأحدث أولاً', 'Oldest first': 'الأقدم أولاً',
  'TRANSACTION': 'المعاملة', 'TYPE': 'النوع', 'DATE': 'التاريخ', 'CATEGORY / SOURCE': 'الفئة / المصدر', 'AMOUNT': 'المبلغ',
  'No transactions': 'لا توجد معاملات', 'Page': 'صفحة', 'Loading transactions…': 'جارٍ تحميل المعاملات…',
  'Try another date range or add a transaction.': 'جرّب نطاقاً زمنياً آخر أو أضف معاملة.',
  'Record money received.': 'سجّل الأموال التي استلمتها.', 'Record a purchase or payment.': 'سجّل عملية شراء أو دفعة.',
  'Income title': 'عنوان الدخل', 'Expense title': 'عنوان المصروف', 'Income source': 'مصدر الدخل', 'Select a category': 'اختر فئة',
  'Create a category first': 'أنشئ فئة أولاً', 'Enter an amount greater than zero.': 'أدخل مبلغاً أكبر من صفر.',
  'Choose a category for this expense.': 'اختر فئة لهذا المصروف.', 'Enter an income source.': 'أدخل مصدر الدخل.',
  'Your categories': 'فئاتك', 'used for expenses': 'تُستخدم للمصروفات', 'Create your first category to get started.': 'أنشئ أول فئة للبدء.',
  'Tip': 'نصيحة', 'Rename': 'إعادة تسمية', 'Search transactions...': 'ابحث في المعاملات...',
  'No notes found': 'لم يتم العثور على ملاحظات', 'checked days': 'أيام تم إنجازها', 'marked uncompleted': 'أيام غير مكتملة',
  'excluded from completion rate': 'مستثناة من نسبة الإنجاز', 'no checkmark recorded': 'لم تُسجل علامة إنجاز',
  'completed days in a row': 'أيام مكتملة متتالية', 'Loading transactions…': 'جارٍ تحميل المعاملات…',
  'Current balance': 'الرصيد الحالي', 'Net savings': 'صافي المدخرات', 'Income for period': 'الدخل خلال الفترة',
  'Expenses for period': 'المصروفات خلال الفترة', 'Open menu': 'فتح القائمة', 'Toggle dark mode': 'تبديل المظهر الداكن',
  'Search title and content': 'ابحث في العنوان والمحتوى', 'Browse notes by date': 'تصفح الملاحظات حسب التاريخ',
  'No recorded history yet': 'لا يوجد سجل محفوظ بعد', 'All dates': 'كل التواريخ', 'English': 'English', 'Arabic': 'العربية',
  'Green means done, light green means skipped, and gray means uncompleted or unassigned. Click any day to edit its status or add a note.': 'الأخضر يعني تم، والأزرق الفاتح يعني تخطي، والرمادي يعني غير مكتمل أو غير محدد. اضغط على أي يوم لتعديل حالته أو إضافة ملاحظة.',
  'The date and status have been saved.': 'تم حفظ التاريخ والحالة.', 'Language preference saved.': 'تم حفظ تفضيل اللغة.',
  'Download transactions, financial goals, gold holdings, health logs, habits, notes, and settings as JSON. Health progress photos are excluded.': 'نزّل المعاملات والأهداف المالية وحيازات الذهب والسجلات الصحية والعادات والملاحظات والإعدادات بصيغة JSON. لا تتضمن النسخة صور التقدم الصحي.',
});

Object.assign(enToAr, {
  'Planner': 'المخطط', 'Finance goals': 'الأهداف المالية', 'Assets': 'الأصول', 'Camps': 'المخيمات', 'Journal': 'اليوميات',
  'MAKE ROOM FOR WHAT MATTERS': 'مساحة لما يهمك', 'Shape your week, then zoom out to your month, quarter, and year.': 'خطط لأسبوعك، ثم ألقِ نظرة أوسع على شهرك وربعك وسنتك.',
  'YOUR PRIVATE PLAN': 'خطتك الخاصة', 'Make the week count.': 'اجعل أسبوعك مثمراً.', 'Turn your priorities into clear, doable steps.': 'حوّل أولوياتك إلى خطوات واضحة وقابلة للتنفيذ.',
  'Weekly': 'أسبوعي', 'Monthly': 'شهري', 'Quarterly': 'ربع سنوي', 'Yearly': 'سنوي', 'Weekly plan': 'الخطة الأسبوعية', 'Month plan': 'الخطة الشهرية', 'Quarter plan': 'خطة الربع السنوي', 'Year plan': 'الخطة السنوية',
  'Main focus': 'التركيز الرئيسي', 'Year requirements and outcomes': 'متطلبات السنة والنتائج المرجوة', 'What must be true by the end of this year? Add milestones, requirements, and outcomes…': 'ما الذي تريد تحقيقه بنهاية هذه السنة؟ أضف المحطات والمتطلبات والنتائج…',
  'What matters most in this period? Write your priorities…': 'ما الأهم في هذه الفترة؟ اكتب أولوياتك…', 'Add a task or next step…': 'أضف مهمة أو خطوة تالية…', 'Choose a day': 'اختر يوماً', 'Any time': 'أي وقت', 'Add task': 'أضف مهمة',
  'Your tasks will show here as you add them.': 'ستظهر مهامك هنا بعد إضافتها.', 'Complete task': 'إكمال المهمة', 'Mark task incomplete': 'إلغاء إكمال المهمة', 'Remove task': 'حذف المهمة', 'Saved': 'تم الحفظ',
  'A quiet space for the notes, reflections, and small details you want to remember.': 'مساحة هادئة لملاحظاتك وتأملاتك والتفاصيل التي تريد تذكرها.', 'Back to planner': 'العودة إلى المخطط', 'New page': 'صفحة جديدة',
  'YOUR PRIVATE PAGES': 'صفحاتك الخاصة', 'YOUR PAGES': 'صفحاتك', 'entry': 'مدخلة', 'entries': 'مدخلات', 'Find a page': 'ابحث عن صفحة', 'No pages match this search.': 'لا توجد صفحات مطابقة للبحث.', 'Your pages will appear here.': 'ستظهر صفحاتك هنا.',
  'Saved page · private to you': 'صفحة محفوظة · خاصة بك', 'New page · private to you': 'صفحة جديدة · خاصة بك', 'Start writing…\n\nCapture what happened, what you noticed, or what you want to carry into tomorrow.': 'ابدأ الكتابة…\n\nدوّن ما حدث، وما لاحظته، وما تريد تذكره غداً.',
  'Give your thoughts a page.': 'امنح أفكارك صفحة.', 'Start a journal entry, save a reflection, or keep a note for another day.': 'ابدأ تدوينة، أو احفظ تأملاً، أو اكتب ملاحظة ليوم آخر.', 'Write a new page': 'اكتب صفحة جديدة', 'Save page': 'احفظ الصفحة', 'Page date': 'تاريخ الصفحة',
  'Measurable': 'قابلة للقياس', 'Daily target (hours)': 'الهدف اليومي (ساعات)', 'Color': 'اللون', 'Add habit': 'أضف عادة', 'Today at a glance': 'نظرة سريعة على اليوم',
  'Update each habit here without scrolling through its history.': 'حدّث عاداتك هنا دون التمرير عبر سجلها.', 'Study': 'دراسة', 'Not done yet': 'لم تُنجز بعد', 'Done today': 'أُنجزت اليوم', 'Mark done': 'تحديد كمكتملة', 'Study time for this day': 'وقت الدراسة لهذا اليوم',
  'Today’s study time': 'وقت الدراسة اليوم', 'Start study session': 'ابدأ جلسة دراسة', 'Finish session': 'إنهاء الجلسة', 'Finish and save': 'إنهاء الجلسة وحفظها', 'Add time': 'أضف وقتاً',
  'Study session': 'جلسة دراسة', 'Session in progress': 'جلسة جارية', 'FOCUS SESSION': 'جلسة تركيز', 'SESSION TIME': 'وقت الجلسة', 'Today’s target': 'هدف اليوم', 'Stay with the next small step.': 'واصل خطوتك الصغيرة التالية.', 'Saving session…': 'جارٍ حفظ الجلسة…', 'Your timer keeps running while you move around Sijil.': 'يستمر المؤقت أثناء تنقلك في سِجِل.',
  'Health': 'الصحة', 'HEALTH TRACKER': 'متابعة الصحة', 'Latest weight': 'أحدث وزن', 'Calories today': 'سعرات اليوم', 'Journey complete': 'نسبة إنجاز الرحلة', 'Weight progress': 'تقدم الوزن', 'Calories logged': 'السعرات المسجلة', 'Daily health log': 'السجل الصحي اليومي', 'Recent entries': 'السجلات الأخيرة', 'Your private day-by-day history.': 'سجلك اليومي الخاص.',
  'Add your weight, calories, and an optional photo.': 'أضف وزنك وسعراتك وصورة اختيارية.', 'Choose progress photo': 'اختر صورة للتقدم', 'View saved photo': 'عرض الصورة المحفوظة', 'Remove photo': 'حذف الصورة', 'Save daily log': 'حفظ السجل اليومي', 'Your saved health logs will appear here.': 'ستظهر سجلاتك الصحية المحفوظة هنا.',
  'Last 7 days': 'آخر ٧ أيام', 'Last 30 days': 'آخر ٣٠ يوماً', 'day streak': 'أيام متتالية', 'hours today': 'ساعات اليوم', 'min': 'دقيقة', 'of': 'من', 'people': 'أشخاص', 'days': 'أيام',
  'CAMP HOST': 'إدارة المخيم', 'Set up a new camp': 'إعداد مخيم جديد', 'Camp name': 'اسم المخيم', 'Goal and camp details': 'الهدف وتفاصيل المخيم', 'Length': 'المدة', 'Check-in rhythm': 'وتيرة تسجيل الحضور', 'Who can join?': 'من يمكنه الانضمام؟',
  'GROW TOGETHER': 'ننمو معاً', 'YOUR COMMUNITY': 'مجتمعك', 'Find your people': 'اعثر على مجموعتك', 'Host a camp': 'إنشاء مخيم', 'Discover': 'استكشف', 'My camps': 'مخيماتي', 'Join this camp': 'انضم إلى المخيم', 'Check in today': 'سجّل حضورك اليوم', 'Checked in today': 'تم تسجيل الحضور اليوم', 'See camp stories': 'اطّلع على إنجازات المخيم', 'Share a win': 'شارك إنجازاً', 'Wins from this camp': 'إنجازات هذا المخيم', 'MEMBER STORIES': 'قصص الأعضاء', 'Share success': 'شارك إنجازك', 'visible to camp members': 'مرئي لأعضاء المخيم',
  'SIJIL MANAGEMENT': 'إدارة سِجِل', 'Challenge dashboard': 'لوحة إدارة التحديات', 'NEW CHALLENGE': 'تحدٍ جديد', 'Published camps': 'المخيمات المنشورة', 'Publish challenge': 'نشر التحدي', 'Management': 'الإدارة', 'Active': 'نشط', 'Paused': 'متوقف', 'Pause': 'إيقاف مؤقت', 'Resume': 'استئناف',
  'Faith & reflection': 'الإيمان والتأمل', 'Learning': 'التعلّم', 'Wellbeing': 'العافية', 'Movement': 'الحركة', 'Personal growth': 'التطور الشخصي', 'Daily': 'يومياً', 'Weekdays': 'أيام الأسبوع', 'Weekly': 'أسبوعياً', 'Open': 'مفتوح',
  'Month plan': 'الخطة الشهرية', 'Quarter plan': 'خطة الربع السنوي', 'Quarterly plan': 'خطة الربع السنوي', 'Year plan': 'الخطة السنوية', 'Create a task': 'إنشاء مهمة', 'Previous period': 'الفترة السابقة', 'Next period': 'الفترة التالية',
  'Monday': 'الاثنين', 'Tuesday': 'الثلاثاء', 'Wednesday': 'الأربعاء', 'Thursday': 'الخميس', 'Friday': 'الجمعة', 'Saturday': 'السبت', 'Sunday': 'الأحد',
  'January': 'يناير', 'February': 'فبراير', 'March': 'مارس', 'April': 'أبريل', 'May': 'مايو', 'June': 'يونيو', 'July': 'يوليو', 'August': 'أغسطس', 'September': 'سبتمبر', 'October': 'أكتوبر', 'November': 'نوفمبر', 'December': 'ديسمبر',
  'Jan': 'يناير', 'Feb': 'فبراير', 'Mar': 'مارس', 'Apr': 'أبريل', 'Jun': 'يونيو', 'Jul': 'يوليو', 'Aug': 'أغسطس', 'Sep': 'سبتمبر', 'Oct': 'أكتوبر', 'Nov': 'نوفمبر', 'Dec': 'ديسمبر',
  'Set your weight goal': 'حدّد هدف وزنك', 'Update your weight goal': 'تحديث هدف الوزن', 'Starting weight': 'وزن البداية', 'Target weight': 'الوزن المستهدف', 'Starting weight (kg)': 'وزن البداية (كجم)', 'Target weight (kg)': 'الوزن المستهدف (كجم)',
  'Weight journey': 'رحلة الوزن', 'completed': 'مكتمل', 'down so far': 'منخفض حتى الآن', 'up so far': 'مرتفع حتى الآن', 'Set a goal to see your progress.': 'حدّد هدفاً لعرض تقدمك.', 'Add a weight log to start your graph.': 'أضف سجل وزن لبدء الرسم البياني.',
  'Your weight': 'وزنك', 'Goal weight': 'الوزن المستهدف', 'Your latest 14 days with calorie entries.': 'أحدث ١٤ يوماً سُجلت فيها السعرات.', 'Log calories to see your daily trend.': 'سجّل السعرات لعرض اتجاهك اليومي.',
  'Date': 'التاريخ', 'Weight': 'الوزن', 'Calories consumed': 'السعرات المستهلكة', 'Add a weight log to start your graph.': 'أضف سجل وزن لبدء الرسم البياني.', 'Set a weight goal to see your progress.': 'حدّد هدف وزن لعرض تقدمك.',
  'MEASURABLE': 'قابلة للقياس', 'Daily target': 'الهدف اليومي', 'days · Daily': 'أيام · يومياً', 'people': 'أشخاص', 'of': 'من', 'minutes': 'دقيقة',
  'No camps yet': 'لا توجد مخيمات بعد', 'The next challenge is being planned.': 'يجري إعداد التحدي القادم.', 'Sijil management will publish new challenges here.': 'ستنشر إدارة سِجِل التحديات الجديدة هنا.',
  'You haven’t joined a camp yet.': 'لم تنضم إلى أي مخيم بعد.', 'Choose a goal from Discover and take your first step with a group.': 'اختر هدفاً من صفحة الاستكشاف وابدأ خطوتك الأولى مع المجموعة.', 'Browse challenges': 'استكشف التحديات',
  'You’re in': 'انضممت إلى', 'Check-in saved. Thanks for showing up.': 'تم تسجيل حضورك. شكراً لالتزامك.', 'This challenge is paused': 'هذا التحدي متوقف مؤقتاً',
  'Challenge name': 'اسم التحدي', 'Goal and details': 'الهدف والتفاصيل', 'Give members one clear goal and a simple rhythm.': 'حدّد للأعضاء هدفاً واضحاً ووتيرة بسيطة.', 'New challenge': 'تحدٍ جديد', 'Your published challenges will appear here.': 'ستظهر تحدياتك المنشورة هنا.', 'total': 'الإجمالي',
  'Wins from this camp': 'إنجازات هذا المخيم', 'Big or small, your progress can encourage someone else.': 'سواء كان إنجازك كبيراً أو صغيراً، قد يشجع شخصاً آخر.', 'What went well? Share only what you’re comfortable sharing.': 'ما الذي سار جيداً؟ شارك فقط ما ترتاح لمشاركته.', 'The first win is waiting to be shared. Your story can start the encouragement.': 'الإنجاز الأول بانتظار من يشاركه. قد تبدأ قصتك موجة التشجيع.',
  'Join to see and share camp wins.': 'انضم للاطلاع على إنجازات المخيم ومشاركتها.', 'Challenge members can encourage each other here.': 'يمكن لأعضاء التحدي تشجيع بعضهم هنا.', 'Management access required': 'يتطلب الوصول صلاحية الإدارة.', 'This page is only available to Sijil management accounts.': 'هذه الصفحة متاحة لحسابات إدارة سِجِل فقط.',
  'Good habits are easier together.': 'بناء العادات أسهل معاً.', 'Join a challenge, make a little progress each day, and celebrate the wins along the way.': 'انضم إلى تحدٍ، وتقدم قليلاً كل يوم، واحتفل بالإنجازات على طول الطريق.', 'Explore challenges': 'استكشف التحديات',
  'Your camps': 'مخيماتك', 'Check-ins today': 'تسجيلات الحضور اليوم', 'Progress deserves to be shared.': 'الإنجاز يستحق المشاركة.', 'Offer encouragement, celebrate each other, and keep personal details private.': 'شجّع الآخرين واحتفلوا بإنجازاتكم مع الحفاظ على خصوصية التفاصيل الشخصية.',
  'Choose a goal and join a group moving at your pace.': 'اختر هدفاً وانضم إلى مجموعة تتقدم بوتيرتك.', 'You’re in': 'لقد انضممت إلى', 'You showed up today. Nice work!': 'التزمت اليوم. أحسنت!', 'Check-in removed. You can check in again today.': 'تم إلغاء تسجيل الحضور. يمكنك تسجيله مجدداً اليوم.',
  'Challenge dashboard': 'لوحة إدارة التحديات', 'Publish a shared challenge for the community, then pause it when it ends.': 'انشر تحدياً للمجتمع، ثم أوقفه مؤقتاً عند انتهائه.', 'Set up a camp': 'إعداد مخيم', 'Give members one clear goal and a simple rhythm.': 'حدّد للأعضاء هدفاً واضحاً ووتيرة بسيطة.',
  'A month of mosque prayers': 'شهر من الصلاة في المسجد', 'Describe the goal, check-in, and supportive tone.': 'صف الهدف وتسجيل الحضور وطبيعة التشجيع بين الأعضاء.', 'Success posts are visible to camp members. Members choose what they share.': 'منشورات الإنجاز مرئية لأعضاء المخيم، ويختار كل عضو ما يريد مشاركته.',
  'Published challenge to Camps.': 'تم نشر التحدي في المخيمات.', 'Challenge published to Camps.': 'تم نشر التحدي في المخيمات.', 'Pause': 'إيقاف مؤقت', 'Resume': 'استئناف',
  'Share only what you’re comfortable sharing.': 'شارك فقط ما ترتاح لمشاركته.', 'Share success': 'شارك إنجازك', 'Share a success update between 1 and 500 characters.': 'اكتب تحديث إنجاز من حرف إلى ٥٠٠ حرف.',
  'Completion rate': 'نسبة الإنجاز', 'of completed, partial, and uncompleted days': 'من الأيام المكتملة والجزئية وغير المكتملة', 'Completed': 'مكتمل', 'done days': 'أيام مكتملة', 'streak preserved': 'السلسلة مستمرة',
  'anything left undone': 'ما بقي دون إنجاز', 'one skip can pause the streak': 'يمكن لتخطي واحد إيقاف السلسلة مؤقتاً', 'partial days preserve it': 'الأيام المكتملة جزئياً تحافظ عليها', 'Daily history': 'السجل اليومي', 'through': 'حتى', 'Scroll to today ?': 'مرّر حتى اليوم',
  'Progress analysis': 'تحليل التقدم', 'Week': 'أسبوع', 'Month': 'شهر', 'Quarter': 'ربع سنة', 'Year': 'سنة', 'Average daily progress': 'متوسط التقدم اليومي', 'Most productive day': 'اليوم الأكثر إنتاجاً',
  'No progress yet': 'لا يوجد تقدم بعد', 'Most productive days': 'الأيام الأكثر إنتاجاً', 'Your progress by weekday will appear here.': 'سيظهر تقدمك حسب أيام الأسبوع هنا.', 'Daily progress': 'التقدم اليومي', 'Progress': 'التقدم', 'Analysis period': 'الفترة الزمنية للتحليل',
  'Add a habit, for example Study': 'أضف عادة، مثل الدراسة', 'Update each habit here without scrolling through its history.': 'حدّث عاداتك هنا دون التمرير عبر سجلها.', 'Edit habit': 'تعديل العادة', 'Choose a name, color, and tracking style.': 'اختر اسماً ولوناً وطريقة للتتبع.', 'Habit color': 'لون العادة', 'Delete habit': 'حذف العادة', 'Keep habit': 'الاحتفاظ بالعادة',
  'Import Loop history': 'استيراد سجل Loop', 'Only the five prayer folders and Deutsch Lernen are read. Other export folders are ignored.': 'تُقرأ مجلدات الصلوات الخمس وDeutsch Lernen فقط، ويتم تجاهل مجلدات التصدير الأخرى.', 'Choose export folder': 'اختر مجلد التصدير', 'Import reviewed history': 'استيراد السجل الذي تمت مراجعته', 'Choose the extracted Loop export folder that contains Habits.csv.': 'اختر مجلد Loop المستخرج الذي يحتوي على Habits.csv.',
  'Share success': 'شارك إنجازك', 'Share only what you’re comfortable sharing.': 'شارك فقط ما ترتاح لمشاركته.', 'Publishing…': 'جارٍ النشر…', 'Joining…': 'جارٍ الانضمام…', 'Loading camp…': 'جارٍ تحميل المخيم…', 'Camp members': 'أعضاء المخيم',
});

const arToEn = Object.fromEntries(Object.entries(enToAr).filter(([en, ar]) => en !== ar).map(([en, ar]) => [ar, en]));

const localizeNumerals = (value, language) => {
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  if (language === 'ar') {
    const months = { January: 'يناير', February: 'فبراير', March: 'مارس', April: 'أبريل', May: 'مايو', June: 'يونيو', July: 'يوليو', August: 'أغسطس', September: 'سبتمبر', October: 'أكتوبر', November: 'نوفمبر', December: 'ديسمبر', Jan: 'يناير', Feb: 'فبراير', Mar: 'مارس', Apr: 'أبريل', Jun: 'يونيو', Jul: 'يوليو', Aug: 'أغسطس', Sep: 'سبتمبر', Oct: 'أكتوبر', Nov: 'نوفمبر', Dec: 'ديسمبر' };
    value = value.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})\b/g, (_match, month, year) => `${months[month]} ${year}`);
    value = value.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{2})\b/g, (_match, month, year) => `${months[month]} 20${year}`);
    value = value.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})(?:, (\d{4}))?\b/g, (_match, month, day, year) => `${months[month]} ${day}${year ? `، ${year}` : ''}`);
  } else {
    value = value.replace(/يناير/g, 'January').replace(/فبراير/g, 'February').replace(/مارس/g, 'March').replace(/أبريل/g, 'April').replace(/مايو/g, 'May').replace(/يونيو/g, 'June').replace(/يوليو/g, 'July').replace(/أغسطس/g, 'August').replace(/سبتمبر/g, 'September').replace(/أكتوبر/g, 'October').replace(/نوفمبر/g, 'November').replace(/ديسمبر/g, 'December');
  }
  return value.replace(/[0-9٠-٩۰-۹]/g, (digit) => {
    const index = '0123456789٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(digit);
    const number = index < 10 ? index : index < 20 ? index - 10 : index - 20;
    return language === 'ar' ? arabicDigits[number] : String(number);
  });
};

function translate(value, language) {
  const dictionary = language === 'ar' ? enToAr : arToEn;
  const trimmed = value.trim();
  if (language === 'ar') {
    const welcome = trimmed.match(/^Welcome back,\s*(.+)$/);
    if (welcome) return value.replace(trimmed, `مرحباً بعودتك، ${welcome[1]}`);
    const habitSummary = trimmed.match(/^(\d+)% of recorded days completed · (\d+) completed · (\d+) day streak$/);
    if (habitSummary) return value.replace(trimmed, `${habitSummary[1]}٪ من الأيام المسجلة مكتملة · ${habitSummary[2]} مكتملة · سلسلة ${habitSummary[3]} أيام`);
    if (/^[A-Za-z]+, [A-Za-z]{3} \d{1,2}, \d{4}$/.test(trimmed)) {
      const date = new Date(trimmed);
      if (!Number.isNaN(date.valueOf())) return value.replace(trimmed, date.toLocaleDateString('ar-EG', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }));
    }
  }
  if (language === 'ar') {
    const quarter = trimmed.match(/^Quarter (\d+), (\d{4})$/);
    if (quarter) return value.replace(trimmed, `الربع ${quarter[1]}، ${quarter[2]}`);
  }
  const translated = dictionary[trimmed];
  return translated === undefined ? value : `${value.slice(0, value.indexOf(trimmed))}${translated}${value.slice(value.indexOf(trimmed) + trimmed.length)}`;
}

export function localizeUi(language) {
  const visit = (root) => {
    if (root.nodeType === Node.TEXT_NODE) {
      const current = root.nodeValue || '';
      const next = localizeNumerals(translate(current, language), language);
      if (next !== current) root.nodeValue = next;
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE && root !== document) return;
    if (root.nodeType === Node.ELEMENT_NODE) {
      for (const attr of ['placeholder', 'title', 'aria-label']) {
        const value = root.getAttribute(attr);
        if (value) {
          const next = localizeNumerals(translate(value, language), language);
          if (next !== value) root.setAttribute(attr, next);
        }
      }
    }
    root.childNodes.forEach(visit);
  };
  visit(document.body);
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'characterData') visit(record.target);
      else if (record.type === 'attributes') visit(record.target);
      else record.addedNodes.forEach(visit);
    }
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'] });
  return () => observer.disconnect();
}
