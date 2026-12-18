# Hỏi AI cho loa: script.hoi_ai_thong_minh gọi dịch vụ này, hub (127.0.0.1:8102/api/brain) trả lời.
# Khoá và model đặt ở http://YOUR_SERVER_IP:8102/admin, không nằm ở đây.
import requests


@service(supports_response="only")
def hoi_ai(cau_hoi=""):
    """Hỏi AI một câu, trả về {"tra_loi": ...}."""
    try:
        r = task.executor(requests.post, "http://127.0.0.1:8102/api/brain", json={"q": str(cau_hoi)}, timeout=45)
        return {"tra_loi": r.json()["text"]}
    except Exception as e:
        log.warning(f"hoi_ai: {type(e).__name__}")
        return {"tra_loi": "Chưa hỏi được AI, thử lại sau."}
