export type Lang = 'ar' | 'fr';

const translations = {
  ar: {
    // Auth
    welcome: 'مرحباً بك',
    enterPhone: 'أدخل رقم هاتفك',
    phonePlaceholder: '+222 XX XX XX XX',
    sendCode: 'إرسال الرمز',
    enterCode: 'أدخل رمز التحقق',
    verify: 'تحقق',
    // Home
    whereDeliver: 'أين تريد التوصيل؟',
    searchRestaurant: 'ابحث عن مطعم...',
    allCategories: 'الكل',
    openNow: 'مفتوح الآن',
    // Restaurant
    menu: 'قائمة الطعام',
    addToCart: 'أضف للسلة',
    // Cart
    myCart: 'سلتي',
    subtotal: 'المجموع الفرعي',
    deliveryFee: 'رسوم التوصيل',
    free: 'مجاني',
    total: 'الإجمالي',
    placeOrder: 'تأكيد الطلب',
    emptyCart: 'سلتك فارغة',
    minOrderAlert: 'الحد الأدنى للطلب 200 أوقية',
    // Payment
    paymentMethod: 'طريقة الدفع',
    confirmPayment: 'تأكيد الدفع',
    processing: 'جاري المعالجة...',
    // Confirmation
    orderConfirmed: 'تم تأكيد طلبك!',
    trackOrder: 'تتبع الطلب',
    // Tracking
    orderStatus: 'حالة الطلب',
    pending: 'في الانتظار',
    confirmed: 'تم التأكيد',
    preparing: 'قيد التحضير',
    on_the_way: 'في الطريق',
    delivered: 'تم التوصيل',
    cancelled: 'ملغى',
    yourDriver: 'سائقك',
    // Tabs
    home: 'الرئيسية',
    search: 'بحث',
    cart: 'سلتي',
    orders: 'طلباتي',
    // Currency
    currency: 'أوقية',
  },
  fr: {
    welcome: 'Bienvenue',
    enterPhone: 'Entrez votre numéro',
    phonePlaceholder: '+222 XX XX XX XX',
    sendCode: 'Envoyer le code',
    enterCode: 'Entrez le code OTP',
    verify: 'Vérifier',
    whereDeliver: 'Où livrer ?',
    searchRestaurant: 'Chercher un restaurant...',
    allCategories: 'Tout',
    openNow: 'Ouvert',
    menu: 'Menu',
    addToCart: 'Ajouter',
    myCart: 'Mon panier',
    subtotal: 'Sous-total',
    deliveryFee: 'Livraison',
    free: 'Gratuit',
    total: 'Total',
    placeOrder: 'Commander',
    emptyCart: 'Votre panier est vide',
    minOrderAlert: 'Commande minimum 200 MRU',
    paymentMethod: 'Mode de paiement',
    confirmPayment: 'Confirmer le paiement',
    processing: 'Traitement...',
    orderConfirmed: 'Commande confirmée !',
    trackOrder: 'Suivre la commande',
    orderStatus: 'Statut de la commande',
    pending: 'En attente',
    confirmed: 'Confirmée',
    preparing: 'En préparation',
    on_the_way: 'En route',
    delivered: 'Livrée',
    cancelled: 'Annulée',
    yourDriver: 'Votre livreur',
    home: 'Accueil',
    search: 'Recherche',
    cart: 'Panier',
    orders: 'Commandes',
    currency: 'MRU',
  },
};

export const lang: Lang = 'ar';

export function t(key: keyof typeof translations.ar): string {
  return translations[lang][key] ?? translations.fr[key] ?? key;
}

export function formatPrice(amount: number): string {
  return lang === 'ar'
    ? `${amount.toLocaleString('ar-MA')} ${t('currency')}`
    : `${amount.toLocaleString('fr-FR')} ${t('currency')}`;
}
