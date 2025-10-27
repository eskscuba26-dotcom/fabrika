from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, date, timedelta
from collections import defaultdict
from passlib.context import CryptContext
from jose import JWTError, jwt


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Security configuration
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key-change-this-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 saat

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Authentication Models
class UserAuth(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    password_hash: str
    role: str = "viewer"  # "admin" or "viewer"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserLogin(BaseModel):
    username: str
    password: str

class UserRegister(BaseModel):
    username: str
    password: str
    role: str = "viewer"

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    username: str

# Helper Functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        role: str = payload.get("role")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid authentication")
        return {"username": username, "role": role}
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication")

async def require_admin(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user


# Define Models
class HammaddeCreate(BaseModel):
    ad: str
    miktar: float
    birim: str = "kg"
    para_birimi: str = "TL"  # TL, Euro, Dolar
    birim_fiyat: float = 0

class HammaddeItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ad: str
    miktar: float
    birim: str = "kg"
    para_birimi: str = "TL"
    birim_fiyat: float = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SevkiyatCreate(BaseModel):
    tarih: str
    alici_firma: str
    kalinlik: float
    en: float
    metre: float
    metrekare: float
    adet: int
    irsaliye_no: str
    arac_plaka: str
    sofor: str
    cikis_saati: str

class Sevkiyat(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tarih: str
    alici_firma: str
    kalinlik: float
    en: float
    metre: float
    metrekare: float
    adet: int
    irsaliye_no: str
    arac_plaka: str
    sofor: str
    cikis_saati: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class KesilenUrunCreate(BaseModel):
    ana_kalinlik: float
    ana_en: float
    ana_metre: float
    ana_metrekare: float
    kesilen_kalinlik: float
    kesilen_en: float
    kesilen_boy: float  # cm

class KesilenUrun(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ana_kalinlik: float
    ana_en: float
    ana_metre: float
    ana_metrekare: float
    kesilen_kalinlik: float
    kesilen_en: float
    kesilen_boy: float
    cikan_adet: int  # Hesaplanacak
    bobinden_adet: int  # Hesaplanacak
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class HammaddeStokCreate(BaseModel):
    gaz: float = 0
    petkim: float = 0
    estol: float = 0
    talk: float = 0
    masura_100: int = 0
    masura_120: int = 0
    masura_150: int = 0
    masura_200: int = 0

class HammaddeStok(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    gaz: float = 0
    petkim: float = 0
    estol: float = 0
    talk: float = 0
    masura_100: int = 0
    masura_120: int = 0
    masura_150: int = 0
    masura_200: int = 0
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TuketimCreate(BaseModel):
    tarih: str  # YYYY-MM-DD format
    makine: str  # Makine adı
    petkim: float
    estol: float
    talk: float
    fire: float
    gaz: float
    masura_100: int = 0
    masura_120: int = 0
    masura_150: int = 0
    masura_200: int = 0

class Tuketim(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tarih: str
    makine: str
    petkim: float
    estol: float
    talk: float
    fire: float
    gaz: float
    masura_100: int = 0
    masura_120: int = 0
    masura_150: int = 0
    masura_200: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class KullaniciCreate(BaseModel):
    ad_soyad: str
    telefon: str
    email: str = ""
    pozisyon: str = ""

class Kullanici(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ad_soyad: str
    telefon: str
    email: str = ""
    pozisyon: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UretimCreate(BaseModel):
    tarih: str  # YYYY-MM-DD format
    makine: str
    model: str
    kalinlik: float = 0  # mm
    en: float = 0  # cm
    metre: float = 0  # m
    metrekare: float = 0  # m²
    adet: int
    masura_model: str = ""  # "100", "120", "150", "200"

class Uretim(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tarih: str
    makine: str
    model: str
    kalinlik: float = 0
    en: float = 0
    metre: float = 0
    metrekare: float = 0
    adet: int
    masura_model: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MaliyetItem(BaseModel):
    tarih: str
    makine: str
    model: str
    kalinlik: float
    en: float
    metre: float
    metrekare: float
    adet: int
    masura_model: str
    petkim_kg: float
    estol_kg: float
    talk_kg: float
    gaz_kg: float
    fire_kg: float
    toplam_maliyet: float
    adet_maliyeti: float
    metrekare_maliyeti: float

# Routes
@api_router.get("/")
async def root():
    return {"message": "SAR Ambalaj - Fabrika Takip Sistemi"}

# Authentication Routes
@api_router.post("/auth/login", response_model=Token)
async def login(user: UserLogin):
    db_user = await db.users.find_one({"username": user.username}, {"_id": 0})
    if not db_user or not verify_password(user.password, db_user["password_hash"]):
        raise HTTPException(status_code=401, detail="Kullanıcı adı veya şifre hatalı")
    
    access_token = create_access_token({"sub": db_user["username"], "role": db_user["role"]})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": db_user["role"],
        "username": db_user["username"]
    }

@api_router.post("/auth/register", response_model=Token)
async def register(user: UserRegister, current_user: dict = Depends(require_admin)):
    """Sadece admin kullanıcı ekleyebilir"""
    existing_user = await db.users.find_one({"username": user.username})
    if existing_user:
        raise HTTPException(status_code=400, detail="Bu kullanıcı adı zaten kullanılıyor")
    
    user_auth = UserAuth(
        username=user.username,
        password_hash=get_password_hash(user.password),
        role=user.role
    )
    
    doc = user_auth.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.users.insert_one(doc)
    
    access_token = create_access_token({"sub": user.username, "role": user.role})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "username": user.username
    }

@api_router.get("/auth/me")
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    return current_user

@api_router.get("/auth/users")
async def get_all_users(current_user: dict = Depends(require_admin)):
    """Tüm kullanıcıları listele - Sadece admin"""
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)
    return users

# Hammadde Listesi endpoints (Yeni)
@api_router.post("/hammadde", response_model=HammaddeItem)
async def create_hammadde(input: HammaddeCreate, current_user: dict = Depends(require_admin)):
    """Yeni hammadde ekle veya mevcut hammaddeye ekle - Sadece admin"""
    # Aynı isimde hammadde var mı?
    existing = await db.hammadde_listesi.find_one({"ad": input.ad}, {"_id": 0})
    
    if existing:
        # Varsa miktarı EKLE
        new_miktar = existing.get('miktar', 0) + input.miktar
        new_birim_fiyat = input.birim_fiyat if input.birim_fiyat > 0 else existing.get('birim_fiyat', 0)
        
        await db.hammadde_listesi.update_one(
            {"ad": input.ad},
            {"$set": {
                "miktar": new_miktar,
                "birim_fiyat": new_birim_fiyat,
                "para_birimi": input.para_birimi,
                "created_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        
        updated = await db.hammadde_listesi.find_one({"ad": input.ad}, {"_id": 0})
        if isinstance(updated.get('created_at'), str):
            updated['created_at'] = datetime.fromisoformat(updated['created_at'])
        return HammaddeItem(**updated)
    else:
        # Yoksa yeni ekle
        hammadde_dict = input.model_dump()
        hammadde_obj = HammaddeItem(**hammadde_dict)
        
        doc = hammadde_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        
        await db.hammadde_listesi.insert_one(doc)
        return hammadde_obj

@api_router.get("/hammadde", response_model=List[HammaddeItem])
async def get_hammadde_list(current_user: dict = Depends(get_current_user)):
    """Hammadde listesini getir - Herkes görüntüleyebilir"""
    hammadde_list = await db.hammadde_listesi.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for item in hammadde_list:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    
    return hammadde_list

@api_router.delete("/hammadde/{hammadde_id}")
async def delete_hammadde(hammadde_id: str, current_user: dict = Depends(require_admin)):
    """Hammadde sil - Sadece admin"""
    result = await db.hammadde_listesi.delete_one({"id": hammadde_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Hammadde bulunamadı")
    return {"message": "Hammadde silindi"}

# Hammadde Stok endpoints
@api_router.get("/hammadde-stok", response_model=HammaddeStok)
async def get_hammadde_stok(current_user: dict = Depends(get_current_user)):
    """Herkes görüntüleyebilir"""
    """Güncel hammadde stok durumunu getir"""
    stok = await db.hammadde_stok.find_one({}, {"_id": 0})
    
    if not stok:
        # İlk stok kaydı oluştur
        default_stok = HammaddeStok()
        doc = default_stok.model_dump()
        doc['updated_at'] = doc['updated_at'].isoformat()
        await db.hammadde_stok.insert_one(doc)
        return default_stok
    
    if isinstance(stok.get('updated_at'), str):
        stok['updated_at'] = datetime.fromisoformat(stok['updated_at'])
    
    return stok

@api_router.post("/hammadde-stok", response_model=HammaddeStok)
async def update_hammadde_stok(input: HammaddeStokCreate, current_user: dict = Depends(require_admin)):
    """Hammadde stoklarını güncelle (ekle/azalt) - Sadece admin"""
    """Hammadde stoklarını güncelle (ekle/azalt)"""
    # Mevcut stoku al
    current_stok = await db.hammadde_stok.find_one({}, {"_id": 0})
    
    if not current_stok:
        # İlk kayıt
        stok_obj = HammaddeStok(**input.model_dump())
    else:
        # Mevcut stoka ekle
        if isinstance(current_stok.get('updated_at'), str):
            current_stok['updated_at'] = datetime.fromisoformat(current_stok['updated_at'])
        
        stok_obj = HammaddeStok(
            id=current_stok.get('id', str(uuid.uuid4())),
            gaz=current_stok.get('gaz', 0) + input.gaz,
            petkim=current_stok.get('petkim', 0) + input.petkim,
            estol=current_stok.get('estol', 0) + input.estol,
            talk=current_stok.get('talk', 0) + input.talk,
            masura_100=current_stok.get('masura_100', 0) + input.masura_100,
            masura_120=current_stok.get('masura_120', 0) + input.masura_120,
            masura_150=current_stok.get('masura_150', 0) + input.masura_150,
            masura_200=current_stok.get('masura_200', 0) + input.masura_200
        )
    
    # Güncelle veya ekle
    doc = stok_obj.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.hammadde_stok.delete_many({})  # Eski kaydı sil
    await db.hammadde_stok.insert_one(doc)
    
    return stok_obj

@api_router.put("/hammadde-stok/set", response_model=HammaddeStok)
async def set_hammadde_stok(input: HammaddeStokCreate, current_user: dict = Depends(require_admin)):
    """Hammadde stoklarını doğrudan ayarla (üzerine yaz) - Sadece admin"""
    """Hammadde stoklarını doğrudan ayarla (üzerine yaz)"""
    stok_obj = HammaddeStok(**input.model_dump())
    
    doc = stok_obj.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.hammadde_stok.delete_many({})
    await db.hammadde_stok.insert_one(doc)
    
    return stok_obj

# Tüketim endpoints
@api_router.post("/tuketim", response_model=Tuketim)
async def create_tuketim(input: TuketimCreate, current_user: dict = Depends(require_admin)):
    """Tüketim kaydı ekle - Sadece admin"""
    tuketim_dict = input.model_dump()
    tuketim_obj = Tuketim(**tuketim_dict)
    
    doc = tuketim_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.tuketim.insert_one(doc)
    return tuketim_obj

@api_router.get("/tuketim", response_model=List[Tuketim])
async def get_tuketim(current_user: dict = Depends(get_current_user)):
    """Herkes görüntüleyebilir"""
    tuketim_list = await db.tuketim.find({}, {"_id": 0}).sort("tarih", -1).to_list(1000)
    
    for item in tuketim_list:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    
    return tuketim_list

@api_router.get("/tuketim/ozet")
async def get_tuketim_ozet(current_user: dict = Depends(get_current_user)):
    """Tüm tüketimlerin toplam özeti - Herkes görüntüleyebilir"""
    tuketim_list = await db.tuketim.find({}, {"_id": 0}).to_list(1000)
    
    ozet = {
        "petkim": 0,
        "estol": 0,
        "talk": 0,
        "fire": 0,
        "gaz": 0,
        "masura_100": 0,
        "masura_120": 0,
        "masura_150": 0,
        "masura_200": 0
    }
    
    for item in tuketim_list:
        ozet["petkim"] += item.get("petkim", 0)
        ozet["estol"] += item.get("estol", 0)
        ozet["talk"] += item.get("talk", 0)
        ozet["fire"] += item.get("fire", 0)
        ozet["gaz"] += item.get("gaz", 0)
        ozet["masura_100"] += item.get("masura_100", 0)
        ozet["masura_120"] += item.get("masura_120", 0)
        ozet["masura_150"] += item.get("masura_150", 0)
        ozet["masura_200"] += item.get("masura_200", 0)
    
    return ozet

@api_router.delete("/tuketim/{tuketim_id}")
async def delete_tuketim(tuketim_id: str, current_user: dict = Depends(require_admin)):
    """Tüketim sil - Sadece admin"""
    result = await db.tuketim.delete_one({"id": tuketim_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Tüketim bulunamadı")
    return {"message": "Tüketim silindi"}

# Üretim endpoints
@api_router.post("/uretim", response_model=Uretim)
async def create_uretim(input: UretimCreate, current_user: dict = Depends(require_admin)):
    """Üretim kaydı ekle - Sadece admin"""
    uretim_dict = input.model_dump()
    uretim_obj = Uretim(**uretim_dict)
    
    doc = uretim_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.uretim.insert_one(doc)
    return uretim_obj

@api_router.get("/uretim", response_model=List[Uretim])
async def get_uretim(current_user: dict = Depends(get_current_user)):
    """Herkes görüntüleyebilir"""
    uretim_list = await db.uretim.find({}, {"_id": 0}).sort("tarih", -1).to_list(1000)
    
    for item in uretim_list:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    
    return uretim_list

@api_router.get("/uretim/ozet")
async def get_uretim_ozet(current_user: dict = Depends(get_current_user)):
    """Üretim özetini getir - Herkes görüntüleyebilir"""
    """Üretim özetini getir"""
    uretim_list = await db.uretim.find({}, {"_id": 0}).to_list(1000)
    
    toplam_adet = 0
    normal_stok = 0
    kesilmis_stok = 0
    
    for item in uretim_list:
        adet = item.get("adet", 0)
        tip = item.get("tip", "normal")
        
        toplam_adet += adet
        if tip == "normal":
            normal_stok += adet
        elif tip == "kesilmis":
            kesilmis_stok += adet
    
    return {
        "toplam_uretim": toplam_adet,
        "normal_stok": normal_stok,
        "kesilmis_stok": kesilmis_stok
    }

@api_router.delete("/uretim/{uretim_id}")
async def delete_uretim(uretim_id: str, current_user: dict = Depends(require_admin)):
    """Üretim sil - Sadece admin"""
    result = await db.uretim.delete_one({"id": uretim_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Üretim bulunamadı")
    return {"message": "Üretim silindi"}

# Kullanıcı endpoints
@api_router.post("/kullanici", response_model=Kullanici)
async def create_kullanici(input: KullaniciCreate, current_user: dict = Depends(require_admin)):
    """Kullanıcı kaydı ekle - Sadece admin"""
    kullanici_dict = input.model_dump()
    kullanici_obj = Kullanici(**kullanici_dict)
    
    doc = kullanici_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.kullanici.insert_one(doc)
    return kullanici_obj

@api_router.get("/kullanici", response_model=List[Kullanici])
async def get_kullanici(current_user: dict = Depends(get_current_user)):
    """Herkes görüntüleyebilir"""
    kullanici_list = await db.kullanici.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for item in kullanici_list:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    
    return kullanici_list

@api_router.delete("/kullanici/{kullanici_id}")
async def delete_kullanici(kullanici_id: str, current_user: dict = Depends(require_admin)):
    """Kullanıcı sil - Sadece admin"""
    result = await db.kullanici.delete_one({"id": kullanici_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı")
    return {"message": "Kullanıcı silindi"}

# Sevkiyat endpoints
@api_router.post("/sevkiyat", response_model=Sevkiyat)
async def create_sevkiyat(input: SevkiyatCreate, current_user: dict = Depends(require_admin)):
    """Sevkiyat kaydı ekle - Sadece admin"""
    sevkiyat_dict = input.model_dump()
    sevkiyat_obj = Sevkiyat(**sevkiyat_dict)
    
    doc = sevkiyat_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.sevkiyat.insert_one(doc)
    return sevkiyat_obj

@api_router.get("/sevkiyat", response_model=List[Sevkiyat])
async def get_sevkiyat(current_user: dict = Depends(get_current_user)):
    """Sevkiyat listesi - Herkes görüntüleyebilir"""
    sevkiyat_list = await db.sevkiyat.find({}, {"_id": 0}).sort("tarih", -1).to_list(1000)
    
    for item in sevkiyat_list:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    
    return sevkiyat_list

@api_router.delete("/sevkiyat/{sevkiyat_id}")
async def delete_sevkiyat(sevkiyat_id: str, current_user: dict = Depends(require_admin)):
    """Sevkiyat sil - Sadece admin"""
    result = await db.sevkiyat.delete_one({"id": sevkiyat_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Sevkiyat bulunamadı")
    return {"message": "Sevkiyat silindi"}

# Kesilmiş Ürün endpoints
@api_router.post("/kesilen-urun", response_model=KesilenUrun)
async def create_kesilen_urun(input: KesilenUrunCreate, current_user: dict = Depends(require_admin)):
    """Kesilmiş ürün hesapla ve kaydet - Sadece admin"""
    # Hesaplama: Ana malzemeden kaç adet çıkar?
    # Ana en (cm) / Kesilen en (cm) = Bir sıradan kaç adet
    # Ana metre (m) * 100 / Kesilen boy (cm) = Kaç sıra
    
    ana_en_cm = input.ana_en
    kesilen_en_cm = input.kesilen_en
    kesilen_boy_cm = input.kesilen_boy
    
    # Bir sıradan kaç adet çıkar
    enden_adet = int(ana_en_cm / kesilen_en_cm)
    
    # Ana malzemenin boyu cm cinsinden
    ana_boy_cm = input.ana_metre * 100
    
    # Boydan kaç sıra çıkar
    boydan_sira = int(ana_boy_cm / kesilen_boy_cm)
    
    # Toplam adet
    toplam_adet = enden_adet * boydan_sira
    
    # Bir bobinden kaç adet (aynı hesaplama)
    bobinden_adet = toplam_adet
    
    kesilen_dict = input.model_dump()
    kesilen_obj = KesilenUrun(
        **kesilen_dict,
        cikan_adet=toplam_adet,
        bobinden_adet=bobinden_adet
    )
    
    doc = kesilen_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.kesilen_urun.insert_one(doc)
    return kesilen_obj

@api_router.get("/kesilen-urun", response_model=List[KesilenUrun])
async def get_kesilen_urun(current_user: dict = Depends(get_current_user)):
    """Kesilmiş ürün listesi - Herkes görüntüleyebilir"""
    kesilen_list = await db.kesilen_urun.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for item in kesilen_list:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    
    return kesilen_list

@api_router.delete("/kesilen-urun/{kesilen_id}")
async def delete_kesilen_urun(kesilen_id: str, current_user: dict = Depends(require_admin)):
    """Kesilmiş ürün sil - Sadece admin"""
    result = await db.kesilen_urun.delete_one({"id": kesilen_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Kesilmiş ürün bulunamadı")
    return {"message": "Kesilmiş ürün silindi"}

# Maliyet endpoint
@api_router.get("/maliyet", response_model=List[MaliyetItem])
async def get_maliyet(current_user: dict = Depends(get_current_user)):
    """Maliyet hesaplama - Herkes görüntüleyebilir"""
    """
    Maliyet hesaplama:
    1. Günün tüm makinelerinin tüketimlerini topla
    2. Tüm üretimleri getir
    3. Toplam hacim hesapla
    4. Gaz tüketimini modellerin hacim oranına göre paylaştır
    """
    # Tüm tüketim ve üretim verilerini al
    tuketim_list = await db.tuketim.find({}, {"_id": 0}).to_list(1000)
    uretim_list = await db.uretim.find({}, {"_id": 0}).to_list(1000)
    
    # Tarihe göre tüketim map'i oluştur
    tuketim_map = {}
    for t in tuketim_list:
        tuketim_map[t['tarih']] = t
    
    # Tarihe göre üretimleri grupla
    uretim_by_date = defaultdict(list)
    for u in uretim_list:
        uretim_by_date[u['tarih']].append(u)
    
    maliyet_list = []
    
    for tarih, uretimler in uretim_by_date.items():
        # O günün tüketimi var mı?
        tuketim = tuketim_map.get(tarih)
        if not tuketim:
            # Tüketim yoksa, sadece üretim bilgilerini göster
            for uretim in uretimler:
                maliyet_list.append(MaliyetItem(
                    tarih=uretim['tarih'],
                    model=uretim['model'],
                    adet=uretim.get('adet', 0),
                    tip=uretim.get('tip', 'normal'),
                    hacim=uretim.get('hacim', 0),
                    fire=uretim.get('fire', 0),
                    gaz_payi=0,
                    petkim=0,
                    estol=0,
                    talk=0,
                    toplam_hammadde=0
                ))
            continue
        
        # Toplam hacim hesapla
        toplam_hacim = sum(u.get('hacim', 0) for u in uretimler)
        
        if toplam_hacim == 0:
            # Hacim yoksa düz paylaştır
            adet_toplam = sum(u.get('adet', 0) for u in uretimler)
            for uretim in uretimler:
                if adet_toplam > 0:
                    adet_orani = uretim.get('adet', 0) / adet_toplam
                else:
                    adet_orani = 0
                
                gaz_payi = tuketim.get('gaz', 0) * adet_orani
                petkim_payi = tuketim.get('petkim', 0) * adet_orani
                estol_payi = tuketim.get('estol', 0) * adet_orani
                talk_payi = tuketim.get('talk', 0) * adet_orani
                
                toplam = gaz_payi + petkim_payi + estol_payi + talk_payi + uretim.get('fire', 0)
                
                maliyet_list.append(MaliyetItem(
                    tarih=uretim['tarih'],
                    model=uretim['model'],
                    adet=uretim.get('adet', 0),
                    tip=uretim.get('tip', 'normal'),
                    hacim=uretim.get('hacim', 0),
                    fire=uretim.get('fire', 0),
                    gaz_payi=round(gaz_payi, 2),
                    petkim=round(petkim_payi, 2),
                    estol=round(estol_payi, 2),
                    talk=round(talk_payi, 2),
                    toplam_hammadde=round(toplam, 2)
                ))
            continue
        
        # Her üretim için gaz payını hesapla
        for uretim in uretimler:
            hacim_orani = uretim.get('hacim', 0) / toplam_hacim
            gaz_payi = tuketim.get('gaz', 0) * hacim_orani
            
            # Diğer hammaddeleri de oranla
            petkim_payi = tuketim.get('petkim', 0) * hacim_orani
            estol_payi = tuketim.get('estol', 0) * hacim_orani
            talk_payi = tuketim.get('talk', 0) * hacim_orani
            
            toplam = gaz_payi + petkim_payi + estol_payi + talk_payi + uretim.get('fire', 0)
            
            maliyet_list.append(MaliyetItem(
                tarih=uretim['tarih'],
                model=uretim['model'],
                adet=uretim.get('adet', 0),
                tip=uretim.get('tip', 'normal'),
                hacim=uretim.get('hacim', 0),
                fire=uretim.get('fire', 0),
                gaz_payi=round(gaz_payi, 2),
                petkim=round(petkim_payi, 2),
                estol=round(estol_payi, 2),
                talk=round(talk_payi, 2),
                toplam_hammadde=round(toplam, 2)
            ))
    
    # Tarihe göre sırala (yeniden eskiye)
    maliyet_list.sort(key=lambda x: x.tarih, reverse=True)
    
    return maliyet_list

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    # İlk admin kullanıcısını oluştur
    admin_exists = await db.users.find_one({"role": "admin"})
    if not admin_exists:
        admin_user = UserAuth(
            username="admin",
            password_hash=get_password_hash("admin123"),  # Varsayılan şifre
            role="admin"
        )
        doc = admin_user.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.users.insert_one(doc)
        logger.info("✅ İlk admin kullanıcısı oluşturuldu: admin / admin123")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()