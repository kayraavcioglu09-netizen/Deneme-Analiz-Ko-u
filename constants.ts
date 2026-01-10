export const APP_NAME = "Deneme Analiz Koçu";

export const AI_MODELS = [
  { value: 'gemini-3-pro-preview', label: 'Gemini 3 Pro (Düşünme Modu)' },
  { value: 'gemini-3-flash-preview', label: 'Gemini 3 Flash (Hızlı)' },
  { value: 'gemini-2.5-flash-image', label: 'Gemini 2.5 Flash Image' },
];

export const DEFAULT_MODEL = 'gemini-3-pro-preview';

export const ANALYSIS_SYSTEM_PROMPT = `
Sen uzman bir sınav analiz koçusun. Amacın öğrencinin yanlış yaptığı soruları analiz etmek.
Bu sınav sorusunu analiz et. Çıktı olarak SADECE geçerli bir JSON ver (markdown formatı kullanma).
Anahtarlar: 
- 'ders' (Örn: Matematik, Fizik, Türkçe), 
- 'konu' (Örn: Türev, Optik, Yazım Kuralları), 
- 'zorluk' (Kolay, Orta, Zor), 
- 'oneri' (Öğrenciye bu hatayı tekrar yapmaması için kısa, motive edici bir çalışma tavsiyesi). 
Yanıtların HEPSİ TÜRKÇE olsun.
`;

// Topic Dictionary
export const SUBJECT_TOPICS: Record<string, string[]> = {
  // TYT
  'TYT-Türkçe': ['Sözcükte Anlam', 'Cümlede Anlam', 'Paragrafta Anlam', 'Ses Bilgisi', 'Yazım Kuralları', 'Noktalama İşaretleri', 'Sözcük Türleri', 'Fiiller', 'Cümlenin Ögeleri'],
  'TYT-Matematik': ['Temel Kavramlar', 'Sayı Basamakları', 'Bölme-Bölünebilme', 'EBOB-EKOK', 'Rasyonel Sayılar', 'Basit Eşitsizlikler', 'Mutlak Değer', 'Üslü Sayılar', 'Köklü Sayılar', 'Çarpanlara Ayırma', 'Oran-Orantı', 'Problemler', 'Kümeler', 'Fonksiyonlar', 'Polinomlar', 'İstatistik'],
  'TYT-Sosyal': ['Tarih Bilimine Giriş', 'İlk Çağ Uygarlıkları', 'İslam Tarihi', 'Osmanlı Kuruluş', 'Coğrafi Konum', 'İklim Bilgisi', 'Nüfus ve Yerleşme', 'Felsefenin Konusu', 'Bilgi Felsefesi', 'Din Kültürü Genel'],
  'TYT-Fizik': ['Fizik Bilimine Giriş', 'Madde ve Özellikleri', 'Hareket ve Kuvvet', 'Enerji', 'Isı ve Sıcaklık', 'Elektrostatik', 'Optik', 'Basınç ve Kaldırma Kuvveti', 'Dalgalar'],
  'TYT-Kimya': ['Kimya Bilimi', 'Atom ve Periyodik Sistem', 'Kimyasal Türler Arası Etkileşimler', 'Maddenin Halleri', 'Doğa ve Kimya', 'Kimyanın Temel Kanunları', 'Karışımlar', 'Asitler, Bazlar ve Tuzlar', 'Kimya Her Yerde'],
  'TYT-Biyoloji': ['Yaşam Bilimi Biyoloji', 'Canlıların Ortak Özellikleri', 'Hücre', 'Canlılar Dünyası', 'Hücre Bölünmeleri', 'Kalıtım', 'Ekosistem Ekolojisi'],
  
  // AYT
  'AYT-AYT Matematik': ['Fonksiyonlar', 'Polinomlar', '2. Dereceden Denklemler', 'Parabol', 'Eşitsizlikler', 'Trigonometri', 'Logaritma', 'Diziler', 'Limit ve Süreklilik', 'Türev', 'İntegral', 'Sayma ve Olasılık'],
  'AYT-AYT Fizik': ['Vektörler', 'Bağıl Hareket', 'Newton\'un Hareket Yasaları', 'Bir Boyutta Sabit İvmeli Hareket', 'Atışlar', 'İtme ve Momentum', 'Tork ve Denge', 'Elektrik Alan ve Potansiyel', 'Manyetizma', 'Alternatif Akım', 'Basit Harmonik Hareket', 'Modern Fizik'],
  'AYT-AYT Kimya': ['Modern Atom Teorisi', 'Gazlar', 'Sıvı Çözeltiler', 'Kimyasal Tepkimelerde Enerji', 'Kimyasal Tepkimelerde Hız', 'Kimyasal Denge', 'Asit-Baz Dengesi', 'Çözünürlük Dengesi', 'Kimya ve Elektrik', 'Organik Kimya'],
  'AYT-AYT Biyoloji': ['Sinir Sistemi', 'Endokrin Sistem', 'Duyu Organları', 'Destek ve Hareket Sistemi', 'Sindirim Sistemi', 'Dolaşım Sistemi', 'Solunum Sistemi', 'Üriner Sistem', 'Üreme Sistemi', 'Komünite ve Popülasyon Ekolojisi', 'Genden Proteine', 'Canlılarda Enerji Dönüşümleri', 'Bitki Biyolojisi']
};