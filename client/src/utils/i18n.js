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
});

const arToEn = Object.fromEntries(Object.entries(enToAr).filter(([en, ar]) => en !== ar).map(([en, ar]) => [ar, en]));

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
  const translated = dictionary[trimmed];
  return translated === undefined ? value : `${value.slice(0, value.indexOf(trimmed))}${translated}${value.slice(value.indexOf(trimmed) + trimmed.length)}`;
}

export function localizeUi(language) {
  const visit = (root) => {
    if (root.nodeType === Node.TEXT_NODE) {
      const current = root.nodeValue || '';
      const next = translate(current, language);
      if (next !== current) root.nodeValue = next;
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE && root !== document) return;
    if (root.nodeType === Node.ELEMENT_NODE) {
      for (const attr of ['placeholder', 'title', 'aria-label']) {
        const value = root.getAttribute(attr);
        if (value) {
          const next = translate(value, language);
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
