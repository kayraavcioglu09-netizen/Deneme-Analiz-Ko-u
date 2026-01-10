import streamlit as st
import google.generativeai as genai
import sqlite3
import pandas as pd
import matplotlib.pyplot as plt
from PIL import Image
import datetime
import os
import time

# --- 1. AYARLAR VE TASARIM (DARK MODE) ---
st.set_page_config(page_title="Deneme Analiz Koçu", layout="wide", page_icon="🎯")

# Özel CSS: Dark Mode Zorlama ve Kart Tasarımı
st.markdown("""
    <style>
    /* Genel Arka Plan */
    .stApp {
        background-color: #0E1117;
        color: #FAFAFA;
    }
    /* Kart Tasarımları */
    .big-card {
        padding: 30px;
        border-radius: 15px;
        text-align: center;
        transition: transform 0.2s;
        cursor: pointer;
        margin-bottom: 20px;
    }
    .big-card:hover { transform: scale(1.03); }
    
    .tyt-card { 
        border: 2px solid #4CAF50; 
        background: linear-gradient(145deg, rgba(76, 175, 80, 0.1), rgba(76, 175, 80, 0.05));
    }
    .ayt-card { 
        border: 2px solid #FF5722; 
        background: linear-gradient(145deg, rgba(255, 87, 34, 0.1), rgba(255, 87, 34, 0.05));
    }
    
    /* Metin Renkleri */
    h1, h2, h3 { color: #FFFFFF !important; }
    p, label { color: #E0E0E0 !important; }
    
    /* Tablo ve Inputlar */
    .stTextInput>div>div>input { color: white; background-color: #262730; }
    </style>
""", unsafe_allow_html=True)

# --- 2. VERİTABANI KURULUMU ---
def init_db():
    conn = sqlite3.connect('sorular.db')
    c = conn.cursor()
    
    # Tablo 1: Yanlış Sorular (AI Analizi)
    c.execute('''
        CREATE TABLE IF NOT EXISTS hatalar (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ders TEXT,
            konu TEXT,
            zorluk TEXT,
            notlar TEXT,
            oneri TEXT,
            sinav_turu TEXT,
            tarih TEXT
        )
    ''')
    
    # Tablo 2: Net Takip Skorları
    c.execute('''
        CREATE TABLE IF NOT EXISTS skorlar (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sinav_turu TEXT,
            deneme_adi TEXT,
            ders TEXT,
            konu TEXT,
            dogru INTEGER,
            yanlis INTEGER,
            bos INTEGER,
            net REAL,
            tarih TEXT
        )
    ''')
    conn.commit()
    return conn

conn = init_db()

# --- 3. GİRİŞ EKRANI (LANDING PAGE) MANTIĞI ---
if 'exam_type' not in st.session_state:
    st.session_state['exam_type'] = None

if st.session_state['exam_type'] is None:
    st.title("🎓 Deneme Analiz Platformu")
    st.markdown("### Hedefine giden yolda hangi sınava çalışıyoruz?")
    st.write("")
    
    col1, col2 = st.columns(2, gap="large")
    
    with col1:
        st.markdown("""
        <div class="big-card tyt-card">
            <h1>📘 TYT</h1>
            <h3>Temel Yeterlilik Testi</h3>
            <p>Türkçe, Matematik, Sosyal, Fen</p>
        </div>
        """, unsafe_allow_html=True)
        if st.button("TYT Modunu Başlat 🚀", key="btn_tyt", use_container_width=True, type="primary"):
            st.session_state['exam_type'] = 'TYT'
            st.rerun()

    with col2:
        st.markdown("""
        <div class="big-card ayt-card">
            <h1>📕 AYT</h1>
            <h3>Alan Yeterlilik Testi</h3>
            <p>Mat-2, Fizik, Kimya, Biyoloji...</p>
        </div>
        """, unsafe_allow_html=True)
        if st.button("AYT Modunu Başlat 🚀", key="btn_ayt", use_container_width=True, type="primary"):
            st.session_state['exam_type'] = 'AYT'
            st.rerun()
            
    st.stop() # Giriş yapılmadıysa aşağıyı çalıştırma

# ========================================================
# --- ANA UYGULAMA BAŞLANGICI ---
# ========================================================

# Aktif Mod Bilgisi
current_exam = st.session_state['exam_type']

# --- SIDEBAR (YAN MENÜ) ---
st.sidebar.title("🎛️ Kontrol Paneli")
if current_exam == "TYT":
    st.sidebar.success(f"Aktif Mod: **{current_exam}**")
else:
    st.sidebar.warning(f"Aktif Mod: **{current_exam}**")

if st.sidebar.button("🔄 Mod Değiştir"):
    st.session_state['exam_type'] = None
    st.rerun()

st.sidebar.markdown("---")
api_key = st.sidebar.text_input("🔑 Gemini API Key", type="password")

# Model Seçimi
try:
    if api_key:
        genai.configure(api_key=api_key)
        models = [m.name for m in genai.list_models() if 'generateContent' in m.supported_generation_methods]
        secilen_model = st.sidebar.selectbox("🤖 AI Modeli", models, index=0)
    else:
        secilen_model = "gemini-1.5-flash"
except:
    secilen_model = "gemini-1.5-flash"

st.sidebar.markdown("---")
menu = st.sidebar.radio("Navigasyon", [
    "📸 Soru Analiz", 
    "📚 Dersler & Net Takip", 
    "📊 İstatistikler & Hedef", 
    "📝 Arama & Geçmiş"
])

# --- SAYFA 1: SORU ANALİZ ---
if menu == "📸 Soru Analiz":
    st.header(f"📸 {current_exam} Yanlış Soru Analizi")
    
    uploaded_file = st.file_uploader("Soru fotoğrafını yükle", type=["jpg", "png", "jpeg"])
    
    if uploaded_file:
        image = Image.open(uploaded_file)
        st.image(image, width=400, caption="İncelenecek Soru")
        
        if st.button("🔍 Yapay Zeka ile Analiz Et"):
            if not api_key:
                st.error("API Key girilmedi!")
            else:
                with st.spinner("Yapay zeka soruyu çözümlüyor..."):
                    try:
                        model = genai.GenerativeModel(secilen_model)
                        prompt = """
                        Bu bir sınav sorusu. Analiz et ve Türkçe JSON döndür:
                        {
                            "ders": "Ders Adı",
                            "konu": "Konu Adı",
                            "zorluk": "Kolay/Orta/Zor",
                            "oneri": "Kısa bir çözüm ipucu veya çalışma tavsiyesi"
                        }
                        """
                        response = model.generate_content([prompt, image])
                        text = response.text.replace("```json", "").replace("```", "").strip()
                        
                        import json
                        data = json.loads(text)
                        
                        st.success("Analiz Başarılı!")
                        
                        with st.form("analiz_kayit"):
                            c1, c2 = st.columns(2)
                            ders = c1.text_input("Ders", value=data.get("ders", ""))
                            konu = c2.text_input("Konu", value=data.get("konu", ""))
                            zorluk = st.selectbox("Zorluk", ["Kolay", "Orta", "Zor"], index=1)
                            oneri = st.text_area("AI Önerisi", value=data.get("oneri", ""))
                            notlar = st.text_input("Kendi Notun", placeholder="Formülü unutma...")
                            
                            if st.form_submit_button("💾 Kaydet"):
                                c = conn.cursor()
                                tarih = datetime.datetime.now().strftime("%Y-%m-%d")
                                c.execute("INSERT INTO hatalar (ders, konu, zorluk, notlar, oneri, sinav_turu, tarih) VALUES (?,?,?,?,?,?,?)",
                                          (ders, konu, zorluk, notlar, oneri, current_exam, tarih))
                                conn.commit()
                                st.balloons()
                                st.success("Soru veritabanına işlendi.")
                    except Exception as e:
                        st.error(f"Hata oluştu: {e}")

# --- SAYFA 2: DERSLER & NET TAKİP ---
elif menu == "📚 Dersler & Net Takip":
    st.header("📚 Dijital Çalışma Masası")
    
    # 1. Ders Listesini Belirle
    if current_exam == "TYT":
        dersler = ["Türkçe", "Matematik", "Geometri", "Fizik", "Kimya", "Biyoloji", "Tarih", "Coğrafya", "Felsefe"]
        konu_ornekleri = {"Matematik": ["Temel Kavramlar", "Sayı Basamakları", "Üslü Sayılar", "Köklü Sayılar", "Problemler", "Fonksiyonlar"]}
    else:
        dersler = ["AYT Matematik", "AYT Fizik", "AYT Kimya", "AYT Biyoloji", "Edebiyat", "Tarih-1", "Coğrafya-1"]
        konu_ornekleri = {"AYT Matematik": ["Polinomlar", "2. Derece Denklemler", "Trigonometri", "Logaritma", "Diziler", "Limit", "Türev", "İntegral"]}
        
    secilen_ders = st.selectbox("Hangi derse çalışıyoruz?", dersler)
    
    # PDF YÖNETİMİ
    st.markdown(f"### 📂 {secilen_ders} Dokümanları")
    # Klasör oluşturma
    save_path = f"dokumanlar/{current_exam}/{secilen_ders}"
    if not os.path.exists(save_path):
        os.makedirs(save_path)
        
    pdf_file = st.file_uploader(f"{secilen_ders} için PDF Yükle", type="pdf", key="pdf_up")
    if pdf_file:
        with open(os.path.join(save_path, pdf_file.name), "wb") as f:
            f.write(pdf_file.getbuffer())
        st.success(f"{pdf_file.name} kaydedildi.")
        
    # Dosyaları Listele
    files = os.listdir(save_path)
    if files:
        st.write("📂 Yüklü Dosyalar:")
        for f in files:
            with open(os.path.join(save_path, f), "rb") as file:
                st.download_button(label=f"⬇️ İndir: {f}", data=file, file_name=f, mime="application/pdf")
    else:
        st.info("Bu ders için henüz belge yüklenmedi.")
        
    st.markdown("---")
    
    # NET TAKİP SİSTEMİ
    st.markdown(f"### 📈 {secilen_ders} Deneme Takibi")
    
    # Sekmeler (Tabs)
    tab_names = ["Deneme 1", "Deneme 2", "Deneme 3", "Deneme 4", "Deneme 5"]
    tabs = st.tabs(tab_names)
    
    # Varsayılan konular
    varsayilan_konular = konu_ornekleri.get(secilen_ders, ["Konu 1", "Konu 2", "Konu 3", "Konu 4", "Konu 5"])
    
    for i, tab in enumerate(tabs):
        with tab:
            deneme_adi = tab_names[i]
            st.write(f"**{deneme_adi} - {secilen_ders} Analizi**")
            
            # --- YENİ EKLENEN KISIM: TEK TARİH SEÇİCİ ---
            col_date, col_info = st.columns([1, 3])
            with col_date:
                deneme_tarihi = st.date_input("📅 Deneme Tarihi", datetime.datetime.now(), key=f"date_{secilen_ders}_{i}")
            with col_info:
                st.info("💡 Tarihi buradan seç, tablodaki tüm konulara otomatik işlenecektir.")
            
            # Tablo Verisi Hazırlığı
            data = {
                "Konu": varsayilan_konular,
                "Doğru": [0] * len(varsayilan_konular),
                "Yanlış": [0] * len(varsayilan_konular),
                "Boş": [0] * len(varsayilan_konular),
                "NET": [0.0] * len(varsayilan_konular)
            }
            df_table = pd.DataFrame(data)
            
            # Editör
            edited_df = st.data_editor(
                df_table, 
                key=f"editor_{secilen_ders}_{i}", 
                num_rows="dynamic",
                column_config={
                    "NET": st.column_config.NumberColumn(format="%.2f", disabled=True) # Net elle değiştirilemez
                }
            )
            
            # Otomatik Hesaplama
            edited_df["NET"] = edited_df["Doğru"] - (edited_df["Yanlış"] / 4)
            
            # Anlık Gösterim
            toplam_net = edited_df["NET"].sum()
            st.metric("Toplam Net", f"{toplam_net:.2f}")
            
            # Kaydet Butonu
            if st.button(f"💾 {deneme_adi} Sonuçlarını Kaydet", key=f"save_{secilen_ders}_{i}"):
                c = conn.cursor()
                # Her satırı tek tek kaydet
                tarih_str = deneme_tarihi.strftime("%Y-%m-%d")
                
                for index, row in edited_df.iterrows():
                    # Sadece işlem yapılmış satırları kaydet (D veya Y girilmişse)
                    if row["Doğru"] > 0 or row["Yanlış"] > 0 or row["Boş"] > 0:
                        c.execute("""
                            INSERT INTO skorlar (sinav_turu, deneme_adi, ders, konu, dogru, yanlis, bos, net, tarih)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """, (current_exam, deneme_adi, secilen_ders, row["Konu"], 
                              row["Doğru"], row["Yanlış"], row["Boş"], row["NET"], tarih_str))
                
                conn.commit()
                st.success("Sonuçlar kaydedildi!")

# --- SAYFA 3: İSTATİSTİKLER & HEDEF ---
elif menu == "📊 İstatistikler & Hedef":
    st.header("📊 Performans Analizi")
    
    # Hedef Belirleme
    col1, col2 = st.columns([1, 3])
    with col1:
        hedef_net = st.number_input("🎯 Hedef Netin", min_value=0, value=40)
    
    # Ortalama Neti Hesapla (Veritabanından)
    df_skor = pd.read_sql_query(f"SELECT * FROM skorlar WHERE sinav_turu='{current_exam}'", conn)
    
    mevcut_ort = 0
    if not df_skor.empty:
        # Deneme bazlı toplamları bul
        deneme_toplamlari = df_skor.groupby('deneme_adi')['net'].sum()
        mevcut_ort = deneme_toplamlari.mean()
    
    with col2:
        st.write(f"Şu anki Ortalama: **{mevcut_ort:.2f}** / Hedef: **{hedef_net}**")
        if hedef_net > 0:
            progress = min(mevcut_ort / hedef_net, 1.0)
            st.progress(progress)
            
    st.markdown("---")
    
    # Grafikler
    c1, c2 = st.columns(2)
    
    with c1:
        st.subheader("⚠️ En Çok Hata Yapılan Dersler")
        df_hatalar = pd.read_sql_query(f"SELECT * FROM hatalar WHERE sinav_turu='{current_exam}'", conn)
        if not df_hatalar.empty:
            st.bar_chart(df_hatalar['ders'].value_counts())
        else:
            st.info("Veri yok.")
            
    with c2:
        st.subheader("📉 Konu Bazlı Eksikler")
        if not df_hatalar.empty:
            st.bar_chart(df_hatalar['konu'].value_counts())
        else:
            st.info("Veri yok.")

# --- SAYFA 4: ARAMA & GEÇMİŞ ---
elif menu == "📝 Arama & Geçmiş":
    st.header("🔍 Arşivde Ara")
    
    arama_terimi = st.text_input("Kelime ara (Konu, Not, Ders)...")
    
    query = f"SELECT * FROM hatalar WHERE sinav_turu='{current_exam}'"
    if arama_terimi:
        query += f" AND (konu LIKE '%{arama_terimi}%' OR notlar LIKE '%{arama_terimi}%' OR ders LIKE '%{arama_terimi}%')"
        
    df_sonuc = pd.read_sql_query(query, conn)
    st.dataframe(df_sonuc)
    
    # Excel İndir
    if not df_sonuc.empty:
        csv = df_sonuc.to_csv(index=False).encode('utf-8')
        st.download_button("📥 Tabloyu İndir (CSV)", csv, "hatalarim.csv", "text/csv")
