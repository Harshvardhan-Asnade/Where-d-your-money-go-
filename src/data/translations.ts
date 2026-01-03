
export const translations = {
    en: {
        // Auth
        welcome_back: "Welcome back",
        create_account: "Create an account",
        sign_in: "Sign in",
        sign_up: "Sign up",
        email: "Email Address",
        password: "Password",
        full_name: "Full Name",
        forgot_password: "Forgot password?",
        continue_with_google: "Continue with Google",
        or_with_email: "Or With Email",
        processing: "Processing...",

        // Dashboard
        total_balance: "Total Balance",
        income: "Income",
        expenses: "Expenses",
        recent_transactions: "Recent Transactions",
        view_all: "View All",
        no_transactions: "No transactions found",

        // Actions
        add_transaction: "Add Transaction",
        edit_transaction: "Edit Transaction",
        delete_transaction: "Delete Transaction",
        save: "Save",
        cancel: "Cancel",
        delete: "Delete",
        confirm_delete: "Are you sure you want to delete this?",

        // Navigation
        home: "Home",
        buckets: "Buckets",
        trends: "Trends",
        settings: "Settings",

        // Settings
        account: "Account",
        preferences: "Preferences",
        about: "About",
        actions: "Actions",
        export_data: "Export Data",
        language: "Language",
        currency: "Currency",
        manage_categories: "Manage Categories",
        daily_reminders: "Daily Reminders",
        privacy_policy: "Privacy Policy",
        about_app: "About App",
        faq: "FAQ",
        sign_out: "Sign Out",
        delete_account: "Delete Account",
    },
    hi: {
        // Auth
        welcome_back: "वापसी पर स्वागत है",
        create_account: "खाता बनाएं",
        sign_in: "साइन इन करें",
        sign_up: "साइन अप करें",
        email: "ईमेल पता",
        password: "पासवर्ड",
        full_name: "पूरा नाम",
        forgot_password: "पासवर्ड भूल गए?",
        continue_with_google: "Google के साथ जारी रखें",
        or_with_email: "या ईमेल के साथ",
        processing: "प्रक्रिया हो रही है...",

        // Dashboard
        total_balance: "कुल शेष",
        income: "आय",
        expenses: "व्यय",
        recent_transactions: "हालिया लेनदेन",
        view_all: "सभी देखें",
        no_transactions: "कोई लेनदेन नहीं मिला",

        // Actions
        add_transaction: "लेनदेन जोड़ें",
        edit_transaction: "लेनदेन संपादित करें",
        delete_transaction: "लेनदेन हटाएं",
        save: "सहेजें",
        cancel: "रद्द करें",
        delete: "हटाएं",
        confirm_delete: "क्या आप वाकई इसे हटाना चाहते हैं?",

        // Navigation
        home: "होम",
        buckets: "बकेट",
        trends: "रुझान",
        settings: "सेटिंग्स",

        // Settings
        account: "खाता",
        preferences: "पसंद",
        about: "के बारे में",
        actions: "कार्रवाई",
        export_data: "डेटा निर्यात करें",
        language: "भाषा",
        currency: "मुद्रा",
        manage_categories: "श्रेणियां प्रबंधित करें",
        daily_reminders: "दैनिक अनुस्मारक",
        privacy_policy: "गोपनीयता नीति",
        about_app: "ऐप के बारे में",
        faq: "सामान्य प्रश्न",
        sign_out: "साइन आउट करें",
        delete_account: "खाता हटाएं",
    }
};

export type Language = keyof typeof translations;
export type TranslationKey = keyof typeof translations.en;
