# Cisco CCNA Lab Simulator Service

Bu servis EVE-NG API-si ilə inteqrasiya olunmuş Flask əsaslı bir simulyasiya idarəetmə panelidir.

## Quraşdırma

1. Python 3.9+ quraşdırıldığından əmin olun.
2. Virtual mühit yaradın:
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows üçün: venv\Scripts\activate
   ```
3. Asılılıqları quraşdırın:
   ```bash
   pip install -r requirements.txt
   ```

## İşə salma

```bash
python app.py
```

Servis `http://localhost:5000` ünvanında işə düşəcək.

## Konfiqurasiya

`app.py` faylındakı `EVE_IP`, `EVE_API_USER` və s. hissələrini öz mühitinizə uyğun dəyişməyi unutmayın.
